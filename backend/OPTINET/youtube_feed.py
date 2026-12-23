"""Dernières vidéos d'une playlist YouTube publique, lues depuis son flux RSS officiel.

Seules les playlists listées dans PLAYLISTS_AUTORISEES peuvent être demandées : le serveur
ne va jamais chercher une adresse fournie par le visiteur.
"""
import logging
import re
import urllib.request
import xml.etree.ElementTree as ET

from django.core.cache import cache
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

logger = logging.getLogger(__name__)

PLAYLISTS_AUTORISEES = {"PLcJ8x0MlBdlY"}  # Noël en brousse 2026
CACHE_SECONDES = 15 * 60
NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
    "media": "http://search.yahoo.com/mrss/",
}


def lire_playlist(playlist_id, limite=4):
    url = f"https://www.youtube.com/feeds/videos.xml?playlist_id={playlist_id}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (OPTINET site)"})
    with urllib.request.urlopen(req, timeout=8) as rep:
        racine = ET.fromstring(rep.read())
    videos = []
    for entree in racine.findall("atom:entry", NS):
        vid = (entree.findtext("yt:videoId", default="", namespaces=NS) or "").strip()
        if not re.fullmatch(r"[A-Za-z0-9_-]{6,20}", vid):
            continue
        videos.append({
            "id": vid,
            "titre": (entree.findtext("atom:title", default="", namespaces=NS) or "").strip(),
            "publie": entree.findtext("atom:published", default="", namespaces=NS),
            "miniature": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
            "url": f"https://www.youtube.com/watch?v={vid}&list={playlist_id}",
        })
    videos.sort(key=lambda v: v["publie"], reverse=True)
    return videos[:limite]


class YoutubePlaylistView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request, playlist_id):
        if playlist_id not in PLAYLISTS_AUTORISEES:
            return Response({"detail": "Playlist non autorisée."}, status=404)
        cle = f"yt-playlist-{playlist_id}"
        videos = cache.get(cle)
        if videos is None:
            try:
                videos = lire_playlist(playlist_id)
                cache.set(cle, videos, CACHE_SECONDES)
            except Exception as exc:  # réseau, XML invalide…
                logger.warning("Flux YouTube indisponible (%s) : %s", playlist_id, exc)
                videos = []
                cache.set(cle, videos, 120)
        return Response({"playlist": playlist_id, "videos": videos})
