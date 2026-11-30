"""Données réelles affichées sur l'accueil de l'administration Django."""
import json
from datetime import timedelta

from django.db.models import Count, Sum
from django.urls import reverse
from django.utils import timezone
from django.utils.html import format_html

from .models import Actualite, Commande, Message, PageVue, Produit, VisiteurJour


def dashboard_callback(request, context):
    today = timezone.localdate()
    start = today - timedelta(days=6)

    messages_non_lus = Message.objects.filter(statut="non_lu").count()
    commandes_nouvelles = Commande.objects.filter(statut="nouvelle").count()
    visiteurs_auj = VisiteurJour.objects.filter(date=today).count()
    visiteurs_7j = VisiteurJour.objects.filter(date__gte=start).count()
    vues_7j = PageVue.objects.filter(date__gte=start).aggregate(t=Sum("count"))["t"] or 0

    context["kpis"] = [
        {"title": "Messages non lus", "value": messages_non_lus, "icon": "mail",
         "footer": f"sur {Message.objects.count()} messages",
         "href": reverse("admin:OPTINET_message_changelist") + "?statut__exact=non_lu"},
        {"title": "Commandes à traiter", "value": commandes_nouvelles, "icon": "shopping_cart",
         "footer": f"sur {Commande.objects.count()} commandes",
         "href": reverse("admin:OPTINET_commande_changelist") + "?statut__exact=nouvelle"},
        {"title": "Visiteurs aujourd'hui", "value": visiteurs_auj, "icon": "group",
         "footer": f"{visiteurs_7j} visiteurs uniques sur 7 jours", "href": None},
        {"title": "Pages vues (7 jours)", "value": vues_7j, "icon": "visibility",
         "footer": f"{Produit.objects.filter(est_actif=True).count()} articles en ligne, "
                   f"{Actualite.objects.filter(est_publie=True).count()} actualités publiées",
         "href": None},
    ]

    # Visiteurs uniques par jour (7 derniers jours)
    par_jour = dict(
        VisiteurJour.objects.filter(date__gte=start)
        .values_list("date").annotate(n=Count("id"))
    )
    jours = [start + timedelta(days=i) for i in range(7)]
    context["chart_visites"] = json.dumps({
        "labels": [j.strftime("%d/%m") for j in jours],
        "datasets": [{
            "label": "Visiteurs uniques",
            "data": [par_jour.get(j, 0) for j in jours],
            "maxBarThickness": 44,
            "borderRadius": 6,
        }],
    })

    statut_label = dict(Message.STATUT_CHOICES)
    context["table_messages"] = {
        "headers": ["Nom", "Sujet", "Statut", "Reçu le"],
        "rows": [
            [
                format_html('<a class="text-primary-600 font-medium" href="{}">{}</a>',
                            reverse("admin:OPTINET_message_change", args=[m.pk]), m.nom),
                m.sujet,
                statut_label.get(m.statut, m.statut),
                timezone.localtime(m.date_creation).strftime("%d/%m/%Y %H:%M"),
            ]
            for m in Message.objects.order_by("-date_creation")[:6]
        ],
    }

    commande_label = dict(Commande.STATUT_CHOICES)
    context["table_commandes"] = {
        "headers": ["N°", "Client", "Total", "Statut"],
        "rows": [
            [
                format_html('<a class="text-primary-600 font-medium" href="{}">#{}</a>',
                            reverse("admin:OPTINET_commande_change", args=[c.pk]), c.pk),
                c.client_nom,
                c.total or "—",
                commande_label.get(c.statut, c.statut),
            ]
            for c in Commande.objects.order_by("-created_at")[:6]
        ],
    }
    return context
