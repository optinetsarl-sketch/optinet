"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django import dispatch
from django.urls import include, path, re_path
from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.views.generic import TemplateView
from django.http import FileResponse, HttpResponse
from html import escape
import os
import re


def get_frontend_dist_path(*paths):
    docker_dir = os.path.join(settings.BASE_DIR, 'frontend_dist')
    if os.path.exists(docker_dir):
        return os.path.join(docker_dir, *paths)
    return os.path.join(settings.BASE_DIR, os.pardir, 'frontend', 'dist', *paths)


# Balises de partage propres à certaines pages (WhatsApp, Facebook, X, LinkedIn
# ne lisent pas le JavaScript : elles doivent être présentes dans le HTML servi).
PAGE_SHARE_META = {
    '/christmas-in-the-bush-2026': {
        'title': 'Noël en brousse 2026 | OPTINET',
        'description': (
            "Noël en brousse 2026 : OPTINET apporte cadeaux, repas partagés, "
            "fournitures scolaires et activités éducatives aux enfants et aux "
            "communautés rurales du Togo. Ensemble, apportons le sourire à chaque village !"
        ),
        'image': '/noel-en-brousse-2026-partage.jpg',
    },
}

_SHARE_TAG_RE = re.compile(
    r'\s*<meta\s+(?:name="description"|property="og:[^"]+"|name="twitter:[^"]+")[^>]*>'
    r'|\s*<title>.*?</title>',
    re.IGNORECASE | re.DOTALL,
)


def _inject_share_meta(html, request, meta):
    base = f"https://{request.get_host()}"
    url = base + request.path.rstrip('/')
    image = base + meta['image']
    t, d = escape(meta['title']), escape(meta['description'])
    block = (
        f'\n    <title>{t}</title>'
        f'\n    <meta name="description" content="{d}" />'
        f'\n    <meta property="og:type" content="website" />'
        f'\n    <meta property="og:site_name" content="OPTINET SARL U" />'
        f'\n    <meta property="og:locale" content="fr_FR" />'
        f'\n    <meta property="og:title" content="{t}" />'
        f'\n    <meta property="og:description" content="{d}" />'
        f'\n    <meta property="og:url" content="{escape(url)}" />'
        f'\n    <meta property="og:image" content="{escape(image)}" />'
        f'\n    <meta property="og:image:width" content="1200" />'
        f'\n    <meta property="og:image:height" content="630" />'
        f'\n    <meta name="twitter:card" content="summary_large_image" />'
        f'\n    <meta name="twitter:title" content="{t}" />'
        f'\n    <meta name="twitter:description" content="{d}" />'
        f'\n    <meta name="twitter:image" content="{escape(image)}" />'
        f'\n    <link rel="canonical" href="{escape(url)}" />\n  '
    )
    html = _SHARE_TAG_RE.sub('', html)
    return html.replace('</head>', block + '</head>', 1)


def serve_index(request):
    """Serve index.html for frontend SPA"""
    index_path = get_frontend_dist_path('index.html')
    if os.path.exists(index_path):
        meta = PAGE_SHARE_META.get(request.path.rstrip('/').lower())
        if meta:
            with open(index_path, encoding='utf-8') as f:
                html = _inject_share_meta(f.read(), request, meta)
            return HttpResponse(html, content_type='text/html; charset=utf-8')
        return FileResponse(open(index_path, 'rb'), content_type='text/html')
    from django.http import HttpResponseServerError
    return HttpResponseServerError(
        'Frontend build not found. Run `npm run build` in optinet-site/frontend.'
    )


urlpatterns = [
    path('admin/', admin.site.urls),
    path("api/", include("OPTINET.urls")),
]

# Serve static assets from frontend build
if os.path.exists(get_frontend_dist_path()):
    from django.views.static import serve as static_serve
    
    def serve_static_asset(request, path):
        """Serve static assets from frontend dist"""
        asset_path = get_frontend_dist_path(path)
        if os.path.exists(asset_path):
            return static_serve(request, path, document_root=get_frontend_dist_path())
        # If not found, return 404
        from django.http import HttpResponseNotFound
        return HttpResponseNotFound()
    
    urlpatterns += [
        re_path(r'^(?P<path>assets/.*)$', serve_static_asset, name='frontend-assets'),
        re_path(r'^(?P<path>[^/]+\.(?:svg|ico|png|webp|jpe?g|gif))$', serve_static_asset, name='frontend-static-image'),
    ]

# Serve frontend for all other routes (SPA fallback)
urlpatterns += [
    re_path(r'^(?!api/|admin/|media/).*$', serve_index, name='frontend'),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
