"use client";

import { useId, useState } from "react";

export interface BarDatum {
  label: string;
  value: number;
  /** One of the --chart-N CSS custom properties already defined in styles/tokens.css —
   * same single hue family reused across bars, never a generated/cycled color. */
  colorVar?: string;
}

const BAR_MAX_THICKNESS = 24;
const BAR_GAP = 2;
const PLOT_HEIGHT = 160;

/**
 * A single-series (or single-hue ordinal) bar chart, hand-built per the dataviz skill:
 * thin capped bars with a 4px rounded data-end, a 2px surface gap between bars, a
 * per-bar hover/focus tooltip (the bar itself is the hit target), direct value labels at
 * the tip since every bar is labeled (so no Y-axis is needed), and a table-view toggle as
 * the accessibility twin. No legend — a single hue needs none; the chart's own title
 * already says what's plotted.
 */
export function BarChart({ data, valueLabel }: { data: BarDatum[]; valueLabel: string }) {
  const [showTable, setShowTable] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const titleId = useId();

  const max = Math.max(1, ...data.map((d) => d.value));
  const bandWidth = 100 / data.length;
  const barWidthPct = Math.min(BAR_MAX_THICKNESS / 4, bandWidth - BAR_GAP);

  return (
    <figure className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="sr-only" id={titleId}>
          {valueLabel} by category
        </span>
        <button
          type="button"
          onClick={() => setShowTable((v) => !v)}
          className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
        >
          {showTable ? "View as chart" : "View as table"}
        </button>
      </div>

      {showTable ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="py-1 font-normal">Category</th>
                <th className="py-1 font-normal">{valueLabel}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.label} className="border-b border-border last:border-0">
                  <td className="py-1.5 tabular-nums">{d.label}</td>
                  <td className="py-1.5 tabular-nums">{d.value.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative" style={{ height: PLOT_HEIGHT + 24 }}>
          <svg
            role="img"
            aria-labelledby={titleId}
            viewBox={`0 0 100 ${PLOT_HEIGHT}`}
            preserveAspectRatio="none"
            className="h-[160px] w-full overflow-visible"
          >
            <line x1={0} y1={PLOT_HEIGHT} x2={100} y2={PLOT_HEIGHT} className="stroke-border" strokeWidth={0.3} />
            {data.map((d, i) => {
              const barHeight = (d.value / max) * (PLOT_HEIGHT - 20);
              const bandStart = i * bandWidth;
              const barX = bandStart + (bandWidth - barWidthPct) / 2;
              const barY = PLOT_HEIGHT - barHeight;
              const hitX = bandStart + BAR_GAP / 2;
              const hitWidth = Math.max(bandWidth - BAR_GAP, barWidthPct);
              const color = d.colorVar ?? "var(--chart-2)";
              const isHovered = hoveredIndex === i;

              return (
                <g key={d.label}>
                  {barHeight > 0 && (
                    <rect
                      x={barX}
                      y={barY}
                      width={barWidthPct}
                      height={barHeight}
                      rx={1}
                      fill={color}
                      opacity={isHovered ? 0.85 : 1}
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                  <rect
                    x={hitX}
                    y={0}
                    width={hitWidth}
                    height={PLOT_HEIGHT}
                    fill="transparent"
                    tabIndex={0}
                    role="img"
                    aria-label={`${d.label}: ${d.value.toLocaleString()} ${valueLabel.toLowerCase()}`}
                    onMouseEnter={() => setHoveredIndex(i)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onFocus={() => setHoveredIndex(i)}
                    onBlur={() => setHoveredIndex(null)}
                    style={{ cursor: "pointer", outline: "none" }}
                  />
                </g>
              );
            })}
          </svg>

          {/* Direct value labels at the tip — every bar is labeled, so no Y-axis needed. */}
          <div className="pointer-events-none absolute inset-0 flex">
            {data.map((d) => {
              const barHeight = (d.value / max) * (PLOT_HEIGHT - 20);
              const topPct = ((PLOT_HEIGHT - barHeight - 14) / (PLOT_HEIGHT + 24)) * 100;
              return (
                <div key={d.label} className="relative" style={{ width: `${bandWidth}%` }}>
                  <span
                    className="absolute left-1/2 -translate-x-1/2 text-xs font-medium text-foreground tabular-nums"
                    style={{ top: `${Math.max(0, topPct)}%` }}
                  >
                    {d.value.toLocaleString()}
                  </span>
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 truncate text-[11px] text-muted-foreground">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>

          {hoveredIndex !== null && (
            <div
              className="pointer-events-none absolute top-0 rounded-md border border-border bg-popover px-2 py-1 text-xs shadow-md"
              style={{
                left: `${hoveredIndex * bandWidth + bandWidth / 2}%`,
                transform: "translate(-50%, -100%)",
              }}
            >
              <span className="font-semibold text-popover-foreground">
                {data[hoveredIndex].value.toLocaleString()}
              </span>{" "}
              <span className="text-muted-foreground">{data[hoveredIndex].label}</span>
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
