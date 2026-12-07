import { useTranslation } from "react-i18next";
import DeleteRecordAction from "./DeleteRecordAction";
import {
  SparklesIcon,
  TrophyIcon,
  UserIcon,
} from "@heroicons/react/24/outline";

type UserData = Record<string, unknown>;
export default function UserOverview({
  user,
  userId,
  onDelete,
}: {
  user: UserData;
  userId: string;
  onDelete: () => void;
}) {
  const { t } = useTranslation();
  const name =
    typeof user.username === "string" && user.username
      ? user.username
      : t("dashboard.user", "User");
  const avatar =
    typeof user.avatar === "string" && /^https?:\/\//i.test(user.avatar)
      ? user.avatar
      : "";
  const leveling =
    user.leveling && typeof user.leveling === "object"
      ? (user.leveling as UserData)
      : {};
  const cards = [
    {
      label: t("admin.fields.level", "Level"),
      value:
        typeof leveling.level === "number"
          ? leveling.level.toLocaleString()
          : "—",
      icon: TrophyIcon,
    },
    {
      label: "EXP",
      value:
        typeof leveling.exp === "number" ? leveling.exp.toLocaleString() : "—",
      icon: SparklesIcon,
    },
  ];
  return (
    <div className="space-y-6">
      <div className="border-base-content/5 from-primary/10 via-base-200/80 to-secondary/10 relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 sm:p-8">
        {avatar && (
          <img
            src={avatar}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 blur-3xl saturate-150"
          />
        )}
        <div className="relative flex items-center gap-4">
          {avatar ? (
            <img
              src={avatar}
              alt=""
              className="bg-base-200 relative size-16 shrink-0 rounded-2xl object-cover"
            />
          ) : (
            <div className="bg-primary/15 text-primary relative flex size-16 shrink-0 items-center justify-center rounded-2xl">
              <UserIcon className="size-8" />
            </div>
          )}
          <div className="relative min-w-0">
            <h2 className="text-xl font-bold break-words sm:text-2xl">
              {name}
            </h2>
            <p className="text-base-content/50 mt-1 text-sm">ID: {userId}</p>
            <p className="text-base-content/50 mt-2 text-sm">
              {t("admin.globalLevelDesc", "Overall user level across servers")}
            </p>
          </div>
        </div>
        <DeleteRecordAction
          label={t("admin.deleteUser", "Delete user data")}
          onDelete={onDelete}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="border-base-content/5 bg-base-200/50 rounded-2xl border p-5"
          >
            <div className="text-base-content/50 flex items-center gap-2">
              <Icon className="size-4" />
              <span className="text-sm">{label}</span>
            </div>
            <p className="mt-3 text-xl font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
