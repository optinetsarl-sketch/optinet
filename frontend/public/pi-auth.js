/*
 * Connexion Pi Network (Pi Auth) pour optinet.ginolux.com
 * Prérequis : dans le <head> de index.html, AVANT ce fichier :
 *   <script src="https://sdk.minepi.com/pi-sdk.js"></script>
 *   <script src="/pi-auth.js" defer></script>
 */
(function () {
  "use strict";

  var APP_STUDIO_LOGIN =
    "https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login";

  // Session gardée en mémoire uniquement (pas de stockage navigateur).
  var piSession = { sessionToken: null, user: null };
  window.optinetPiSession = piSession;

  function onIncompletePaymentFound(payment) {
    // Le site ne gère pas encore de paiements en Pi.
    console.log("Paiement Pi incomplet ignoré :", payment && payment.identifier);
  }

  function showWelcome(username) {
    var badge = document.createElement("div");
    badge.textContent = "Connecté avec Pi : @" + username;
    badge.style.cssText =
      "position:fixed;bottom:16px;right:16px;z-index:9999;" +
      "background:#5b2a86;color:#fff;padding:8px 14px;border-radius:20px;" +
      "font:14px/1.3 system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.25)";
    document.body.appendChild(badge);
    setTimeout(function () { badge.remove(); }, 6000);
  }

  async function signInWithPi() {
    if (!window.Pi) {
      console.warn("SDK Pi non chargé : connexion Pi ignorée.");
      return;
    }
    try {
      // Étape 1 : connexion dans le navigateur
      await window.Pi.init({ version: "2.0" });
      var auth = await window.Pi.authenticate(["username"], onIncompletePaymentFound);
      var accessToken = auth && auth.accessToken;
      if (!accessToken) return;

      // Étape 2 : échange du jeton avec App Studio (seule identité fiable)
      var res = await fetch(APP_STUDIO_LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken: accessToken })
      });
      if (!res.ok) throw new Error("App Studio a répondu " + res.status);
      var data = await res.json();

      piSession.sessionToken = data.sessionToken;
      piSession.user = data.user; // { uid, username } validés par App Studio
      if (data.user && data.user.username) showWelcome(data.user.username);
    } catch (err) {
      // Hors du Pi Browser, l'authentification échoue : le site reste utilisable.
      console.warn("Connexion Pi non effectuée :", err && err.message);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", signInWithPi);
  } else {
    signInWithPi();
  }
})();
