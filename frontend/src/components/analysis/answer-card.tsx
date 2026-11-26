"use client";

import { AlertTriangle, ChevronDown } from "lucide-react";
import { useState } from "react";

import { BarChartView } from "@/components/charts/bar-chart-view";
import { LineChartView } from "@/components/charts/line-chart-view";
import { ScatterChartView } from "@/components/charts/scatter-chart-view";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { AnalysisChart, AnalysisDetailResponse, AnalysisResultTable } from "@/types/analysis";
import type { VisualizationSpec } from "@/types/deep-analysis";

/**
 * One completed Q&A answer, laid out like a printed briefing: the answer
 * as the lede, headline figures, a chart when the backend built one, the
 * findings -- and, folded away, the exact rows and SQL so any number can
 * be checked against the source file.
 */
export function AnswerCard({ analysis }: { analysis: AnalysisDetailResponse }) {
  const result = analysis.result;

  return (
    <article className="space-y-8">
      {result?.grounded === false && (
        <p className="flex items-start gap-2 border-l-2 border-destructive pl-3 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>
            Not verified against your data{result.grounding_note ? ` — ${result.grounding_note}` : "."} Try asking it another way.
          </span>
        </p>
      )}

      <p className="font-serif text-2xl leading-snug">{analysis.answer}</p>

      {result && result.metrics.length > 0 && (
        <dl className="grid grid-cols-2 border-y sm:grid-cols-3">
          {result.metrics.slice(0, 6).map((metric) => (
            <div key={metric.name} className="border-r px-4 py-4 last:border-r-0 [&:nth-child(3n)]:sm:border-r-0" title={metric.description ?? undefined}>
              <dd className="figure truncate text-3xl">{metric.value}</dd>
              <dt className="kicker mt-1.5 truncate !tracking-[0.08em]">{metric.name}</dt>
            </div>
          ))}
        </dl>
      )}

      {result?.chart && result.chart.data.length > 1 && <AnswerChart chart={result.chart} />}

      {result && result.key_findings.length > 0 && (
        <section>
          <h2 className="kicker !font-sans">What stands out</h2>
          <ol className="mt-3 space-y-2.5">
            {result.key_findings.map((finding, index) => (
              <li key={finding} className="flex gap-3 leading-relaxed">
                <span className="figure w-5 shrink-0 text-muted-foreground">{index + 1}.</span>
                <span>{finding}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <TrustLine confidence={analysis.confidence} grounded={result?.grounded ?? null} queries={result?.sql_used.length ?? 0} />

      <div className="border-t">
        {result?.table && (
          <Disclosure label={`The data behind this (${result.table.total_rows.toLocaleString("en-US")} rows)`}>
            <ResultTable table={result.table} />
          </Disclosure>
        )}
        {result && result.sql_used.length > 0 && (
          <Disclosure label="How this was calculated">
            <div className="space-y-2">
              {result.sql_used.map((sql, index) => (
                <pre key={index} className="overflow-x-auto border-l-2 border-primary/40 bg-muted/50 p-3 font-mono text-xs leading-relaxed">
                  {sql}
                </pre>
              ))}
            </div>
          </Disclosure>
        )}
      </div>
    </article>
  );
}

/** Plain-words trust line instead of a bare percentage. */
function TrustLine({ confidence, grounded, queries }: { confidence: number | null; grounded: boolean | null; queries: number }) {
  if (confidence === null || grounded === false) return null;
  const level = confidence >= 0.75 ? "high" : confidence >= 0.5 ? "medium" : "low";
  return (
    <p className={cn("font-serif text-sm italic", level === "low" ? "text-destructive" : "text-muted-foreground")}>
      {grounded ? `Calculated from your data with ${queries} ${queries === 1 ? "query" : "queries"}` : "Answer"} · {level} confidence.
    </p>
  );
}

function AnswerChart({ chart }: { chart: AnalysisChart }) {
  if (!chart.x_axis || !chart.y_axis || chart.chart_type === "table") return null;
  const spec: VisualizationSpec = {
    // No pie view exists -- a bar chart shows the same shares more legibly.
    type: chart.chart_type === "pie" ? "bar" : chart.chart_type,
    title: chart.title,
    x_axis: { field: chart.x_axis, label: null },
    y_axis: { field: chart.y_axis, label: null },
    data: chart.data,
  };
  return (
    <figure>
      {spec.type === "line" ? <LineChartView spec={spec} /> : spec.type === "scatter" ? <ScatterChartView spec={spec} /> : <BarChartView spec={spec} />}
      <figcaption className="mt-2 font-serif text-sm italic text-muted-foreground">
        Fig. — {chart.y_axis} by {chart.x_axis}
      </figcaption>
    </figure>
  );
}

function Disclosure({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-2 py-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
        aria-expanded={open}
      >
        <span>{label}</span>
        <ChevronDown className={cn("ml-auto size-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className="pb-4">{children}</div>}
    </div>
  );
}

function ResultTable({ table }: { table: AnalysisResultTable }) {
  return (
    <ScrollArea className="max-h-80 border">
      <Table>
        <TableHeader>
          <TableRow>
            {table.columns.map((column) => (
              <TableHead key={column} className="kicker whitespace-nowrap !tracking-[0.06em]">
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {table.rows.map((row, index) => (
            <TableRow key={index}>
              {table.columns.map((column) => (
                <TableCell key={column} className={cn("whitespace-nowrap", typeof row[column] === "number" && "text-right tabular-nums")}>
                  {formatCell(row[column])}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {table.total_rows > table.rows.length && (
        <p className="border-t px-3 py-2 text-xs text-muted-foreground">
          Showing the first {table.rows.length} of {table.total_rows.toLocaleString("en-US")} rows.
        </p>
      )}
    </ScrollArea>
  );
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "number") return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
