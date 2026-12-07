import { useTranslation } from "react-i18next";
import PolicyContent from "@/components/Policy/Content";
import PolicyUpdatedAt from "@/components/Policy/UpdatedAt";

export default function PrivacyPolicy() {
  const { t } = useTranslation();

  return (
    <article>
      <title>{`${t("privacyPolicy")} | Shioru's`}</title>
      <meta name="description" content={t("weCareAboutYourPrivacy")} />
      <meta property="og:title" content={`${t("privacyPolicy")} | Shioru's`} />
      <meta property="og:description" content={t("weCareAboutYourPrivacy")} />
      <meta
        property="og:url"
        content="https://shiorus.web.app/privacy-policy"
      />
      <header className="hero">
        <div className="hero-content text-center">
          <div>
            <div className="py-4 text-center text-5xl font-bold">🛡️</div>
            <h1 className="text-primary text-center text-5xl font-bold">
              {t("privacyPolicy")}
            </h1>
            <p>{t("weCareAboutYourPrivacy")}</p>
            <PolicyUpdatedAt />
          </div>
        </div>
      </header>
      <section className="prose lg:prose-xl container mx-auto px-4 py-8">
        <PolicyContent policy="privacy-policy" />
      </section>
    </article>
  );
}
