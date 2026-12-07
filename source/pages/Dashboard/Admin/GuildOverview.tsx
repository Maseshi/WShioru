import { useTranslation } from "react-i18next";
import DeleteRecordAction from "./DeleteRecordAction";
import GuildSettings from "./GuildSettings";
import {
  CalendarDaysIcon,
  CheckBadgeIcon,
  GlobeAltIcon,
  ServerIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";

type GuildData = Record<string, unknown>;

export default function GuildOverview({
  guild,
  guildId,
  onDelete,
}: {
  guild: GuildData;
  guildId: string;
  onDelete: () => void;
}) {
  const { t, i18n } = useTranslation();
  const name =
    typeof guild.name === "string" && guild.name
      ? guild.name
      : t("admin.guildFallback", "Server");
  const description =
    typeof guild.description === "string" ? guild.description : "";
  const icon =
    typeof guild.iconURL === "string" && /^https?:\/\//i.test(guild.iconURL)
      ? guild.iconURL
      : "";
  const date = (value: unknown) => {
    if (typeof value !== "string" || !value) return "—";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? "—"
      : new Intl.DateTimeFormat(i18n.resolvedLanguage || "en-US", {
          dateStyle: "medium",
        }).format(parsed);
  };
  const cards = [
    {
      label: t("admin.fields.memberCount", "Members"),
      value:
        typeof guild.memberCount === "number"
          ? guild.memberCount.toLocaleString(i18n.resolvedLanguage)
          : "—",
      icon: UsersIcon,
    },
    {
      label: t("admin.fields.preferredLocale", "Preferred language"),
      value:
        typeof guild.preferredLocale === "string" && guild.preferredLocale
          ? guild.preferredLocale
          : "—",
      icon: GlobeAltIcon,
    },
    {
      label: t("admin.fields.createdAt", "Created"),
      value: date(guild.createdAt),
      icon: CalendarDaysIcon,
    },
    {
      label: t("admin.fields.joinedAt", "Bot joined"),
      value: date(guild.joinedAt),
      icon: CalendarDaysIcon,
    },
    {
      label: t("admin.guildVerified", "Discord verified"),
      value:
        guild.verified === true
          ? t("admin.yes", "Yes")
          : guild.verified === false
            ? t("admin.no", "No")
            : "—",
      icon: CheckBadgeIcon,
    },
  ];
  return (
    <div className="space-y-6">
      <div className="border-base-content/5 from-primary/10 via-base-200/80 to-secondary/10 relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 sm:p-8">
        {icon && (
          <img
            src={icon}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 blur-3xl saturate-150"
          />
        )}
        <div className="relative flex items-start gap-4 sm:items-center">
          {icon ? (
            <img
              src={icon}
              alt=""
              className="bg-base-200 size-16 shrink-0 rounded-2xl object-cover shadow-lg"
            />
          ) : (
            <div className="bg-primary/15 text-primary flex size-16 shrink-0 items-center justify-center rounded-2xl">
              <ServerIcon className="size-8" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold break-words sm:text-2xl">
                {name}
              </h2>
              {guild.verified === true && (
                <span className="badge badge-primary badge-soft gap-1">
                  <CheckBadgeIcon className="size-4" />
                  {t("admin.fields.verified", "Verified")}
                </span>
              )}
            </div>
            <p className="text-base-content/50 mt-1 text-sm">ID: {guildId}</p>
            <p className="text-base-content/60 mt-3 text-sm break-words">
              {description ||
                t(
                  "admin.noGuildDescription",
                  "This server has no description.",
                )}
            </p>
          </div>
        </div>
        <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {cards.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="bg-base-100/40 flex min-w-0 items-center gap-2 rounded-xl px-3 py-2 backdrop-blur-sm"
            >
              <Icon
                className="text-base-content/40 size-5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold break-words">{value}</p>
                <p className="text-base-content/50 text-xs">{label}</p>
              </div>
            </div>
          ))}
        </div>
        <DeleteRecordAction
          label={t("admin.deleteGuild", "Delete server data")}
          onDelete={onDelete}
        />
      </div>
      <GuildSettings guild={guild} guildId={guildId} />
    </div>
  );
}
