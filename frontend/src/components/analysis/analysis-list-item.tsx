import Link from "next/link";

import { StatusBadge } from "@/components/common/status-badge";
import { formatRelativeTime } from "@/lib/format";
import type { AnalysisDetailResponse } from "@/types/analysis";

export function AnalysisListItem({ analysis, datasetName }: { analysis: AnalysisDetailResponse; datasetName?: string }) {
  const href = analysis.mode === "deep" && analysis.status === "completed" ? `/reports/${analysis.analysis_id}` : `/analysis/${analysis.analysis_id}`;

  return (
    <Link href={href} className="group flex items-start justify-between gap-6 py-5">
      <div className="min-w-0 flex-1">
        <p className="kicker">
          {analysis.mode === "deep" ? "Investigation" : "Briefing"}
          {datasetName ? ` · ${datasetName}` : ""}
        </p>
        <p className="mt-1.5 font-serif text-xl leading-snug group-hover:text-primary">
          {analysis.question || (analysis.mode === "deep" ? "A full investigation of the dataset" : "Untitled question")}
        </p>
        {analysis.answer && <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{analysis.answer}</p>}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2 pt-1">
        {analysis.status !== "completed" && <StatusBadge status={analysis.status} />}
        <span className="text-xs text-muted-foreground">{formatRelativeTime(analysis.created_at)}</span>
      </div>
    </Link>
  );
}
