import { expect, it } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import Leaderboard from "../source/pages/Dashboard/Admin/Leaderboard";

it("shows saved profiles and orders entries by level then experience", () => {
  const data = { "111": { username: "Alice", avatar: "https://example.com/a.png", level: 2, exp: 15 }, "222": { username: "Bob", level: 3, exp: 5 }, "333": { level: 2, exp: 30 } };
  const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Leaderboard, { data })));
  expect(html.indexOf("Bob")).toBeLessThan(html.indexOf("Alice"));
  expect(html.indexOf("333")).toBeLessThan(html.indexOf("Alice"));
  expect(html).toContain('src="https://example.com/a.png"');
  expect(html).toContain("/dashboard/admin/users/111");
});
