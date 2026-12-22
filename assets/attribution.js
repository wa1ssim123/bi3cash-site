/* Bi3Cash — attribution UTM (préparé 2026-12-17, NON déployé)
 * But : les liens tracés des posts (utm_source/medium/campaign/content=Jxx)
 * arrivent sur bi3cash.com, mais rien ne les lit. Ce script :
 *  1. capte les utm_* à l'arrivée (first-touch gardé, last-touch mis à jour,
 *     expiration 90 jours, localStorage — aucun cookie tiers, aucun envoi réseau) ;
 *  2. décore tous les liens vers app.bi3cash.com (6 par page, FR + AR) et
 *     les futurs liens wa.me, pour que la source survive jusqu'à l'inscription ;
 *  3. ne casse jamais la page : tout est en try/catch, sans UTM les liens
 *     restent exactement tels quels.
 * Déploiement (après le cadre de 18h30) : copier ce fichier dans
 * bi3cash-site/assets/attribution.js et ajouter avant </body>, après main.js :
 *   index.html    : <script src="assets/attribution.js"></script>
 *   ar/index.html : <script src="../assets/attribution.js"></script>
 */
(function () {
  "use strict";
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var STORE = "bi3cash_attribution_v1";
  var MAX_AGE_MS = 90 * 24 * 3600 * 1000;

  function parseUtm(search) {
    var out = {};
    var p = new URLSearchParams(search || "");
    KEYS.forEach(function (k) {
      var v = p.get(k);
      /* valeurs bornées et assainies : on ne stocke pas n'importe quoi */
      if (v) out[k] = v.slice(0, 80).replace(/[^\w.\-]/g, "");
    });
    return out.utm_source ? out : null; /* sans source, pas d'attribution */
  }

  function merge(stored, incoming, now) {
    var s = stored && stored.first && now - stored.first.ts < MAX_AGE_MS ? stored : null;
    if (!incoming) return s;
    if (!s) return { first: { utm: incoming, ts: now }, last: { utm: incoming, ts: now } };
    return { first: s.first, last: { utm: incoming, ts: now } };
  }

  function decorate(href, attribution) {
    if (!attribution) return href;
    var u;
    try { u = new URL(href); } catch (e) { return href; }
    if (u.hostname === "app.bi3cash.com") {
      /* last-touch en utm_*, first-touch en ft_* si différent */
      KEYS.forEach(function (k) {
        if (attribution.last.utm[k] && !u.searchParams.has(k))
          u.searchParams.set(k, attribution.last.utm[k]);
      });
      if (attribution.first.utm.utm_content !== attribution.last.utm.utm_content ||
          attribution.first.utm.utm_source !== attribution.last.utm.utm_source) {
        u.searchParams.set("ft_source", attribution.first.utm.utm_source || "");
        if (attribution.first.utm.utm_content)
          u.searchParams.set("ft_content", attribution.first.utm.utm_content);
      }
      return u.toString();
    }
    if (u.hostname === "wa.me") {
      /* référence lisible dans le message pré-rempli, ex. [FB-J03] */
      var codes = { facebook: "FB", instagram: "IG", tiktok: "TT", google: "GO" };
      var ref = "[" + (codes[attribution.last.utm.utm_source] || (attribution.last.utm.utm_source || "?").slice(0, 2).toUpperCase()) +
                "-" + (attribution.last.utm.utm_content || "?") + "]";
      var text = u.searchParams.get("text") || "";
      if (text.indexOf(ref) === -1) u.searchParams.set("text", (text + " " + ref).trim());
      return u.toString();
    }
    return href;
  }

  /* export pour les tests Node, invisible dans le navigateur */
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { parseUtm: parseUtm, merge: merge, decorate: decorate, MAX_AGE_MS: MAX_AGE_MS };
    return;
  }

  try {
    var stored = null;
    try { stored = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e) {}
    var attribution = merge(stored, parseUtm(location.search), Date.now());
    if (!attribution) return;
    try { localStorage.setItem(STORE, JSON.stringify(attribution)); } catch (e) {}
    document.querySelectorAll('a[href*="app.bi3cash.com"], a[href*="wa.me"]').forEach(function (a) {
      a.href = decorate(a.href, attribution);
    });
  } catch (e) { /* l'attribution ne casse jamais la page */ }
})();
