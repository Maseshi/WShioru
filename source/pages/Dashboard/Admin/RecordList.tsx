import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRightIcon,
  CheckBadgeIcon,
  ServerIcon,
  UserIcon,
  UsersIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

type RecordData = Record<string, unknown>;
const asRecord = (value: unknown): RecordData =>
  value && typeof value === "object" ? (value as RecordData) : {};

function RecordIcon({ url, mode }: { url: unknown; mode: "guilds" | "users" }) {
  const [failed, setFailed] = useState(false);
  const Icon = mode === "guilds" ? ServerIcon : UserIcon;
  return typeof url === "string" && /^https?:\/\//i.test(url) && !failed ? (
    <img
      src={url}
      alt=""
      onError={() => setFailed(true)}
      className="bg-base-300 size-11 shrink-0 rounded-xl object-cover"
    />
  ) : (
    <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
      <Icon className="size-5" aria-hidden="true" />
    </span>
  );
}

export default function RecordList({
  entries,
  mode,
  onDelete,
}: {
  entries: [string, unknown][];
  mode: "guilds" | "users";
  onDelete?: (id: string, name: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const isGuild = mode === "guilds";
  return (
    <section className="border-base-content/5 bg-base-200/50 overflow-hidden rounded-2xl border">
      <div className="border-base-content/5 border-b px-5 py-4">
        <h2 className="font-semibold">
          {isGuild ? t("admin.guilds", "Servers") : t("admin.users", "Users")}
        </h2>
        <p className="text-base-content/50 mt-1 text-xs">
          {t("admin.recordsOnPage", {
            count: entries.length,
            formattedCount: entries.length.toLocaleString(
              i18n.resolvedLanguage,
            ),
            defaultValue: "{{formattedCount}} records on this page",
          })}
        </p>
      </div>
      <div className="text-base-content/40 border-base-content/5 hidden grid-cols-[minmax(0,1fr)_8rem_8rem_5rem] gap-4 border-b px-5 py-3 text-xs font-medium md:grid">
        <span>
          {isGuild
            ? t("admin.guildIdentity", "Server")
            : t("dashboard.user", "User")}
        </span>
        <span>
          {isGuild
            ? t("admin.fields.memberCount", "Members")
            : t("admin.fields.level", "Level")}
        </span>
        <span>
          {isGuild ? t("admin.fields.preferredLocale", "Language") : "EXP"}
        </span>
        <span className="sr-only">{t("admin.view", "View")}</span>
      </div>
      <ul className="divide-base-content/5 divide-y">
        {entries.map(([id, value]) => {
          const item = asRecord(value);
          const leveling = asRecord(item.leveling);
          const nameValue = isGuild ? item.name : item.username;
          const name =
            typeof nameValue === "string" && nameValue.trim()
              ? nameValue
              : isGuild
                ? t("admin.guildFallback", "Server")
                : t("dashboard.user", "User");
          const members =
            typeof item.memberCount === "number" &&
            Number.isFinite(item.memberCount)
              ? item.memberCount.toLocaleString()
              : "—";
          const locale =
            typeof item.preferredLocale === "string" && item.preferredLocale
              ? item.preferredLocale
              : "—";
          const level =
            typeof leveling.level === "number"
              ? leveling.level.toLocaleString()
              : "—";
          const exp =
            typeof leveling.exp === "number"
              ? leveling.exp.toLocaleString()
              : "—";
          return (
            <li key={id} className="flex items-center">
              <Link
                to={`/dashboard/admin/${mode}/${id}`}
                className="hover:bg-base-200 focus-visible:outline-primary group grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] items-center gap-4 px-5 py-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] md:grid-cols-[minmax(0,1fr)_8rem_8rem]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <RecordIcon
                    url={isGuild ? item.iconURL : item.avatar}
                    mode={mode}
                  />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate font-semibold">{name}</span>
                      {isGuild && item.verified === true && (
                        <CheckBadgeIcon
                          className="text-primary size-4 shrink-0"
                          aria-label={t("admin.fields.verified", "Verified")}
                        />
                      )}
                    </span>
                    <span className="text-base-content/40 mt-0.5 block truncate text-xs">
                      ID: {id}
                    </span>
                    <span className="text-base-content/50 mt-1 flex items-center gap-1 text-xs md:hidden">
                      {isGuild ? (
                        <>
                          <UsersIcon className="size-3.5" />
                          {t("admin.guildMembersCount", {
                            count: members,
                            defaultValue: "{{count}} members",
                          })}
                          <span aria-hidden="true">·</span>
                          {locale}
                        </>
                      ) : (
                        <>
                          {t("admin.fields.level", "Level")} {level}
                          <span aria-hidden="true">·</span>
                          {exp} EXP
                        </>
                      )}
                    </span>
                  </span>
                </span>
                <span className="text-base-content/70 hidden text-sm tabular-nums md:block">
                  {isGuild ? members : level}
                </span>
                <span className="text-base-content/70 hidden text-sm tabular-nums md:block">
                  {isGuild ? locale : exp}
                </span>
              </Link>
              {onDelete && (
                <button
                  type="button"
                  className="btn btn-ghost btn-square btn-sm text-error shrink-0"
                  aria-label={t("admin.deleteRecordFor", {
                    name,
                    defaultValue: "Delete {{name}}",
                  })}
                  title={t("dashboard.delete", "Delete")}
                  onClick={() => onDelete(id, name)}
                >
                  <TrashIcon className="size-4" aria-hidden="true" />
                </button>
              )}
              <Link to={`/dashboard/admin/${mode}/${id}`} className="btn btn-ghost btn-square btn-sm text-base-content/40 hover:text-primary mr-3 shrink-0" aria-label={t("admin.viewGuild", { name, defaultValue: "View {{name}}" })}>
                <ArrowRightIcon className="size-5" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
