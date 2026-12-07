import { useTranslation } from "react-i18next";
import { openCookieSettings } from "@/services/consent";

export default function CookieSettingsButton({
  className = "",
}: {
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <button type="button" className={className} onClick={openCookieSettings}>
      {t("cookies.settings", "Cookie settings")}
    </button>
  );
}
