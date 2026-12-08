#!/bin/bash
# ============================================================
#  Déploiement automatique du site OPTINET (serveur DietPi)
#
#  Installation (une seule fois, utilisateur hugue) :
#    /home/hugue/optinet_build/deploy.sh --install
#  -> remplace l'ancienne ligne cron d'OPTINET par :
#    */2 * * * * /home/hugue/optinet_build/deploy.sh
#
#  Autres commandes :
#    ./deploy.sh --diagnostic   état complet (cron, verrou, disque, Docker...)
#    ./deploy.sh --force        redéploie origin/main, même déjà en ligne
#                               ou abandonné après 3 échecs
#
#  À chaque passage du cron :
#    0. contrôles : verrou, git fetch, espace disque, base présente
#    1. build de l'image (avec délai maximum)
#    2. tests dans l'image        -> échec : le site n'est pas touché
#    3. arrêt de l'ancien site + sauvegarde horodatée de la base
#       (PostgreSQL si optinet.env contient USE_SQLITE=False, sinon SQLite)
#    4. démarrage de la nouvelle version
#    5. vérification HTTP (accueil + API), 90 s maximum
#    6. échec -> retour à l'ancienne version ET à la base d'avant
#
#  Chaque passage écrit une ligne dans optinet-deploy.status : on sait
#  toujours pourquoi un commit n'est pas en ligne, sans lire tout le journal.
# ============================================================
set -uo pipefail

BASE=${OPTINET_HOME:-/home/hugue}
REPO=$BASE/optinet_build
MEDIA=$BASE/optinet_media
DBDIR=$BASE/optinet_db                    # contient db.sqlite3
BACKUPS=$BASE/optinet_backups             # sauvegardes horodatées de la base
ENVFILE=$BASE/optinet.env                 # secrets de production (hors Git)
LOG=$BASE/optinet-deploy.log              # journal détaillé
STATUS=$BASE/optinet-deploy.status        # dernier état, une ligne
HEARTBEAT=$BASE/optinet-deploy.last       # date du dernier passage
DEPLOYED=$BASE/optinet-deployed.sha       # dernier commit déployé avec succès
ATTEMPTS=$BASE/optinet-deploy.attempts    # "<commit> <nombre d'essais>"
LOCK=/tmp/optinet-deploy.lock

CONTENEUR=optinet
RESEAU=optinet
PORT=8000
MAX_ESSAIS=3
GARDER_SAUVEGARDES=10
DISQUE_MIN_MO=3000                        # espace libre exigé avant un build
DELAI_BUILD=1800                          # 30 min maximum pour le build
DELAI_TESTS=600                           # 10 min maximum pour les tests
VERIF_ESSAIS=30                           # 30 x 3 s = 90 s pour démarrer
VERIF_PAUSE=3
CRON_LIGNE="*/2 * * * * $REPO/deploy.sh"

# Empreinte du script en cours : sert à voir si un commit le modifie
SCRIPT_SUM=$(sha1sum < "$0" 2>/dev/null | cut -d' ' -f1)

export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:$PATH

MODE=cron
case "${1:-}" in
  --force)      MODE=force ;;
  --diagnostic) MODE=diagnostic ;;
  --install)    MODE=install ;;
  "")           ;;
  *) echo "usage : $0 [--force | --diagnostic | --install]"; exit 2 ;;
esac

maintenant() { date '+%Y-%m-%d %H:%M:%S'; }
log()    { echo "$(maintenant) : $*" >> "$LOG"; }
statut() { echo "$(maintenant) | $*" > "$STATUS"; log "$*"; }
dire()   { [ "$MODE" = cron ] || echo "$*"; }

espace_libre_mo() {
  local dossier
  dossier=$(docker info --format '{{.DockerRootDir}}' 2>/dev/null || echo /var/lib/docker)
  [ -d "$dossier" ] || dossier=/
  df -Pm "$dossier" 2>/dev/null | awk 'NR==2 {print $4}'
}

# ------------------------------------------------------------
#  --install : pose la ligne cron (sans toucher aux autres applis)
# ------------------------------------------------------------
if [ "$MODE" = install ]; then
  chmod +x "$REPO/deploy.sh" 2>/dev/null || true
  ANCIEN=$(crontab -l 2>/dev/null || true)
  # On retire uniquement les anciennes lignes de déploiement OPTINET
  NOUVEAU=$(printf '%s\n' "$ANCIEN" | grep -v -E 'optinet[^ ]*/deploy\.sh|optinet-deploy' | sed '/^$/d')
  printf '%s\n%s\n' "$NOUVEAU" "$CRON_LIGNE" | sed '/^$/d' | crontab -
  echo "Lignes OPTINET retirées :"
  printf '%s\n' "$ANCIEN" | grep -E 'optinet[^ ]*/deploy\.sh|optinet-deploy' || echo "  (aucune)"
  echo "Ligne installée :"
  echo "  $CRON_LIGNE"
  echo
  echo "Vérification dans 2 minutes : $0 --diagnostic"
  exit 0
fi

# ------------------------------------------------------------
#  --diagnostic : tout ce qu'il faut pour comprendre un blocage
# ------------------------------------------------------------
if [ "$MODE" = diagnostic ]; then
  echo "== Heure du serveur : $(date -u '+%Y-%m-%d %H:%M:%S UTC')"
  echo "== Dernier passage du cron : $(cat "$HEARTBEAT" 2>/dev/null || echo 'JAMAIS')"
  echo "== Dernier état : $(cat "$STATUS" 2>/dev/null || echo 'aucun')"
  echo "== Commit en ligne : $(cat "$DEPLOYED" 2>/dev/null || echo 'inconnu')"
  echo "== Essais en cours : $(cat "$ATTEMPTS" 2>/dev/null || echo 'aucun')"
  if [ -d "$REPO/.git" ]; then
    git -C "$REPO" fetch --quiet origin main 2>&1 | sed 's/^/   fetch : /'
    echo "== origin/main : $(git -C "$REPO" rev-parse --short origin/main 2>/dev/null)  (dépôt local : $(git -C "$REPO" rev-parse --short HEAD 2>/dev/null))"
  else
    echo "== DÉPÔT INTROUVABLE : $REPO"
  fi
  echo "== Cron OPTINET :"
  crontab -l 2>/dev/null | grep -i optinet | sed 's/^/   /' || true
  crontab -l 2>/dev/null | grep -qF "$CRON_LIGNE" || echo "   !!! ligne attendue absente : $0 --install"
  if [ -e "$LOCK" ] && ! flock -n "$LOCK" true 2>/dev/null; then
    echo "== Verrou OCCUPÉ (un déploiement tourne) :"
    pgrep -af 'deploy\.sh|docker build' | sed 's/^/   /' || true
  else
    echo "== Verrou : libre"
  fi
  echo "== Espace libre pour Docker : $(espace_libre_mo) Mo (minimum $DISQUE_MIN_MO)"
  docker system df 2>/dev/null | sed 's/^/   /'
  if grep -qiE '^USE_SQLITE=false' "$ENVFILE" 2>/dev/null; then
    echo "== Base : PostgreSQL ($(grep -E '^DB_HOST=' "$ENVFILE" | cut -d= -f2 || true), kinera_db par defaut)"
  else
    echo "== Base : SQLite $(ls -l "$DBDIR/db.sqlite3" 2>/dev/null || echo 'INTROUVABLE')"
  fi
  echo "== Fichiers Git ignorés localement : $(git -C "$REPO" ls-files -v 2>/dev/null | grep -v '^H' | tr '\n' ' ')"
  echo "== Secrets : $( [ -f "$ENVFILE" ] && echo "présents ($(cut -d= -f1 "$ENVFILE" | grep -v '^#' | tr '\n' ' '))" || echo 'absents')"
  echo "== Réseau Docker $RESEAU : $(docker network inspect "$RESEAU" >/dev/null 2>&1 && echo présent || echo ABSENT)"
  echo "== Conteneurs :"
  docker ps -a --filter "name=$CONTENEUR" --format '   {{.Names}}  {{.Status}}  {{.CreatedAt}}' 2>/dev/null
  echo "== Port $PORT : $(docker ps --format '{{.Names}} {{.Ports}}' 2>/dev/null | grep ":$PORT->" | cut -d' ' -f1 | tr '\n' ' ')"
  echo "== Fin du journal :"
  tail -n 25 "$LOG" 2>/dev/null | sed 's/^/   /'
  exit 0
fi

# ------------------------------------------------------------
#  Passage normal (cron) ou --force
# ------------------------------------------------------------
touch "$LOG" 2>/dev/null || { echo "journal impossible à écrire : $LOG" >&2; exit 1; }

# Un seul déploiement à la fois. Si le verrou est tenu, on le signale
# (un build bloqué se voit ainsi dans le statut au lieu de rester muet).
exec 9>>"$LOCK"
if ! flock -n 9; then
  AGE=$(( ( $(date +%s) - $(stat -c %Y "$LOCK" 2>/dev/null || date +%s) ) / 60 ))
  statut "ATTENTE : un deploiement tourne deja (depuis ~${AGE} min)"
  dire "Un déploiement tourne déjà (depuis ~${AGE} min)."
  exit 0
fi
touch "$LOCK"

date -u '+%Y-%m-%d %H:%M:%S UTC' > "$HEARTBEAT"

# Journal limité à ~5 Mo
if [ "$(stat -c %s "$LOG")" -gt 5000000 ]; then
  tail -n 3000 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"
fi

cd "$REPO" 2>/dev/null || { statut "ERREUR : depot introuvable ($REPO)"; exit 1; }

if ! git fetch --quiet origin main 2>>"$LOG"; then
  statut "ERREUR : git fetch impossible (reseau ou acces GitHub) - nouvel essai dans 2 min"
  exit 1
fi

REMOTE=$(git rev-parse origin/main)
LAST=$(cat "$DEPLOYED" 2>/dev/null || echo "none")
COURT=${REMOTE:0:7}

if [ "$REMOTE" = "$LAST" ] && [ "$MODE" != force ]; then
  echo "$(maintenant) | OK : $COURT en ligne" > "$STATUS"   # pas de ligne au journal
  exit 0
fi

ESSAIS=0
if [ -f "$ATTEMPTS" ] && [ "$(cut -d' ' -f1 "$ATTEMPTS")" = "$REMOTE" ]; then
  ESSAIS=$(cut -d' ' -f2 "$ATTEMPTS" | tr -cd '0-9')
  ESSAIS=${ESSAIS:-0}
fi
[ "$MODE" = force ] && ESSAIS=0
if [ "$ESSAIS" -ge "$MAX_ESSAIS" ]; then
  echo "$(maintenant) | ABANDON : $COURT a echoue $MAX_ESSAIS fois - pousser un correctif ou lancer deploy.sh --force" > "$STATUS"
  exit 0
fi

# Un fichier suivi marqué « skip-worktree » ou modifié sur le serveur bloquerait
# la mise à jour : on le signale au lieu de reconstruire l'ancien code.
if ! ERREUR_GIT=$(git reset --hard --quiet "$REMOTE" 2>&1); then
  echo "$ERREUR_GIT" >> "$LOG"
  statut "ERREUR : git reset vers $COURT impossible ($(echo "$ERREUR_GIT" | head -1)) - voir git ls-files -v | grep -v '^H'"
  exit 1
fi

# Si ce commit modifie ce script, on relance tout de suite la nouvelle version
# (le verrou est libéré par exec puis repris par le nouveau script).
if [ -z "${OPTINET_DEPLOY_REEXEC:-}" ] && [ "$(sha1sum < "$REPO/deploy.sh" | cut -d' ' -f1)" != "$SCRIPT_SUM" ]; then
  export OPTINET_DEPLOY_REEXEC=1
  log "deploy.sh modifie par $COURT : relance de la nouvelle version"
  exec 9>&-
  [ "$MODE" = force ] && exec bash "$REPO/deploy.sh" --force
  exec bash "$REPO/deploy.sh"
fi

echo "$REMOTE $((ESSAIS + 1))" > "$ATTEMPTS"
echo "==================================================" >> "$LOG"
statut "EN COURS : $COURT (en ligne : ${LAST:0:7}) - essai $((ESSAIS + 1))/$MAX_ESSAIS"
dire "Déploiement de $COURT, essai $((ESSAIS + 1))/$MAX_ESSAIS. Journal : $LOG"

echec() {
  local msg="ECHEC $COURT (essai $((ESSAIS + 1))/$MAX_ESSAIS) : $*"
  if [ $((ESSAIS + 1)) -ge "$MAX_ESSAIS" ]; then
    msg="$msg - ABANDON, pousser un correctif ou deploy.sh --force"
  else
    msg="$msg - nouvel essai dans 2 min"
  fi
  statut "$msg"
  dire "$msg"
  exit 1
}

relancer_ancien() {
  docker rm -f "$CONTENEUR" >/dev/null 2>&1 || true
  docker rename "${CONTENEUR}_old" "$CONTENEUR" >/dev/null 2>&1 || true
  docker start "$CONTENEUR" >/dev/null 2>&1 || true
}

# Secrets : créés une seule fois, lisibles par ce seul utilisateur
if [ ! -f "$ENVFILE" ]; then
  ( umask 077
    printf '# Genere par deploy.sh le %s - ne pas versionner\nDJANGO_SECRET_KEY=%s\n' \
      "$(date -u '+%Y-%m-%d')" "$(head -c 48 /dev/urandom | base64 | tr -d '\n')" > "$ENVFILE" )
  log "$ENVFILE cree avec une nouvelle DJANGO_SECRET_KEY"
fi

# Base de production : PostgreSQL si optinet.env contient USE_SQLITE=False,
# sinon SQLite (fichier $DBDIR/db.sqlite3). Les variables de optinet.env
# passent avant backend/.env (load_dotenv ne remplace pas une variable existante).
env_val() { grep -E "^$1=" "$ENVFILE" 2>/dev/null | tail -1 | cut -d= -f2- | tr -d '"'"'"'\r'; }
if [ "$(env_val USE_SQLITE | tr 'A-Z' 'a-z')" = "false" ]; then
  BASE_MODE=postgres
  PG_CONTENEUR=$(env_val DB_HOST); PG_CONTENEUR=${PG_CONTENEUR:-kinera_db}
  PG_BASE=$(env_val DB_NAME);      PG_BASE=${PG_BASE:-optinet_db}
  PG_USER=$(env_val DB_USER);      PG_USER=${PG_USER:-kinera_user}
else
  BASE_MODE=sqlite
fi

mkdir -p "$DBDIR" "$BACKUPS" "$MEDIA"
if [ "$BASE_MODE" = sqlite ]; then
  [ -f "$DBDIR/db.sqlite3" ] || echec "base introuvable ($DBDIR/db.sqlite3) - site inchange"
else
  docker exec "$PG_CONTENEUR" pg_isready -q >/dev/null 2>&1 \
    || echec "PostgreSQL ($PG_CONTENEUR) ne repond pas - site inchange"
fi

# Le réseau Docker est recréé s'il a disparu
docker network inspect "$RESEAU" >/dev/null 2>&1 \
  || docker network create "$RESEAU" >> "$LOG" 2>&1 \
  || echec "reseau Docker $RESEAU impossible a creer - site inchange"

# Espace disque : on fait le ménage des images inutiles avant d'abandonner
LIBRE=$(espace_libre_mo); LIBRE=${LIBRE:-0}
if [ "$LIBRE" -lt "$DISQUE_MIN_MO" ]; then
  log "espace libre faible (${LIBRE} Mo) : nettoyage des images et du cache inutilises"
  docker image prune -f >> "$LOG" 2>&1 || true
  docker builder prune -f --filter until=72h >> "$LOG" 2>&1 || true
  LIBRE=$(espace_libre_mo); LIBRE=${LIBRE:-0}
  [ "$LIBRE" -ge "$DISQUE_MIN_MO" ] \
    || echec "disque presque plein (${LIBRE} Mo libres, ${DISQUE_MIN_MO} exiges) - site inchange"
fi

# 1. Build (délai maximum : un build bloqué ne garde pas le verrou indéfiniment)
log "build de l'image ($LIBRE Mo libres)"
timeout "$DELAI_BUILD" docker build -f Dockerfile -t optinet:new . >> "$LOG" 2>&1 \
  || echec "build Docker (erreur ou plus de $((DELAI_BUILD / 60)) min) - site inchange"

# 2. Tests (base de test en mémoire : la vraie base n'est pas touchée)
log "tests automatiques"
timeout "$DELAI_TESTS" docker run --rm --env-file "$ENVFILE" -e USE_SQLITE=True optinet:new \
  python manage.py test OPTINET --noinput >> "$LOG" 2>&1 \
  || echec "tests automatiques - site inchange (detail dans $LOG)"

# 3. Arrêt de l'ancien site (gardé en secours) puis sauvegardes
docker rm -f "${CONTENEUR}_old" >/dev/null 2>&1 || true
docker stop "$CONTENEUR"        >/dev/null 2>&1 || true
docker rename "$CONTENEUR" "${CONTENEUR}_old" >/dev/null 2>&1 || true

# Un autre conteneur sur le port 8000 ferait échouer le démarrage : on le nomme
OCCUPANT=$(docker ps --format '{{.Names}} {{.Ports}}' | grep ":$PORT->" | cut -d' ' -f1 | head -1)
if [ -n "$OCCUPANT" ]; then
  relancer_ancien
  echec "port $PORT deja pris par le conteneur '$OCCUPANT' - ancienne version relancee"
fi

# Site arrêté : la copie de la base est cohérente
HORODATE="$(date '+%Y%m%d-%H%M%S')-${LAST:0:7}"
if [ "$BASE_MODE" = sqlite ]; then
  SAUVEGARDE="$BACKUPS/db-$HORODATE.sqlite3"
  cp -p "$DBDIR/db.sqlite3" "$SAUVEGARDE" || SAUVEGARDE=""
else
  SAUVEGARDE="$BACKUPS/pg-$PG_BASE-$HORODATE.sql.gz"
  docker exec "$PG_CONTENEUR" pg_dump -U "$PG_USER" -d "$PG_BASE" --clean --if-exists 2>>"$LOG" \
    | gzip > "$SAUVEGARDE" && [ "$(gzip -dc "$SAUVEGARDE" | head -c 1 | wc -c)" = 1 ] || SAUVEGARDE=""
fi
if [ -z "$SAUVEGARDE" ]; then
  relancer_ancien
  echec "sauvegarde de la base ($BASE_MODE) impossible - ancienne version relancee"
fi
log "base ($BASE_MODE) sauvegardee : $SAUVEGARDE"

rm -rf "${MEDIA}_prev"
cp -r "$MEDIA" "${MEDIA}_prev" 2>/dev/null || true

# 4. Nouvelle version. Le DOSSIER de la base est monté (et pas le fichier seul)
#    pour que le journal SQLite survive à une coupure de courant.
if ! docker run -d --name "$CONTENEUR" --network "$RESEAU" -p "$PORT:8000" --restart unless-stopped \
      --env-file "$ENVFILE" \
      -e SQLITE_PATH=/app/data/db.sqlite3 \
      -v "$MEDIA":/app/media \
      -v "$DBDIR":/app/data \
      optinet:new >> "$LOG" 2>&1; then
  relancer_ancien
  echec "demarrage du conteneur impossible (voir $LOG) - ancienne version relancee"
fi

# 5. Vérification réelle : page d'accueil + API (donc base et migrations OK)
site_repond() {
  docker exec "$CONTENEUR" python -c "
import urllib.request
for url in ('http://127.0.0.1:8000/', 'http://127.0.0.1:8000/api/produits/'):
    urllib.request.urlopen(urllib.request.Request(url, headers={'X-Forwarded-Proto': 'https'}), timeout=5)
" >/dev/null 2>&1
}
EN_LIGNE=0
for _ in $(seq 1 "$VERIF_ESSAIS"); do
  sleep "$VERIF_PAUSE"
  if site_repond; then EN_LIGNE=1; break; fi
done

# 6. Retour arrière : ancienne version + base d'avant les migrations
if [ "$EN_LIGNE" != 1 ]; then
  log "le nouveau site ne repond pas -> retour arriere (dernieres lignes du conteneur :)"
  docker logs --tail 40 "$CONTENEUR" >> "$LOG" 2>&1 || true
  docker rm -f "$CONTENEUR" >/dev/null 2>&1 || true
  if [ "$BASE_MODE" = sqlite ]; then
    rm -f "$DBDIR/db.sqlite3-journal" "$DBDIR/db.sqlite3-wal" "$DBDIR/db.sqlite3-shm"
    cp -p "$SAUVEGARDE" "$DBDIR/db.sqlite3" \
      || log "!!! restauration de la base impossible : copier $SAUVEGARDE a la main"
  else
    gzip -dc "$SAUVEGARDE" | docker exec -i "$PG_CONTENEUR" psql -q -U "$PG_USER" -d "$PG_BASE" >> "$LOG" 2>&1 \
      || log "!!! restauration PostgreSQL impossible : restaurer $SAUVEGARDE a la main"
  fi
  relancer_ancien
  echec "le nouveau site ne repond pas - ancienne version et ancienne base relancees"
fi

# Succès : on mémorise le commit et on fait le ménage
echo "$REMOTE" > "$DEPLOYED"
rm -f "$ATTEMPTS"
docker image prune -f >/dev/null 2>&1 || true
for motif in 'db-*.sqlite3' 'pg-*.sql.gz'; do
  # shellcheck disable=SC2012
  ls -1t "$BACKUPS"/$motif 2>/dev/null | tail -n +$((GARDER_SAUVEGARDES + 1)) | xargs -r rm -f
done
statut "OK : $COURT deploye avec succes"
dire "Déploiement réussi : $COURT est en ligne."
