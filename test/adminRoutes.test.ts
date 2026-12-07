import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { matchRoutes, type RouteObject } from "react-router-dom";

// Read the declared routes so this test catches accidental changes in main.tsx.
const source = readFileSync(
  new URL("../source/main.tsx", import.meta.url),
  "utf8",
);
const adminBlock =
  source.match(/<Route path="dashboard\/admin">([\s\S]*?)<\/Route>/)?.[1] ?? "";
const adminPaths = [...adminBlock.matchAll(/<Route path="([^"]+)"/g)].map(
  (match) => match[1],
);
const routes: RouteObject[] = [
  {
    path: "dashboard/admin",
    children: [
      ...(adminBlock.includes("<Route index")
        ? [{ index: true as const, id: "admin" }]
        : []),
      ...adminPaths.map((path) => ({ path, id: "admin" })),
    ],
  },
  {
    path: "dashboard/:guildId",
    children: [
      { path: "chat", id: "guild-chat" },
      { path: "leaderboard", id: "guild-leaderboard" },
    ],
  },
];

describe("dashboard route selection", () => {
  it("opens the admin index and chat in the admin dashboard", () => {
    for (const url of [
      "/dashboard/admin",
      "/dashboard/admin/chat",
      "/dashboard/admin/guilds/123/chat",
    ]) {
      expect(matchRoutes(routes, url)?.at(-1)?.route.id).toBe("admin");
    }
  });
  it("continues to open guild chat and leaderboard for a guild", () => {
    expect(matchRoutes(routes, "/dashboard/123/chat")?.at(-1)?.route.id).toBe(
      "guild-chat",
    );
    expect(
      matchRoutes(routes, "/dashboard/123/leaderboard")?.at(-1)?.route.id,
    ).toBe("guild-leaderboard");
  });
});
