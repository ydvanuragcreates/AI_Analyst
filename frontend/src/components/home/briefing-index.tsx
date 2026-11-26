"use client";

import Link from "next/link";

import { StatusBadge } from "@/components/common/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnalyses } from "@/hooks/use-analyses";
import { useDatasets } from "@/hooks/use-datasets";
import { formatRelativeTime } from "@/lib/format";
import type { AnalysisDetailResponse } from "@/types/analysis";

export function briefingHref(analysis: AnalysisDetailResponse): string {
  return analysis.mode === "deep" && analysis.status === "completed" ? `/reports/${analysis.analysis_id}` : `/analysis/${analysis.analysis_id}`;
}

/** Recent analyses as a table of contents: serif headline, one-line dek. */
export function BriefingIndex({ limit = 6 }: { limit?: number }) {
  const { data, isLoading } = useAnalyses({ page: 1, page_size: limit });
  const { data: datasetsResponse } = useDatasets();
  const nameById = new Map(datasetsResponse?.datasets.map((d) => [d.dataset_id, d.metadata.filename]) ?? []);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  const analyses = data?.analyses ?? [];
  if (analyses.length === 0) {
    return <p className="font-serif italic text-muted-foreground">No briefings yet — your answers will be filed here.</p>;
  }

  return (
    <ol className="divide-y">
      {analyses.map((analysis, index) => (
        <li key={analysis.analysis_id}>
          <Link href={briefingHref(analysis)} className="group flex gap-5 py-4">
            <span className="figure w-6 shrink-0 pt-0.5 text-right text-lg text-muted-foreground">{index + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-lg leading-snug group-hover:text-primary">
                {analysis.question || "Full investigation of the dataset"}
              </p>
              <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                {analysis.status === "completed" ? analysis.answer : analysis.error || " "}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {nameById.get(analysis.dataset_id) ?? "Dataset"} · {formatRelativeTime(analysis.created_at)}
              </p>
            </div>
            {analysis.status !== "completed" && <StatusBadge status={analysis.status} className="mt-1 shrink-0" />}
          </Link>
        </li>
      ))}
    </ol>
  );
}
