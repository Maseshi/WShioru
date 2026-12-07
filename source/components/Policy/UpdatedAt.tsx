import { useTranslation } from "react-i18next";

export default function PolicyUpdatedAt() {
  const { t, i18n } = useTranslation();
  const date = new Intl.DateTimeFormat(i18n.resolvedLanguage || "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date("2026-12-07T00:00:00Z"));
  return <time dateTime="2026-12-07">{t("lastUpdatedAt", { date })}</time>;
}
