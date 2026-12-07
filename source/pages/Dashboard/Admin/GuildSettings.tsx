import type { ComponentType, SVGProps } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRightIcon,
  BellIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
  LanguageIcon,
  MusicalNoteIcon,
  ShieldCheckIcon,
  ShieldExclamationIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";

type Data = Record<string, unknown>;
type Item = {
  key: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  value: unknown;
  destination: string;
};
const object = (value: unknown): Data =>
  value && typeof value === "object" ? (value as Data) : {};
const known = new Set([
  "joinedAt",
  "createdAt",
  "description",
  "iconURL",
  "preferredLocale",
  "memberCount",
  "name",
  "verified",
  "language",
  "djs",
  "antibot",
  "captcha",
  "notification",
  "afk",
  "chat",
]);
export const extraGuildData = (guild: Data) =>
  Object.fromEntries(Object.entries(guild).filter(([key]) => !known.has(key)));

export default function GuildSettings({
  guild,
  guildId,
}: {
  guild: Data;
  guildId: string;
}) {
  const { t, i18n } = useTranslation();
  const base = `/dashboard/admin/guilds/${guildId}`;
  const sections: Item[] = [
    {
      key: "language",
      label: t("dashboard.language", "Language"),
      icon: LanguageIcon,
      value: guild.language,
      destination: `${base}/settings/language`,
    },
    {
      key: "djs",
      label: t("dashboard.djs", "DJ mode"),
      icon: MusicalNoteIcon,
      value: guild.djs,
      destination: `${base}/settings/djs`,
    },
    {
      key: "antibot",
      label: t("dashboard.antibot", "Anti-bot"),
      icon: ShieldCheckIcon,
      value: guild.antibot,
      destination: `${base}/settings/antibot`,
    },
    {
      key: "captcha",
      label: t("dashboard.captcha", "Captcha"),
      icon: ShieldExclamationIcon,
      value: guild.captcha,
      destination: `${base}/settings/captcha`,
    },
    {
      key: "notification",
      label: t("dashboard.notification", "Notifications"),
      icon: BellIcon,
      value: guild.notification,
      destination: `${base}/settings/notification`,
    },
    {
      key: "chat",
      label: t("admin.guildChatStored", "Stored chat data"),
      icon: ChatBubbleLeftRightIcon,
      value: guild.chat,
      destination: `${base}/chat`,
    },
    {
      key: "afk",
      label: t("admin.guildAfk", "AFK records"),
      icon: ClockIcon,
      value: guild.afk,
      destination: `${base}/details/afk`,
    },
  ];
  const additional = extraGuildData(guild);
  if (Object.keys(additional).length)
    sections.push({
      key: "additional",
      label: t("admin.guildAdditional", "Other saved data"),
      icon: Squares2X2Icon,
      value: additional,
      destination: `${base}/details/additional`,
    });
  const colors: Record<string, string> = {
    language: "bg-blue-500/10 text-blue-500",
    djs: "bg-purple-500/10 text-purple-500",
    antibot: "bg-red-500/10 text-red-500",
    captcha: "bg-emerald-500/10 text-emerald-500",
    notification: "bg-amber-500/10 text-amber-500",
    chat: "bg-cyan-500/10 text-cyan-500",
    afk: "bg-indigo-500/10 text-indigo-500",
    additional: "bg-base-300 text-base-content/60",
  };
  const count = (n: number) =>
    t("admin.guildSettingsCount", {
      count: n,
      formattedCount: n.toLocaleString(i18n.resolvedLanguage),
      defaultValue: "{{formattedCount}} records",
    });
  return (
    <section className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((item) => {
          const data = object(item.value);
          const hasData = item.value != null && Object.keys(data).length > 0;
          let summary = t("admin.guildSettingsEmpty", "No saved data");
          if (hasData) {
            if (typeof data.enable === "boolean")
              summary = data.enable
                ? t("admin.guildEnabled", "Enabled")
                : t("admin.guildDisabled", "Disabled");
            else if (item.key === "language" && typeof data.type === "string")
              summary =
                data.type +
                (data.type === "CUSTOM" && typeof data.locale === "string"
                  ? ` · ${data.locale}`
                  : "");
            else if (item.key === "chat")
              summary = count(Object.keys(object(data.conversations)).length);
            else if (["afk", "notification", "additional"].includes(item.key))
              summary = count(Object.keys(data).length);
            else summary = t("admin.guildSettingsSaved", "Saved data");
          }
          const details: string[] = [];
          if (item.key === "djs" && hasData) {
            if (typeof data.only === "boolean")
              details.push(
                `${t("dashboard.djsOnly", "DJ only")}: ${data.only ? t("admin.yes", "Yes") : t("admin.no", "No")}`,
              );
            if (data.roles != null)
              details.push(
                `${t("dashboard.djRoles", "DJ roles")}: ${Object.keys(object(data.roles)).length.toLocaleString(i18n.resolvedLanguage)}`,
              );
            if (data.users != null)
              details.push(
                `${t("dashboard.djUsers", "DJ users")}: ${Object.keys(object(data.users)).length.toLocaleString(i18n.resolvedLanguage)}`,
              );
          }
          if (item.key === "antibot" && typeof data.all === "boolean")
            details.push(
              `${t("dashboard.antibotAll", "All bots")}: ${data.all ? t("admin.yes", "Yes") : t("admin.no", "No")}`,
            );
          if (item.key === "captcha") {
            if (typeof data.role === "string" && data.role)
              details.push(
                `${t("dashboard.captchaRole", "Role ID")}: ${data.role}`,
              );
            if (typeof data.text === "string" && data.text)
              details.push(
                `${t("dashboard.captchaText", "Captcha text")}: ${data.text}`,
              );
          }
          if (item.key === "notification" && hasData) {
            const enabled = Object.values(data).filter(
              (value) => object(value).enable === true,
            ).length;
            details.push(
              t("admin.guildNotificationEnabled", {
                count: enabled,
                formattedCount: enabled.toLocaleString(i18n.resolvedLanguage),
                defaultValue: "{{formattedCount}} enabled",
              }),
            );
          }
          if (item.key === "antibot" && data.bots != null)
            details.push(
              `${t("dashboard.antibotList", "Bot blocklist")}: ${Object.keys(object(data.bots)).length.toLocaleString(i18n.resolvedLanguage)}`,
            );
          if (
            item.key === "language" &&
            typeof data.locale === "string" &&
            data.locale &&
            data.type !== "CUSTOM"
          )
            details.push(
              `${t("dashboard.locale", "Language")}: ${data.locale}`,
            );
          if (item.key === "notification") {
            for (const [event, value] of Object.entries(data)
              .filter(([, value]) => object(value).enable === true)
              .slice(0, 2)) {
              const channel = object(value).channelId;
              details.push(
                `${t(`dashboard.event.${event}`, { defaultValue: event })}${typeof channel === "string" && channel ? ` · #${channel}` : ""}`,
              );
            }
          }
          if (item.key === "chat") {
            for (const conversation of Object.values(
              object(data.conversations),
            ).slice(0, 2)) {
              const first = Object.values(
                object(object(conversation).prompts),
              ).find((value) => typeof value === "string" && value);
              if (typeof first === "string") details.push(first);
            }
          }
          if (item.key === "afk") {
            for (const [id, entry] of Object.entries(data).slice(0, 2)) {
              const message = object(entry).message;
              details.push(
                `${id}${typeof message === "string" && message ? ` · ${message}` : ""}`,
              );
            }
          }
          const wide = item.key === "notification" || item.key === "chat";
          return (
            <Link
              key={item.key}
              to={item.destination}
              className={`group border-base-content/5 bg-base-200/50 hover:bg-base-200 hover:border-base-content/15 focus-visible:outline-primary flex min-w-0 flex-col rounded-2xl border p-5 transition-colors focus-visible:outline focus-visible:outline-2 ${wide ? "sm:col-span-2" : ""}`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${colors[item.key]}`}
                >
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{item.label}</span>
                  <span
                    className={`mt-0.5 block text-xs break-words ${data.enable === true ? "text-success" : "text-base-content/50"}`}
                  >
                    {summary}
                  </span>
                </span>
              </span>
              {details.length > 0 && (
                <span className="text-base-content/70 mt-4 flex flex-1 flex-col gap-2 text-sm">
                  {details.map((detail, index) => (
                    <span
                      key={index}
                      className={`line-clamp-2 break-words ${wide ? "bg-base-100/60 rounded-lg px-3 py-2" : ""}`}
                    >
                      {detail}
                    </span>
                  ))}
                </span>
              )}
              <span className="text-base-content/50 group-hover:text-primary mt-auto flex items-center gap-1 pt-4 text-xs font-medium">
                {t("admin.viewDetails", "View details")}
                <ArrowRightIcon
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
