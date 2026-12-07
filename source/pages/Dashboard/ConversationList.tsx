import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ChatBubbleLeftRightIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import EmptyState from "./Admin/EmptyState";
import Pagination from "./Admin/Pagination";
import type { Conversation } from "./ChatEditor";

const PAGE_SIZE = 20;

export function getConversationPage(
  conversations: Conversation[],
  search: string,
  page: number,
) {
  const query = search.trim().toLocaleLowerCase();
  const matched = conversations
    .map((item, index) => ({ item, index }))
    .filter(
      ({ item }) =>
        !query ||
        [...item.prompts, ...item.replies].some((value) =>
          value.toLocaleLowerCase().includes(query),
        ),
    );
  const totalPages = Math.max(1, Math.ceil(matched.length / PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  return {
    entries: matched.slice(
      (currentPage - 1) * PAGE_SIZE,
      currentPage * PAGE_SIZE,
    ),
    currentPage,
    totalPages,
    total: matched.length,
  };
}

export default function ConversationList({
  conversations,
  busy,
  onAdd,
  onEdit,
  onDelete,
}: {
  conversations: Conversation[];
  busy: boolean;
  onAdd: () => void;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const result = useMemo(
    () => getConversationPage(conversations, search, page),
    [conversations, search, page],
  );
  useEffect(() => {
    if (page !== result.currentPage) setPage(result.currentPage);
  }, [page, result.currentPage]);

  if (!conversations.length)
    return (
      <EmptyState
        icon={ChatBubbleLeftRightIcon}
        title={t("admin.noConversations", "No conversations yet.")}
        description={t(
          "admin.noConversationsDesc",
          "Add a conversation to create custom responses.",
        )}
        action={
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onAdd}
          >
            + {t("dashboard.addConversation", "Add conversation")}
          </button>
        }
      />
    );

  return (
    <section
      className="space-y-4"
      aria-label={t("admin.conversations", "Conversations")}
    >
      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          className="input input-bordered min-w-0 flex-1 sm:max-w-sm"
          aria-label={t("chatEditor.search", "Search questions or replies")}
          placeholder={t("chatEditor.search", "Search questions or replies")}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        {search && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setSearch("");
              setPage(1);
            }}
          >
            {t("admin.clearSearch", "Clear")}
          </button>
        )}
      </div>
      {result.total === 0 ? (
        <EmptyState
          title={t("admin.noSearchResults", "No matching results")}
          description={t(
            "chatEditor.noSearchResults",
            "Try another question or reply.",
          )}
          action={
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
            >
              {t("admin.clearSearch", "Clear")}
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {result.entries.map(({ item, index }) => (
            <div className="card bg-base-200" key={index}>
              <div className="card-body gap-3 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1 text-sm break-words">
                    <p>
                      <span className="font-medium">
                        {t("dashboard.prompts", "Prompts")}:
                      </span>{" "}
                      {item.prompts.join(", ") || "—"}
                    </p>
                    <p>
                      <span className="font-medium">
                        {t("dashboard.replies", "Replies")}:
                      </span>{" "}
                      {item.replies.join(", ") || "—"}
                    </p>
                    {item.script && (
                      <p className="text-base-content/50 font-mono text-xs">
                        {t("dashboard.script", "Script")}: {item.script}
                      </p>
                    )}
                  </div>
                  <div className="flex w-full shrink-0 justify-end gap-2 sm:w-auto">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm min-h-10"
                      disabled={busy}
                      onClick={() => onEdit(index)}
                    >
                      <PencilSquareIcon className="size-4" aria-hidden="true" />
                      {t("dashboard.edit", "Edit")}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm text-error min-h-10"
                      disabled={busy}
                      onClick={() => onDelete(index)}
                    >
                      <TrashIcon className="size-4" aria-hidden="true" />
                      {t("dashboard.delete", "Delete")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination
        page={result.currentPage}
        totalPages={result.totalPages}
        total={result.total}
        onPageChange={setPage}
      />
    </section>
  );
}
