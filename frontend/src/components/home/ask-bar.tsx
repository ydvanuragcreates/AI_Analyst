"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { useCreateAnalysis } from "@/hooks/use-analyses";
import { useDatasets } from "@/hooks/use-datasets";
import { ApiError } from "@/types/api";

/** The home page's single entry point: pick a dataset, type a question. */
export function AskBar() {
  const router = useRouter();
  const { data, isLoading } = useDatasets();
  const createAnalysis = useCreateAnalysis();
  const datasets = data?.datasets ?? [];
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");

  // Default to the most recent dataset until the reader picks one.
  const datasetId = chosenId ?? datasets[0]?.dataset_id ?? "";

  if (!isLoading && datasets.length === 0) {
    return (
      <p className="border-b border-dashed py-4 font-serif text-lg italic text-muted-foreground">
        Start by{" "}
        <Link href="/datasets" className="text-primary underline decoration-1 underline-offset-4">
          uploading a dataset
        </Link>{" "}
        — a CSV, Excel or JSON file.
      </p>
    );
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || !datasetId) return;
    createAnalysis.mutate(
      { dataset_id: datasetId, mode: "qa", question: text },
      {
        onSuccess: (job) => router.push(`/analysis/${job.analysis_id}`),
        onError: (error) => toast.error(error instanceof ApiError ? error.message : "Could not start the analysis."),
      }
    );
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-end gap-3 border-b-2 border-foreground/80 pb-2 focus-within:border-primary">
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Which branch sold the most last month?"
          aria-label="Your question"
          className="min-w-0 flex-1 bg-transparent font-serif text-xl outline-none placeholder:italic placeholder:text-muted-foreground/70 sm:text-2xl"
        />
        <button
          type="submit"
          disabled={!question.trim() || !datasetId || createAnalysis.isPending}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-30"
          aria-label="Ask"
        >
          {createAnalysis.isPending ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
        </button>
      </div>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="kicker">Asking</span>
        <select
          value={datasetId}
          onChange={(event) => setChosenId(event.target.value)}
          className="max-w-xs truncate border-b border-dotted bg-transparent pb-0.5 text-foreground outline-none"
          aria-label="Dataset"
        >
          {datasets.map((dataset) => (
            <option key={dataset.dataset_id} value={dataset.dataset_id}>
              {dataset.metadata.filename}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}
