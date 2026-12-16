from datetime import date
from pathlib import Path

from django.core.files import File
from django.core.files.storage import default_storage
from django.db import migrations

# Images livrées avec le code. En production, le dossier media de l'image Docker
# est masqué par celui du serveur (volume) : on y copie donc les fichiers ici.
SEED_MEDIA = Path(__file__).resolve().parent.parent / "seed_media"


CATEGORIES = [
    "Réseaux et Cybersécurité",
    "Serveurs et Infrastructure",
    "Développement Web et Plateformes",
    "Logiciels Métiers et Gestion",
]

PORTFOLIO_ITEMS = [
    {
        "categorie": "Réseaux et Cybersécurité",
        "titre": "Déploiement Fortinet 80F + FortiAPs + FortiSD-WAN",
        "description": (
            "Déploiement complet d'une architecture Secure SD-Branch : pare-feu NGFW FortiGate 80F "
            "avec inspection approfondie FortiOS, bornes Wi-Fi FortiAPs administrées via FortiCloud, "
            "FortiSD-WAN avec basculement automatique multi-liens, segmentation VLAN fine, filtrage SSL, "
            "sandboxing et optimisation des flux VoIP, SaaS et VPN."
        ),
        "image_principale": "portfolio/fortinet-sdwan.jpg",
        "technologies": "FortiGate 80F, FortiOS, FortiAP, FortiCloud, FortiSD-WAN, VLAN, VPN",
        "lien_projet": "https://optinet-sarlu.ginolux.com/journal/1",
        "date_realisation": date(2026, 7, 8),
        "ordre_affichage": 1,
        "est_actif": True,
    },
    {
        "categorie": "Serveurs et Infrastructure",
        "titre": "Déploiement et Migration d'une Infrastructure Nouvelle Génération",
        "description": (
            "Déploiement, migration des services et des données, et mise en production d'une infrastructure "
            "informatique d'entreprise sans interruption d'activité. Coordination des tests de bascule, "
            "continuité de service, sécurisation des flux et accompagnement des équipes."
        ),
        "image_principale": "portfolio/migration-infra-nextgen.jpeg",
        "technologies": "Serveurs, Switches Cisco, Pare-feu, Migration Production, Haute Disponibilité",
        "lien_projet": "https://optinet-sarlu.ginolux.com/journal/9",
        "date_realisation": date(2026, 7, 9),
        "ordre_affichage": 2,
        "est_actif": True,
    },
    {
        "categorie": "Serveurs et Infrastructure",
        "titre": "Architecture Windows Server 2019 d'Entreprise",
        "description": (
            "Configuration complète d'un environnement serveur Windows Server 2019 : déploiement "
            "Active Directory, gestion centralisée des identités et des accès, stratégies de groupe (GPO), "
            "politiques de sauvegarde et transition maîtrisée sans perturber les opérations."
        ),
        "image_principale": "portfolio/windows-server-2019.jpeg",
        "technologies": "Windows Server 2019, Active Directory, GPO, Sécurité Serveur, Sauvegarde",
        "lien_projet": "https://optinet-sarlu.ginolux.com/journal/3",
        "date_realisation": date(2026, 7, 9),
        "ordre_affichage": 3,
        "est_actif": True,
    },
    {
        "categorie": "Réseaux et Cybersécurité",
        "titre": "Infrastructure Réseau et Intégration Matérielle d'Entreprise",
        "description": (
            "Conception et intégration physique d'une infrastructure complète pour accompagner la "
            "transformation digitale : baies et racks informatiques, serveurs, switches Cisco, routeur "
            "et pare-feu professionnel avec câblage structuré."
        ),
        "image_principale": "portfolio/infra-transformation-digitale.jpeg",
        "technologies": "Switches Cisco, Routeurs, Racks et Baies, Câblage Structuré, Pare-feu",
        "lien_projet": "https://optinet-sarlu.ginolux.com/journal/2",
        "date_realisation": date(2026, 7, 9),
        "ordre_affichage": 4,
        "est_actif": True,
    },
    {
        "categorie": "Logiciels Métiers et Gestion",
        "titre": "SGP-Pharma — Système de Gestion de Pharmacie",
        "description": (
            "Logiciel métier pour officines fonctionnant en local sans dépendre d'Internet avec "
            "synchronisation Cloud différée : caisse et douchette code-barres, gestion du stock par lots "
            "et alertes de péremption, commandes fournisseurs, actes/laboratoire et tiers payant INAM/CNSS."
        ),
        "image_principale": "portfolio/sgp-pharma.png",
        "technologies": "React, FastAPI, Python, MongoDB, PyInstaller, Offline-First",
        "lien_projet": "https://optinet-sarlu.ginolux.com/sgp-pharma",
        "date_realisation": date(2026, 12, 11),
        "ordre_affichage": 5,
        "est_actif": True,
    },
    {
        "categorie": "Développement Web et Plateformes",
        "titre": "OPTI-WEB — Site Web Officiel et Boutique OPTINET SARL U",
        "description": (
            "Plateforme web officielle trilingue (FR/EN/ZH) combinant vitrine institutionnelle, boutique "
            "e-commerce avec panier et commande WhatsApp/PayGate, Le Journal d'interventions terrain, "
            "espace d'administration hiérarchique (JWT) et moteur analytique de visites."
        ),
        "image_principale": "portfolio/Image_preview_OPTINET.png",
        "technologies": "React 19, Vite, Django 5, Django REST Framework, JWT, PostgreSQL, Docker",
        "lien_projet": "https://optinet-sarlu.ginolux.com",
        "date_realisation": date(2026, 12, 8),
        "ordre_affichage": 6,
        "est_actif": True,
    },
    {
        "categorie": "Développement Web et Plateformes",
        "titre": "OPTIPUB — Plateforme de Publication Multi-Réseaux",
        "description": (
            "Studio de communication centralisé permettant de créer, programmer (CRON) et publier "
            "simultanément vers Facebook, Instagram, LinkedIn, X (Twitter), YouTube et Le Journal OPTINET "
            "avec connexion OAuth 2.0 automatisée et chiffrement des jetons."
        ),
        "image_principale": "portfolio/optipub-preview.png",
        "technologies": "Node.js, Express, MongoDB, OAuth 2.0, JWT, Node-Cron",
        "lien_projet": None,
        "date_realisation": date(2026, 11, 21),
        "ordre_affichage": 7,
        "est_actif": True,
    },
    {
        "categorie": "Logiciels Métiers et Gestion",
        "titre": "Stockly — Gestion Commerciale et Grand Magasin",
        "description": (
            "Application complète de gestion commerciale multi-boutiques pour PME : catalogue produits, "
            "ventes et ventes fractionnées, suivi des dettes et versements des boutiques, tableaux de bord "
            "de rentabilité et exports automatisés PDF (ReportLab) et Excel."
        ),
        "image_principale": "portfolio/stockly-preview.png",
        "technologies": "React 19, TailwindCSS, FastAPI, Motor, MongoDB, ReportLab",
        "lien_projet": None,
        "date_realisation": date(2026, 12, 10),
        "ordre_affichage": 8,
        "est_actif": True,
    },
    {
        "categorie": "Logiciels Métiers et Gestion",
        "titre": "La Marmite du Kloto — Gestion Bar-Restaurant",
        "description": (
            "Application métier de gestion pour bar-restaurant : plan de 30 tables, catalogue complet "
            "de boissons et plats, prise de commandes, affectation et suivi des livreurs, caisse et "
            "suivi journalier des ventes."
        ),
        "image_principale": "portfolio/marmite-kloto.jpg",
        "technologies": "Django REST Framework, React, Vite, SQLite",
        "lien_projet": None,
        "date_realisation": date(2026, 7, 27),
        "ordre_affichage": 9,
        "est_actif": True,
    },
    {
        "categorie": "Logiciels Métiers et Gestion",
        "titre": "BUS-MENU — Gestion de Flotte et Restauration à Bord",
        "description": (
            "Solution multi-terminaux (desktop, serveur Wi-Fi local et client mobile Android) pour la "
            "gestion des trajets, chauffeurs, menus de restauration à bord, synchronisation d'images "
            "et édition de rapports commerciaux."
        ),
        "image_principale": "portfolio/bus-menu-preview.png",
        "technologies": "FastAPI, React, MongoDB, Android, Uvicorn, Python",
        "lien_projet": None,
        "date_realisation": date(2026, 6, 27),
        "ordre_affichage": 10,
        "est_actif": True,
    },
    {
        "categorie": "Logiciels Métiers et Gestion",
        "titre": "Stockly IT — Gestion de Parc et Stock Matériel IT",
        "description": (
            "Application interne dédiée à l'inventaire et la traçabilité du matériel informatique et "
            "réseau : suivi des entrées/sorties de stock, valorisation du parc et reporting."
        ),
        "image_principale": "portfolio/stockly-it-preview.png",
        "technologies": "React, Craco, FastAPI, Python, MongoDB",
        "lien_projet": None,
        "date_realisation": date(2026, 4, 8),
        "ordre_affichage": 11,
        "est_actif": True,
    },
]


def copier_image(chemin):
    """Copie l'image dans le dossier media, sans écraser un fichier existant."""
    source = SEED_MEDIA / chemin
    if source.exists() and not default_storage.exists(chemin):
        with source.open("rb") as fichier:
            default_storage.save(chemin, File(fichier))


def seed_portfolio(apps, schema_editor):
    Categorie = apps.get_model("OPTINET", "Categorie")
    Portfolio = apps.get_model("OPTINET", "Portfolio")

    # Nettoyer les entrées de test factices
    Portfolio.objects.filter(titre__iregex=r"^(test|thoma|r{3,}|d{3,})$").delete()
    Categorie.objects.filter(nom__iregex=r"^(ggg|test|r{3,}|d{3,})$").delete()

    cat_map = {}
    for nom in CATEGORIES:
        cat, _ = Categorie.objects.get_or_create(nom=nom)
        cat_map[nom] = cat

    for item in PORTFOLIO_ITEMS:
        copier_image(item["image_principale"])
        Portfolio.objects.update_or_create(
            titre=item["titre"],
            defaults={
                "categorie": cat_map[item["categorie"]],
                "description": item["description"],
                "image_principale": item["image_principale"],
                "technologies": item["technologies"],
                "lien_projet": item["lien_projet"],
                "date_realisation": item["date_realisation"],
                "ordre_affichage": item["ordre_affichage"],
                "est_actif": item["est_actif"],
            },
        )


def unseed_portfolio(apps, schema_editor):
    Portfolio = apps.get_model("OPTINET", "Portfolio")
    titles = [item["titre"] for item in PORTFOLIO_ITEMS]
    Portfolio.objects.filter(titre__in=titles).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("OPTINET", "0029_don_mobile_money"),
    ]

    operations = [
        migrations.RunPython(seed_portfolio, reverse_code=unseed_portfolio),
    ]
