import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import DashboardActions from "./Actions";

export default function DashboardNav() {
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <header className="bg-base-200 sticky top-0 z-30">
      <nav className="navbar">
        <div className="flex-1 space-x-2">
          {/* Logo */}
          <Link to="/dashboard" className="btn btn-ghost">
            <div className="avatar">
              <div className="w-8 rounded-full">
                <img
                  src="/assets/images/shioru.webp"
                  alt={t("shioruAvatarAlternate", "Shioru")}
                  width="32"
                  height="32"
                />
              </div>
            </div>
            <span className="text-sm font-semibold">Shioru's</span>
          </Link>
          <span className="bg-primary/10 text-primary rounded-md px-2 py-0.5 text-xs font-medium">
            {t("dashboard.title", "Dashboard")}
          </span>
        </div>

        <div className="flex-none">
          {/* User */}
          {user && (
            <div className="flex items-center">
              <div className="mr-2 hidden items-center gap-2 sm:flex">
                {user.avatar ? (
                  <img
                    src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.webp?size=32`}
                    alt={user.username}
                    className="size-7 rounded-full"
                  />
                ) : (
                  <div className="bg-primary/10 flex size-7 items-center justify-center rounded-full text-xs font-bold">
                    {user.username.charAt(0)}
                  </div>
                )}
                <span className="text-sm">
                  {user.globalName ?? user.username}
                </span>
              </div>
              <DashboardActions />
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
