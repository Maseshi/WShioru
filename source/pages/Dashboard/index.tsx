import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import config from "@/config";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  DASHBOARD_TRANSITION_FINISHED,
  isDashboardTransitioning,
  transitionDashboardPage,
} from "@/layouts/Dashboard/transition";
import Main from "@/layouts/Default/Main";
import DashboardActions from "@/layouts/Dashboard/Actions";
import {
  ArrowRightIcon,
  ExclamationTriangleIcon,
  ServerIcon,
  ShieldCheckIcon,
  UsersIcon,
  GlobeAltIcon,
  CheckBadgeIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/outline";
import DashboardFooter from "@/layouts/Dashboard/Footer";

export default function Dashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, guilds, loading, error, login, logout, retry } = useAuth();
  const [adminUserId, setAdminUserId] = useState<string | null>(null);
  const returningDuringTransition = useRef(
    Boolean(location.state?.dashboardReturn) && isDashboardTransitioning(),
  );
  const [showServers, setShowServers] = useState(
    () => !returningDuringTransition.current,
  );
  const revealClass = showServers
    ? returningDuringTransition.current
      ? "motion-safe:animate-dashboard-settle"
      : "motion-safe:animate-fade-in-up"
    : "";
  useEffect(() => {
    if (showServers) return;
    const reveal = () => setShowServers(true);
    window.addEventListener(DASHBOARD_TRANSITION_FINISHED, reveal);
    const timer = window.setTimeout(reveal, 700);
    return () => {
      window.removeEventListener(DASHBOARD_TRANSITION_FINISHED, reveal);
      window.clearTimeout(timer);
    };
  }, [showServers]);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    fetch(new URL("/api/admin/me", config.apiUrl), {
      credentials: "include",
      signal: controller.signal,
    })
      .then((response) => {
        if (response.ok) setAdminUserId(user.id);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [user]);

  if (loading) {
    return (
      <>
        <Main className="flex min-h-screen items-center justify-center">
          <span className="loading loading-spinner loading-lg text-primary" />
        </Main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <title>{`${t("dashboard.title", "Dashboard")} | Shioru's`}</title>
        <Main className="flex min-h-screen items-center justify-center">
          <div className="text-center">
            <ExclamationTriangleIcon className="text-warning mx-auto mb-4 size-12" />
            <h2 className="mb-2 text-xl font-bold">
              {t("dashboard.serviceUnavailable", "Service Unavailable")}
            </h2>
            <p className="text-base-content/50 mb-6">
              {t(
                "dashboard.serviceUnavailableDesc",
                "Unable to connect to the server. Please try again later.",
              )}
            </p>
            <button className="btn btn-primary" onClick={retry}>
              {t("dashboard.retry", "Try Again")}
            </button>
          </div>
        </Main>
      </>
    );
  }

  if (!user) {
    login();
    return (
      <>
        <title>{`${t("dashboard.title", "Dashboard")} | Shioru's`}</title>
        <Main className="flex min-h-screen items-center justify-center">
          <span className="loading loading-spinner loading-lg text-primary" />
        </Main>
      </>
    );
  }

  return (
    <>
      <title>{`${t("dashboard.title", "Dashboard")} | Shioru's`}</title>
      <div
        className="bg-base-200/70 h-dvh p-2 sm:p-3"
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
            event.target instanceof Element
              ? event.target.closest("a[data-dashboard-entry]")
              : null;
          if (
            !(target instanceof HTMLAnchorElement) ||
            target.target ||
            target.hasAttribute("download")
          )
            return;
          const url = new URL(target.href, window.location.href);
          if (url.origin !== window.location.origin) return;
          event.preventDefault();
          transitionDashboardPage("enter", () => navigate(url.pathname));
        }}
      >
        <Main className="dashboard-home-page bg-base-100 relative flex h-full min-h-0 flex-col overflow-y-auto overscroll-contain rounded-2xl sm:rounded-3xl">
          <section className="container mx-auto px-4 py-12">
            <div
              className={`border-base-content/5 from-base-200 via-base-200/70 to-secondary/10 relative mb-8 overflow-hidden rounded-3xl border bg-gradient-to-br p-5 sm:p-8 ${revealClass}`}
            >
              <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
                <Link
                  to="/"
                  className="text-base-content/70 hover:text-primary flex items-center gap-2 text-sm font-semibold"
                >
                  <img
                    src="/assets/images/shioru.webp"
                    alt=""
                    className="size-8 rounded-full object-cover"
                  />
                  Shioru’s
                </Link>
                <DashboardActions />
              </div>
              <div className="relative z-10 mt-10 flex max-w-xl items-center gap-4 sm:mt-14 sm:pr-32">
                {user.avatar ? (
                  <img
                    src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.webp?size=64`}
                    alt=""
                    className="ring-primary/20 size-14 shrink-0 rounded-full ring-2"
                  />
                ) : (
                  <div className="bg-primary/20 flex size-14 shrink-0 items-center justify-center rounded-full text-xl font-bold">
                    {user.username.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-base-content/60 text-sm">
                    {t("dashboard.welcomeBack", "Welcome back")}
                  </p>
                  <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">
                    {user.globalName ?? user.username}
                  </h1>
                </div>
              </div>
              <p className="text-base-content/60 relative z-10 mt-4 max-w-md text-sm leading-relaxed">
                {t(
                  "dashboard.heroDescription",
                  "Manage your servers with Shioru, all in one place.",
                )}
              </p>
              {adminUserId === user.id && (
                <Link
                  to="/dashboard/admin"
                  data-dashboard-entry
                  className="group bg-base-100/70 hover:bg-base-100 relative z-10 mt-5 inline-flex w-fit items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors"
                >
                  <ShieldCheckIcon
                    className="text-primary size-4 shrink-0"
                    aria-hidden="true"
                  />
                  {t("dashboard.adminDashboard", "Admin Dashboard")}
                  <ArrowRightIcon
                    className="text-base-content/30 group-hover:text-primary size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              )}
              <img
                src="/assets/images/shioru-sit.webp"
                alt=""
                className="pointer-events-none absolute -right-8 -bottom-8 h-40 object-contain object-bottom opacity-20 sm:-right-6 sm:-bottom-12 sm:h-64 sm:opacity-70 lg:right-10 lg:h-72"
              />
            </div>

            {/* Section title */}
            <div
              className={`mb-6 flex items-end justify-between ${revealClass}`}
              style={showServers ? { animationDelay: "0.06s" } : undefined}
            >
              <div>
                <h2 className="text-lg font-semibold">
                  {t("dashboard.selectServer", "Select a server")}
                </h2>
                <p className="text-base-content/50 mt-1 text-sm">
                  {t(
                    "dashboard.selectServerDesc",
                    "Choose a server you want to manage.",
                  )}
                </p>
              </div>
              <span className="badge badge-ghost">
                {guilds.length} {t("dashboard.servers", "servers")}
              </span>
            </div>

            {/* Guild grid */}
            {guilds.length === 0 ? (
              <div className="border-base-content/5 bg-base-200/50 rounded-2xl border p-12 text-center">
                <ServerIcon className="text-base-content/20 mx-auto mb-4 size-12" />
                <p className="text-base-content/50">
                  {t(
                    "dashboard.noGuilds",
                    "No servers found. Make sure the bot is in your server.",
                  )}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {guilds.map((guild, index) => (
                  <Link
                    key={guild.id}
                    to={`/dashboard/${guild.id}`}
                    data-dashboard-entry
                    className={`group border-base-content/5 bg-base-200/50 hover:border-primary/20 hover:bg-base-200 hover:shadow-primary/5 relative overflow-hidden rounded-2xl border p-5 transition-colors duration-200 hover:shadow-xl ${revealClass}`}
                    style={
                      showServers
                        ? {
                            animationDelay: `${0.12 + Math.min(index * 0.06, 0.48)}s`,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-4">
                      {guild.icon ? (
                        <img
                          src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.webp?size=64`}
                          alt={guild.name}
                          className="size-12 rounded-xl"
                        />
                      ) : (
                        <div className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-xl text-lg font-bold">
                          {guild.name.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-semibold">{guild.name}</h3>
                        <p className="text-base-content/40 text-xs">
                          ID: {guild.id}
                        </p>
                      </div>
                      <ArrowRightIcon className="text-base-content/20 group-hover:text-primary size-5 transition-transform group-hover:translate-x-1" />
                    </div>
                    {(typeof guild.memberCount === "number" ||
                      guild.preferredLocale ||
                      (guild.joinedAt &&
                        Number.isFinite(Date.parse(guild.joinedAt))) ||
                      guild.verified === true) && (
                      <div className="border-base-content/5 text-base-content/60 mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-3 text-xs">
                        {typeof guild.memberCount === "number" && (
                          <span className="flex items-center gap-1">
                            <UsersIcon className="size-4" aria-hidden="true" />
                            {guild.memberCount.toLocaleString()}{" "}
                            {t("dashboard.memberCount", "Members")}
                          </span>
                        )}
                        {guild.preferredLocale && (
                          <span className="flex items-center gap-1">
                            <GlobeAltIcon
                              className="size-4"
                              aria-hidden="true"
                            />
                            {guild.preferredLocale}
                          </span>
                        )}
                        {guild.joinedAt &&
                          Number.isFinite(Date.parse(guild.joinedAt)) && (
                            <span className="flex items-center gap-1">
                              <CalendarDaysIcon
                                className="size-4"
                                aria-hidden="true"
                              />
                              {t("dashboard.botJoinedAt", "Bot joined")}:{" "}
                              {new Date(guild.joinedAt).toLocaleDateString()}
                            </span>
                          )}
                        {guild.verified === true && (
                          <span className="text-primary flex items-center gap-1">
                            <CheckBadgeIcon
                              className="size-4"
                              aria-hidden="true"
                            />
                            {t("dashboard.verified", "Verified")}
                          </span>
                        )}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </section>

          <DashboardFooter modalPolicies />
        </Main>
      </div>

      {/* Logout confirmation modal */}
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
                const modal = document.getElementById(
                  "logout-modal",
                ) as HTMLDialogElement;
                modal?.close();
                logout();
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
    </>
  );
}
