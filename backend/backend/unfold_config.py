"""Thème Unfold de l'administration Django, aux couleurs d'OPTINET."""
from django.templatetags.static import static
from django.urls import reverse_lazy


def _nav(title, icon, url_name):
    return {"title": title, "icon": icon, "link": reverse_lazy(url_name)}


UNFOLD = {
    "SITE_TITLE": "OPTINET Administration",
    "SITE_HEADER": "OPTINET",
    "SITE_SUBHEADER": "Administration technique",
    "SITE_URL": "https://optinet.ginolux.com/",
    "SITE_SYMBOL": "hub",
    "SITE_LOGO": lambda request: static("optinet/optinet-logo.png"),
    "SITE_FAVICONS": [
        {
            "rel": "icon",
            "sizes": "32x32",
            "type": "image/png",
            "href": lambda request: static("optinet/optinet-logo.png"),
        },
    ],
    "DASHBOARD_CALLBACK": "OPTINET.dashboard.dashboard_callback",
    "SHOW_HISTORY": True,
    "SHOW_VIEW_ON_SITE": True,
    "BORDER_RADIUS": "8px",
    # Bleu-cyan du logo OPTINET
    "COLORS": {
        "primary": {
            "50": "oklch(97.5% .02 220)",
            "100": "oklch(94.5% .045 220)",
            "200": "oklch(89% .085 220)",
            "300": "oklch(82% .12 220)",
            "400": "oklch(73% .15 225)",
            "500": "oklch(64% .16 235)",
            "600": "oklch(56% .17 245)",
            "700": "oklch(49% .16 250)",
            "800": "oklch(42% .14 252)",
            "900": "oklch(36% .11 254)",
            "950": "oklch(27% .08 256)",
        },
    },
    "SIDEBAR": {
        "show_search": True,
        "show_all_applications": False,
        "navigation": [
            {"title": "Activité", "separator": False, "items": [
                _nav("Tableau de bord", "dashboard", "admin:index"),
                _nav("Messages clients", "mail", "admin:OPTINET_message_changelist"),
                _nav("Commandes", "shopping_cart", "admin:OPTINET_commande_changelist"),
                _nav("Dons Mobile Money", "volunteer_activism", "admin:OPTINET_donmobilemoney_changelist"),
            ]},
            {"title": "Boutique", "separator": True, "items": [
                _nav("Articles", "inventory_2", "admin:OPTINET_produit_changelist"),
                _nav("Catégories d'articles", "category", "admin:OPTINET_categorieproduit_changelist"),
            ]},
            {"title": "Contenus", "separator": True, "items": [
                _nav("Journal / Actualités", "newspaper", "admin:OPTINET_actualite_changelist"),
                _nav("Portfolio", "work", "admin:OPTINET_portfolio_changelist"),
                _nav("Galerie photos", "photo_library", "admin:OPTINET_photo_changelist"),
                _nav("Catégories", "label", "admin:OPTINET_categorie_changelist"),
            ]},
            {"title": "Comptes", "separator": True, "items": [
                _nav("Utilisateurs", "person", "admin:OPTINET_user_changelist"),
                _nav("Groupes", "group", "admin:auth_group_changelist"),
            ]},
        ],
    },
}
