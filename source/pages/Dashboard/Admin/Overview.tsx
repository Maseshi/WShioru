import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRightIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  CommandLineIcon,
  ServerIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";

type OverviewData = {
  storedGuilds?: unknown;
  storedUsers?: unknown;
  statistics?: unknown;
};

export default function Overview({ data }: { data: OverviewData }) {
  const { t } = useTranslation();
  const statistics =
    data.statistics && typeof data.statistics === "object"
      ? (data.statistics as Record<string, unknown>)
      : {};
  const size =
    statistics.size && typeof statistics.size === "object"
      ? (statistics.size as Record<string, unknown>)
      : {};
  const commands =
    statistics.commands && typeof statistics.commands === "object"
      ? Object.entries(statistics.commands)
          .filter(
            (entry): entry is [string, number] =>
              typeof entry[1] === "number" &&
              Number.isFinite(entry[1]) &&
              entry[1] >= 0,
          )
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
      : [];
  const cards = [
    {
      key: "guilds",
      title: t("admin.storedGuilds", "Servers in database"),
      value: data.storedGuilds,
      icon: ServerIcon,
    },
    {
      key: "users",
      title: t("admin.storedUsers", "Users in database"),
      value: data.storedUsers,
      icon: UsersIcon,
    },
    {
      key: "worked",
      title: t("admin.successfulUses", "Successful interactions"),
      value: size.worked,
      icon: CommandLineIcon,
    },
  ];
  const links = [
    {
      to: "statistics",
      title: t("admin.statistics", "Statistics"),
      description: t(
        "admin.overviewStatisticsDesc",
        "View cumulative command usage.",
      ),
      icon: ChartBarIcon,
    },
    {
      to: "chat",
      title: t("admin.chat", "Chat"),
      description: t(
        "admin.overviewChatDesc",
        "Manage the bot's custom responses.",
      ),
      icon: ChatBubbleLeftRightIcon,
    },
    {
      to: "guilds",
      title: t("admin.guilds", "Servers"),
      description: t(
        "admin.overviewGuildsDesc",
        "Browse server data and leaderboards.",
      ),
      icon: ServerIcon,
    },
    {
      to: "users",
      title: t("admin.users", "Users"),
      description: t(
        "admin.overviewUsersDesc",
        "Look up users and their settings.",
      ),
      icon: UsersIcon,
    },
  ];
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ key, title, value, icon: Icon }) => (
          <div
            key={key}
            className="border-base-content/5 bg-base-200/50 rounded-2xl border p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-base-content/60 text-sm">{title}</p>
              <span className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
                <Icon className="size-5" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold tabular-nums">
              {typeof value === "number" ? value.toLocaleString() : "—"}
            </p>
          </div>
        ))}
      </div>
      <section className="border-base-content/5 bg-base-200/50 rounded-2xl border p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">
              {t("admin.topCommands", "Most used commands")}
            </h2>
            <p className="text-base-content/50 mt-1 text-sm">
              {t(
                "admin.topCommandsDesc",
                "Top commands by cumulative successful uses.",
              )}
            </p>
          </div>
          <Link
            className="btn btn-ghost btn-sm"
            to="/dashboard/admin/statistics"
          >
            {t("admin.viewStatistics", "View statistics")}{" "}
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>
        {commands.length ? (
          <div className="space-y-4">
            {commands.map(([name, count], index) => (
              <div key={name}>
                <div className="mb-1.5 flex items-center gap-3 text-sm">
                  <span className="text-base-content/40 w-5 tabular-nums">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">
                    /{name}
                  </span>
                  <span className="text-base-content/60 tabular-nums">
                    {count.toLocaleString()}
                  </span>
                </div>
                <div className="bg-base-300 h-2 overflow-hidden rounded-full">
                  <div
                    className="bg-primary h-full rounded-full"
                    style={{
                      width: `${commands[0][1] ? (count / commands[0][1]) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-base-content/50 bg-base-200/60 rounded-xl p-6 text-center text-sm">
            {t("admin.noStatistics", "No usage data yet.")}
          </div>
        )}
      </section>
      <section>
        <h2 className="mb-4 text-lg font-semibold">
          {t("admin.quickLinks", "Quick access")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {links.map(({ to, title, description, icon: Icon }) => (
            <Link
              key={to}
              to={`/dashboard/admin/${to}`}
              className="group border-base-content/5 bg-base-200/50 hover:border-primary/20 hover:bg-base-200 flex items-center gap-4 rounded-2xl border p-5 transition-colors"
            >
              <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{title}</span>
                <span className="text-base-content/50 mt-1 block text-sm">
                  {description}
                </span>
              </span>
              <ArrowRightIcon className="text-base-content/30 group-hover:text-primary size-5 shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
