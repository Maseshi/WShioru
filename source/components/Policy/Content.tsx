import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export type PolicyType = "terms-of-use" | "privacy-policy" | "cookie-policy";

export function PolicyMarkdown({ content }: { content: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{
        table: ({ children }) => (
          <div className="my-5 max-w-full overflow-x-auto">
            <table className="min-w-full">{children}</table>
          </div>
        ),
      }}
    >
      {content}
    </Markdown>
  );
}

export default function PolicyContent({ policy }: { policy: PolicyType }) {
  const { t, i18n } = useTranslation();
  const [content, setContent] = useState("");
  const [loadedKey, setLoadedKey] = useState("");
  const language = i18n.resolvedLanguage?.startsWith("th") ? "th" : "en-US";
  const key = `${language}/${policy}`;
  useEffect(() => {
    let active = true;
    import(`@/assets/documents/${language}/${policy}.md?raw`)
      .then((module) => {
        if (active) {
          setContent(module.default);
          setLoadedKey(key);
        }
      })
      .catch(() => {
        if (active) {
          setContent(t("documentNotFound", { locate: language }));
          setLoadedKey(key);
        }
      });
    return () => {
      active = false;
    };
  }, [key, language, policy, t]);
  return loadedKey === key ? (
    <PolicyMarkdown content={content} />
  ) : (
    <div className="flex justify-center py-8" role="status">
      <span className="loading loading-spinner text-primary" />
      <span className="sr-only">{t("admin.loading", "Loading...")}</span>
    </div>
  );
}
