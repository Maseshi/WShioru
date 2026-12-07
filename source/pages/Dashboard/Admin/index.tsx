import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import i18n from "i18next";
import Sidebar from "@/layouts/Dashboard/Sidebar";
import DashboardShell from "@/layouts/Dashboard/Shell";
import DataView from "./DataView";
import ChatEditor from "../ChatEditor";
import LanguageSettings from "../LanguageSettings";
import DjsSettings from "../DjsSettings";
import AntibotSettings from "../AntibotSettings";
import CaptchaSettings from "../CaptchaSettings";
import NotificationSettings from "../NotificationSettings";
import StatisticsView from "./StatisticsView";
import EmptyState from "./EmptyState";
import Overview from "./Overview";
import GuildOverview from "./GuildOverview";
import { extraGuildData } from "./GuildSettings";
import SettingsData from "./SettingsData";
import RecordList from "./RecordList";
import UserOverview from "./UserOverview";
import Pagination from "./Pagination";
import Leaderboard from "./Leaderboard";
import ConfirmDialog from "./ConfirmDialog";
import FormDialog from "./FormDialog";
import AccessView from "./AccessView";
import ActivityLog from "./ActivityLog";
import {
  ClipboardDocumentListIcon,
  ChatBubbleLeftRightIcon,
  Cog6ToothIcon,
  ServerIcon,
  TrophyIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import config from "@/config";

type Json = Record<string, unknown>;
type AdminData = {
  data?: Json;
  admins?: Json;
  owners?: string[];
  storedGuilds?: unknown;
  storedUsers?: unknown;
  statistics?: unknown;
  [key: string]: unknown;
};
type DeleteTarget = { mode: "guilds" | "users"; id: string; name: string };
export default function Admin() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname.replace(/^\/dashboard\/admin\/?/, "");
  const [role, setRole] = useState("");
  const [data, setData] = useState<unknown>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [savedPath, setSavedPath] = useState<string | null>(null);
  const [auditWarningPath, setAuditWarningPath] = useState<string | null>(null);
  const [removeAdminId, setRemoveAdminId] = useState<string | null>(null);
  const [removingAdmin, setRemovingAdmin] = useState(false);
  const [addAdminOpen, setAddAdminOpen] = useState(false);
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [invalidAdminId, setInvalidAdminId] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    mode: "guilds" | "users";
    id: string;
    name: string;
  } | null>(null);
  const [deletingRecord, setDeletingRecord] = useState(false);
  const [lookup, setLookup] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const resetPagination = () => setPage(1);
  const [revision, setRevision] = useState(0);
  const apiPath = getApiPath(path);
  const editable = path === "chat" || /^guilds\/\d+\/chat$/.test(path);
  const pagedList = isPagedList(path);
  const requestKey = JSON.stringify([path, page, search, revision]);
  const pageSection = getPageSection(path);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    (async () => {
      try {
        await Promise.resolve();
        if (!active) return;
        setError("");
        setData(null);
        const [me, result] = await Promise.all([
          request("me", { signal: controller.signal }),
          request(
            apiPath +
              (pagedList
                ? `?${new URLSearchParams({ page: String(page), ...(search ? { search } : {}) })}`
                : ""),
            { signal: controller.signal },
          ),
        ]);
        if (!active) return;
        setRole(me.role);
        setData(result);
        setLoadedKey(requestKey);
        if (pagedList) {
          setTotal(result.total);
          setTotalPages(result.totalPages);
          if (result.page !== page) setPage(result.page);
        }
      } catch (err) {
        if (active) {
          setLoadedKey(requestKey);
          setError(
            err instanceof Error
              ? err.message
              : i18n.t("admin.error", "Something went wrong."),
          );
        }
      }
    })();
    return () => {
      active = false;
      controller.abort();
    };
  }, [apiPath, page, editable, path, pagedList, revision, search, requestKey]);
  const mutate = async (endpoint: string, method: string, body?: unknown) => {
    try {
      setError("");
      await request(endpoint, {
        method,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      setRevision((x) => x + 1);
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : i18n.t("admin.error", "Something went wrong."),
      );
      return false;
    }
  };
  const currentData = loadedKey === requestKey ? data : null;
  const currentError = loadedKey === requestKey ? error : "";
  const wrapped = currentData as AdminData | null;
  const entries =
    wrapped?.data && typeof wrapped.data === "object"
      ? Object.entries(wrapped.data)
      : [];
  return (
    <DashboardShell
      drawerId="admin-drawer"
      sidebar={
        <Sidebar
          mode="admin"
          drawerId="admin-drawer"
          role={role}
          onNavigate={() => {
            resetPagination();
            setSearch("");
            setSearchInput("");
            const drawer = document.getElementById(
              "admin-drawer",
            ) as HTMLInputElement | null;
            if (drawer && !window.matchMedia("(min-width: 64rem)").matches)
              drawer.checked = false;
          }}
        />
      }
      mobileHeader={
        <span className="text-sm font-semibold">
          {t("dashboard.adminDashboard", "Admin Dashboard")}
        </span>
      }
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold">
          {t(
            `admin.${path.split("/")[0] || "overview"}`,
            path.split("/")[0] || "Overview",
          )}
        </h1>
        <p className="text-base-content/50 mt-2 text-sm">
          {t(
            `admin.pageDescriptions.${pageSection}`,
            "Manage bot data and settings.",
          )}
        </p>
      </div>
      <AdminAlerts
        currentError={currentError}
        auditWarningPath={auditWarningPath}
        path={path}
        currentData={currentData}
        editable={editable}
        savedPath={savedPath}
      />
      {currentData != null && (
        <section className="space-y-6">
          {path === "" && <Overview data={wrapped ?? {}} />}
          {path === "statistics" && (
            <StatisticsView data={wrapped?.data ?? {}} />
          )}
          <GuildPages
            path={path}
            wrapped={wrapped}
            currentError={currentError}
            resetPagination={resetPagination}
            setDeleteTarget={setDeleteTarget}
            setError={setError}
            setAuditWarningPath={setAuditWarningPath}
            setRevision={setRevision}
          />
          <RecordSections
            path={path}
            entries={entries}
            search={search}
            searchInput={searchInput}
            page={page}
            totalPages={totalPages}
            total={total}
            setPage={setPage}
            setSearch={setSearch}
            setSearchInput={setSearchInput}
            resetPagination={resetPagination}
            setDeleteTarget={setDeleteTarget}
          />
          <UserPages
            path={path}
            wrapped={wrapped}
            apiPath={apiPath}
            setDeleteTarget={setDeleteTarget}
            mutate={mutate}
          />
          <SharedPages
            editable={editable}
            path={path}
            wrapped={wrapped}
            currentError={currentError}
            apiPath={apiPath}
            role={role}
            setSavedPath={setSavedPath}
            setError={setError}
            setLookup={setLookup}
            setInvalidAdminId={setInvalidAdminId}
            setAddAdminOpen={setAddAdminOpen}
            setRemoveAdminId={setRemoveAdminId}
          />
          <IssuePages path={path} wrapped={wrapped} mutate={mutate} />
          <FallbackData path={path} wrapped={wrapped} editable={editable} />
        </section>
      )}
      <AdminDialogs
        addAdminOpen={addAdminOpen}
        addingAdmin={addingAdmin}
        lookup={lookup}
        invalidAdminId={invalidAdminId}
        currentError={currentError}
        removeAdminId={removeAdminId}
        removingAdmin={removingAdmin}
        deleteTarget={deleteTarget}
        deletingRecord={deletingRecord}
        path={path}
        mutate={mutate}
        setAddAdminOpen={setAddAdminOpen}
        setLookup={setLookup}
        setInvalidAdminId={setInvalidAdminId}
        setAddingAdmin={setAddingAdmin}
        setRemoveAdminId={setRemoveAdminId}
        setRemovingAdmin={setRemovingAdmin}
        setDeleteTarget={setDeleteTarget}
        setDeletingRecord={setDeletingRecord}
        setError={setError}
        setPage={setPage}
        setRevision={setRevision}
        navigate={navigate}
      />
    </DashboardShell>
  );
}

function RecordSections({
  path,
  entries,
  search,
  searchInput,
  page,
  totalPages,
  total,
  setPage,
  setSearch,
  setSearchInput,
  resetPagination,
  setDeleteTarget,
}: {
  path: string;
  entries: [string, unknown][];
  search: string;
  searchInput: string;
  page: number;
  totalPages: number;
  total: number;
  setPage: (value: number) => void;
  setSearch: (value: string) => void;
  setSearchInput: (value: string) => void;
  resetPagination: () => void;
  setDeleteTarget: (value: {
    mode: "guilds" | "users";
    id: string;
    name: string;
  }) => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      {(path === "guilds" || path === "users") && (
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setSearch(searchInput.trim());
          }}
        >
          <input
            className="input input-bordered min-w-0 flex-1 sm:max-w-sm"
            aria-label={t(
              "admin.searchNameOrId",
              "Search by name or Discord ID",
            )}
            placeholder={t(
              "admin.searchNameOrId",
              "Search by name or Discord ID",
            )}
            maxLength={100}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">
            {t("admin.search", "Search")}
          </button>
          {(search || searchInput) && (
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setPage(1);
              }}
            >
              {t("admin.clearSearch", "Clear")}
            </button>
          )}
        </form>
      )}
      {(path === "guilds" || path === "users") && (
        <>
          {entries.length === 0 ? (
            <EmptyState
              icon={path === "users" ? UsersIcon : ServerIcon}
              title={
                search
                  ? t("admin.noSearchResults", "No matching results")
                  : path === "users"
                    ? t("admin.emptyUsers", "No users found")
                    : t("admin.emptyGuilds", "No servers found")
              }
              description={
                search
                  ? t(
                      "admin.noSearchResultsDesc",
                      "Try another name or Discord ID.",
                    )
                  : page > 1
                    ? t(
                        "admin.emptyPageDesc",
                        "There are no more records on this page.",
                      )
                    : t(
                        "admin.emptyListDesc",
                        "Records will appear here when available. You can also look up a Discord ID above.",
                      )
              }
              action={
                page > 1 ? (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={resetPagination}
                  >
                    {t("admin.firstPage", "Back to first page")}
                  </button>
                ) : undefined
              }
            />
          ) : (
            <RecordList
              entries={entries}
              mode={path === "guilds" ? "guilds" : "users"}
              onDelete={(id, name) =>
                setDeleteTarget({
                  mode: path === "guilds" ? "guilds" : "users",
                  id,
                  name,
                })
              }
            />
          )}
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            onPageChange={setPage}
          />
        </>
      )}
    </>
  );
}

async function request(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(new URL(`/api/admin/${endpoint}`, config.apiUrl), {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  if (!res.ok)
    throw new Error(
      res.status === 401
        ? i18n.t("admin.loginRequired", "Please sign in with Discord.")
        : res.status === 409
          ? i18n.t(
              "admin.leaderboardConflict",
              "This entry changed. Refresh the page and try again.",
            )
          : res.status === 403
            ? i18n.t("admin.forbidden", "You do not have access.")
            : i18n.t("admin.requestFailed", {
                status: res.status,
                defaultValue: "Request failed ({{status}}).",
              }),
    );
  return res.json();
}

function getApiPath(path: string) {
  return path === ""
    ? "overview"
    : /^(?:users\/\d+\/settings|guilds\/\d+\/details\/(?:afk|additional))$/.test(
          path,
        )
      ? path.replace(/\/(?:settings|details\/(?:afk|additional))$/, "")
      : path;
}

function getPageSection(path: string) {
  return /^guilds\/\d+\/chat$/.test(path)
    ? "guildChat"
    : /^guilds\/\d+\/leaderboard$/.test(path)
      ? "guildLeaderboard"
      : /^guilds\/\d+$/.test(path)
        ? "guildDetail"
        : /^users\/\d+$/.test(path)
          ? "userDetail"
          : /^issues\/(bugs|features)\//.test(path)
            ? "issueDetail"
            : path || "overview";
}

function GuildPages({
  path,
  wrapped,
  currentError,
  resetPagination,
  setDeleteTarget,
  setError,
  setAuditWarningPath,
  setRevision,
}: {
  path: string;
  wrapped: AdminData | null;
  currentError: string;
  resetPagination: () => void;
  setDeleteTarget: (value: DeleteTarget) => void;
  setError: (value: string) => void;
  setAuditWarningPath: (value: string | null) => void;
  setRevision: Dispatch<SetStateAction<number>>;
}) {
  const { t } = useTranslation();
  return (
    <>
      <GuildTabs path={path} resetPagination={resetPagination} />
      {/^guilds\/\d+$/.test(path) && wrapped?.data && (
        <>
          <GuildOverview
            guild={wrapped.data}
            guildId={path.split("/")[1]}
            onDelete={() =>
              setDeleteTarget({
                mode: "guilds",
                id: path.split("/")[1],
                name: String(wrapped.data?.name ?? path.split("/")[1]),
              })
            }
          />
        </>
      )}
      {/^guilds\/\d+\/details\/(?:afk|additional)$/.test(path) &&
        wrapped?.data &&
        (() => {
          const isAfk = path.endsWith("/afk");
          const value = isAfk ? wrapped.data.afk : extraGuildData(wrapped.data);
          return (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold">
                  {isAfk
                    ? t("admin.guildAfk", "AFK records")
                    : t("admin.guildAdditional", "Other saved data")}
                </h2>
              </div>
              {value &&
              typeof value === "object" &&
              Object.keys(value).length > 0 ? (
                <div className="border-base-content/5 bg-base-200/50 rounded-2xl border p-5">
                  <SettingsData value={value} />
                </div>
              ) : (
                <EmptyState
                  title={t("admin.guildSettingsEmpty", "No saved data")}
                  description={t(
                    "admin.guildSettingsEmptyDesc",
                    "No data has been saved for this section.",
                  )}
                />
              )}
            </section>
          );
        })()}
      {/^guilds\/\d+\/settings\/language$/.test(path) && <LanguageSettings />}
      {/^guilds\/\d+\/settings\/djs$/.test(path) && <DjsSettings />}
      {/^guilds\/\d+\/settings\/notification$/.test(path) && (
        <NotificationSettings />
      )}
      {/^guilds\/\d+\/settings\/antibot$/.test(path) && <AntibotSettings />}
      {/^guilds\/\d+\/settings\/captcha$/.test(path) && <CaptchaSettings />}
      {path.endsWith("/leaderboard") && (
        <Leaderboard
          error={currentError}
          data={wrapped?.data ?? {}}
          onChange={async (userId, expected, value) => {
            try {
              setError("");
              setAuditWarningPath(null);
              const result = await request(`${path}/${userId}`, {
                method: value === null ? "DELETE" : "PUT",
                body: JSON.stringify(
                  value === null ? { expected } : { expected, value },
                ),
              });
              if (!result.auditLogged) setAuditWarningPath(path);
              setRevision((current) => current + 1);
              return true;
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : t("admin.error", "Something went wrong."),
              );
              return false;
            }
          }}
        />
      )}
    </>
  );
}

function UserPages({
  path,
  wrapped,
  apiPath,
  setDeleteTarget,
  mutate,
}: {
  path: string;
  wrapped: AdminData | null;
  apiPath: string;
  setDeleteTarget: (value: DeleteTarget) => void;
  mutate: (
    endpoint: string,
    method: string,
    body?: unknown,
  ) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  return (
    <>
      {/^users\/\d+(?:\/settings)?$/.test(path) && (
        <nav
          aria-label={t("admin.userSections", "User sections")}
          className="tabs tabs-border"
        >
          <Link
            className={`tab ${!path.endsWith("/settings") ? "tab-active" : ""}`}
            to={`/dashboard/admin/${path.split("/").slice(0, 2).join("/")}`}
          >
            {t("admin.overview", "Overview")}
          </Link>
          <Link
            className={`tab ${path.endsWith("/settings") ? "tab-active" : ""}`}
            to={`/dashboard/admin/${path.split("/").slice(0, 2).join("/")}/settings`}
          >
            {t("admin.fields.settings", "Settings")}
          </Link>
        </nav>
      )}
      {/^users\/\d+$/.test(path) && wrapped?.data && (
        <>
          <UserOverview
            user={wrapped.data}
            userId={path.split("/")[1]}
            onDelete={() =>
              setDeleteTarget({
                mode: "users",
                id: path.split("/")[1],
                name: String(wrapped.data?.username ?? path.split("/")[1]),
              })
            }
          />
        </>
      )}
      {/^users\/\d+\/settings$/.test(path) && wrapped?.data && (
        <label className="border-base-content/5 bg-base-200/50 flex items-center gap-3 rounded-2xl border p-5">
          <input
            className="checkbox checkbox-sm"
            type="checkbox"
            checked={Boolean(
              ((wrapped.data as Json).settings as Json | undefined)?.ephemeral,
            )}
            onChange={(e) =>
              void mutate(apiPath, "PATCH", {
                ephemeral: e.target.checked,
              })
            }
          />{" "}
          {t("admin.ephemeral", "Private replies")}
        </label>
      )}
    </>
  );
}

function IssuePages({
  path,
  wrapped,
  mutate,
}: {
  path: string;
  wrapped: AdminData | null;
  mutate: (
    endpoint: string,
    method: string,
    body?: unknown,
  ) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  return (
    <>
      {path === "issues" &&
        Object.values(wrapped?.data ?? {}).every(
          (value) =>
            !value ||
            typeof value !== "object" ||
            Object.keys(value).length === 0,
        ) && (
          <EmptyState
            icon={ClipboardDocumentListIcon}
            title={t("admin.emptyIssues", "No reports yet")}
            description={t(
              "admin.emptyIssuesDesc",
              "Bug reports and feature requests will appear here.",
            )}
          />
        )}
      {path === "issues" &&
        Object.entries((wrapped?.data ?? {}) as Json).map(([type, records]) => (
          <div key={type}>
            <h2 className="text-xl font-bold">{type}</h2>
            {Object.entries((records ?? {}) as Json).map(([key, value]) => (
              <div key={key}>
                <Link
                  className="link"
                  to={`/dashboard/admin/issues/${type}/${key}`}
                >
                  {String((value as Json)?.title ?? key)}
                </Link>
              </div>
            ))}
          </div>
        ))}
      {/^issues\/(bugs|features)\/[\w-]+$/.test(path) && wrapped?.data && (
        <div className="flex gap-2">
          {["read", "close", "comment"].map((field) => {
            const status = ((wrapped.data as Json).status ?? {}) as Record<
              string,
              boolean
            >;
            return (
              <label key={field} className="label">
                <input
                  type="checkbox"
                  className="checkbox checkbox-sm"
                  checked={!!status[field]}
                  onChange={() =>
                    void mutate(path, "PATCH", {
                      ...status,
                      [field]: !status[field],
                    })
                  }
                />
                {field}
              </label>
            );
          })}
        </div>
      )}
    </>
  );
}

function FallbackData({
  path,
  wrapped,
  editable,
}: {
  path: string;
  wrapped: AdminData | null;
  editable: boolean;
}) {
  const { t } = useTranslation();
  return (
    <>
      {shouldShowFallback(path, wrapped, editable) &&
        (isFallbackEmpty(path, wrapped) ? (
          <>
            <EmptyState
              title={
                path === "audit-logs"
                  ? t("admin.emptyAudit", "No activity yet")
                  : t("admin.emptyDetails", "No data found")
              }
              description={
                path === "audit-logs"
                  ? t("admin.emptyAuditDesc", "Admin changes will appear here.")
                  : t(
                      "admin.emptyDetailsDesc",
                      "There is no saved data for this item.",
                    )
              }
            />
          </>
        ) : (
          <DataView value={path === "" ? wrapped?.statistics : wrapped?.data} />
        ))}
    </>
  );
}

function AdminDialogs({
  addAdminOpen,
  addingAdmin,
  lookup,
  invalidAdminId,
  currentError,
  removeAdminId,
  removingAdmin,
  deleteTarget,
  deletingRecord,
  path,
  mutate,
  setAddAdminOpen,
  setLookup,
  setInvalidAdminId,
  setAddingAdmin,
  setRemoveAdminId,
  setRemovingAdmin,
  setDeleteTarget,
  setDeletingRecord,
  setError,
  setPage,
  setRevision,
  navigate,
}: {
  addAdminOpen: boolean;
  addingAdmin: boolean;
  lookup: string;
  invalidAdminId: boolean;
  currentError: string;
  removeAdminId: string | null;
  removingAdmin: boolean;
  deleteTarget: DeleteTarget | null;
  deletingRecord: boolean;
  path: string;
  mutate: (
    endpoint: string,
    method: string,
    body?: unknown,
  ) => Promise<boolean>;
  setAddAdminOpen: (value: boolean) => void;
  setLookup: (value: string) => void;
  setInvalidAdminId: (value: boolean) => void;
  setAddingAdmin: (value: boolean) => void;
  setRemoveAdminId: (value: string | null) => void;
  setRemovingAdmin: (value: boolean) => void;
  setDeleteTarget: (value: DeleteTarget | null) => void;
  setDeletingRecord: (value: boolean) => void;
  setError: (value: string) => void;
  setPage: (value: number) => void;
  setRevision: Dispatch<SetStateAction<number>>;
  navigate: ReturnType<typeof useNavigate>;
}) {
  const { t } = useTranslation();
  return (
    <>
      <FormDialog
        open={addAdminOpen}
        title={t("admin.addAdmin", "Add admin")}
        busy={addingAdmin}
        onClose={() => setAddAdminOpen(false)}
      >
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!/^\d{1,20}$/.test(lookup.trim())) {
              setInvalidAdminId(true);
              return;
            }
            setInvalidAdminId(false);
            setAddingAdmin(true);
            void mutate(`access/${lookup.trim()}`, "PUT")
              .then((success) => {
                if (success) {
                  setAddAdminOpen(false);
                  setLookup("");
                }
              })
              .finally(() => setAddingAdmin(false));
          }}
        >
          <label className="form-control">
            <span className="label text-sm font-medium">Discord User ID</span>
            <input
              className="input input-bordered w-full"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Discord User ID"
              value={lookup}
              onChange={(event) => setLookup(event.target.value)}
              aria-invalid={invalidAdminId}
            />
          </label>
          {(invalidAdminId || currentError) && (
            <div className="alert alert-error" role="alert">
              {invalidAdminId
                ? t("admin.invalidId", "Enter a valid Discord ID.")
                : currentError}
            </div>
          )}
          <div className="modal-action">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={addingAdmin}
              onClick={() => setAddAdminOpen(false)}
            >
              {t("dashboard.cancel", "Cancel")}
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={addingAdmin}
            >
              {addingAdmin
                ? t("admin.saving", "Saving...")
                : t("admin.addAdmin", "Add admin")}
            </button>
          </div>
        </form>
      </FormDialog>
      <ConfirmDialog
        error={currentError}
        open={removeAdminId !== null}
        title={t("admin.removeAdminTitle", "Remove admin access")}
        description={t("admin.confirmRemove", {
          userId: removeAdminId ?? "",
          defaultValue: "Remove access for {{userId}}?",
        })}
        confirmLabel={t("admin.removeAccess", "Remove access")}
        danger
        busy={removingAdmin}
        onCancel={() => setRemoveAdminId(null)}
        onConfirm={() => {
          if (!removeAdminId || removingAdmin) return;
          setRemovingAdmin(true);
          void mutate(`access/${removeAdminId}`, "DELETE")
            .then((success) => {
              if (success) setRemoveAdminId(null);
            })
            .finally(() => setRemovingAdmin(false));
        }}
      />
      {deleteTarget && (
        <ConfirmDialog
          open={true}
          title={
            deleteTarget?.mode === "guilds"
              ? t("admin.deleteGuild", "Delete server data")
              : t("admin.deleteUser", "Delete user data")
          }
          description={
            deleteTarget?.mode === "guilds"
              ? t("admin.deleteGuildDescription", {
                  name: deleteTarget.name,
                  id: deleteTarget.id,
                  defaultValue:
                    "Delete saved settings, leaderboard and legacy server levels for {{name}} ({{id}})? The bot may recreate this data.",
                })
              : t("admin.deleteUserDescription", {
                  name: deleteTarget?.name,
                  id: deleteTarget?.id,
                  defaultValue:
                    "Delete the saved profile, settings, global level and server leaderboard entries for {{name}} ({{id}})? The bot may recreate this data.",
                })
          }
          confirmLabel={t("dashboard.delete", "Delete")}
          danger
          busy={deletingRecord}
          error={currentError}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            if (!deleteTarget || deletingRecord) return;
            const target = deleteTarget;
            setDeletingRecord(true);
            void (async () => {
              try {
                setError("");
                await request(`${target.mode}/${target.id}`, {
                  method: "DELETE",
                });
                setDeleteTarget(null);
                if (path === `${target.mode}/${target.id}`) {
                  setPage(1);
                  navigate(`/dashboard/admin/${target.mode}`);
                } else setRevision((value) => value + 1);
              } catch (err) {
                setError(
                  err instanceof Error
                    ? err.message
                    : t("admin.error", "Something went wrong."),
                );
              } finally {
                setDeletingRecord(false);
              }
            })();
          }}
        />
      )}
    </>
  );
}

function AdminAlerts({
  currentError,
  auditWarningPath,
  path,
  currentData,
  editable,
  savedPath,
}: {
  currentError: string;
  auditWarningPath: string | null;
  path: string;
  currentData: unknown;
  editable: boolean;
  savedPath: string | null;
}) {
  const { t } = useTranslation();
  return (
    <>
      {currentError && (
        <div className="alert alert-error mb-4">
          <span>{currentError}</span>
          {currentError ===
            t("admin.loginRequired", "Please sign in with Discord.") && (
            <a
              className="btn btn-sm"
              href={new URL("/auth/login", config.apiUrl).toString()}
            >
              {t("admin.signIn", "Sign in")}
            </a>
          )}
        </div>
      )}
      {auditWarningPath === path && currentData != null && (
        <div className="alert alert-warning mb-4" role="alert">
          {t(
            "admin.auditWarning",
            "The change was saved, but its audit log could not be recorded.",
          )}
        </div>
      )}
      {editable &&
        savedPath === path &&
        !currentError &&
        currentData != null && (
          <div className="alert alert-success mb-4" role="status">
            {t("admin.saved", "Changes saved.")}
          </div>
        )}
      {!currentData && !currentError && (
        <div className="flex justify-center py-12">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      )}
    </>
  );
}

function SharedPages({
  editable,
  path,
  wrapped,
  currentError,
  apiPath,
  role,
  setSavedPath,
  setError,
  setLookup,
  setInvalidAdminId,
  setAddAdminOpen,
  setRemoveAdminId,
}: {
  editable: boolean;
  path: string;
  wrapped: AdminData | null;
  currentError: string;
  apiPath: string;
  role: string;
  setSavedPath: (value: string | null) => void;
  setError: (value: string) => void;
  setLookup: (value: string) => void;
  setInvalidAdminId: (value: boolean) => void;
  setAddAdminOpen: (value: boolean) => void;
  setRemoveAdminId: (value: string | null) => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      {editable && (
        <ChatEditor
          key={path}
          data={wrapped?.data}
          scope={path === "chat" ? "global" : "guild"}
          error={currentError}
          onSave={async (value) => {
            setSavedPath(null);
            try {
              setError("");
              await request(apiPath, {
                method: "PUT",
                body: JSON.stringify(value),
              });
              setSavedPath(path);
              return true;
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : t("admin.error", "Something went wrong."),
              );
              return false;
            }
          }}
        />
      )}
      {path === "access" && role === "owner" && (
        <AccessView
          owners={wrapped?.owners ?? []}
          admins={wrapped?.admins ?? {}}
          onAdd={() => {
            setLookup("");
            setInvalidAdminId(false);
            setError("");
            setAddAdminOpen(true);
          }}
          onRemove={setRemoveAdminId}
        />
      )}
      {path === "audit-logs" && <ActivityLog data={wrapped?.data} />}
    </>
  );
}

function shouldShowFallback(
  path: string,
  wrapped: AdminData | null,
  editable: boolean,
) {
  return (
    !editable &&
    ![
      "guilds",
      "users",
      "access",
      "audit-logs",
      "issues",
      "statistics",
      "",
    ].includes(path) &&
    !path.endsWith("/leaderboard") &&
    !/^guilds\/\d+\/details\//.test(path) &&
    !/^guilds\/\d+\/settings\//.test(path) &&
    !/^users\/\d+\/settings$/.test(path) &&
    !(/^guilds\/\d+$/.test(path) && wrapped?.data) &&
    !(/^users\/\d+$/.test(path) && wrapped?.data)
  );
}

function isFallbackEmpty(path: string, wrapped: AdminData | null) {
  return (
    (path !== "" &&
      (wrapped?.data == null ||
        (typeof wrapped.data === "object" &&
          Object.keys(wrapped.data).length === 0))) ||
    (path === "" &&
      (!wrapped?.statistics ||
        Object.keys(wrapped.statistics as Json).length === 0))
  );
}

function isPagedList(path: string) {
  return path === "guilds" || path === "users";
}

function GuildTabs({
  path,
  resetPagination,
}: {
  path: string;
  resetPagination: () => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      {/^guilds\/\d+(?:\/(?:chat|leaderboard|details\/(?:afk|additional)|settings\/(?:language|djs|notification|antibot|captcha)))?$/.test(
        path,
      ) && (
        <nav
          aria-label={t("admin.guildSections", "Server sections")}
          className="tabs tabs-border overflow-x-auto"
        >
          {[
            {
              suffix: "",
              label: t("admin.overview", "Overview"),
              icon: Cog6ToothIcon,
            },
            ...(
              ["language", "djs", "notification", "antibot", "captcha"] as const
            ).map((section) => ({
              suffix: `/settings/${section}`,
              label: t(`dashboard.${section}`, section),
              icon: Cog6ToothIcon,
            })),
            {
              suffix: "/chat",
              label: t("admin.chat", "Chat"),
              icon: ChatBubbleLeftRightIcon,
            },
            {
              suffix: "/leaderboard",
              label: t("dashboard.leaderboard", "Leaderboard"),
              icon: TrophyIcon,
            },
          ].map(({ suffix, label, icon: Icon }) => {
            const guildPath = path.match(/^guilds\/\d+/)?.[0] ?? "";
            return (
              <Link
                key={suffix}
                aria-current={
                  path === `${guildPath}${suffix}` ? "page" : undefined
                }
                className={`tab gap-2 whitespace-nowrap ${path === `${guildPath}${suffix}` ? "tab-active" : ""}`}
                to={`/dashboard/admin/${guildPath}${suffix}`}
                onClick={resetPagination}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
