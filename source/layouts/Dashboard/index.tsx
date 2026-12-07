import { Outlet, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import DashboardNavbar from "@/layouts/Dashboard/Navbar";
import Sidebar from "@/layouts/Dashboard/Sidebar";
import DashboardShell from "@/layouts/Dashboard/Shell";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import NoMatch from "@/pages/NoMatch";
import Header from "@/layouts/Default/Header";
import Footer from "@/layouts/Default/Footer";

const DRAWER_ID = "dashboard-drawer";

export default function DashboardLayout() {
  const { t } = useTranslation();
  const { user, guilds, loading, error, retry } = useAuth();
  const { guildId } = useParams();

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <>
        <DashboardNavbar />
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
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
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Header />
        <NoMatch />
        <Footer />
      </>
    );
  }

  const guild = guilds.find((g) => g.id === guildId);

  return (
    <DashboardShell
      drawerId={DRAWER_ID}
      sidebar={<Sidebar drawerId={DRAWER_ID} />}
      mobileHeader={
        <div className="flex items-center gap-2">
          {guild?.icon ? (
            <img
              src={`https://cdn.discordapp.com/icons/${guildId}/${guild.icon}.webp?size=64`}
              alt={guild.name}
              className="size-7 rounded-lg"
            />
          ) : (
            <div className="bg-primary/10 text-primary flex size-7 items-center justify-center rounded-lg text-xs font-bold">
              {guild?.name?.charAt(0) ?? "?"}
            </div>
          )}
          <span className="text-sm font-semibold">
            {guild?.name ?? "Server"}
          </span>
        </div>
      }
    >
      <Outlet />
    </DashboardShell>
  );
}
