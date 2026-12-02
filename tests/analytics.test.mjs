import assert from "node:assert/strict";
import { test } from "node:test";

test("analytics requires consent, records only event names, and stops on withdrawal", async () => {
  const values = new Map();
  const scripts = [];
  const windowListeners = {};
  const documentListeners = {};
  let reloads = 0;
  globalThis.window = {
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
    location: { href: "https://example.test/", reload: () => reloads++ },
    addEventListener: (name, callback) => { windowListeners[name] = callback; },
    dispatchEvent: () => true,
  };
  globalThis.document = {
    createElement: () => ({}),
    head: { appendChild: (script) => scripts.push(script) },
    addEventListener: (name, callback) => { documentListeners[name] = callback; },
  };
  globalThis.Element = class {};
  globalThis.HTMLAnchorElement = class extends Element {
    constructor(href) { super(); this.href = href; }
    closest() { return this; }
    getAttribute() { return this.href; }
  };
  const analytics = await import("../src/utils/analytics.ts");

  analytics.initializeAnalytics();
  assert.equal(analytics.getAnalyticsConsent(), null);
  assert.equal(analytics.trackAnalyticsEvent("generate_lead"), false);
  assert.equal(scripts.length, 0);

  assert.equal(analytics.setAnalyticsConsent("denied"), true);
  assert.equal(scripts.length, 0);
  assert.equal(analytics.setAnalyticsConsent("granted"), true);
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, "https://www.googletagmanager.com/gtm.js?id=GTM-TSHRT3CT");
  assert.equal(scripts[0].async, true);
  assert.equal(analytics.trackAnalyticsEvent("generate_lead"), true);
  documentListeners.click({ target: new HTMLAnchorElement("tel:+123") });
  documentListeners.click({ target: new HTMLAnchorElement("mailto:test@example.test") });
  documentListeners.click({ target: new HTMLAnchorElement("https://wa.me/123") });
  documentListeners.click({ target: new HTMLAnchorElement("https://wa.me.example.test/123") });
  assert.deepEqual(window.dataLayer.slice(1), [
    { event: "generate_lead" },
    { event: "click_phone" },
    { event: "click_email" },
    { event: "click_whatsapp" },
  ]);
  assert.equal(analytics.setAnalyticsConsent("granted"), true);
  assert.equal(scripts.length, 1);
  const push = window.dataLayer.push;
  const originalError = console.error;
  console.error = () => {};
  window.dataLayer.push = () => { throw new Error("Tag failure"); };
  assert.equal(analytics.trackAnalyticsEvent("generate_lead"), false);
  window.dataLayer.push = push;
  console.error = originalError;
  assert.equal(analytics.setAnalyticsConsent("denied"), true);
  assert.equal(reloads, 1);
  assert.equal(analytics.trackAnalyticsEvent("generate_lead"), false);
  const update = window.dataLayer.at(-1);
  assert.equal(update[0], "consent");
  assert.equal(update[1], "update");
  assert.equal(update[2].analytics_storage, "denied");
  assert.equal(values.get("gulfnet_analytics_consent"), "denied");
});

test("consent is not granted if browser storage fails", async () => {
  const scripts = [];
  globalThis.window = {
    localStorage: {
      getItem: () => null,
      setItem: () => { throw new Error("Storage unavailable"); },
    },
    addEventListener: () => {},
  };
  globalThis.document = {
    createElement: () => ({}),
    head: { appendChild: (script) => scripts.push(script) },
    addEventListener: () => {},
  };
  const analytics = await import("../src/utils/analytics.ts?storage-error");
  analytics.initializeAnalytics();
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.equal(analytics.setAnalyticsConsent("granted"), false);
    assert.equal(analytics.getAnalyticsConsent(), null);
    assert.equal(scripts.length, 0);
  } finally {
    console.error = originalError;
  }
});

test("stored consent loads the container and cross-tab withdrawal reloads", async () => {
  const listeners = {};
  const scripts = [];
  let reloads = 0;
  globalThis.window = {
    localStorage: { getItem: () => "granted" },
    location: { reload: () => reloads++ },
    addEventListener: (name, callback) => { listeners[name] = callback; },
  };
  globalThis.document = {
    createElement: () => ({}),
    head: { appendChild: (script) => scripts.push(script) },
    addEventListener: () => {},
  };
  const analytics = await import("../src/utils/analytics.ts?stored");
  analytics.initializeAnalytics();
  assert.equal(scripts.length, 1);
  listeners.storage({ key: "gulfnet_analytics_consent", newValue: "denied" });
  assert.equal(reloads, 1);
  assert.equal(analytics.trackAnalyticsEvent("click_phone"), false);
  assert.equal(window.dataLayer.at(-1)[2].analytics_storage, "denied");
});
