class bazarUtmCapture {
  constructor(cookieName = "bazar_utm", cookieDays = 90) {
    this.cookieName = cookieName;
    this.cookieDays = cookieDays;
    this.captureUtmInCookie();
  }

  setCookie(name, value, days) {
    const expires = new Date(
      Date.now() + days * 24 * 60 * 60 * 1000,
    ).toUTCString();
    const secure =
      typeof location !== "undefined" && location.protocol === "https:"
        ? "; Secure"
        : "";
    document.cookie =
      name +
      "=" +
      value +
      "; expires=" +
      expires +
      "; path=/; SameSite=Lax" +
      secure;
  }

  captureUtmInCookie() {
    const params = new URLSearchParams(window.location.search);
    const fbc = (params.get("fbc") || "").trim();
    const fbclid = (params.get("fbclid") || "").trim();
    const fbp = (params.get("fbp") || "").trim();
    const utmKeysInQuery =
      params.has("utm_source") ||
      params.has("utm_medium") ||
      params.has("utm_campaign") ||
      params.has("utm_content");

    // Sem parametros UTM na URL: não gravar cookie (fbclid sozinho não gera atribuição UTM).
    if (!utmKeysInQuery) {
      return;
    }

    const utm = {
      utm_source: (params.get("utm_source") || "").trim(),
      utm_medium: (params.get("utm_medium") || "").trim(),
      utm_campaign: (params.get("utm_campaign") || "").trim(),
      utm_content: (params.get("utm_content") || "").trim(),
    };

    const utm_campaign = utm.utm_campaign !== "" ? utm.utm_campaign : "site";

    const payload = {
      utm_keys_in_query: true,
      utm_source: utm.utm_source,
      utm_medium: utm.utm_medium,
      utm_campaign: utm_campaign,
      utm_content: utm.utm_content,
      fbc: fbc,
      fbclid: fbclid,
      fbp: fbp,
      captured_at: new Date().toISOString(),
      landing_path: window.location.pathname + window.location.search,
    };

    try {
      const jsonPayload = JSON.stringify(payload);
      const encodedPayload = encodeURIComponent(jsonPayload);
      this.setCookie(this.cookieName, encodedPayload, this.cookieDays);
      try {
        sessionStorage.setItem("bazar_utm_snapshot", jsonPayload);
      } catch (e) {
        // private mode / quota
      }
    } catch (e) {
      // Silent fail
    }
  }
}
