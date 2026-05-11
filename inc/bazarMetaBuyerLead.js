/**
 * Meta Pixel — Lead para compradores (contato com anunciante).
 * Usa UTMs do visitante (cookie bazar_utm / sessionStorage bazar_utm_snapshot), alinhado ao utmCapture.js.
 *
 * @package XXXXXX
 */
(function (window) {
  function parseBazarUtmCookie() {
    var name = "bazar_utm=";
    var raw = "";
    try {
      var parts = ("; " + document.cookie).split("; " + name);
      if (parts.length === 2) {
        raw = decodeURIComponent(parts.pop().split(";").shift());
      }
    } catch (e) {
      return null;
    }
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function pickUtm(obj) {
    if (!obj || typeof obj !== "object") {
      return {
        utm_source: "",
        utm_medium: "",
        utm_campaign: "",
        utm_content: "",
      };
    }
    return {
      utm_source: String(obj.utm_source || "").trim(),
      utm_medium: String(obj.utm_medium || "").trim(),
      utm_campaign: String(obj.utm_campaign || "").trim(),
      utm_content: String(obj.utm_content || "").trim(),
    };
  }

  function getVisitorUtmForPixel() {
    try {
      var snap = sessionStorage.getItem("bazar_utm_snapshot");
      if (snap) {
        return pickUtm(JSON.parse(snap));
      }
    } catch (e) {}
    return pickUtm(parseBazarUtmCookie());
  }

  /**
   * @param {string|number} postId
   * @param {'email'|'whatsapp'} channel
   */
  function bazarTrackMetaBuyerLead(postId, channel) {
    var pid = String(postId == null ? "" : postId).trim();
    if (!pid || typeof window.fbq !== "function") {
      return;
    }
    var ch = channel === "whatsapp" ? "whatsapp" : "email";
    try {
      var dedupeKey = "bazar_fb_buyer_lead_" + pid + "_" + ch;
      if (window.sessionStorage && sessionStorage.getItem(dedupeKey) === "1") {
        return;
      }
      var utm = getVisitorUtmForPixel();
      var eventId =
        "lead_buyer_" + pid + "_" + ch + "_" + String(Date.now());
      var contentName =
        ch === "whatsapp"
          ? "Contato anunciante — WhatsApp"
          : "Contato anunciante — e-mail";
      var payload = {
        content_name: contentName,
        content_ids: [pid],
        content_type: "product",
        utm_source: utm.utm_source,
        utm_medium: utm.utm_medium,
        utm_campaign: utm.utm_campaign,
        utm_content: utm.utm_content,
      };
      window.fbq("track", "Lead", payload, { eventID: eventId });
      if (window.sessionStorage) {
        sessionStorage.setItem(dedupeKey, "1");
      }
    } catch (e) {}
  }

  window.bazarTrackMetaBuyerLead = bazarTrackMetaBuyerLead;
})(window);
