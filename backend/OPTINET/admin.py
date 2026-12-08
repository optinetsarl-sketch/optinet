from django.contrib import admin
from django.contrib.auth.admin import GroupAdmin as BaseGroupAdmin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import Group
from django.utils.html import format_html
from unfold.admin import ModelAdmin, TabularInline
from unfold.decorators import display
from unfold.forms import AdminPasswordChangeForm, UserChangeForm, UserCreationForm

from .models import (
    Actualite, Categorie, CategorieProduit, Commande, DonMobileMoney, LigneCommande, Message,
    Photo, PhotoActualite, PhotoProduit, Portfolio, Produit, User,
)

admin.site.site_title = "OPTINET Administration"
admin.site.site_header = "OPTINET"
admin.site.index_title = "Tableau de bord"


def _vignette(image, size=44):
    if image:
        return format_html(
            '<img src="{}" style="height:{}px;width:{}px;object-fit:cover;border-radius:8px;" />',
            image.url, size, size,
        )
    return "—"


# ── Comptes ──────────────────────────────────────────────────────────────

admin.site.unregister(Group)


@admin.register(Group)
class GroupAdmin(BaseGroupAdmin, ModelAdmin):
    pass


@admin.register(User)
class UserAdmin(BaseUserAdmin, ModelAdmin):
    # Formulaires Unfold : le mot de passe est géré proprement (jamais affiché ni édité en clair)
    form = UserChangeForm
    add_form = UserCreationForm
    change_password_form = AdminPasswordChangeForm

    ordering = ("email",)
    list_display = ("email", "nom_complet", "role_badge", "telephone", "is_active", "is_staff", "last_login")
    list_filter = ("role", "is_staff", "is_active")
    search_fields = ("email", "first_name", "last_name", "telephone")
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Identité", {"fields": ("first_name", "last_name", "telephone", "role")}),
        ("Droits d'accès", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (None, {"classes": ("wide",), "fields": ("email", "role", "password1", "password2")}),
    )

    @display(description="Nom")
    def nom_complet(self, obj):
        return obj.get_full_name() or "—"

    @display(description="Rôle", label={
        "Directeur Général": "danger", "Secrétaire Général": "warning",
        "Chef Département": "info", "Chef Projet": "info",
        "Développeur": "success", "Utilisateur": "default",
    })
    def role_badge(self, obj):
        return obj.get_role_display()


# ── Messages & commandes ────────────────────────────────────────────────

@admin.register(Message)
class MessageAdmin(ModelAdmin):
    list_display = ("nom", "entreprise", "email", "sujet", "statut_badge", "date_creation")
    list_filter = ("statut", "date_creation")
    search_fields = ("nom", "entreprise", "email", "sujet", "contenu")
    date_hierarchy = "date_creation"
    readonly_fields = ("date_creation",)

    @display(description="Statut", label={
        "Non lu": "danger", "En attente": "warning", "Lu": "success",
    })
    def statut_badge(self, obj):
        return obj.get_statut_display()


class LigneCommandeInline(TabularInline):
    model = LigneCommande
    extra = 0
    fields = ("nom", "prix", "quantite", "produit")


@admin.register(Commande)
class CommandeAdmin(ModelAdmin):
    list_display = ("id", "client_nom", "client_telephone", "nb_articles", "total", "mode_paiement", "statut", "created_at")
    list_filter = ("statut", "mode_paiement", "created_at")
    list_editable = ("statut",)
    search_fields = ("client_nom", "client_telephone", "client_ville")
    date_hierarchy = "created_at"
    inlines = [LigneCommandeInline]
    readonly_fields = ("created_at",)
    fields = ("client_nom", "client_telephone", "client_adresse", "client_ville",
              "note", "mode_paiement", "total", "statut", "created_at")

    @display(description="Articles")
    def nb_articles(self, obj):
        return obj.nb_articles


@admin.register(DonMobileMoney)
class DonMobileMoneyAdmin(ModelAdmin):
    list_display = ("identifiant", "montant", "statut", "verifie", "moyen_paiement",
                    "telephone_payeur", "donateur_nom", "created_at")
    list_filter = ("statut", "verifie", "moyen_paiement", "campagne", "created_at")
    search_fields = ("identifiant", "tx_reference", "reference_paiement", "telephone_payeur",
                     "donateur_nom", "donateur_telephone")
    date_hierarchy = "created_at"
    readonly_fields = ("identifiant", "campagne", "montant", "statut", "verifie", "tx_reference",
                       "reference_paiement", "moyen_paiement", "telephone_payeur", "montant_recu",
                       "paye_le", "created_at")
    fields = ("identifiant", "campagne", "montant", "donateur_nom", "donateur_telephone", "statut",
              "verifie", "montant_recu", "moyen_paiement", "telephone_payeur", "tx_reference",
              "reference_paiement", "paye_le", "created_at")
    actions = ["verifier_aupres_de_paygate"]

    @admin.action(description="Vérifier auprès de PayGate")
    def verifier_aupres_de_paygate(self, request, queryset):
        from . import paygate
        from .views import verifier_don_aupres_de_paygate
        if not paygate.peut_verifier():
            self.message_user(request, "Clé API PayGate absente : vérification impossible.", level="error")
            return
        reponses = 0
        for don in queryset:
            if verifier_don_aupres_de_paygate(don):
                reponses += 1
            don.save()
        self.message_user(request, f"PayGate a répondu pour {reponses} don(s) sur {queryset.count()}.")


# ── Boutique ─────────────────────────────────────────────────────────────

class PhotoProduitInline(TabularInline):
    model = PhotoProduit
    extra = 1
    fields = ("apercu", "image", "est_principale", "ordre")
    readonly_fields = ("apercu",)

    @display(description="Aperçu")
    def apercu(self, obj):
        return _vignette(obj.image if obj else None, 60)


@admin.register(Produit)
class ProduitAdmin(ModelAdmin):
    list_display = ("apercu", "nom", "categorie", "prix", "quantite_disponible", "nb_photos", "est_actif", "created_at")
    list_display_links = ("apercu", "nom")
    list_filter = ("categorie", "est_actif", "created_at")
    list_editable = ("est_actif",)
    search_fields = ("nom", "description")
    inlines = [PhotoProduitInline]
    fields = ("nom", "categorie", "prix", "quantite_disponible", "description", "caracteristiques", "est_actif", "ordre")

    @display(description="Photo")
    def apercu(self, obj):
        photo = obj.photo_principale
        return _vignette(photo.image if photo else None)

    @display(description="Photos")
    def nb_photos(self, obj):
        return obj.photos.count()


@admin.register(CategorieProduit)
class CategorieProduitAdmin(ModelAdmin):
    list_display = ("nom", "slug", "ordre", "nb_produits")
    search_fields = ("nom",)
    prepopulated_fields = {"slug": ("nom",)}

    @display(description="Articles")
    def nb_produits(self, obj):
        return obj.produits.count()


# ── Contenus ─────────────────────────────────────────────────────────────

class PhotoActualiteInline(TabularInline):
    model = PhotoActualite
    extra = 1
    fields = ("apercu", "image", "est_principale", "ordre")
    readonly_fields = ("apercu",)

    @display(description="Aperçu")
    def apercu(self, obj):
        return _vignette(obj.image if obj else None, 60)


@admin.register(Actualite)
class ActualiteAdmin(ModelAdmin):
    list_display = ("apercu", "titre", "categorie", "service", "a_video", "est_publie", "date_publication")
    list_display_links = ("apercu", "titre")
    list_filter = ("categorie", "service", "est_publie", "date_publication")
    list_editable = ("est_publie",)
    search_fields = ("titre", "contenu")
    date_hierarchy = "date_publication"
    inlines = [PhotoActualiteInline]
    fields = ("titre", "categorie", "service", "date_publication", "contenu", "video_url", "est_publie")

    @display(description="Photo")
    def apercu(self, obj):
        photo = obj.photo_principale
        return _vignette(photo.image if photo else None)

    @display(description="Vidéo", boolean=True)
    def a_video(self, obj):
        return bool(obj.video_url)


@admin.register(Categorie)
class CategorieAdmin(ModelAdmin):
    list_display = ("nom",)
    search_fields = ("nom",)


@admin.register(Portfolio)
class PortfolioAdmin(ModelAdmin):
    list_display = ("titre", "est_actif", "created_at")
    list_filter = ("est_actif", "created_at")
    list_editable = ("est_actif",)
    search_fields = ("titre",)


@admin.register(Photo)
class PhotoAdmin(ModelAdmin):
    list_display = ("titre", "est_actif", "created_at")
    list_filter = ("est_actif", "created_at")
    list_editable = ("est_actif",)
    search_fields = ("titre",)
