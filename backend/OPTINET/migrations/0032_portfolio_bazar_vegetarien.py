from datetime import date
from pathlib import Path

from django.core.files import File
from django.core.files.storage import default_storage
from django.db import migrations

# Image livrée avec le code. En production, le dossier media de l'image Docker
# est masqué par celui du serveur (volume) : on y copie donc le fichier ici.
SEED_MEDIA = Path(__file__).resolve().parent.parent / "seed_media"

CATEGORIE = "Développement Web et Plateformes"

PROJET = {
    "titre": "Réseau des Restaurants Bazar Végétarien — Site Web et Commande en Ligne",
    "description": (
        "Site web responsive du Réseau des Restaurants Bazar Végétarien, cuisine 100 % végétale à Lomé : "
        "carte interactive avec filtres et recherche, panier et commande via WhatsApp, "
        "réservation de table en ligne, simulateur de devis traiteur, supérette de produits "
        "locaux, localisation Google Maps et référencement local (Schema.org)."
    ),
    "image_principale": "portfolio/bazar-vegetarien.jpg",
    "technologies": "HTML5, Tailwind CSS, JavaScript, Node.js, API REST, WhatsApp, Google Maps, Schema.org",
    # Démo servie par le site lui-même (frontend/public/projets/bazar-vegetarien/)
    "lien_projet": "https://optinet-sarlu.ginolux.com/projets/bazar-vegetarien/",
    "date_realisation": date(2026, 11, 7),
    "ordre_affichage": 12,
    "est_actif": True,
}


def copier_image(chemin):
    """Copie l'image dans le dossier media, sans écraser un fichier existant."""
    source = SEED_MEDIA / chemin
    if source.exists() and not default_storage.exists(chemin):
        with source.open("rb") as fichier:
            default_storage.save(chemin, File(fichier))


def ajouter_projet(apps, schema_editor):
    Categorie = apps.get_model("OPTINET", "Categorie")
    Portfolio = apps.get_model("OPTINET", "Portfolio")

    categorie = Categorie.objects.filter(nom=CATEGORIE).first() or Categorie.objects.create(nom=CATEGORIE)
    copier_image(PROJET["image_principale"])
    valeurs = {cle: valeur for cle, valeur in PROJET.items() if cle != "titre"}
    Portfolio.objects.update_or_create(
        titre=PROJET["titre"],
        defaults={**valeurs, "categorie": categorie},
    )


def retirer_projet(apps, schema_editor):
    Portfolio = apps.get_model("OPTINET", "Portfolio")
    Portfolio.objects.filter(titre=PROJET["titre"]).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("OPTINET", "0031_alter_actualite_categorie_alter_actualite_service"),
    ]

    operations = [
        migrations.RunPython(ajouter_projet, reverse_code=retirer_projet),
    ]
