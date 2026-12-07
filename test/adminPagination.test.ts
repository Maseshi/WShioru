import { expect, it } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createInstance } from "i18next";
import { I18nextProvider, initReactI18next } from "react-i18next";
import Pagination from "../source/pages/Dashboard/Admin/Pagination";

it("formats pagination counts using the selected language", async () => {
  const i18n = createInstance();
  await i18n.use(initReactI18next).init({ lng: "en-US", resources: { "en-US": { translation: { admin: { pageOfTotal: "Page {{page}} of {{totalPages}} · {{total}} records" } } } } });
  const html = renderToStaticMarkup(createElement(I18nextProvider, { i18n }, createElement(Pagination, { page: 1, totalPages: 247, total: 12345, onPageChange: () => {} })));
  expect(html).toContain("12,345 records");
  expect(html).toContain("Page 1 of 247");
});

