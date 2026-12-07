import PolicyContent from "@/components/Policy/Content";
import PolicyUpdatedAt from "@/components/Policy/UpdatedAt";
import { useTranslation } from "react-i18next";

export default function CookiePolicy() {
  const { t } = useTranslation();

  return (
    <article>
      <title>{`${t("cookiePolicy")} | Shioru's`}</title>
      <meta name="description" content={t("learnMoreAboutCookiesPolicy")} />
      <meta property="og:title" content={`${t("cookiePolicy")} | Shioru's`} />
      <meta
        property="og:description"
        content={t("learnMoreAboutCookiesPolicy")}
      />
      <meta property="og:url" content="https://shiorus.web.app/cookie-policy" />
      <header className="hero">
        <div className="hero-content text-center">
          <div>
            <div className="py-4 text-center text-5xl font-bold">🍪</div>
            <h1 className="text-center text-5xl font-bold text-yellow-800">
              {t("cookiePolicy")}
            </h1>
            <p>{t("learnMoreAboutCookiesPolicy")}</p>
            <PolicyUpdatedAt />
          </div>
        </div>
      </header>
      <section className="prose lg:prose-xl container mx-auto px-4 py-8">
        <PolicyContent policy="cookie-policy" />
      </section>
    </article>
  );
}
