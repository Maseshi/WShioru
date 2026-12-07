import { describe, expect, it } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ChatEditor from "../source/pages/Dashboard/ChatEditor";

const onSave = async () => true;
describe("admin chat with Firebase data", () => {
  it("renders when Firebase omits empty fields", () => {
    expect(() =>
      renderToStaticMarkup(
        createElement(ChatEditor, { data: { conversations: [] }, onSave }),
      ),
    ).not.toThrow();
    expect(() =>
      renderToStaticMarkup(createElement(ChatEditor, { data: null, onSave })),
    ).not.toThrow();
  });
  it("renders sparse stored arrays", () => {
    const data = {
      conversations: { 2: { prompts: { 3: "hello" }, replies: ["Hi"] } },
    };
    expect(
      renderToStaticMarkup(createElement(ChatEditor, { data, onSave })),
    ).toContain("hello");
  });
  it("shows global settings only in global scope", () => {
    const data = {
      conversations: [],
      alternatives: ["empty mention reply"],
      system: "global instruction",
    };
    const global = renderToStaticMarkup(
      createElement(ChatEditor, { data, onSave, scope: "global" }),
    );
    const guild = renderToStaticMarkup(
      createElement(ChatEditor, { data, onSave, scope: "guild" }),
    );
    expect(global).toContain("global instruction");
    expect(global).toContain("empty mention reply");
    expect(guild).not.toContain("global instruction");
    expect(guild).not.toContain("empty mention reply");
  });
  it("shows a server AI switch and respects a saved opt-out", () => {
    const enabled = renderToStaticMarkup(
      createElement(ChatEditor, { data: {}, onSave, scope: "guild" }),
    );
    const disabled = renderToStaticMarkup(
      createElement(ChatEditor, {
        data: { aiEnabled: false },
        onSave,
        scope: "guild",
      }),
    );
    const global = renderToStaticMarkup(
      createElement(ChatEditor, { data: {}, onSave, scope: "global" }),
    );
    expect(enabled).toMatch(/role="switch"[^>]*checked/);
    expect(disabled).toContain('role="switch"');
    expect(disabled).not.toMatch(/role="switch"[^>]*checked/);
    expect(global).not.toContain('role="switch"');
  });
});
