import { useTranslation } from "react-i18next";
import PolicyContent from "@/components/Policy/Content";
import PolicyUpdatedAt from "@/components/Policy/UpdatedAt";

export default function TermsOfUse() {
  const { t } = useTranslation();

  return (
    <article>
      <title>{`${t("termsOfUse")} | Shioru's`}</title>
      <meta name="description" content={t("servicesGoal")} />
      <meta property="og:title" content={`${t("termsOfUse")} | Shioru's`} />
      <meta property="og:description" content={t("servicesGoal")} />
      <meta property="og:url" content="https://shiorus.web.app/terms-of-use" />
      <header className="hero">
        <div className="hero-content text-center">
          <div>
            <div className="py-4 text-center text-5xl font-bold">✅</div>
            <h1 className="text-success text-center text-5xl font-bold">
              {t("termsOfUse")}
            </h1>
            <p>{t("servicesGoal")}</p>
            <PolicyUpdatedAt />
          </div>
        </div>
      </header>
      <section className="prose lg:prose-xl container mx-auto px-4 py-8">
        <PolicyContent policy="terms-of-use" />
      </section>
    </article>
  );
}
