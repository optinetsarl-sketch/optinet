#!/bin/bash
# ============================================================
#  Déploiement AUTOMATIQUE du site OPTINET (serveur DietPi4)
#
#  Cron (utilisateur hugue), toutes les 2 minutes. Lancer le script DU DÉPÔT
#  pour que ses propres mises à jour s'appliquent automatiquement :
#    */2 * * * * /home/hugue/optinet_build/deploy.sh
#
#  Pour chaque nouveau commit sur main :
#    1. build de l'image Docker
#    2. tests automatiques dans l'image   -> échec : le site n'est pas touché
#    3. arrêt de l'ancien site + sauvegarde horodatée de la base
#    4. démarrage de la nouvelle version
#    5. vérification HTTP réelle (accueil + API), 90 s maximum
#    6. échec -> rollback : ancienne version ET base d'avant les migrations
#  Un commit qui échoue 3 fois est abandonné jusqu'au commit suivant.
#  Relancer à la main : ./deploy.sh --force
# ============================================================
set -uo pipefail

REPO=/home/hugue/optinet_build
MEDIA=/home/hugue/optinet_media
DBDIR=/home/hugue/optinet_db                    # contient db.sqlite3
BACKUPS=/home/hugue/optinet_backups             # sauvegardes horodatées de la base
ENVFILE=/home/hugue/optinet.env                 # secrets de production (hors Git)
LOG=/home/hugue/optinet-deploy.log
HEARTBEAT=/home/hugue/optinet-deploy.last       # preuve que le cron tourne
DEPLOYED=/home/hugue/optinet-deployed.sha       # dernier commit DÉPLOYÉ AVEC SUCCÈS
ATTEMPTS=/home/hugue/optinet-deploy.attempts    # "<commit> <nombre d'essais>"
LOCK=/tmp/optinet-deploy.lock
MAX_ESSAIS=3
GARDER_SAUVEGARDES=10
VERIF_ESSAIS=30                                 # 30 x 3 s = 90 s pour démarrer
VERIF_PAUSE=3

FORCE=0
[ "${1:-}" = "--force" ] && FORCE=1

log() { echo "$(date '+%Y-%m-%d %H:%M:%S') : $*" >> "$LOG"; }

# Empêche deux déploiements simultanés
exec 9>"$LOCK"
flock -n 9 || { log "deploiement deja en cours, on saute"; exit 0; }

# Battement de coeur (prouve que le script est bien exécuté par cron)
date -u '+%Y-%m-%d %H:%M:%S UTC' > "$HEARTBEAT"

# Journal limité à ~5 Mo (la sortie des builds le fait grossir vite)
if [ -f "$LOG" ] && [ "$(stat -c %s "$LOG")" -gt 5000000 ]; then
  tail -n 3000 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"
fi

cd "$REPO" || { log "REPO introuvable ($REPO)"; exit 1; }

if ! git fetch --quiet origin main 2>>"$LOG"; then
  log "git fetch ECHEC (reseau ?) — on reessaiera"
  exit 1
fi

REMOTE=$(git rev-parse origin/main)
LAST=$(cat "$DEPLOYED" 2>/dev/null || echo "none")
[ "$REMOTE" = "$LAST" ] && [ "$FORCE" = 0 ] && exit 0   # déjà en ligne

# Un commit qui a déjà échoué MAX_ESSAIS fois n'est plus retenté
ESSAIS=0
if [ -f "$ATTEMPTS" ] && [ "$(cut -d' ' -f1 "$ATTEMPTS")" = "$REMOTE" ]; then
  ESSAIS=$(cut -d' ' -f2 "$ATTEMPTS" | tr -cd '0-9')
  ESSAIS=${ESSAIS:-0}
fi
[ "$FORCE" = 1 ] && ESSAIS=0
[ "$ESSAIS" -ge "$MAX_ESSAIS" ] && exit 0

git reset --hard --quiet "$REMOTE" >> "$LOG" 2>&1

# Si ce commit modifie deploy.sh, relancer tout de suite la NOUVELLE version
if [ -z "${OPTINET_DEPLOY_REEXEC:-}" ] && [ "$(readlink -f "$0")" = "$REPO/deploy.sh" ]; then
  export OPTINET_DEPLOY_REEXEC=1
  exec bash "$REPO/deploy.sh" "$@"
fi

echo "$REMOTE $((ESSAIS + 1))" > "$ATTEMPTS"
echo "==================================================" >> "$LOG"
log "nouveau code $REMOTE (en ligne : $LAST) — essai $((ESSAIS + 1))/$MAX_ESSAIS"

echec() {
  log "ECHEC : $*"
  if [ $((ESSAIS + 1)) -ge "$MAX_ESSAIS" ]; then
    log "ABANDON de $REMOTE apres $MAX_ESSAIS essais : poussez un correctif (ou ./deploy.sh --force)"
  else
    log "nouvelle tentative au prochain cycle"
  fi
  exit 1
}

relancer_ancien() {
  docker rm -f optinet >/dev/null 2>&1 || true
  docker rename optinet_old optinet >/dev/null 2>&1 || true
  docker start optinet >/dev/null 2>&1 || true
}

# Secrets de production : créés une seule fois, lisibles par ce seul utilisateur
if [ ! -f "$ENVFILE" ]; then
  ( umask 077
    printf '# Genere par deploy.sh le %s - ne pas versionner\nDJANGO_SECRET_KEY=%s\n' \
      "$(date -u '+%Y-%m-%d')" "$(head -c 48 /dev/urandom | base64 | tr -d '\n')" > "$ENVFILE" )
  log "$ENVFILE cree avec une nouvelle DJANGO_SECRET_KEY"
fi

# La base doit exister : sinon le site repartirait sur une base vide
mkdir -p "$DBDIR" "$BACKUPS"
[ -f "$DBDIR/db.sqlite3" ] || echec "base introuvable ($DBDIR/db.sqlite3) — site inchange"

# 1. Build
docker build -f Dockerfile -t optinet:new . >> "$LOG" 2>&1 \
  || echec "build Docker — site inchange"

# 2. Tests (base de test en mémoire : la vraie base n'est pas touchée)
docker run --rm --env-file "$ENVFILE" optinet:new \
  python manage.py test OPTINET --noinput >> "$LOG" 2>&1 \
  || echec "tests automatiques — site inchange"

# 3. Arrêt de l'ancien site (gardé en secours) puis sauvegardes
docker rm -f optinet_old >/dev/null 2>&1 || true
docker stop optinet      >/dev/null 2>&1 || true
docker rename optinet optinet_old >/dev/null 2>&1 || true

# Site arrêté : la copie de la base est cohérente
SAUVEGARDE="$BACKUPS/db-$(date '+%Y%m%d-%H%M%S')-${LAST:0:7}.sqlite3"
if ! cp -p "$DBDIR/db.sqlite3" "$SAUVEGARDE"; then
  relancer_ancien
  echec "sauvegarde de la base impossible — ancienne version relancee"
fi
log "base sauvegardee : $SAUVEGARDE"

rm -rf "${MEDIA}_prev"
cp -r "$MEDIA" "${MEDIA}_prev" 2>/dev/null || true

# 4. Nouvelle version. Le DOSSIER de la base est monté (et pas le fichier seul)
#    pour que le journal SQLite survive à une coupure de courant.
docker run -d --name optinet --network optinet -p 8000:8000 --restart unless-stopped \
  --env-file "$ENVFILE" \
  -e SQLITE_PATH=/app/data/db.sqlite3 \
  -v "$MEDIA":/app/media \
  -v "$DBDIR":/app/data \
  optinet:new >> "$LOG" 2>&1

# 5. Vérification réelle : page d'accueil + API (donc base et migrations OK)
site_repond() {
  docker exec optinet python -c "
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

# 6. Rollback : ancienne version + base d'avant les migrations
if [ "$EN_LIGNE" != 1 ]; then
  log "le nouveau site ne repond pas -> ROLLBACK (dernieres lignes du conteneur :)"
  docker logs --tail 40 optinet >> "$LOG" 2>&1 || true
  docker rm -f optinet >/dev/null 2>&1 || true
  rm -f "$DBDIR/db.sqlite3-journal" "$DBDIR/db.sqlite3-wal" "$DBDIR/db.sqlite3-shm"
  cp -p "$SAUVEGARDE" "$DBDIR/db.sqlite3" \
    || log "!!! restauration de la base impossible : copier $SAUVEGARDE a la main"
  relancer_ancien
  echec "deploiement annule, ancienne version relancee"
fi

# Succès : on mémorise le commit et on fait le ménage
echo "$REMOTE" > "$DEPLOYED"
rm -f "$ATTEMPTS"
docker image prune -f >/dev/null 2>&1 || true
ls -1t "$BACKUPS"/db-*.sqlite3 2>/dev/null | tail -n +$((GARDER_SAUVEGARDES + 1)) | xargs -r rm -f
log "✅ deploiement reussi ($REMOTE)"
