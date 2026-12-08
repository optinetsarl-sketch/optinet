"""PayGate Global (Togo) : paiement Mobile Money par Flooz et Mixx by Yas (T-Money).

Documentation officielle (espace marchand) : https://paygateglobal.com/guide

- Paiement : le donateur est redirigé vers la page de paiement PayGate
  (« Méthode 2 » : /v1/page avec token, amount, description, identifier),
  avec l'identifiant public pour liens de paiement (pl_…), jamais la clé API.
  Le paramètre « url » (page de retour) n'est pas dans le guide actuel : s'il
  est ignoré, le donateur ne revient pas seul sur le site, mais le don est
  quand même enregistré grâce à la notification.
- Confirmation : PayGate envoie une notification IPN (POST JSON) à la Callback
  URL déclarée dans le profil marchand. Elle n'est pas signée : comme le guide
  le recommande, on la confirme via l'API de statut v2 (par identifier) avec la
  clé API secrète. Codes de statut : 0 réussi, 2 en cours, 4 expiré, 6 annulé.
"""
import json
import logging
import urllib.error
import urllib.request
from urllib.parse import urlencode

from django.conf import settings

logger = logging.getLogger(__name__)

# Codes de statut renvoyés par l'API de statut PayGate
STATUS_REUSSI = 0
STATUS_EN_COURS = 2
STATUS_EXPIRE = 4
STATUS_ANNULE = 6


def est_configure():
    """Paiement proposé seulement si le compte est activé (PAYGATE_ACTIVE) et l'identifiant pl_… présent."""
    return bool(settings.PAYGATE_ACTIVE and settings.PAYGATE_PAYMENT_TOKEN)


def peut_verifier():
    return bool(settings.PAYGATE_API_KEY)


def url_paiement(montant, identifiant, description, url_retour, telephone=""):
    params = {
        "token": settings.PAYGATE_PAYMENT_TOKEN,
        "amount": int(montant),
        "description": description,
        "identifier": identifiant,
        "url": url_retour,
    }
    if telephone:
        params["phone"] = telephone
    return f"{settings.PAYGATE_BASE_URL}/v1/page?{urlencode(params)}"


def statut_par_identifiant(identifiant):
    """Interroge PayGate (API v2, par identifiant).

    Renvoie la réponse JSON de PayGate (qui peut être une erreur, ex. « Transaction
    non trouvée »), ou None si la clé API manque ou si PayGate est injoignable.
    """
    if not peut_verifier():
        return None
    corps = json.dumps({"auth_token": settings.PAYGATE_API_KEY, "identifier": identifiant}).encode()
    requete = urllib.request.Request(
        f"{settings.PAYGATE_BASE_URL}/api/v2/status",
        data=corps,
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(requete, timeout=10) as reponse:
            return json.loads(reponse.read().decode("utf-8"))
    except urllib.error.HTTPError as erreur:
        # PayGate a répondu avec un code d'erreur HTTP : c'est une réponse, pas une panne
        try:
            return json.loads(erreur.read().decode("utf-8"))
        except ValueError:
            return {"error_code": erreur.code}
    except (urllib.error.URLError, TimeoutError, ValueError) as erreur:
        logger.warning("PayGate : statut indisponible pour %s (%s)", identifiant, erreur)
        return None
