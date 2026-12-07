import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import config from "@/config";

interface UserLevel {
  id: string;
  username: string;
  avatar: string;
  exp: number;
  level: number;
}

export default function Leaderboard() {
  const { t } = useTranslation();
  const { guildId } = useParams();
  const [users, setUsers] = useState<UserLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const fetchLeaderboard = async () => {
      setLoading(true);
      setError(false);
      try {
        const response = await fetch(
          new URL(`/api/guilds/${guildId}/leaderboard`, config.apiUrl),
          { credentials: "include", signal: controller.signal },
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        setUsers(result.data);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void fetchLeaderboard();
    return () => controller.abort();
  }, [guildId]);

  return (
    <>
      <title>{`${t("dashboard.leaderboard", "Leaderboard")} | Shioru's`}</title>

      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            {t("dashboard.leaderboard", "Leaderboard")}
          </h1>
        </div>
        <p className="text-base-content/50 mt-2 text-sm">
          {t(
            "dashboard.leaderboardPageDesc",
            "View the top members ranked by level and experience.",
          )}
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <span className="loading loading-spinner loading-lg" />
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {t(
            "dashboard.leaderboardLoadError",
            "Unable to load the leaderboard.",
          )}
        </div>
      ) : users.length === 0 ? (
        <div className="bg-base-200 rounded-xl p-8 text-center">
          <p className="text-base-content/60">
            {t("dashboard.noLeaderboard", "No leveling data found.")}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>{t("dashboard.user", "User")}</th>
                <th>{t("dashboard.level", "Level")}</th>
                <th>{t("dashboard.exp", "EXP")}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, index) => (
                <tr key={user.id} className={index < 3 ? "font-semibold" : ""}>
                  <td>
                    {index === 0 && "🥇"}
                    {index === 1 && "🥈"}
                    {index === 2 && "🥉"}
                    {index > 2 && index + 1}
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.username}
                          className="size-6 rounded-full"
                        />
                      ) : (
                        <div className="bg-primary/20 flex size-6 items-center justify-center rounded-full text-xs">
                          {user.username.charAt(0)}
                        </div>
                      )}
                      <span>{user.username}</span>
                    </div>
                  </td>
                  <td>{user.level}</td>
                  <td>{user.exp.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
