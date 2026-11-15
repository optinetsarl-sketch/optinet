from django.db import migrations, models


class Migration(migrations.Migration):
    """Ajoute la catégorie « Noël en brousse » au Journal (photos de la campagne)."""

    dependencies = [
        ("OPTINET", "0027_sync_atlas_data"),
    ]

    operations = [
        migrations.AlterField(
            model_name="actualite",
            name="categorie",
            field=models.CharField(
                choices=[
                    ("intervention", "Intervention terrain"),
                    ("realisation", "Réalisation"),
                    ("actualite", "Actualité"),
                    ("annonce", "Annonce & Info"),
                    ("noel", "Noël en brousse"),
                ],
                default="intervention",
                max_length=20,
            ),
        ),
    ]
