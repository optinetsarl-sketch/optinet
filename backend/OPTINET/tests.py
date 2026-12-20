import os
from unittest import mock
from urllib.parse import parse_qs, urlparse

from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient, APITestCase

from .models import Contact, DonMobileMoney, User

MOT_DE_PASSE = "Optinet-Test-2026!"

# Hachage rapide pendant les tests (lancés par deploy.sh sur le Raspberry Pi)
HACHAGE_RAPIDE = override_settings(PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"])


@HACHAGE_RAPIDE
class AccesPublicTests(APITestCase):
    """Ce qui doit rester ouvert aux visiteurs, et ce qui ne doit plus l'être."""

    def test_pages_publiques_restent_accessibles(self):
        for url in ("/api/produits/", "/api/actualites/", "/api/categories-produits/",
                    "/api/photos/", "/api/portfolio/", "/api/categories/"):
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 200)

    def test_formulaires_publics_restent_ouverts(self):
        r = self.client.post("/api/messages/create/", {
            "nom": "Client Test", "email": "client@example.com",
            "sujet": "Devis", "contenu": "Bonjour",
        }, format="json")
        self.assertEqual(r.status_code, 201)
        r = self.client.post("/api/commandes/create/", {
            "client_nom": "Client", "client_telephone": "90000000",
            "items": [{"nom": "Routeur", "quantite": 1}],
        }, format="json")
        self.assertEqual(r.status_code, 201)
        r = self.client.post("/api/track/", {"path": "/"}, format="json",
                             HTTP_USER_AGENT="Mozilla/5.0 Firefox/130.0")
        self.assertEqual(r.status_code, 204)

    def test_inscription_publique_fermee(self):
        r = self.client.post("/api/register/", {
            "email": "intrus@example.com", "password": MOT_DE_PASSE, "role": "DG",
        }, format="json")
        self.assertEqual(r.status_code, 401)
        self.assertFalse(User.objects.filter(email="intrus@example.com").exists())

    def test_carnet_adresses_ferme(self):
        contact = Contact.objects.create(email="c@example.com")
        self.assertEqual(self.client.get("/api/contacts/").status_code, 401)
        self.assertEqual(self.client.post("/api/contacts/create/", {"email": "x@example.com"}).status_code, 401)
        self.assertEqual(self.client.delete(f"/api/contacts/delete/{contact.pk}/").status_code, 401)
        self.assertTrue(Contact.objects.filter(pk=contact.pk).exists())

    def test_creation_portfolio_fermee(self):
        r = self.client.post("/api/portfolio/", {
            "titre": "Test", "description": "Test", "technologies": "Test",
            "date_realisation": "2026-06-05",
        })
        self.assertEqual(r.status_code, 401)


@HACHAGE_RAPIDE
class GestionComptesTests(APITestCase):
    def setUp(self):
        self.dg = User.objects.create_user("dg@example.com", MOT_DE_PASSE, role="DG")
        self.ut = User.objects.create_user("ut@example.com", MOT_DE_PASSE, role="UT")
        self.root = User.objects.create_superuser("root@example.com", MOT_DE_PASSE, role="UT")

    def test_connexion_jwt(self):
        r = self.client.post("/api/login/", {"email": "dg@example.com", "password": MOT_DE_PASSE}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertIn("access", r.data)

    def test_simple_utilisateur_peut_lire_mais_pas_modifier(self):
        self.client.force_authenticate(self.ut)
        self.assertEqual(self.client.get("/api/users/").status_code, 200)
        r = self.client.patch(f"/api/users/{self.ut.pk}/", {"role": "DG"}, format="json")
        self.assertEqual(r.status_code, 403)
        self.assertEqual(self.client.post(f"/api/users/{self.dg.pk}/toggle-status/").status_code, 403)
        self.assertEqual(self.client.delete(f"/api/users/{self.dg.pk}/").status_code, 403)
        r = self.client.post("/api/users/create/", {"email": "n@example.com", "password": MOT_DE_PASSE}, format="json")
        self.assertEqual(r.status_code, 403)
        self.ut.refresh_from_db()
        self.assertEqual(self.ut.role, "UT")

    def test_admin_gere_les_comptes(self):
        self.client.force_authenticate(self.dg)
        r = self.client.post("/api/users/create/", {
            "email": "nouveau@example.com", "password": MOT_DE_PASSE,
            "first_name": "Nouveau", "role": "CP",
        }, format="json")
        self.assertEqual(r.status_code, 201)
        r = self.client.post(f"/api/users/{self.ut.pk}/toggle-status/")
        self.assertEqual(r.status_code, 200)
        self.assertFalse(r.data["is_active"])

    def test_mot_de_passe_faible_refuse(self):
        self.client.force_authenticate(self.dg)
        r = self.client.post("/api/users/create/", {"email": "faible@example.com", "password": "1234"}, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertIn("password", r.data)

    def test_admin_ne_peut_pas_se_bloquer_lui_meme(self):
        self.client.force_authenticate(self.dg)
        self.assertEqual(self.client.post(f"/api/users/{self.dg.pk}/toggle-status/").status_code, 403)
        self.assertEqual(self.client.delete(f"/api/users/{self.dg.pk}/").status_code, 403)
        self.dg.refresh_from_db()
        self.assertTrue(self.dg.is_active)

    def test_seul_un_superuser_modifie_un_superuser(self):
        self.client.force_authenticate(self.dg)
        self.assertEqual(self.client.post(f"/api/users/{self.root.pk}/toggle-status/").status_code, 403)
        self.assertEqual(self.client.delete(f"/api/users/{self.root.pk}/").status_code, 403)
        self.client.force_authenticate(self.root)
        self.assertEqual(self.client.post(f"/api/users/{self.dg.pk}/toggle-status/").status_code, 200)


# ---------- Dons Mobile Money (PayGate) ----------

PAYGATE = dict(PAYGATE_ACTIVE=True, PAYGATE_PAYMENT_TOKEN="pl_test", PAYGATE_API_KEY="cle-test",
               PAYGATE_BASE_URL="https://paygate.test")
STATUT = "OPTINET.paygate.statut_par_identifiant"


@override_settings(**PAYGATE)
class DonPaygateTests(TestCase):
    def setUp(self):
        cache.clear()  # remet à zéro la limite de 20 dons par heure
        self.client = APIClient()

    def creer_don(self, **extra):
        data = {"montant": 2000, "url_retour": "http://127.0.0.1:5173/christmas-in-the-bush-2026", **extra}
        return self.client.post("/api/dons/paygate/", data, format="json")

    def test_creation_renvoie_le_lien_de_paiement(self):
        reponse = self.creer_don(nom="Awa")
        self.assertEqual(reponse.status_code, 201)
        lien = urlparse(reponse.data["url_paiement"])
        params = parse_qs(lien.query)
        self.assertEqual(f"{lien.scheme}://{lien.netloc}{lien.path}", "https://paygate.test/v1/page")
        self.assertEqual(params["token"], ["pl_test"])
        self.assertEqual(params["amount"], ["2000"])
        self.assertEqual(params["identifier"], [reponse.data["identifiant"]])
        self.assertEqual(
            params["url"], [f"http://127.0.0.1:5173/christmas-in-the-bush-2026?don={reponse.data['identifiant']}"]
        )
        self.assertNotIn("cle-test", reponse.data["url_paiement"])
        don = DonMobileMoney.objects.get(identifiant=reponse.data["identifiant"])
        self.assertEqual((don.montant, don.donateur_nom, don.statut), (2000, "Awa", "en_attente"))

    def test_montant_hors_limites_refuse(self):
        for montant in (50, 2_000_000, "abc", None):
            self.assertEqual(self.creer_don(montant=montant).status_code, 400)
        self.assertFalse(DonMobileMoney.objects.exists())

    def test_url_de_retour_externe_remplacee(self):
        reponse = self.creer_don(url_retour="https://site-pirate.example/merci")
        url = parse_qs(urlparse(reponse.data["url_paiement"]).query)["url"][0]
        self.assertTrue(url.startswith("https://optinet.ginolux.com/christmas-in-the-bush-2026?don="))

    @override_settings(PAYGATE_PAYMENT_TOKEN="")
    def test_indisponible_sans_identifiant_de_paiement(self):
        self.assertEqual(self.creer_don().status_code, 503)

    def test_interrupteur_compte_inactif(self):
        self.assertEqual(self.client.get("/api/dons/paygate/config/").data, {"actif": True})
        with override_settings(PAYGATE_ACTIVE=False):
            self.assertEqual(self.client.get("/api/dons/paygate/config/").data, {"actif": False})
            self.assertEqual(self.creer_don().status_code, 503)
        self.assertFalse(DonMobileMoney.objects.exists())

    def test_notification_confirmee_par_paygate(self):
        identifiant = self.creer_don().data["identifiant"]
        reponse_api = {"status": 0, "tx_reference": "123", "payment_reference": "OP-9",
                       "payment_method": "FLOOZ", "amount": 2000}
        with mock.patch(STATUT, return_value=reponse_api):
            self.client.post("/api/dons/paygate/callback/", {"identifier": identifiant}, format="json")
        don = DonMobileMoney.objects.get(identifiant=identifiant)
        self.assertEqual((don.statut, don.verifie), ("paye", True))
        self.assertEqual((don.tx_reference, don.moyen_paiement, don.montant_recu), ("123", "FLOOZ", 2000))
        self.assertIsNotNone(don.paye_le)

    def test_fausse_notification_ignoree(self):
        """PayGate ne connaît pas la transaction : la notification ne vaut pas paiement."""
        identifiant = self.creer_don().data["identifiant"]
        with mock.patch(STATUT, return_value={"error_code": 403, "error_message": "Transaction non trouvée."}):
            self.client.post("/api/dons/paygate/callback/", {"identifier": identifiant}, format="json")
        don = DonMobileMoney.objects.get(identifiant=identifiant)
        self.assertEqual((don.statut, don.verifie), ("en_attente", False))

    def test_notification_gardee_si_paygate_injoignable(self):
        identifiant = self.creer_don().data["identifiant"]
        with mock.patch(STATUT, return_value=None):
            self.client.post("/api/dons/paygate/callback/", {"identifier": identifiant}, format="json")
        don = DonMobileMoney.objects.get(identifiant=identifiant)
        self.assertEqual((don.statut, don.verifie), ("paye", False))

    def test_paiement_verifie_jamais_retrograde(self):
        identifiant = self.creer_don().data["identifiant"]
        with mock.patch(STATUT, return_value={"status": 0}):
            self.client.post("/api/dons/paygate/callback/", {"identifier": identifiant}, format="json")
        don = DonMobileMoney.objects.get(identifiant=identifiant)
        with mock.patch(STATUT, return_value={"status": 6}):
            from .views import verifier_don_aupres_de_paygate
            verifier_don_aupres_de_paygate(don)
        self.assertEqual((don.statut, don.verifie), ("paye", True))

    def test_statut_public_sans_donnees_personnelles(self):
        identifiant = self.creer_don(nom="Awa", telephone="90000000").data["identifiant"]
        with mock.patch(STATUT, return_value={"status": 2}):
            reponse = self.client.get(f"/api/dons/paygate/{identifiant}/")
        self.assertEqual(reponse.status_code, 200)
        self.assertEqual(set(reponse.data), {"identifiant", "montant", "statut", "verifie"})
        self.assertEqual(reponse.data["statut"], "en_attente")
        self.assertEqual(self.client.get("/api/dons/paygate/INCONNU/").status_code, 404)


DEMO_BAZAR = "projets/bazar-vegetarien"


class DemosProjetsTests(TestCase):
    """Démos des réalisations servies sous /projets/<nom>/ (dossier frontend/public/projets)."""

    def test_bazar_vegetarien_dans_le_portfolio(self):
        reponse = self.client.get("/api/portfolio/")
        self.assertEqual(reponse.status_code, 200)
        self.assertIn("Bazar Végétarien", reponse.content.decode())

    def demo_disponible(self):
        from backend.urls import get_frontend_dist_path
        if not os.path.isfile(get_frontend_dist_path(DEMO_BAZAR, "index.html")):
            self.skipTest("frontend non construit (npm run build)")

    def test_demo_servie_avec_ses_images(self):
        self.demo_disponible()
        reponse = self.client.get(f"/{DEMO_BAZAR}")
        self.assertEqual(reponse.status_code, 301)
        self.assertEqual(reponse["Location"], f"/{DEMO_BAZAR}/")

        reponse = self.client.get(f"/{DEMO_BAZAR}/")
        self.assertEqual(reponse.status_code, 200)
        self.assertIn(b"BAZAR", b"".join(reponse.streaming_content))
        self.assertEqual(self.client.get(f"/{DEMO_BAZAR}/src/public/logo_bazar.png").status_code, 200)

    def test_demo_ne_sort_pas_du_dossier_projets(self):
        self.demo_disponible()
        for url in (f"/{DEMO_BAZAR}/inexistant.html", "/projets/../index.html",
                    f"/{DEMO_BAZAR}/../../index.html"):
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 404)
