import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { useGuildSettings } from "@/hooks/useGuildSettings";
import ChatEditor, { type ChatData } from "./ChatEditor";

export default function ChatSettings() {
  const { t } = useTranslation();
  const { guildId } = useParams();
  const { data, loading, loadError, error, save } = useGuildSettings<ChatData>(
    guildId!,
    "chat",
    {
      conversations: [],
      alternatives: [],
      system: "",
    },
  );

  return (
    <>
      <title>{`${t("dashboard.chat", "Chat")} | Shioru's`}</title>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{t("dashboard.chat", "Chat")}</h1>
      </div>
      {loading ? (
        <div className="flex justify-center py-12">
          <span className="loading loading-spinner loading-lg" />
        </div>
      ) : (
        <>
          {error && (
            <div className="alert alert-error mb-4" role="alert">
              {error}
            </div>
          )}
          {!loadError && (
            <ChatEditor
              key={guildId}
              data={data}
              scope="guild"
              error={error}
              onSave={(value) =>
                save({
                  conversations: value.conversations,
                  ...(typeof value.aiEnabled === "boolean"
                    ? { aiEnabled: value.aiEnabled }
                    : {}),
                })
              }
            />
          )}
        </>
      )}
    </>
  );
}
