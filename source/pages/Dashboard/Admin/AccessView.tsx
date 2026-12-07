import { useTranslation } from "react-i18next";
import {
  PlusIcon,
  ShieldCheckIcon,
  TrashIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import EmptyState from "./EmptyState";

export default function AccessView({
  owners,
  admins,
  onAdd,
  onRemove,
}: {
  owners: string[];
  admins: Record<string, unknown>;
  onAdd: () => void;
  onRemove: (id: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const entries = Object.entries(admins);
  return (
    <div className="space-y-5">
      <section className="border-base-content/5 bg-base-200/50 rounded-2xl border p-5">
        <div className="flex items-start gap-3">
          <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
            <ShieldCheckIcon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-semibold">
              {t("admin.accessOwner", "Owners")}
            </h2>
            <p className="text-base-content/50 mt-1 text-sm">
              {t(
                "admin.accessOwnerDesc",
                "Owners can manage administrator access.",
              )}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {owners.length ? (
                owners.map((id) => (
                  <span
                    key={id}
                    className="bg-base-100 text-base-content/70 rounded-lg px-3 py-1.5 font-mono text-xs break-all"
                  >
                    {id}
                  </span>
                ))
              ) : (
                <span className="text-base-content/50 text-sm">—</span>
              )}
            </div>
          </div>
        </div>
      </section>
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">
              {t("admin.accessAdmins", "Administrators")}
            </h2>
            <p className="text-base-content/50 mt-1 text-sm">
              {t("admin.accessAdminCount", {
                count: entries.length,
                formattedCount: entries.length.toLocaleString(
                  i18n.resolvedLanguage,
                ),
                defaultValue: "{{formattedCount}} administrators",
              })}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onAdd}
          >
            <PlusIcon className="size-4" aria-hidden="true" />
            {t("admin.addAdmin", "Add admin")}
          </button>
        </div>
        {entries.length === 0 ? (
          <EmptyState
            icon={ShieldCheckIcon}
            title={t("admin.emptyAdmins", "No additional admins")}
            description={t(
              "admin.emptyAdminsDesc",
              "Owners can grant access using a Discord User ID.",
            )}
          />
        ) : (
          <ul className="border-base-content/5 bg-base-200/50 divide-base-content/5 divide-y overflow-hidden rounded-2xl border">
            {entries.map(([id, role]) => (
              <li
                key={id}
                className="flex flex-wrap items-center gap-3 px-5 py-4"
              >
                <span className="bg-base-100 text-base-content/50 flex size-10 shrink-0 items-center justify-center rounded-xl">
                  <UserIcon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base-content/50 text-xs">
                    Discord User ID
                  </p>
                  <p className="mt-1 font-mono text-sm break-all">{id}</p>
                </div>
                <span className="badge badge-ghost text-xs">
                  {role === "admin"
                    ? t("admin.accessRole", "Admin")
                    : t("admin.accessUnknownRole", "Unknown role")}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm text-error"
                  onClick={() => onRemove(id)}
                  aria-label={t("admin.removeAccessFor", {
                    id,
                    defaultValue: "Remove access for {{id}}",
                  })}
                >
                  <TrashIcon className="size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {t("admin.removeAccess", "Remove access")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
