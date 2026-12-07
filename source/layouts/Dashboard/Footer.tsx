import PolicyLinks from "@/components/Policy/Links";
import CookieSettingsButton from "@/components/Cookies/SettingsButton";
import { useTranslation } from "react-i18next";

export default function DashboardFooter({
  modalPolicies = false,
}: {
  modalPolicies?: boolean;
}) {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto px-4 py-4">
      <div className="text-base-content/40 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>
          © {year} Maseshi.{" "}
          {t("dashboard.allRightsReserved", "All rights reserved.")}
        </span>
        <div className="flex flex-wrap gap-3">
          <PolicyLinks
            modal={modalPolicies}
            className="hover:text-base-content transition-colors"
          />
          <CookieSettingsButton className="hover:text-base-content transition-colors" />
        </div>
      </div>
    </footer>
  );
}
