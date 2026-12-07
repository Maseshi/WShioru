import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  PencilSquareIcon,
  TrashIcon,
  TrophyIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import EmptyState from "./EmptyState";
import ConfirmDialog from "./ConfirmDialog";

type Entry = {
  level?: unknown;
  exp?: unknown;
  username?: unknown;
  avatar?: unknown;
};

const podiumStyles = [
  "bg-amber-400/15 text-amber-600 ring-amber-400/30 dark:text-amber-300",
  "bg-slate-400/15 text-slate-600 ring-slate-400/30 dark:text-slate-300",
  "bg-orange-600/15 text-orange-700 ring-orange-600/25 dark:text-orange-300",
];

function Avatar({ value }: { value: unknown }) {
  const [failed, setFailed] = useState(false);
  return typeof value === "string" && /^https?:\/\//i.test(value) && !failed ? (
    <img
      src={value}
      alt=""
      onError={() => setFailed(true)}
      className="bg-base-300 size-11 shrink-0 rounded-full object-cover"
    />
  ) : (
    <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-full">
      <UserIcon className="size-5" aria-hidden="true" />
    </span>
  );
}

export default function Leaderboard({
  data,
  onChange,
  error,
}: {
  data: Record<string, unknown>;
  error?: string;
  onChange?: (
    userId: string,
    expected: { exp: number; level: number },
    value: { exp: number; level: number } | null,
  ) => Promise<boolean>;
}) {
  const { t, i18n } = useTranslation();
  const [editing, setEditing] = useState<{
    id: string;
    name: string;
    expected: { exp: number; level: number };
  } | null>(null);
  const [expInput, setExpInput] = useState("");
  const [levelInput, setLevelInput] = useState("");
  const [pending, setPending] = useState<{
    id: string;
    name: string;
    expected: { exp: number; level: number };
    value: { exp: number; level: number } | null;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const rows = Object.entries(data)
    .map(([id, value]) => ({
      id,
      item: (value && typeof value === "object" ? value : {}) as Entry,
    }))
    .sort(
      (a, b) =>
        (Number(b.item.level) || 0) - (Number(a.item.level) || 0) ||
        (Number(b.item.exp) || 0) - (Number(a.item.exp) || 0),
    );
  return (
    <div className="space-y-4">
      {editing && (
        <div className="card bg-base-200">
          <div className="card-body gap-4">
            <h2 className="card-title text-lg">
              {t("admin.editLeaderboard", "Edit leaderboard entry")}
            </h2>
            <p className="text-base-content/60 text-sm">
              {editing.name} · {editing.id}
            </p>
            <p className="text-base-content/50 text-sm">
              {t(
                "admin.guildOnlyEdit",
                "This only changes this server's leaderboard entry.",
              )}
            </p>
            {invalid && (
              <div className="alert alert-error" role="alert">
                {t(
                  "admin.invalidLeveling",
                  "Enter whole numbers of zero or greater.",
                )}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="form-control">
                <span className="label text-sm font-medium">
                  {t("dashboard.level", "Level")}
                </span>
                <input
                  className="input input-bordered w-full"
                  type="number"
                  min="0"
                  step="1"
                  value={levelInput}
                  onChange={(event) => setLevelInput(event.target.value)}
                />
              </label>
              <label className="form-control">
                <span className="label text-sm font-medium">EXP</span>
                <input
                  className="input input-bordered w-full"
                  type="number"
                  min="0"
                  step="1"
                  value={expInput}
                  onChange={(event) => setExpInput(event.target.value)}
                />
              </label>
            </div>
            <div className="flex gap-2">
              <button
                className="btn btn-primary btn-sm"
                type="button"
                onClick={() => {
                  const exp = Number(expInput);
                  const level = Number(levelInput);
                  if (
                    !/^\d+$/.test(expInput) ||
                    !/^\d+$/.test(levelInput) ||
                    !Number.isSafeInteger(exp) ||
                    !Number.isSafeInteger(level)
                  ) {
                    setInvalid(true);
                    return;
                  }
                  setInvalid(false);
                  setPending({ ...editing, value: { exp, level } });
                }}
              >
                {t("dashboard.save", "Save")}
              </button>
              <button
                className="btn btn-ghost btn-sm"
                type="button"
                onClick={() => {
                  setEditing(null);
                  setInvalid(false);
                }}
              >
                {t("dashboard.cancel", "Cancel")}
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="text-base-content/60 space-y-1 text-sm">
        <p>
          {t(
            "admin.leaderboardDesc",
            "Up to 10 entries selected by EXP, then sorted by level and EXP.",
          )}
        </p>
        <p>
          {t(
            "admin.leaderboardCommandNote",
            "The /leader level command excludes bots and members not in the bot's cache, so its results may differ.",
          )}
        </p>
      </div>
      {rows.length === 0 ? (
        <EmptyState
          icon={TrophyIcon}
          title={t("admin.emptyLeaderboard", "No leaderboard entries yet")}
          description={t(
            "admin.emptyLeaderboardDesc",
            "Entries will appear when users gain experience in this server.",
          )}
        />
      ) : (
        <div className="border-base-content/5 bg-base-200/50 overflow-hidden rounded-2xl border">
          <div className="text-base-content/40 border-base-content/5 hidden grid-cols-[3rem_minmax(0,1fr)_5rem_6rem_5rem] gap-4 border-b px-5 py-3 text-xs font-medium sm:grid">
            <span>#</span>
            <span>{t("dashboard.user", "User")}</span>
            <span>{t("dashboard.level", "Level")}</span>
            <span>EXP</span>
            <span className="sr-only">{t("admin.actions", "Actions")}</span>
          </div>
          <ol className="divide-base-content/5 divide-y">
            {rows.map(({ id, item }, index) => {
              const name =
                typeof item.username === "string" && item.username
                  ? item.username
                  : id;
              const level =
                typeof item.level === "number"
                  ? item.level.toLocaleString(i18n.resolvedLanguage)
                  : "—";
              const exp =
                typeof item.exp === "number"
                  ? item.exp.toLocaleString(i18n.resolvedLanguage)
                  : "—";
              return (
                <li
                  key={id}
                  className={`grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:grid-cols-[3rem_minmax(0,1fr)_5rem_6rem_5rem] sm:gap-4 sm:px-5 ${index === 0 ? "bg-amber-400/5" : ""}`}
                >
                  <span
                    className={`flex size-8 items-center justify-center rounded-full text-sm font-bold tabular-nums ${podiumStyles[index] ? `${podiumStyles[index]} ring-1` : "text-base-content/50"}`}
                  >
                    {index + 1}
                  </span>
                  <Link
                    to={`/dashboard/admin/users/${id}`}
                    className="group focus-visible:outline-primary flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2"
                  >
                    <Avatar value={item.avatar} />
                    <span className="min-w-0">
                      <span className="group-hover:text-primary block truncate font-semibold">
                        {name}
                      </span>
                      <span className="text-base-content/40 block truncate text-xs">
                        ID: {id}
                      </span>
                      <span className="text-base-content/50 block text-xs sm:hidden">
                        {t("dashboard.level", "Level")} {level} · {exp} EXP
                      </span>
                    </span>
                  </Link>
                  <span className="text-base-content/70 hidden text-sm tabular-nums sm:block">
                    {level}
                  </span>
                  <span className="text-base-content/70 hidden text-sm tabular-nums sm:block">
                    {exp}
                  </span>
                  <span className="flex justify-end gap-1">
                    {onChange &&
                      typeof item.exp === "number" &&
                      typeof item.level === "number" && (
                        <>
                          <button
                            type="button"
                            className="btn btn-ghost btn-square btn-sm"
                            aria-label={t("admin.editLeaderboardFor", {
                              name,
                              defaultValue: "Edit {{name}}",
                            })}
                            title={t("dashboard.edit", "Edit")}
                            onClick={() => {
                              setEditing({
                                id,
                                name,
                                expected: {
                                  exp: item.exp as number,
                                  level: item.level as number,
                                },
                              });
                              setExpInput(String(item.exp));
                              setLevelInput(String(item.level));
                              setInvalid(false);
                            }}
                          >
                            <PencilSquareIcon
                              className="size-4"
                              aria-hidden="true"
                            />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-square btn-sm text-error"
                            aria-label={t("admin.deleteLeaderboardFor", {
                              name,
                              defaultValue: "Delete {{name}}",
                            })}
                            title={t("dashboard.delete", "Delete")}
                            onClick={() =>
                              setPending({
                                id,
                                name,
                                expected: {
                                  exp: item.exp as number,
                                  level: item.level as number,
                                },
                                value: null,
                              })
                            }
                          >
                            <TrashIcon className="size-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
      <ConfirmDialog
        error={error}
        open={pending !== null}
        title={
          pending?.value === null
            ? t("admin.deleteLeaderboard", "Delete leaderboard entry")
            : t("admin.confirmLeaderboardEdit", "Save leaderboard changes")
        }
        description={
          pending?.value === null
            ? t("admin.deleteLeaderboardDesc", {
                name: pending?.name,
                defaultValue:
                  "Remove {{name}} from this server's leaderboard? New activity may create an entry again.",
              })
            : t("admin.confirmLeaderboardEditDesc", {
                name: pending?.name,
                defaultValue:
                  "Save the new level and EXP for {{name}} in this server?",
              })
        }
        confirmLabel={
          pending?.value === null
            ? t("dashboard.delete", "Delete")
            : t("dashboard.save", "Save")
        }
        danger={pending?.value === null}
        busy={busy}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (!pending || !onChange || busy) return;
          setBusy(true);
          void onChange(pending.id, pending.expected, pending.value)
            .then((success) => {
              if (success) {
                setEditing(null);
                setPending(null);
              }
            })
            .finally(() => setBusy(false));
        }}
      />
    </div>
  );
}
