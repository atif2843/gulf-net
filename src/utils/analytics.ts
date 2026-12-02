type AnalyticsEvent =
  | "generate_lead"
  | "click_phone"
  | "click_email"
  | "click_whatsapp"
  | "view_service"
  | "contact_form_start";

type Consent = "granted" | "denied";

const consentKey = "gulfnet_analytics_consent";
const containerId = "GTM-TSHRT3CT";
let consent: Consent | null = null;
let loaded = false;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export function getAnalyticsConsent(): Consent | null {
  return consent;
}

function loadContainer() {
  if (loaded) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
  document.head.appendChild(script);
  loaded = true;
}

export function trackAnalyticsEvent(event: AnalyticsEvent): boolean {
  if (consent !== "granted" || !loaded) return false;
  if (!Array.isArray(window.dataLayer)) {
    console.error("Analytics event could not be recorded: dataLayer is unavailable.");
    return false;
  }
  try {
    window.dataLayer.push({ event });
    return true;
  } catch (error) {
    console.error("Analytics event could not be recorded.", error);
    return false;
  }
}

function denyGoogleConsent() {
  if (!Array.isArray(window.dataLayer)) return;
  function gtag(..._args: unknown[]) {
    window.dataLayer?.push(arguments);
  }
  gtag("consent", "update", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
}

export function setAnalyticsConsent(value: Consent): boolean {
  try {
    window.localStorage.setItem(consentKey, value);
  } catch (error) {
    console.error("Unable to save analytics consent.", error);
    return false;
  }

  const wasGranted = consent === "granted";
  consent = value;
  if (value === "granted") {
    loadContainer();
    window.dispatchEvent(new Event("analytics-consent-change"));
  } else if (wasGranted) {
    denyGoogleConsent();
    window.location.reload();
  }
  return true;
}

export function initializeAnalytics() {
  try {
    const stored = window.localStorage.getItem(consentKey);
    consent = stored === "granted" || stored === "denied" ? stored : null;
  } catch (error) {
    console.error("Unable to read analytics consent.", error);
  }
  if (consent === "granted") loadContainer();

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a[href]");
    if (!(link instanceof HTMLAnchorElement)) return;
    const href = link.getAttribute("href")?.trim() ?? "";
    if (/^tel:/i.test(href)) trackAnalyticsEvent("click_phone");
    else if (/^mailto:/i.test(href)) trackAnalyticsEvent("click_email");
    else {
      try {
        const url = new URL(href, window.location.href);
        if (
          url.protocol === "https:" &&
          (url.hostname === "wa.me" || url.hostname === "api.whatsapp.com")
        ) {
          trackAnalyticsEvent("click_whatsapp");
        }
      } catch {
        // An invalid link is not an analytics event.
      }
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === consentKey || event.key === null) {
      if (event.newValue !== "granted") {
        consent = "denied";
        denyGoogleConsent();
      }
      window.location.reload();
    }
  });
}
