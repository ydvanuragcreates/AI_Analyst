"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AnalysisProgress } from "@/components/analysis/analysis-progress";
import { AnswerCard } from "@/components/analysis/answer-card";
import { ApprovalPanel } from "@/components/analysis/approval-panel";
import { ChatInput } from "@/components/analysis/chat-input";
import { SuggestedQuestions } from "@/components/analysis/suggested-questions";
import { ErrorState } from "@/components/common/error-state";
import { useCreateAnalysis } from "@/hooks/use-analyses";
import type { StreamEvent } from "@/hooks/use-analysis-stream";
import { formatDateTime } from "@/lib/format";
import { ApiError } from "@/types/api";
import type { AnalysisDetailResponse } from "@/types/analysis";
import type { DatasetProfile } from "@/types/dataset";

/** The analysis page's main column, laid out as a briefing: the question
 * is the headline, the answer (or live progress) follows. */
export function ChatWindow({
  analysis,
  events,
  datasetProfile,
  datasetName,
}: {
  analysis: AnalysisDetailResponse;
  events: StreamEvent[];
  datasetProfile?: DatasetProfile;
  datasetName?: string;
}) {
  const router = useRouter();
  const createAnalysis = useCreateAnalysis();

  const askFollowUp = (question: string) => {
    // The v1 job API has no thread continuity -- a follow-up starts a
    // fresh, independent analysis against the same dataset.
    createAnalysis.mutate(
      { dataset_id: analysis.dataset_id, mode: "qa", question },
      {
        onSuccess: (job) => router.push(`/analysis/${job.analysis_id}`),
        onError: (error) => toast.error(error instanceof ApiError ? error.message : "Could not start the analysis."),
      }
    );
  };

  const finished = analysis.status === "completed" || analysis.status === "failed";

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-8">
        <header className="border-b border-foreground/70 pb-6">
          <p className="kicker">
            {analysis.mode === "deep" ? "Investigation" : "Briefing"} · {formatDateTime(analysis.created_at)}
            {datasetName ? ` · ${datasetName}` : ""}
          </p>
          <h1 className="mt-3 text-3xl leading-tight sm:text-4xl">{analysis.question || "A full investigation of this dataset"}</h1>
        </header>

        <div className="mt-8 space-y-8">
          {(analysis.status === "queued" || analysis.status === "running") && (
            <AnalysisProgress mode={analysis.mode} events={events} isTerminalFailure={false} isTerminalSuccess={false} />
          )}

          {analysis.status === "waiting_for_approval" && <ApprovalPanel analysisId={analysis.analysis_id} />}

          {analysis.status === "failed" && <ErrorState title="This analysis didn't finish" error={analysis.error ? new ApiError(500, analysis.error) : undefined} />}

          {analysis.status === "cancelled" && <p className="font-serif italic text-muted-foreground">This analysis was cancelled.</p>}

          {analysis.status === "completed" && <AnswerCard analysis={analysis} />}

          {finished && (
            <section className="space-y-4 border-t border-foreground/70 pt-6">
              <h2 className="text-xl">Ask next</h2>
              <SuggestedQuestions profile={datasetProfile} questions={analysis.result?.follow_up_suggestions} onSelect={askFollowUp} />
              <ChatInput onSubmit={askFollowUp} isSubmitting={createAnalysis.isPending} placeholder="Or ask your own follow-up…" />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
