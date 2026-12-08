from rest_framework import generics
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from .models import Photo, User, Message, Categorie, Portfolio
from .serializers import PhotoSerializer, RegisterSerializer, UserSerializer
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .serializers import MessageSerializer,CategorieSerializer,PortfolioSerializer,MessageSerializer
from .models import Contact, Produit, PhotoProduit, Actualite, PhotoActualite
from .models import CategorieProduit, Commande, LigneCommande
from .models import VisiteurJour, PageVue, DimensionJour, VisiteLive
from .serializers import ContactSerializer
from .serializers import ProduitListSerializer, ProduitDetailSerializer, PhotoProduitSerializer
from .serializers import ActualiteListSerializer, ActualiteDetailSerializer, PhotoActualiteSerializer
from .serializers import CategorieProduitSerializer, CommandeSerializer
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.exceptions import PermissionDenied
from .permissions import EstAdmin, LectureConnecteEcritureAdmin
import json
import logging
import secrets
from urllib.parse import urlencode, urlparse
from django.conf import settings
from django.utils import timezone
from rest_framework.throttling import AnonRateThrottle
from . import paygate
from .models import DonMobileMoney

logger = logging.getLogger(__name__)

# User
# Les comptes ne sont créés que par un administrateur (plus d'inscription publique).
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [EstAdmin]

class UserCreateView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [EstAdmin]

class UserDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [LectureConnecteEcritureAdmin]

    def perform_update(self, serializer):
        if serializer.instance.pk == self.request.user.pk and serializer.validated_data.get("is_active") is False:
            raise PermissionDenied("Vous ne pouvez pas désactiver votre propre compte.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.pk == self.request.user.pk:
            raise PermissionDenied("Vous ne pouvez pas supprimer votre propre compte.")
        instance.delete()

class UserToggleStatusView(APIView):
    permission_classes = [EstAdmin]

    def post(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)
        self.check_object_permissions(request, user)
        if user.pk == request.user.pk:
            raise PermissionDenied("Vous ne pouvez pas désactiver votre propre compte.")
        user.is_active = not user.is_active
        user.save()
        return Response({"id": user.id, "is_active": user.is_active}, status=status.HTTP_200_OK)

# Duplicate UserDetailView and UserToggleStatusView removed

class UserListView(generics.ListAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

# Message

class MessageListView(generics.ListAPIView):
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Message.objects.all().order_by("-date_creation")
class MessageCreateView(generics.CreateAPIView):
    queryset = Message.objects.all()
    serializer_class = MessageSerializer
    permission_classes = [AllowAny]

    def perform_create(self, serializer):
        instance = serializer.save()
        # Envoi des emails en mode non-bloquant
        try:
            self._send_emails(instance)
        except Exception:
            # Ne jamais bloquer la sauvegarde si l'email échoue
            import logging
            logging.getLogger(__name__).exception(
                "Erreur lors de l'envoi des emails pour le message #%s", instance.pk
            )

    def _send_emails(self, msg):
        from django.conf import settings
        from django.core.mail import EmailMultiAlternatives
        from django.template.loader import render_to_string
        from django.utils.timezone import localtime, now

        date_fr = localtime(now()).strftime('%d/%m/%Y à %H:%M')
        prenom = (msg.nom or '').split()[0] if msg.nom else 'Client'
        contenu_court = (msg.contenu or '')[:200]
        if len(msg.contenu or '') > 200:
            contenu_court += '...'

        destinataire_optinet = getattr(settings, 'OPTINET_EMAIL_DESTINATAIRE', 'optinetsarl@gmail.com')

        # ── 1. Email de NOTIFICATION INTERNE → équipe OPTINET ──────────────
        ctx_notif = {
            'nom': msg.nom or 'Inconnu',
            'email': msg.email,
            'entreprise': msg.entreprise or '',
            'telephone': msg.numero_de_telephone or '',
            'sujet': msg.sujet,
            'contenu': msg.contenu,
            'date': date_fr,
        }
        html_notif = render_to_string('emails/notification_optinet.html', ctx_notif)
        text_notif = (
            f"Nouveau message de : {msg.nom} <{msg.email}>\n"
            f"Sujet : {msg.sujet}\n"
            f"Téléphone : {msg.numero_de_telephone or 'N/A'}\n"
            f"Entreprise : {msg.entreprise or 'N/A'}\n\n"
            f"{msg.contenu}\n\n"
            f"Reçu le {date_fr} via le formulaire du site OPTINET."
        )
        email_notif = EmailMultiAlternatives(
            subject=f"[OPTINET] Nouveau message : {msg.sujet}",
            body=text_notif,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[destinataire_optinet],
            reply_to=[f"{msg.nom} <{msg.email}>"],
        )
        email_notif.attach_alternative(html_notif, 'text/html')
        email_notif.send(fail_silently=True)

        # ── 2. Email de RÉPONSE AUTOMATIQUE → client ──────────────────────
        ctx_auto = {
            'prenom': prenom,
            'nom': msg.nom or '',
            'sujet': msg.sujet,
            'contenu_court': contenu_court,
        }
        html_auto = render_to_string('emails/reponse_auto_client.html', ctx_auto)
        text_auto = (
            f"Bonjour {prenom},\n\n"
            f"Nous avons bien reçu votre message concernant : « {msg.sujet} ».\n\n"
            f"Notre équipe vous répondra dans un délai de 24 à 48 heures ouvrables.\n\n"
            f"--- OPTINET SARLU ---\n"
            f"Site web  : https://optinet.ginolux.com\n"
            f"WhatsApp  : https://wa.me/22890748465\n"
            f"Facebook  : https://web.facebook.com/profile.php?id=61582757837937\n"
            f"LinkedIn  : https://www.linkedin.com/company/optinet-sarlu\n"
            f"YouTube   : https://www.youtube.com/@optinetsarlu\n\n"
            f"© 2025 OPTINET SARLU — Lomé, Togo"
        )
        email_auto = EmailMultiAlternatives(
            subject="Votre message a bien été reçu — OPTINET SARLU",
            body=text_auto,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[msg.email],
            reply_to=[destinataire_optinet],
        )
        email_auto.attach_alternative(html_auto, 'text/html')
        email_auto.send(fail_silently=True)

class MessageDetailView(generics.RetrieveAPIView):
    queryset = Message.objects.all()
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated]

class MessageUpdateView(generics.UpdateAPIView):
    queryset = Message.objects.all()
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated]

class MessageDestroyView(generics.DestroyAPIView):
    queryset = Message.objects.all()
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated]

# Categorie
class CategorieListCreateView(generics.ListCreateAPIView):
    queryset = Categorie.objects.all()
    serializer_class = CategorieSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]    

class CategorieDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Categorie.objects.all()
    serializer_class = CategorieSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]    
# Portfolio
class PortfolioListCreateView(generics.ListCreateAPIView):
    queryset = Portfolio.objects.all()
    serializer_class = PortfolioSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

class PortfolioDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Portfolio.objects.all()
    serializer_class = PortfolioSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]    

class PhotoListView(generics.ListAPIView):
    queryset = Photo.objects.all().order_by("-created_at")
    serializer_class = PhotoSerializer
    permission_classes = [AllowAny]

class PhotoDetailView(generics.RetrieveAPIView):
    queryset = Photo.objects.all()
    serializer_class = PhotoSerializer
    permission_classes = [AllowAny]

class PhotoCreateView(generics.CreateAPIView):
    queryset = Photo.objects.all()
    serializer_class = PhotoSerializer
    permission_classes = [IsAuthenticated]

class PhotoUpdateView(generics.UpdateAPIView):
    queryset = Photo.objects.all()
    serializer_class = PhotoSerializer
    permission_classes = [IsAuthenticated]

class PhotoDeleteView(generics.DestroyAPIView):
    queryset = Photo.objects.all()
    serializer_class = PhotoSerializer
    permission_classes = [IsAuthenticated]    

# Carnet d'adresses : réservé à l'équipe connectée
class ContactListView(generics.ListAPIView):
    queryset = Contact.objects.all().order_by("-created_at")
    serializer_class = ContactSerializer
    permission_classes = [IsAuthenticated]

class ContactCreateView(generics.CreateAPIView):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    permission_classes = [IsAuthenticated]

class ContactDetailView(generics.RetrieveAPIView):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    permission_classes = [IsAuthenticated]

class ContactUpdateView(generics.UpdateAPIView):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    permission_classes = [IsAuthenticated]

class ContactDeleteView(generics.DestroyAPIView):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    permission_classes = [IsAuthenticated]


# ---------- Produits (boutique e-commerce) ----------

def _to_bool(value, default=True):
    if value is None:
        return default
    return str(value).strip().lower() in ("true", "1", "on", "yes", "oui")


class ProduitListView(generics.ListAPIView):
    serializer_class = ProduitListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = Produit.objects.all().select_related("categorie").prefetch_related("photos")
        cat = self.request.query_params.get("categorie")
        if cat:
            if str(cat).isdigit():
                qs = qs.filter(categorie_id=cat)
            else:
                qs = qs.filter(categorie__slug=cat)
        q = self.request.query_params.get("q")
        if q:
            qs = qs.filter(nom__icontains=q)
        return qs


class ProduitDetailView(generics.RetrieveAPIView):
    queryset = Produit.objects.all().prefetch_related("photos")
    serializer_class = ProduitDetailSerializer
    permission_classes = [AllowAny]

    def get_object(self):
        from django.shortcuts import get_object_or_404
        import uuid as _uuid
        ident = self.kwargs.get("uuid") or self.kwargs.get("pk")
        qs = self.filter_queryset(self.get_queryset())
        # UUID (URL publique) ou id entier (admin) — on accepte les deux
        try:
            _uuid.UUID(str(ident))
            obj = get_object_or_404(qs, uuid=ident)
        except (ValueError, TypeError, AttributeError):
            obj = get_object_or_404(qs, pk=ident)
        self.check_object_permissions(self.request, obj)
        return obj


def _to_int_or_none(value):
    """'' ou absent -> None ; sinon entier (>=0) ou None si invalide."""
    if value in (None, ""):
        return None
    try:
        return max(0, int(str(value).strip()))
    except (TypeError, ValueError):
        return None


def _resolve_categorie_produit(cat):
    """Accepte un id numérique ou un slug, renvoie l'instance ou None."""
    if not cat:
        return None
    try:
        if str(cat).isdigit():
            return CategorieProduit.objects.filter(pk=cat).first()
        return CategorieProduit.objects.filter(slug=cat).first()
    except (TypeError, ValueError):
        return None


class ProduitCreateView(APIView):
    """Créer un produit avec plusieurs photos (multipart: champ 'images' répété)."""
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        data = request.data
        produit = Produit.objects.create(
            nom=data.get("nom") or data.get("titre") or "Produit",
            categorie=_resolve_categorie_produit(data.get("categorie")),
            description=data.get("description", "") or "",
            prix=data.get("prix", "") or "",
            quantite_disponible=_to_int_or_none(data.get("quantite_disponible")),
            caracteristiques=data.get("caracteristiques", "") or "",
            est_actif=_to_bool(data.get("est_actif"), default=True),
        )
        images = request.FILES.getlist("images") or request.FILES.getlist("image_principale")
        for i, img in enumerate(images):
            PhotoProduit.objects.create(produit=produit, image=img, est_principale=(i == 0), ordre=i)
        return Response(
            ProduitDetailSerializer(produit, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class ProduitUpdateView(APIView):
    """Modifier les champs texte d'un produit (nom, prix, description, specs, actif)."""
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def patch(self, request, pk):
        try:
            produit = Produit.objects.get(pk=pk)
        except Produit.DoesNotExist:
            return Response({"detail": "Produit introuvable."}, status=404)
        data = request.data
        for field in ("nom", "description", "prix", "caracteristiques"):
            if field in data:
                setattr(produit, field, data.get(field) or "")
        if "categorie" in data:
            produit.categorie = _resolve_categorie_produit(data.get("categorie"))
        if "quantite_disponible" in data:
            produit.quantite_disponible = _to_int_or_none(data.get("quantite_disponible"))
        if "est_actif" in data:
            produit.est_actif = _to_bool(data.get("est_actif"))
        if "ordre" in data:
            try:
                produit.ordre = int(data.get("ordre"))
            except (TypeError, ValueError):
                pass
        produit.save()
        # nouvelles photos éventuelles
        for i, img in enumerate(request.FILES.getlist("images")):
            has_main = produit.photos.filter(est_principale=True).exists()
            PhotoProduit.objects.create(produit=produit, image=img, est_principale=(not has_main and i == 0), ordre=produit.photos.count() + i)
        return Response(ProduitDetailSerializer(produit, context={"request": request}).data)


class ProduitDeleteView(generics.DestroyAPIView):
    queryset = Produit.objects.all()
    serializer_class = ProduitDetailSerializer
    permission_classes = [IsAuthenticated]


class PhotoProduitCreateView(APIView):
    """Ajouter une photo à un produit existant."""
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, pk):
        try:
            produit = Produit.objects.get(pk=pk)
        except Produit.DoesNotExist:
            return Response({"detail": "Produit introuvable."}, status=404)
        img = request.FILES.get("image")
        if not img:
            return Response({"detail": "Aucune image fournie."}, status=400)
        has_main = produit.photos.filter(est_principale=True).exists()
        photo = PhotoProduit.objects.create(
            produit=produit, image=img,
            est_principale=_to_bool(request.data.get("est_principale"), default=not has_main),
            ordre=produit.photos.count(),
        )
        return Response(PhotoProduitSerializer(photo, context={"request": request}).data, status=201)


class PhotoProduitDeleteView(generics.DestroyAPIView):
    queryset = PhotoProduit.objects.all()
    serializer_class = PhotoProduitSerializer
    permission_classes = [IsAuthenticated]


# ---------- Actualités (Le Journal) ----------

class ActualiteListView(generics.ListAPIView):
    serializer_class = ActualiteListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = Actualite.objects.all().prefetch_related("photos")
        cat = self.request.query_params.get("categorie")
        if cat:
            qs = qs.filter(categorie=cat)
        service = self.request.query_params.get("service")
        if service:
            qs = qs.filter(service=service)
        return qs


class ActualiteDetailView(generics.RetrieveAPIView):
    queryset = Actualite.objects.all().prefetch_related("photos")
    serializer_class = ActualiteDetailSerializer
    permission_classes = [AllowAny]


class ActualiteCreateView(APIView):
    """Créer une actualité avec plusieurs photos (multipart: champ 'images' répété)."""
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        data = request.data
        actu = Actualite.objects.create(
            titre=data.get("titre") or "Actualité",
            contenu=data.get("contenu", "") or "",
            categorie=data.get("categorie") or "intervention",
            service=(data.get("service") or "") or None,
            video_url=data.get("video_url", "") or "",
            est_publie=_to_bool(data.get("est_publie"), default=True),
        )
        images = request.FILES.getlist("images") or request.FILES.getlist("image_principale")
        for i, img in enumerate(images):
            PhotoActualite.objects.create(actualite=actu, image=img, est_principale=(i == 0), ordre=i)
        return Response(
            ActualiteDetailSerializer(actu, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class ActualiteUpdateView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def patch(self, request, pk):
        try:
            actu = Actualite.objects.get(pk=pk)
        except Actualite.DoesNotExist:
            return Response({"detail": "Actualité introuvable."}, status=404)
        data = request.data
        for field in ("titre", "contenu", "categorie", "video_url"):
            if field in data:
                setattr(actu, field, data.get(field) or "")
        if "service" in data:
            actu.service = (data.get("service") or "") or None
        if "est_publie" in data:
            actu.est_publie = _to_bool(data.get("est_publie"))
        actu.save()
        for i, img in enumerate(request.FILES.getlist("images")):
            has_main = actu.photos.filter(est_principale=True).exists()
            PhotoActualite.objects.create(actualite=actu, image=img, est_principale=(not has_main and i == 0), ordre=actu.photos.count() + i)
        return Response(ActualiteDetailSerializer(actu, context={"request": request}).data)


class ActualiteDeleteView(generics.DestroyAPIView):
    queryset = Actualite.objects.all()
    serializer_class = ActualiteDetailSerializer
    permission_classes = [IsAuthenticated]


class PhotoActualiteCreateView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, pk):
        try:
            actu = Actualite.objects.get(pk=pk)
        except Actualite.DoesNotExist:
            return Response({"detail": "Actualité introuvable."}, status=404)
        img = request.FILES.get("image")
        if not img:
            return Response({"detail": "Aucune image fournie."}, status=400)
        has_main = actu.photos.filter(est_principale=True).exists()
        photo = PhotoActualite.objects.create(
            actualite=actu, image=img,
            est_principale=_to_bool(request.data.get("est_principale"), default=not has_main),
            ordre=actu.photos.count(),
        )
        return Response(PhotoActualiteSerializer(photo, context={"request": request}).data, status=201)


class PhotoActualiteDeleteView(generics.DestroyAPIView):
    queryset = PhotoActualite.objects.all()
    serializer_class = PhotoActualiteSerializer
    permission_classes = [IsAuthenticated]


# ---------- Catégories & Commandes (boutique) ----------

class CategorieProduitListView(generics.ListAPIView):
    queryset = CategorieProduit.objects.all()
    serializer_class = CategorieProduitSerializer
    permission_classes = [AllowAny]


class CommandeCreateView(APIView):
    """Passer une commande (invité — pas de compte)."""
    permission_classes = [AllowAny]

    def post(self, request):
        data = request.data
        items = data.get("items") or []
        if not items:
            return Response({"detail": "Le panier est vide."}, status=400)
        if not data.get("client_nom") or not data.get("client_telephone"):
            return Response({"detail": "Le nom et le téléphone sont requis."}, status=400)
        commande = Commande.objects.create(
            client_nom=data.get("client_nom", ""),
            client_telephone=data.get("client_telephone", ""),
            client_adresse=data.get("client_adresse", "") or "",
            client_ville=data.get("client_ville", "") or "",
            note=data.get("note", "") or "",
            mode_paiement=data.get("mode_paiement") or "cod",
            total=data.get("total", "") or "",
        )
        for it in items:
            prod = None
            pid = it.get("produit") or it.get("produit_id") or it.get("id")
            if pid:
                prod = Produit.objects.filter(pk=pid).first()
            try:
                qte = int(it.get("quantite") or 1)
            except (TypeError, ValueError):
                qte = 1
            LigneCommande.objects.create(
                commande=commande,
                produit=prod,
                nom=it.get("nom") or (prod.nom if prod else "Article"),
                prix=it.get("prix", "") or "",
                quantite=max(1, qte),
            )
        return Response(CommandeSerializer(commande).data, status=status.HTTP_201_CREATED)


class CommandeListView(generics.ListAPIView):
    queryset = Commande.objects.all().prefetch_related("lignes")
    serializer_class = CommandeSerializer
    permission_classes = [IsAuthenticated]


class CommandeDetailView(generics.RetrieveAPIView):
    queryset = Commande.objects.all().prefetch_related("lignes")
    serializer_class = CommandeSerializer
    permission_classes = [IsAuthenticated]


class CommandeUpdateView(generics.UpdateAPIView):
    queryset = Commande.objects.all()
    serializer_class = CommandeSerializer
    permission_classes = [IsAuthenticated]

# ---------- Statistiques de visite (compteur intégré) ----------

_BOT_MARKERS = ("bot", "crawler", "spider", "curl", "wget", "python-requests",
                "httpclient", "headless", "lighthouse", "uptime", "monitor")

# domaines connus -> nom lisible de la source
_SOURCES_CONNUES = {
    "facebook": "Facebook", "instagram": "Instagram", "google": "Google",
    "linkedin": "LinkedIn", "lnkd.in": "LinkedIn", "twitter": "X (Twitter)",
    "t.co": "X (Twitter)", "x.com": "X (Twitter)", "whatsapp": "WhatsApp",
    "youtube": "YouTube", "bing": "Bing", "duckduckgo": "DuckDuckGo",
    "yahoo": "Yahoo", "tiktok": "TikTok",
}


def _nom_source(referrer, host):
    """Domaine du referrer -> nom lisible ('Entrée directe' si vide/interne)."""
    from urllib.parse import urlparse
    if not referrer:
        return "Entrée directe"
    try:
        dom = (urlparse(referrer).hostname or "").lower()
    except ValueError:
        return "Entrée directe"
    if dom.startswith("www."):
        dom = dom[4:]
    if not dom or (host and host in dom) or dom in ("localhost", "127.0.0.1"):
        return "Entrée directe"
    for cle, nom in _SOURCES_CONNUES.items():
        if cle in dom:
            return nom
    return dom[:120]


def _appareil(ua):
    if "ipad" in ua or "tablet" in ua:
        return "Tablette"
    if "mobi" in ua or "iphone" in ua or ("android" in ua and "mobile" in ua):
        return "Mobile"
    return "Ordinateur"


def _navigateur(ua):
    if "edg/" in ua or "edga" in ua or "edgios" in ua:
        return "Edge"
    if "opr/" in ua or "opera" in ua:
        return "Opera"
    if "samsungbrowser" in ua:
        return "Samsung Internet"
    if "firefox" in ua or "fxios" in ua:
        return "Firefox"
    if "chrome/" in ua or "crios" in ua:
        return "Chrome"
    if "safari" in ua:
        return "Safari"
    return "Autre"


def _increment_dimension(date, type_, valeur):
    from django.db.models import F
    obj, created = DimensionJour.objects.get_or_create(
        date=date, type=type_, valeur=valeur, defaults={"count": 1})
    if not created:
        DimensionJour.objects.filter(pk=obj.pk).update(count=F("count") + 1)


class TrackVisiteView(APIView):
    """Signal de visite envoyé par le site public (anonyme, sans cookie)."""
    permission_classes = [AllowAny]

    def post(self, request):
        import hashlib
        from datetime import timedelta
        from django.conf import settings
        from django.db.models import F
        from django.utils import timezone as tz

        ua = (request.META.get("HTTP_USER_AGENT") or "").lower()
        if not ua or any(m in ua for m in _BOT_MARKERS):
            return Response(status=204)

        path = str(request.data.get("path") or "/")[:255].split("?")[0]
        if not path.startswith("/") or path.startswith("/admin") or path == "/login":
            return Response(status=204)

        ip = (request.META.get("HTTP_X_FORWARDED_FOR") or "").split(",")[0].strip() \
            or request.META.get("REMOTE_ADDR", "")
        today = tz.localdate()
        # hash salé + daté : anonyme, non retraçable, change chaque jour
        empreinte = hashlib.sha256(
            f"{settings.SECRET_KEY}{today}{ip}{ua}".encode()
        ).hexdigest()

        _, nouveau = VisiteurJour.objects.get_or_create(date=today, empreinte=empreinte)
        obj, created = PageVue.objects.get_or_create(date=today, path=path, defaults={"count": 1})
        if not created:
            PageVue.objects.filter(pk=obj.pk).update(count=F("count") + 1)

        # dimensions : une seule fois par visiteur et par jour
        if nouveau:
            host = (request.get_host() or "").split(":")[0].lower()
            if host.startswith("www."):
                host = host[4:]
            _increment_dimension(today, "source", _nom_source(request.data.get("referrer") or "", host))
            _increment_dimension(today, "appareil", _appareil(ua))
            _increment_dimension(today, "navigateur", _navigateur(ua))
            pays = (request.META.get("HTTP_CF_IPCOUNTRY") or "").upper()
            if len(pays) == 2 and pays not in ("XX", "T1"):
                _increment_dimension(today, "pays", pays)

        # compteur « en ce moment » : dernière activité par visiteur
        now = tz.now()
        VisiteLive.objects.update_or_create(empreinte=empreinte, defaults={"quand": now})
        VisiteLive.objects.filter(quand__lt=now - timedelta(minutes=30)).delete()

        return Response(status=204)


class StatsVisitesView(APIView):
    """Statistiques de fréquentation pour le tableau de bord admin.

    ?periode=7j | 30j (défaut) | 12m
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from datetime import timedelta
        from django.db.models import Count, Sum
        from django.utils import timezone as tz

        periode = request.query_params.get("periode") or "30j"
        today = tz.localdate()

        if periode == "7j":
            debut, mensuel = today - timedelta(days=6), False
        elif periode == "12m":
            debut, mensuel = (today.replace(day=1) - timedelta(days=334)).replace(day=1), True
        else:
            periode, debut, mensuel = "30j", today - timedelta(days=29), False

        vis_qs = VisiteurJour.objects.filter(date__gte=debut)
        vues_qs = PageVue.objects.filter(date__gte=debut)

        visiteurs = vis_qs.count()
        pages_vues = vues_qs.aggregate(t=Sum("count"))["t"] or 0

        # série temporelle (par jour, ou par mois pour 12m)
        if mensuel:
            vis_par = {}
            for r in vis_qs.values("date").annotate(n=Count("id")):
                cle = r["date"].strftime("%Y-%m")
                vis_par[cle] = vis_par.get(cle, 0) + r["n"]
            vues_par = {}
            for r in vues_qs.values("date").annotate(n=Sum("count")):
                cle = r["date"].strftime("%Y-%m")
                vues_par[cle] = vues_par.get(cle, 0) + (r["n"] or 0)
            serie, d = [], debut
            while d <= today:
                cle = d.strftime("%Y-%m")
                serie.append({"date": cle, "visiteurs": vis_par.get(cle, 0), "pages_vues": vues_par.get(cle, 0)})
                d = (d.replace(day=1) + timedelta(days=32)).replace(day=1)
        else:
            vis_par = {str(r["date"]): r["n"] for r in vis_qs.values("date").annotate(n=Count("id"))}
            vues_par = {str(r["date"]): r["n"] for r in vues_qs.values("date").annotate(n=Sum("count"))}
            nb_jours = (today - debut).days + 1
            serie = []
            for i in range(nb_jours):
                d = str(debut + timedelta(days=i))
                serie.append({"date": d, "visiteurs": vis_par.get(d, 0), "pages_vues": vues_par.get(d, 0)})

        def panneau(type_):
            return list(
                DimensionJour.objects.filter(date__gte=debut, type=type_)
                .values("valeur").annotate(total=Sum("count"))
                .order_by("-total")[:8]
            )

        live = VisiteLive.objects.filter(quand__gte=tz.now() - timedelta(minutes=5)).count()

        return Response({
            "periode": periode,
            "live": live,
            "totaux": {
                "visiteurs": visiteurs,
                "pages_vues": pages_vues,
                "vues_par_visite": round(pages_vues / visiteurs, 1) if visiteurs else 0,
            },
            "aujourd_hui": {
                "visiteurs": VisiteurJour.objects.filter(date=today).count(),
                "pages_vues": PageVue.objects.filter(date=today).aggregate(t=Sum("count"))["t"] or 0,
            },
            "serie": serie,
            "top_pages": list(vues_qs.values("path").annotate(total=Sum("count")).order_by("-total")[:8]),
            "sources": panneau("source"),
            "appareils": panneau("appareil"),
            "navigateurs": panneau("navigateur"),
            "pays": panneau("pays"),
        })


# ---------- Dons Mobile Money « Noël en brousse » (PayGate Global) ----------

DON_MONTANT_MIN = 100
DON_MONTANT_MAX = 1_000_000
DON_DESCRIPTION = "Don Noel en brousse 2026 - OPTINET"
DON_RETOUR_DEFAUT = "https://optinet.ginolux.com/christmas-in-the-bush-2026"
STATUTS_PAYGATE = {
    paygate.STATUS_REUSSI: "paye",
    paygate.STATUS_EN_COURS: "en_attente",
    paygate.STATUS_EXPIRE: "expire",
    paygate.STATUS_ANNULE: "annule",
}


class DonPaygateThrottle(AnonRateThrottle):
    scope = "don_paygate"
    rate = "20/hour"


def _entier(valeur):
    try:
        return int(float(str(valeur).replace(" ", "")))
    except (TypeError, ValueError):
        return None


def _texte(valeur, longueur):
    return str(valeur or "").strip()[:longueur]


def _url_retour(url, identifiant):
    """Page où PayGate renvoie le donateur : uniquement sur un domaine du site."""
    url = str(url or "")
    morceaux = urlparse(url)
    if f"{morceaux.scheme}://{morceaux.netloc}" not in settings.CORS_ALLOWED_ORIGINS:
        url = DON_RETOUR_DEFAUT
    base = url.split("#")[0].split("?")[0]
    return f"{base}?{urlencode({'don': identifiant})}"


def _enregistrer_infos_paygate(don, data):
    """Copie les informations de paiement reçues de PayGate (notification ou API de statut)."""
    if data.get("tx_reference"):
        don.tx_reference = _texte(data["tx_reference"], 60)
    if data.get("payment_reference"):
        don.reference_paiement = _texte(data["payment_reference"], 120)
    if data.get("payment_method"):
        don.moyen_paiement = _texte(data["payment_method"], 30)
    if data.get("phone_number"):
        don.telephone_payeur = _texte(data["phone_number"], 30)
    montant = _entier(data.get("amount"))
    if montant is not None:
        don.montant_recu = montant


def _marquer_paye(don, verifie):
    if don.statut != "paye":
        don.paye_le = timezone.now()
    don.statut = "paye"
    don.verifie = don.verifie or verifie


def verifier_don_aupres_de_paygate(don):
    """Met le don à jour avec l'API de statut PayGate.

    Renvoie True si PayGate a répondu (même « transaction non trouvée »),
    False si la vérification est impossible (clé API absente, PayGate injoignable).
    """
    don.derniere_verification = timezone.now()
    data = paygate.statut_par_identifiant(don.identifiant)
    if data is None:
        return False
    code = _entier(data.get("status"))
    if code not in STATUTS_PAYGATE:
        logger.warning("PayGate : pas de statut pour %s (%s)", don.identifiant, data)
        return True
    _enregistrer_infos_paygate(don, data)
    if STATUTS_PAYGATE[code] == "paye":
        _marquer_paye(don, verifie=True)
    elif not don.verifie:
        # Un paiement confirmé par l'API n'est jamais rétrogradé
        don.statut = STATUTS_PAYGATE[code]
    return True


class DonPaygateConfigView(APIView):
    """Indique au site si le paiement Mobile Money (PayGate) est proposé."""
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({"actif": paygate.est_configure()})


class DonPaygateCreateView(APIView):
    """Créer un don et obtenir le lien de la page de paiement PayGate (Flooz, Mixx by Yas)."""
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [DonPaygateThrottle]

    def post(self, request):
        if not paygate.est_configure():
            return Response({"detail": "Le paiement Mobile Money n'est pas encore disponible."}, status=503)
        montant = _entier(request.data.get("montant"))
        if montant is None or not DON_MONTANT_MIN <= montant <= DON_MONTANT_MAX:
            return Response(
                {"detail": f"Le montant doit être compris entre {DON_MONTANT_MIN} et {DON_MONTANT_MAX} F CFA."},
                status=400,
            )
        don = DonMobileMoney.objects.create(
            identifiant=f"NEB26-{secrets.token_hex(6).upper()}",
            montant=montant,
            donateur_nom=_texte(request.data.get("nom"), 150),
            donateur_telephone=_texte(request.data.get("telephone"), 30),
        )
        lien = paygate.url_paiement(
            montant, don.identifiant, DON_DESCRIPTION, _url_retour(request.data.get("url_retour"), don.identifiant)
        )
        return Response({"identifiant": don.identifiant, "montant": montant, "url_paiement": lien}, status=201)


class DonPaygateStatutView(APIView):
    """Statut d'un don (page de retour après paiement). Ne renvoie aucune donnée personnelle."""
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request, identifiant):
        don = DonMobileMoney.objects.filter(identifiant=identifiant).first()
        if not don:
            return Response({"detail": "Don introuvable."}, status=404)
        a_verifier = don.statut in ("en_attente", "paye") and not don.verifie
        recent = don.derniere_verification and (timezone.now() - don.derniere_verification).total_seconds() < 5
        if a_verifier and paygate.peut_verifier() and not recent:
            verifier_don_aupres_de_paygate(don)
            don.save()
        return Response({
            "identifiant": don.identifiant,
            "montant": don.montant,
            "statut": don.statut,
            "verifie": don.verifie,
        })


class PaygateCallbackView(APIView):
    """Notification de paiement envoyée par PayGate.

    URL à déclarer dans l'espace marchand PayGate :
    https://optinet.ginolux.com/api/dons/paygate/callback/
    La notification n'est pas signée : elle est confirmée auprès de l'API de statut.
    """
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        brut = request.body
        try:
            data = dict(request.data.items())
        except Exception:
            data = {}
        if not data:
            try:
                data = json.loads(brut.decode("utf-8") or "{}")
            except (ValueError, UnicodeDecodeError):
                data = {}
        identifiant = _texte(data.get("identifier"), 40)
        logger.info("PayGate : notification reçue pour %s", identifiant or "(sans identifiant)")
        don = DonMobileMoney.objects.filter(identifiant=identifiant).first() if identifiant else None
        if don and not don.verifie:
            _enregistrer_infos_paygate(don, data)
            if not verifier_don_aupres_de_paygate(don):
                # Clé API absente ou PayGate injoignable : on garde la notification, marquée « non vérifiée »
                _marquer_paye(don, verifie=False)
            don.save()
        return Response({"success": True})
