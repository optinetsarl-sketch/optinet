from django.test import override_settings
from rest_framework.test import APITestCase

from .models import Contact, User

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
