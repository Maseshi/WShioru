import { useTranslation } from "react-i18next";
import {
  ClockIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import EmptyState from "./EmptyState";

type Entry = Record<string, unknown>;
const record = (value: unknown): Entry =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Entry)
    : {};
const text = (value: unknown) =>
  typeof value === "string" && value ? value : "—";

export default function ActivityLog({
  data,
}: {
  data?: Record<string, unknown>;
}) {
  const { t, i18n } = useTranslation();
  const entries = Object.entries(data ?? {})
    .map(([id, value]): Entry & { id: string } => ({ ...record(value), id }))
    .sort((a, b) => {
      const time = (value: unknown) =>
        typeof value === "string" ? Date.parse(value) || 0 : 0;
      return (
        time(b.at) - time(a.at) || String(b.id).localeCompare(String(a.id))
      );
    });
  if (!entries.length)
    return (
      <EmptyState
        icon={ClockIcon}
        title={t("admin.emptyAudit", "No activity yet")}
        description={t(
          "admin.emptyAuditDesc",
          "Admin changes will appear here.",
        )}
      />
    );
  const date = new Intl.DateTimeFormat(i18n.resolvedLanguage, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  return (
    <section className="border-base-content/5 bg-base-200/50 overflow-hidden rounded-2xl border">
      <div className="border-base-content/5 border-b px-5 py-4">
        <h2 className="font-semibold">
          {t("admin.auditRecent", "Recent activity")}
        </h2>
        <p className="text-base-content/50 mt-1 text-sm">
          {t("admin.auditRecentDesc", "Showing up to 100 recent records.")}
        </p>
      </div>
      <ol className="divide-base-content/5 divide-y">
        {entries.map((entry) => {
          const action =
            entry.action === "delete"
              ? "delete"
              : entry.action === "update"
                ? "update"
                : "other";
          const Icon =
            action === "delete"
              ? TrashIcon
              : action === "update"
                ? PencilSquareIcon
                : ClockIcon;
          const outcome = ["pending", "success", "failed", "conflict"].includes(
            String(entry.outcome),
          )
            ? String(entry.outcome)
            : "recorded";
          const timestamp =
            typeof entry.at === "string" ? Date.parse(entry.at) : NaN;
          return (
            <li
              key={String(entry.id)}
              className="flex gap-3 px-5 py-4 sm:gap-4"
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${action === "delete" ? "bg-error/10 text-error" : "bg-primary/10 text-primary"}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">
                    {t(`admin.auditAction.${action}`, action)}
                  </h3>
                  <span
                    className={`badge badge-sm ${outcome === "failed" || outcome === "conflict" ? "badge-error badge-outline" : outcome === "pending" ? "badge-warning badge-outline" : "badge-ghost"}`}
                  >
                    {t(`admin.auditOutcome.${outcome}`, outcome)}
                  </span>
                  <time
                    className="text-base-content/45 text-xs sm:ml-auto"
                    dateTime={
                      typeof entry.at === "string" && Number.isFinite(timestamp)
                        ? entry.at
                        : undefined
                    }
                  >
                    {Number.isFinite(timestamp) ? date.format(timestamp) : "—"}
                  </time>
                </div>
                <p className="text-base-content/60 mt-2 text-sm break-all">
                  <span className="text-base-content/40">
                    {t("admin.auditPath", "Path")}:{" "}
                  </span>
                  {text(entry.path)}
                </p>
                <p className="text-base-content/50 mt-1 text-xs break-all">
                  {t("admin.auditActor", "Admin ID")}: {text(entry.actor)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
