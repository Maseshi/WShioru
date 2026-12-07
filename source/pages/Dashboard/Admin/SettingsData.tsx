import { useTranslation } from "react-i18next";

const isGroup = (
  value: unknown,
): value is Record<string, unknown> | unknown[] =>
  value !== null && typeof value === "object";

function Scalar({ value }: { value: unknown }) {
  const { t, i18n } = useTranslation();
  if (value === null || value === undefined || value === "")
    return <span className="text-base-content/40">—</span>;
  if (typeof value === "boolean")
    return (
      <span
        className={`badge badge-sm ${value ? "badge-success badge-soft" : "badge-ghost"}`}
      >
        {value ? t("admin.yes", "Yes") : t("admin.no", "No")}
      </span>
    );
  return (
    <span className="break-words whitespace-pre-wrap">
      {typeof value === "number"
        ? value.toLocaleString(i18n.resolvedLanguage)
        : String(value)}
    </span>
  );
}

export default function SettingsData({ value }: { value: unknown }) {
  const { t } = useTranslation();
  if (!isGroup(value))
    return (
      <p className="text-sm">
        <Scalar value={value} />
      </p>
    );
  const entries = Object.entries(value);
  if (!entries.length) return <p className="text-base-content/40 text-sm">—</p>;
  if (Array.isArray(value) && value.every((item) => !isGroup(item)))
    return (
      <ul className="flex flex-wrap gap-2">
        {value.map((item, index) => (
          <li
            key={index}
            className="bg-base-100 max-w-full rounded-lg px-3 py-2 text-sm"
          >
            <Scalar value={item} />
          </li>
        ))}
      </ul>
    );
  const fields = entries.filter(([, child]) => !isGroup(child));
  const groups = entries.filter(([, child]) => isGroup(child));
  const label = (key: string) =>
    Array.isArray(value)
      ? t("admin.settingsItem", {
          number: Number(key) + 1,
          defaultValue: "Item {{number}}",
        })
      : t(`admin.fields.${key}`, { defaultValue: key });
  return (
    <div className="space-y-3">
      {fields.length > 0 && (
        <dl className="grid gap-2 sm:grid-cols-2">
          {fields.map(([key, child]) => (
            <div key={key} className="bg-base-100 min-w-0 rounded-xl p-3">
              <dt className="text-base-content/50 text-xs break-words">
                {label(key)}
              </dt>
              <dd className="mt-1.5 text-sm font-medium">
                <Scalar value={child} />
              </dd>
            </div>
          ))}
        </dl>
      )}
      {groups.map(([key, child]) => (
        <section
          key={key}
          className="border-base-content/10 min-w-0 rounded-xl border p-3"
        >
          <h3 className="text-base-content/60 mb-3 text-xs font-semibold break-all">
            {label(key)}
          </h3>
          <SettingsData value={child} />
        </section>
      ))}
    </div>
  );
}
