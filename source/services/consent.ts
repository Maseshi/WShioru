export type Consent = "allow" | "deny";
const COOKIE_NAME = "shioru_analytics_consent";
const CONSENT_EVENT = "shioru-consent-change";
const SETTINGS_EVENT = "shioru-cookie-settings";
const MAX_AGE = 180 * 24 * 60 * 60;
let channel: BroadcastChannel | undefined;
let sessionDeny = false;

export function parseConsentCookie(cookie: string): Consent | null {
  const value = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`))
    ?.slice(COOKIE_NAME.length + 1);
  return value === "allow" || value === "deny" ? value : null;
}
export function getConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  if (sessionDeny) return "deny";
  try {
    return parseConsentCookie(document.cookie);
  } catch {
    return null;
  }
}
function syncChannel() {
  if (!channel && typeof BroadcastChannel !== "undefined") {
    try {
      channel = new BroadcastChannel("shioru-consent");
      channel.onmessage = () => window.dispatchEvent(new Event(CONSENT_EVENT));
    } catch {
      /* Focus and visibility events still refresh the stored choice. */
    }
  }
}
export function subscribeConsent(listener: () => void) {
  syncChannel();
  window.addEventListener(CONSENT_EVENT, listener);
  window.addEventListener("focus", listener);
  document.addEventListener("visibilitychange", listener);
  return () => {
    window.removeEventListener(CONSENT_EVENT, listener);
    window.removeEventListener("focus", listener);
    document.removeEventListener("visibilitychange", listener);
  };
}
export function setConsent(consent: Consent): boolean {
  let saved = false;
  try {
    document.cookie = `${COOKIE_NAME}=${consent}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
    saved = parseConsentCookie(document.cookie) === consent;
  } catch {
    /* A blocked cookie must not keep collection enabled after rejection. */
  }
  if (!saved) {
    if (consent === "deny") {
      sessionDeny = true;
      window.dispatchEvent(new Event(CONSENT_EVENT));
    }
    return false;
  }
  sessionDeny = false;
  syncChannel();
  window.dispatchEvent(new Event(CONSENT_EVENT));
  try {
    channel?.postMessage("changed");
  } catch {
    /* Focus will refresh other tabs. */
  }
  return true;
}
export function openCookieSettings() {
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}
export function subscribeCookieSettings(listener: () => void) {
  window.addEventListener(SETTINGS_EVENT, listener);
  return () => window.removeEventListener(SETTINGS_EVENT, listener);
}
