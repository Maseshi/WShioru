import { describe, expect, it } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { PolicyMarkdown } from "../source/components/Policy/Content";
import PolicyLinks from "../source/components/Policy/Links";
import { MemoryRouter } from "react-router-dom";

describe("policy documents", () => {
  for (const language of ["th", "en-US"]) {
    it(`renders tables in the ${language} privacy policy`, () => {
      const markdown = readFileSync(
        new URL(
          `../source/assets/documents/${language}/privacy-policy.md`,
          import.meta.url,
        ),
        "utf8",
      );
      const html = renderToStaticMarkup(
        createElement(PolicyMarkdown, { content: markdown }),
      );
      expect(html.match(/<table/g)?.length).toBe(2);
      expect(html).toContain("<thead>");
      expect(html).toContain("<tbody>");
      expect(html).toContain("overflow-x-auto");
      expect(html).toContain("Azure AI Model Serving");
    });
  }
  it("does not render an empty dialog while closed", () => {
    const html = renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(PolicyLinks, { modal: true }),
      ),
    );
    expect(html).not.toContain("<dialog");
    expect(html).toContain('href="/privacy-policy"');
  });
});
