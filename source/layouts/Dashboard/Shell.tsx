import { useEffect, useRef, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Bars3Icon } from "@heroicons/react/24/outline";
import { useAuth } from "@/contexts/AuthContext";
import DashboardNavbar from "./Navbar";
import DashboardFooter from "./Footer";
import { transitionDashboardPage } from "./transition";

interface DashboardShellProps {
  drawerId: string;
  sidebar: ReactNode;
  mobileHeader: ReactNode;
  children: ReactNode;
}

export default function DashboardShell({
  drawerId,
  sidebar,
  mobileHeader,
  children,
}: DashboardShellProps) {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const location = useLocation();
  const { pathname } = location;
  const navigate = useNavigate();
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    if (page.current) page.current.scrollTop = 0;
  }, [pathname]);

  return (
    <div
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
        const target =
          event.target instanceof Element ? event.target.closest("a") : null;
        if (!target || target.target || target.hasAttribute("download")) return;
        const url = new URL(target.href, window.location.href);
        if (
          url.origin !== window.location.origin ||
          url.pathname !== "/dashboard" ||
          url.search ||
          url.hash
        )
          return;
        event.preventDefault();
        transitionDashboardPage("exit", () =>
          navigate("/dashboard", { state: { dashboardReturn: true } }),
        );
      }}
    >
      <DashboardNavbar />
      <div className="drawer lg:drawer-open h-[calc(100dvh-4rem)] overflow-hidden">
        <input
          id={drawerId}
          type="checkbox"
          className="drawer-toggle"
          defaultChecked
        />
        <div className="drawer-content bg-base-200/70 flex h-full min-h-0 flex-col p-2 sm:p-3">
          <main
            ref={page}
            className="dashboard-workspace-page bg-base-100 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain rounded-2xl p-4 sm:rounded-3xl sm:p-6"
          >
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <label
                htmlFor={drawerId}
                className="btn btn-square btn-ghost btn-sm"
                aria-label={t("admin.openMenu", "Open menu")}
              >
                <Bars3Icon className="size-5" />
              </label>
              {mobileHeader}
            </div>
            <div className="container mx-auto flex-1">{children}</div>
            <DashboardFooter modalPolicies />
          </main>
        </div>
        <aside className="drawer-side is-drawer-close:overflow-visible lg:top-16 lg:h-[calc(100dvh-4rem)]">
          <label
            htmlFor={drawerId}
            aria-label={t("admin.closeMenu", "Close menu")}
            className="drawer-overlay"
          />
          {sidebar}
        </aside>
      </div>
      <dialog id="logout-modal" className="modal">
        <div className="modal-box">
          <h3 className="text-lg font-bold">
            {t("dashboard.logoutConfirmTitle", "Logout")}
          </h3>
          <p className="text-base-content/60 py-4">
            {t(
              "dashboard.logoutConfirmDesc",
              "Are you sure you want to logout?",
            )}
          </p>
          <div className="modal-action">
            <form method="dialog">
              <button className="btn btn-ghost">
                {t("dashboard.cancel", "Cancel")}
              </button>
            </form>
            <button
              className="btn btn-error"
              onClick={() => {
                (
                  document.getElementById(
                    "logout-modal",
                  ) as HTMLDialogElement | null
                )?.close();
                void logout();
              }}
            >
              {t("dashboard.logout", "Logout")}
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </div>
  );
}
