import { useTranslation } from "react-i18next";

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  page,
  totalPages,
  total,
  onPageChange,
}: PaginationProps) {
  const { t, i18n } = useTranslation();
  const formatNumber = (value: number) =>
    value.toLocaleString(i18n.resolvedLanguage);
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);
  return (
    <nav
      aria-label={t("admin.pagination", "Pagination")}
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <span className="text-base-content/50 text-sm">
        {t("admin.pageOfTotal", {
          page: formatNumber(page),
          totalPages: formatNumber(totalPages),
          total: formatNumber(total),
          defaultValue: "Page {{page}} of {{totalPages}} · {{total}} records",
        })}
      </span>
      {totalPages > 1 && (
        <div className="join">
          <button
            className="btn btn-sm join-item"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            {t("admin.previous", "Previous")}
          </button>
          {pages.map((value, index) => (
            <span className="contents" key={value}>
              {index > 0 && value - pages[index - 1] > 1 && (
                <span
                  className="btn btn-sm join-item btn-disabled"
                  aria-hidden="true"
                >
                  …
                </span>
              )}
              <button
                className={`btn btn-sm join-item ${value === page ? "btn-active" : ""}`}
                aria-current={value === page ? "page" : undefined}
                aria-label={t("admin.currentPage", {
                  page: formatNumber(value),
                  defaultValue: "Page {{page}}",
                })}
                onClick={() => onPageChange(value)}
              >
                {formatNumber(value)}
              </button>
            </span>
          ))}
          <button
            className="btn btn-sm join-item"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            {t("admin.next", "Next page")}
          </button>
        </div>
      )}
    </nav>
  );
}
