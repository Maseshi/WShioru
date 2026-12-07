import { useEffect, useState } from "react";
import { getDatabase, onValue, ref } from "firebase/database";
import { useTranslation } from "react-i18next";
import {
  ChatBubbleLeftRightIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import EmptyState from "./Admin/EmptyState";
import ConfirmDialog from "./Admin/ConfirmDialog";
import FormDialog from "./Admin/FormDialog";

interface Conversation {
  prompts: string[];
  replies: string[];
  script?: string;
}

export interface ChatData {
  conversations: Conversation[];
  alternatives: string[];
  system: string;
  aiEnabled?: boolean;
}

interface ChatEditorProps {
  data: unknown;
  onSave: (data: ChatData) => Promise<boolean>;
  error?: string | null;
  scope?: "global" | "guild";
}

function arrayValues(value: unknown): unknown[] {
  if (Array.isArray(value)) return value.filter((item) => item != null);
  if (
    value &&
    typeof value === "object" &&
    Object.keys(value).every((key) => /^\d+$/.test(key))
  ) {
    return Object.entries(value)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([, item]) => item);
  }
  return [];
}

function normalizeChat(value: unknown): ChatData {
  const data =
    value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};
  const strings = (input: unknown) =>
    arrayValues(input).filter(
      (item): item is string => typeof item === "string",
    );
  return {
    conversations: arrayValues(data.conversations).map((item) => {
      const conversation =
        item && typeof item === "object"
          ? (item as Record<string, unknown>)
          : {};
      return {
        prompts: strings(conversation.prompts),
        replies: strings(conversation.replies),
        ...(typeof conversation.script === "string"
          ? { script: conversation.script }
          : {}),
      };
    }),
    alternatives: strings(data.alternatives),
    system: typeof data.system === "string" ? data.system : "",
    ...(typeof data.aiEnabled === "boolean"
      ? { aiEnabled: data.aiEnabled }
      : {}),
  };
}

export default function ChatEditor({
  data,
  onSave,
  error,
  scope = "global",
}: ChatEditorProps) {
  const { t } = useTranslation();
  const [aiEnabled, setAiEnabled] = useState(false);
  useEffect(() => {
    let features: { aiEnabled?: unknown; updatedAt?: unknown } | null = null;
    const refresh = () => {
      const updatedAt = features?.updatedAt;
      setAiEnabled(features?.aiEnabled === true && typeof updatedAt === "number" && Number.isFinite(updatedAt) && updatedAt <= Date.now() + 30000 && Date.now() - updatedAt < 180000);
    };
    const unsubscribe = onValue(ref(getDatabase(), "information/features"),
      (snapshot) => { features = snapshot.val(); refresh(); },
      () => { features = null; refresh(); },
    );
    const timer = setInterval(refresh, 30000);
    return () => { unsubscribe(); clearInterval(timer); };
  }, []);
  const [chat, setChat] = useState(() => normalizeChat(data));
  const [alternatives, setAlternatives] = useState<string[]>(
    () => normalizeChat(data).alternatives,
  );
  const [system, setSystem] = useState(() => normalizeChat(data).system);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [prompts, setPrompts] = useState<string[]>([""]);
  const [replies, setReplies] = useState<string[]>([""]);
  const [script, setScript] = useState("");
  const [saving, setSaving] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const startEdit = (index: number) => {
    const item = chat.conversations[index];
    setEditIndex(index);
    setPrompts(item?.prompts.length ? [...item.prompts] : [""]);
    setReplies(item?.replies.length ? [...item.replies] : [""]);
    setScript(item?.script ?? "");
    setInvalid(false);
  };
  const persist = async (next: ChatData) => {
    setSaving(true);
    try {
      const success = await onSave(next);
      if (success) setChat(next);
      return success;
    } finally {
      setSaving(false);
    }
  };
  const saveConversation = async () => {
    const nextPrompts = prompts.map((item) => item.trim()).filter(Boolean);
    const nextReplies = replies.map((item) => item.trim()).filter(Boolean);
    if (!nextPrompts.length || !nextReplies.length) {
      setInvalid(true);
      return;
    }
    const item: Conversation = {
      prompts: nextPrompts,
      replies: nextReplies,
      ...(script ? { script } : {}),
    };
    const conversations = [...chat.conversations];
    if (editIndex === -1) conversations.push(item);
    else if (editIndex !== null) conversations[editIndex] = item;
    if (await persist({ ...chat, conversations })) {
      setEditIndex(null);
      setInvalid(false);
    }
  };
  const removeConversation = async (index: number) => {
    const conversations = chat.conversations.filter((_, i) => i !== index);
    if (await persist({ ...chat, conversations })) {
      setEditIndex(null);
      setDeleteIndex(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-primary/15 bg-primary/5 rounded-2xl border px-5 py-4">
        <h2 className="font-semibold">
          {t("chatEditor.howTitle", "How chat works")}
        </h2>
        <p className="text-base-content/70 mt-2 text-sm leading-relaxed">
          {t(
            scope === "guild"
              ? aiEnabled ? "chatEditor.guildHow" : "chatEditor.guildHowNoAi"
              : aiEnabled ? "chatEditor.globalHow" : "chatEditor.globalHowNoAi",
          )}
        </p>
        <p className="text-base-content/50 mt-2 text-xs leading-relaxed">
          {t("chatEditor.matchHelp")}
        </p>
      </div>
      {scope === "guild" && aiEnabled && (
        <section className="border-base-content/5 bg-base-200/50 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5">
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">
              {t("chatEditor.aiTitle", "AI responses")}
            </h2>
            <p className="text-base-content/60 mt-1 text-sm">
              {t(
                "chatEditor.aiHelp",
                "Use AI when no configured conversation matches. The bot's global configuration can also disable AI.",
              )}
            </p>
          </div>
          <input
            type="checkbox"
            role="switch"
            className="toggle toggle-primary"
            checked={chat.aiEnabled !== false}
            disabled={saving || editIndex !== null || deleteIndex !== null}
            aria-label={t("chatEditor.aiTitle", "AI responses")}
            onChange={(event) =>
              void persist({ ...chat, aiEnabled: event.target.checked })
            }
          />
        </section>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">
            {t("admin.conversations", "Conversations")}
          </h2>
          <p className="text-base-content/60 mt-1 text-sm">
            {t(
              "admin.conversationHelp",
              "Add prompts and responses for the bot.",
            )}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={saving || editIndex !== null}
          onClick={() => startEdit(-1)}
        >
          + {t("dashboard.addConversation", "Add conversation")}
        </button>
      </div>
      <FormDialog
        open={editIndex !== null}
        title={
          editIndex === -1
            ? t("admin.addConversationTitle", "Add conversation")
            : t("dashboard.editConversation", "Edit conversation")
        }
        busy={saving}
        onClose={() => {
          setEditIndex(null);
          setInvalid(false);
        }}
      >
        <div className="space-y-4">
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}
          {invalid && (
            <div className="alert alert-error" role="alert">
              {t(
                "admin.chatRequired",
                "Each conversation needs at least one prompt and one reply.",
              )}
            </div>
          )}
          {(
            [
              {
                key: "prompts",
                title: t("admin.promptInputs", "What can a user say?"),
                hint: t(
                  "admin.promptInputsHelp",
                  "Add phrases the bot should recognize.",
                ),
                values: prompts,
                setValues: setPrompts,
                placeholder: t("admin.promptExample", "For example: hello"),
                add: t("admin.addPrompt", "Add phrase"),
              },
              {
                key: "replies",
                title: t("admin.replyInputs", "What should the bot reply?"),
                hint: t(
                  "admin.replyInputsHelp",
                  "The bot chooses one of these replies.",
                ),
                values: replies,
                setValues: setReplies,
                placeholder: t("admin.replyExample", "For example: Hello!"),
                add: t("admin.addReply", "Add reply"),
              },
            ] as const
          ).map(({ key, title, hint, values, setValues, placeholder, add }) => (
            <fieldset key={key} className="space-y-2">
              <legend className="text-sm font-medium">{title}</legend>
              <p className="text-base-content/50 text-xs">{hint}</p>
              {values.map((value, index) => (
                <div className="flex items-start gap-2" key={index}>
                  <textarea
                    className="textarea textarea-bordered min-h-11 w-full"
                    rows={1}
                    aria-label={`${title} ${index + 1}`}
                    placeholder={placeholder}
                    value={value}
                    disabled={saving}
                    onChange={(event) =>
                      setValues((items) =>
                        items.map((item, i) =>
                          i === index ? event.target.value : item,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-square btn-sm text-error mt-1 shrink-0"
                    disabled={saving || values.length === 1}
                    aria-label={t("admin.removeItem", {
                      number: index + 1,
                      defaultValue: "Remove item {{number}}",
                    })}
                    onClick={() =>
                      setValues((items) => items.filter((_, i) => i !== index))
                    }
                  >
                    <TrashIcon className="size-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={saving}
                onClick={() => setValues((items) => [...items, ""])}
              >
                + {add}
              </button>
            </fieldset>
          ))}
          {script && (
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">
                {t("dashboard.script", "Script")}
              </span>
              <textarea
                className="textarea textarea-bordered w-full font-mono text-sm"
                rows={2}
                value={script}
                readOnly
              />
              <span className="text-base-content/50 text-xs">
                {t(
                  "dashboard.scriptReadOnly",
                  "Existing scripts are read-only for security.",
                )}
              </span>
            </label>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={saving}
              onClick={() => void saveConversation()}
            >
              {saving
                ? t("admin.saving", "Saving...")
                : t("dashboard.save", "Save")}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={saving}
              onClick={() => {
                setEditIndex(null);
                setInvalid(false);
              }}
            >
              {t("dashboard.cancel", "Cancel")}
            </button>
          </div>
        </div>
      </FormDialog>
      {chat.conversations.length === 0 ? (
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
              onClick={() => startEdit(-1)}
            >
              + {t("dashboard.addConversation", "Add conversation")}
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {chat.conversations.map((item, index) => (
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
                      disabled={saving || editIndex !== null}
                      onClick={() => startEdit(index)}
                    >
                      <PencilSquareIcon className="size-4" aria-hidden="true" />
                      {t("dashboard.edit", "Edit")}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm text-error min-h-10"
                      disabled={saving || editIndex !== null}
                      onClick={() => setDeleteIndex(index)}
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
      {scope === "global" && (
        <div className="card bg-base-200">
          <div className="card-body gap-4">
            <h2 className="card-title text-lg">
              {t("admin.chatSettings", "Chat settings")}
            </h2>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">
                {t("chatEditor.emptyMentionTitle")}
              </legend>
              <p className="text-base-content/50 text-xs">
                {t("chatEditor.emptyMentionHelp")}
              </p>
              {alternatives.map((value, index) => (
                <div className="flex items-start gap-2" key={index}>
                  <textarea
                    className="textarea textarea-bordered min-h-11 w-full"
                    rows={1}
                    value={value}
                    disabled={saving}
                    aria-label={t("chatEditor.emptyMentionItem", {
                      number: index + 1,
                    })}
                    onChange={(event) =>
                      setAlternatives((items) =>
                        items.map((item, i) =>
                          i === index ? event.target.value : item,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-square btn-sm text-error mt-1 shrink-0"
                    disabled={saving}
                    aria-label={t("admin.removeItem", {
                      number: index + 1,
                      defaultValue: "Remove item {{number}}",
                    })}
                    onClick={() =>
                      setAlternatives((items) =>
                        items.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <TrashIcon className="size-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={saving}
                onClick={() => setAlternatives((items) => [...items, ""])}
              >
                + {t("chatEditor.addEmptyReply")}
              </button>
            </fieldset>
            {aiEnabled && <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">
                {t("admin.systemPrompt", "System prompt")}
              </span>
              <textarea
                className="textarea textarea-bordered w-full"
                rows={5}
                value={system}
                disabled={saving}
                onChange={(e) => setSystem(e.target.value)}
              />
              <span className="text-base-content/50 text-xs">
                {t("chatEditor.systemHelp")}
              </span>
            </label>}
            <div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={saving || editIndex !== null}
                onClick={() =>
                  void persist({
                    ...chat,
                    alternatives: alternatives
                      .map((item) => item.trim())
                      .filter(Boolean),
                    system,
                  })
                }
              >
                {saving
                  ? t("admin.saving", "Saving...")
                  : t("admin.saveChatSettings", "Save settings")}
              </button>
            </div>
          </div>
        </div>
      )}
      <ConfirmDialog
        error={error ?? undefined}
        open={deleteIndex !== null}
        title={t("admin.deleteConversationTitle", "Delete conversation")}
        description={t(
          "admin.removeConversationConfirm",
          "Remove this conversation?",
        )}
        confirmLabel={t("dashboard.delete", "Delete")}
        danger
        busy={saving}
        onCancel={() => setDeleteIndex(null)}
        onConfirm={() => {
          if (deleteIndex !== null) void removeConversation(deleteIndex);
        }}
      />
    </div>
  );
}
