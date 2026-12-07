import { describe, expect, it } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import StatisticsView from "../source/pages/Dashboard/Admin/StatisticsView";

describe("admin statistics chart", () => {
  it("keeps a fixed chart height for a small dataset", () => {
    const html = renderToStaticMarkup(createElement(StatisticsView, { data: { contexts: { example: 5 } } }));
    expect(html).toContain('height="290"');
    expect(html).toContain('width="456"');
    expect(html).toContain("overflow-x-auto");
  });
});
