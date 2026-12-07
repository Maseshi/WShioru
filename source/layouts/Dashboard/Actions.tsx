import { useTranslation } from "react-i18next";
import {
  ArrowRightStartOnRectangleIcon,
  LanguageIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import { useIsDarkMode } from "@/hooks/useIsDarkMode";

export default function DashboardActions() {
  const { t, i18n } = useTranslation();
  const isDarkMode = useIsDarkMode();
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        className="btn btn-ghost btn-square btn-sm text-base-content/60"
        onClick={() =>
          void i18n.changeLanguage(i18n.language === "th" ? "en-US" : "th")
        }
        aria-label={t("toggleLanguage", "Toggle language")}
        title={t("toggleLanguage", "Toggle language")}
      >
        <LanguageIcon className="size-5" aria-hidden="true" />
      </button>
      <label
        className="btn btn-ghost btn-square btn-sm text-base-content/60 swap swap-rotate"
        title={t("toggleTheme", "Toggle theme")}
      >
        <input
          type="checkbox"
          aria-label={t("toggleTheme", "Toggle theme")}
          className="theme-controller"
          value={isDarkMode ? "light" : "dark"}
        />
        <SunIcon
          className={`swap-${isDarkMode ? "on" : "off"} size-5`}
          aria-hidden="true"
        />
        <MoonIcon
          className={`swap-${isDarkMode ? "off" : "on"} size-5`}
          aria-hidden="true"
        />
      </label>
      <button
        type="button"
        onClick={() =>
          (
            document.getElementById("logout-modal") as HTMLDialogElement | null
          )?.showModal()
        }
        className="btn btn-ghost btn-square btn-sm text-base-content/60 hover:text-error"
        aria-label={t("dashboard.logout", "Logout")}
        title={t("dashboard.logout", "Logout")}
      >
        <ArrowRightStartOnRectangleIcon className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
