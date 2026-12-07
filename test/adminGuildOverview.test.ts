import { describe, expect, it } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import GuildOverview from "../source/pages/Dashboard/Admin/GuildOverview";
import GuildSettings from "../source/pages/Dashboard/Admin/GuildSettings";

describe("admin server overview", () => {
  const render = (guild: Record<string, unknown>) =>
    renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(GuildOverview, {
          guild,
          guildId: "123",
          onDelete: () => {},
        }),
      ),
    );
  it("distinguishes a stored false verification value from missing data", () => {
    expect(render({ name: "Example", verified: false })).toContain(">No<");
    expect(render({ name: "Example", verified: true })).toContain(">Yes<");
    expect(render({ name: "Example" })).not.toContain(">No<");
  });
  it("includes all stored settings sections and reports missing sections", () => {
    const html = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(GuildSettings, {
          guildId: "123",
          guild: { language: { type: "USER" }, legacy: { value: 1 } },
        }),
      ),
    );
    for (const name of [
      "Language",
      "DJ mode",
      "Anti-bot",
      "Captcha",
      "Notifications",
      "AFK records",
      "Stored chat data",
      "Other saved data",
    ])
      expect(html).toContain(name);
    expect(html).toContain("No saved data");
  });
});
