import { useEffect, useState, type ReactNode } from "react";
import { AuthContext, type User, type Guild } from "@/contexts/AuthContext";

import config from "@/config";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (checked) return;

    const fetchMe = async () => {
      try {
        setError(false);
        const res = await fetch(new URL("/api/me", config.apiUrl), {
          credentials: "include",
        });

        if (!res.ok) {
          setUser(null);
          setGuilds([]);
          return;
        }

        const data = await res.json();
        setUser(data.user);
        setGuilds(data.guilds);
      } catch (err) {
        console.error("[Auth] Failed to fetch /api/me:", err);
        setUser(null);
        setGuilds([]);
        setError(true);
      } finally {
        setLoading(false);
        setChecked(true);
      }
    };

    fetchMe();
  }, [checked]);

  const retry = () => {
    setLoading(true);
    setChecked(false);
  };

  const login = () => {
    window.location.href = new URL("/auth/login", config.apiUrl).toString();
  };

  const logout = async () => {
    try {
      const response = await fetch(new URL("/auth/logout", config.apiUrl), {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to sign out");
    } catch (err) {
      console.error("[Auth] Failed to sign out:", err);
      setError(true);
      return;
    }
    setUser(null);
    setGuilds([]);
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider
      value={{ user, guilds, loading, error, login, logout, retry }}
    >
      {children}
    </AuthContext.Provider>
  );
}
