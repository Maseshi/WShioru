import { useTranslation } from "react-i18next";
import { ChartBarIcon } from "@heroicons/react/24/outline";
import EmptyState from "./EmptyState";

type Statistics = Record<string, unknown>;
type Point = [string, number];

function BarChart({ rows, label }: { rows: Point[]; label: string }) {
  const top = 24;
  const bottom = 220;
  const left = 64;
  const columnWidth = 92;
  const plotWidth = Math.max(368, rows.length * columnWidth);
  const width = left + plotWidth + 24;
  const max = Math.max(...rows.map(([, count]) => count), 1);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <div className="w-full min-w-0 overflow-x-auto pb-2">
      <svg
        viewBox={`0 0 ${width} 290`}
        width={width}
        height={290}
        className="block max-w-none"
        role="img"
        aria-label={label}
      >
        {ticks.map((tick) => {
          const y = bottom - tick * (bottom - top);
          return (
            <g key={tick}>
              <line
                x1={left}
                x2={left + plotWidth}
                y1={y}
                y2={y}
                className="stroke-base-content/10"
              />
              <text
                x={left - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-base-content/50 text-[11px]"
              >
                {Math.round(max * tick).toLocaleString()}
              </text>
            </g>
          );
        })}
        {rows.map(([name, count], index) => {
          const x = left + index * columnWidth + (columnWidth - 44) / 2;
          const height = (count / max) * (bottom - top);
          return (
            <g key={name}>
              <title>{`${name}: ${count.toLocaleString()}`}</title>
              <rect
                x={x}
                y={bottom - height}
                width={44}
                height={height}
                rx={5}
                className="fill-primary/75"
              />
              <text
                x={x + 22}
                y={Math.max(bottom - height - 6, 14)}
                textAnchor="middle"
                className="fill-base-content/70 text-[11px]"
              >
                {count.toLocaleString()}
              </text>
              <text
                x={x + 22}
                y={bottom + 20}
                textAnchor="end"
                transform={`rotate(-35 ${x + 22} ${bottom + 20})`}
                className="fill-base-content/70 text-[11px]"
              >
                {name.length > 18 ? `${name.slice(0, 17)}…` : name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function StatisticsView({ data }: { data: Statistics }) {
  const { t } = useTranslation();
  const groups = [
    { key: "commands", title: t("admin.commandUsage", "Command usage") },
    { key: "contexts", title: t("admin.contextUsage", "Context menu usage") },
  ];
  return (
    <div className="space-y-6">
      <p className="text-base-content/60 text-sm">
        {t("admin.statisticsDesc", "Cumulative successful command executions")}
      </p>
      {groups.map(({ key, title }) => {
        const value = data[key];
        const rows: Point[] =
          value && typeof value === "object"
            ? Object.entries(value)
                .filter(
                  (entry): entry is Point =>
                    typeof entry[1] === "number" &&
                    Number.isFinite(entry[1]) &&
                    entry[1] >= 0,
                )
                .sort((a, b) => b[1] - a[1])
            : [];
        return (
          <section
            key={key}
            className="border-base-content/5 bg-base-200/50 rounded-2xl border p-5"
          >
            <div className="mb-4">
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="text-base-content/50 mt-1 text-sm">
                {t(
                  "admin.chartDescription",
                  "Successful uses by name, highest first. Scroll horizontally to see all items.",
                )}
              </p>
            </div>
            {rows.length ? (
              <>
                <BarChart rows={rows} label={title} />
                <details className="collapse collapse-arrow bg-base-200/70 mt-3 rounded-xl">
                  <summary className="collapse-title text-sm font-medium">
                    {t("admin.viewStatisticsTable", "View exact values")}
                  </summary>
                  <div className="collapse-content overflow-x-auto">
                    <table className="table-sm table">
                      <thead>
                        <tr>
                          <th>{t("admin.item", "Item")}</th>
                          <th>{t("admin.count", "Count")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map(([name, count]) => (
                          <tr key={name}>
                            <td>{name}</td>
                            <td>{count.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </>
            ) : (
              <EmptyState
                icon={ChartBarIcon}
                title={t("admin.noStatistics", "No usage data yet.")}
                description={t(
                  "admin.noStatisticsDesc",
                  "Successful uses will appear here once recorded.",
                )}
              />
            )}
          </section>
        );
      })}
    </div>
  );
}
