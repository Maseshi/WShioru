import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { XMarkIcon } from "@heroicons/react/24/outline";
import PolicyContent, { type PolicyType } from "./Content";
import PolicyUpdatedAt from "./UpdatedAt";

const policies: { type: PolicyType; key: string; fallback: string }[] = [
  { type: "terms-of-use", key: "termsOfUse", fallback: "Terms of Use" },
  { type: "privacy-policy", key: "privacyPolicy", fallback: "Privacy Policy" },
  { type: "cookie-policy", key: "cookiePolicy", fallback: "Cookie Policy" },
];

export default function PolicyLinks({
  modal = false,
  className = "",
}: {
  modal?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const [current, setCurrent] = useState<PolicyType | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (current && !element.open) element.showModal();
    if (!current && element.open) element.close();
  }, [current]);
  const title = policies.find((item) => item.type === current);
  return (
    <>
      {policies.map((item) => (
        <Link
          key={item.type}
          className={className}
          to={`/${item.type}`}
          onClick={(event) => {
            if (
              !modal ||
              event.defaultPrevented ||
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            setCurrent(item.type);
          }}
        >
          {t(item.key, item.fallback)}
        </Link>
      ))}
      {modal && current && (
        <dialog
          ref={dialog}
          className="modal"
          aria-labelledby={titleId}
          onClose={() => setCurrent(null)}
          onCancel={(event) => {
            event.preventDefault();
            setCurrent(null);
          }}
        >
          <div className="modal-box relative flex max-h-[85dvh] w-11/12 max-w-4xl flex-col overflow-hidden rounded-3xl p-0">
            <div className="bg-base-100/80 absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 backdrop-blur-md sm:px-7">
              <div>
                <h2 id={titleId} className="text-lg font-bold">
                  {title ? t(title.key, title.fallback) : ""}
                </h2>
                <p className="text-base-content/50 mt-1 text-xs">
                  <PolicyUpdatedAt />
                </p>
              </div>
              <button
                type="button"
                className="btn btn-circle btn-ghost btn-sm bg-base-content/5 hover:bg-base-content/10 shrink-0"
                onClick={() => setCurrent(null)}
                aria-label={t("dashboard.close", "Close")}
              >
                <XMarkIcon className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div
              className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-24 pb-5 sm:px-7"
              onClickCapture={(event) => {
                if (
                  event.defaultPrevented ||
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                const link =
                  event.target instanceof Element
                    ? event.target.closest("a")
                    : null;
                if (!link || link.target || link.hasAttribute("download"))
                  return;
                const url = new URL(link.href, window.location.href);
                const next = policies.find(
                  (item) =>
                    url.origin === window.location.origin &&
                    url.pathname === `/${item.type}` &&
                    !url.search &&
                    !url.hash,
                );
                if (next) {
                  event.preventDefault();
                  setCurrent(next.type);
                  event.currentTarget.scrollTop = 0;
                }
              }}
            >
              <div className="prose prose-sm sm:prose-base max-w-none">
                {current && <PolicyContent policy={current} />}
              </div>
            </div>
          </div>
          <form
            method="dialog"
            className="modal-backdrop"
            onSubmit={(event) => {
              event.preventDefault();
              setCurrent(null);
            }}
          >
            <button aria-label={t("dashboard.close", "Close")}>close</button>
          </form>
        </dialog>
      )}
    </>
  );
}
