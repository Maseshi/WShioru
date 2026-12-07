import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { CookieIcon } from "@/components/Icons/Cookie";
import {
  getConsent,
  setConsent,
  subscribeConsent,
  subscribeCookieSettings,
  type Consent,
} from "@/services/consent";

export default function Cookies() {
  const { t } = useTranslation();
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsent,
    () => null,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [analyticsSelected, setAnalyticsSelected] = useState(false);
  const [error, setError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(
    () =>
      subscribeCookieSettings(() => {
        setError(false);
        setAnalyticsSelected(getConsent() === "allow");
        setSettingsOpen(true);
      }),
    [],
  );
  useEffect(() => {
    if (settingsOpen && dialog.current && !dialog.current.open)
      dialog.current.showModal();
  }, [settingsOpen]);
  const choose = (value: Consent) => {
    if (!setConsent(value)) {
      setError(true);
      return;
    }
    setError(false);
    setSettingsOpen(false);
  };
  const actions = (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => {
          setError(false);
          setAnalyticsSelected(getConsent() === "allow");
          setSettingsOpen(true);
        }}
      >
        {t("cookies.settingsShort", "Settings")}
      </button>
      <button
        type="button"
        className="btn btn-sm"
        onClick={() => choose("deny")}
      >
        {t("cookies.rejectShort", "Reject")}
      </button>
      <button
        type="button"
        className="btn btn-primary btn-sm"
        onClick={() => choose("allow")}
      >
        {t("cookies.acceptShort", "Accept")}
      </button>
    </div>
  );
  const description = (
    <>
      <p className="text-base-content/70 text-sm">
        {t(
          "cookies.description",
          "Essential cookies support sign-in and security. With your permission, we also use Firebase Analytics and Performance.",
        )}
        {" "}
        <a
          className="link link-secondary"
          href="/cookie-policy"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("cookies.learnMore", "Learn more")}
        </a>
      </p>
      {error && (
        <p className="text-error mt-2 text-sm" role="alert">
          {t(
            "cookies.saveError",
            "Your choice could not be saved. Check your browser cookie settings and try again.",
          )}
        </p>
      )}
    </>
  );
  return (
    <>
      {(consent === null || error) && !settingsOpen && (
        <aside
          className="alert alert-vertical sm:alert-horizontal border-base-content/10 bg-base-100/80 fixed inset-x-4 bottom-4 z-40 mx-auto max-w-3xl rounded-xl border p-4 shadow-md backdrop-blur-sm"
          aria-label={t("cookies.title", "Cookie choices")}
        >
          <CookieIcon className="text-primary size-6 shrink-0" />
          <div className="min-w-0 flex-1">
            <h2 className="font-bold">
              {t("cookies.title", "Cookie choices")}
            </h2>
            <div className="mt-1">{description}</div>
          </div>
          {actions}
        </aside>
      )}
      {settingsOpen && (
        <dialog
          ref={dialog}
          className="modal"
          aria-labelledby="cookie-settings-title"
          onClose={() => setSettingsOpen(false)}
          onCancel={(event) => {
            event.preventDefault();
            setSettingsOpen(false);
          }}
        >
          <div className="modal-box">
            <h2 id="cookie-settings-title" className="text-lg font-bold">
              {t("cookies.title", "Cookie choices")}
            </h2>
            <div className="mt-3">{description}</div>
            <div className="mt-5 space-y-3">
              <div className="border-base-content/10 bg-base-200/40 flex items-start justify-between gap-4 rounded-xl border p-4">
                <div>
                  <h3 className="text-sm font-semibold">{t("cookies.essentialTitle", "Essential cookies")}</h3>
                  <p className="text-base-content/60 mt-1 text-sm">{t("cookies.essentialHelp", "Required for sign-in and security.")}</p>
                </div>
                <span className="text-base-content/50 shrink-0 text-xs">{t("cookies.required", "Always active")}</span>
              </div>
              <label className="border-base-content/10 bg-base-200/40 flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-4">
                <span>
                  <span className="block text-sm font-semibold">{t("cookies.analyticsTitle", "Analytics and performance")}</span>
                  <span className="text-base-content/60 mt-1 block text-sm">{t("cookies.analyticsHelp", "Help us understand website usage and performance.")}</span>
                </span>
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary checkbox-sm mt-0.5 shrink-0"
                  checked={analyticsSelected}
                  onChange={(event) => setAnalyticsSelected(event.target.checked)}
                />
              </label>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSettingsOpen(false)}
              >
                {t("dashboard.close", "Close")}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => choose(analyticsSelected ? "allow" : "deny")}
              >
                {t("cookies.confirmChoices", "Confirm choices")}
              </button>
            </div>
          </div>
          <form
            method="dialog"
            className="modal-backdrop"
            onSubmit={(event) => {
              event.preventDefault();
              setSettingsOpen(false);
            }}
          >
            <button aria-label={t("dashboard.close", "Close")}>close</button>
          </form>
        </dialog>
      )}
    </>
  );
}
