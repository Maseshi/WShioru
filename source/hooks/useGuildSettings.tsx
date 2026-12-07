import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";

import config from "@/config";

export function useGuildSettings<T>(
  guildId: string,
  path: string,
  fallback: T,
) {
  const { pathname } = useLocation();
  const admin = pathname.startsWith("/dashboard/admin/");
  const basePath = admin
    ? `/api/admin/guilds/${guildId}/settings/${path}`
    : `/api/guilds/${guildId}/${path}`;
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      setLoadError(false);
      setError(null);

      try {
        const res = await fetch(new URL(basePath, config.apiUrl), {
          credentials: "include",
          signal: controller.signal,
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        if (controller.signal.aborted) return;
        if (
          json.data &&
          typeof json.data === "object" &&
          !Array.isArray(json.data)
        ) {
          const merged = { ...fallback, ...json.data } as Record<
            string,
            unknown
          >;
          for (const [key, initial] of Object.entries(fallback as object)) {
            const value = merged[key];
            if (
              Array.isArray(initial) &&
              value &&
              typeof value === "object" &&
              !Array.isArray(value) &&
              Object.keys(value).every((key) => /^\d+$/.test(key))
            ) {
              merged[key] = Object.entries(value)
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(([, item]) => item);
            }
          }
          setData(merged as T);
        } else setData(json.data ?? fallback);
      } catch (err) {
        if (controller.signal.aborted) return;
        setLoadError(true);
        setError(err instanceof Error ? err.message : "Failed to fetch");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void fetchData();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [basePath]);

  const save = useCallback(
    async (body: Partial<T>, subPath?: string) => {
      setSaving(true);
      setError(null);

      const url = subPath
        ? new URL(`${basePath}/${subPath}`, config.apiUrl)
        : new URL(basePath, config.apiUrl);

      try {
        const res = await fetch(url, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        if (!subPath) setData((prev) => ({ ...prev, ...body }));
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [basePath],
  );

  return { data, loading, loadError, saving, error, save, setData };
}
