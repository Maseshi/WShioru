import { useTranslation } from "react-i18next";

interface DataViewProps {
  value: unknown;
}

function Value({ value, field }: DataViewProps & { field?: string }) {
  const { t } = useTranslation();
  if (value === null || value === undefined) {
    return <span className="text-base-content/40">—</span>;
  }
  if (
    typeof value === "string" &&
    ["iconURL", "avatar"].includes(field ?? "")
  ) {
    let imageUrl: URL | null = null;
    try {
      const parsed = new URL(value);
      if (parsed.protocol === "https:" || parsed.protocol === "http:")
        imageUrl = parsed;
    } catch {
      // Some legacy records store an identifier rather than an image URL.
    }
    if (imageUrl) {
      return (
        <a
          href={imageUrl.href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-3"
        >
          <img
            src={imageUrl.href}
            alt={t("admin.imagePreview", "Image preview")}
            className="bg-base-300 size-14 rounded-xl object-cover"
          />
          <span className="link link-hover text-primary text-xs">
            {t("admin.openImage", "Open image")}
          </span>
        </a>
      );
    }
  }
  if (typeof value === "object") {
    const entries = Object.entries(value);
    if (!entries.length) return <span className="text-base-content/40">—</span>;
    return (
      <dl className="border-base-content/10 divide-base-content/5 divide-y border-l pl-4">
        {entries.map(([key, child]) => (
          <div
            key={key}
            className="grid gap-1 py-2 sm:grid-cols-[minmax(9rem,1fr)_2fr] sm:gap-4"
          >
            <dt className="text-base-content/50 text-sm break-all">
              {t(`admin.fields.${key}`, { defaultValue: key })}
            </dt>
            <dd className="min-w-0 text-sm break-words">
              <Value value={child} field={key} />
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  if (typeof value === "boolean")
    return <>{value ? t("admin.yes", "Yes") : t("admin.no", "No")}</>;
  return <>{String(value)}</>;
}

export default function DataView({ value }: DataViewProps) {
  return (
    <div className="border-base-content/5 bg-base-200/50 overflow-x-auto rounded-2xl border p-5">
      <Value value={value} />
    </div>
  );
}
