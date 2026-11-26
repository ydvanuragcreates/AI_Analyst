"use client";

import Link from "next/link";

import { AskBar } from "@/components/home/ask-bar";
import { BriefingIndex } from "@/components/home/briefing-index";
import { useDatasets } from "@/hooks/use-datasets";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { formatNumber, formatRelativeTime } from "@/lib/format";

export default function HomePage() {
  // The date depends on the viewer's clock -- render it client-side only.
  const mounted = useHasMounted();
  const today = mounted ? new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : " ";

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-8 sm:pt-14">
      <section className="max-w-3xl">
        <p className="kicker">{today}</p>
        <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">What would you like to know?</h1>
        <div className="mt-8">
          <AskBar />
        </div>
      </section>

      <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_18rem]">
        <section>
          <div className="mb-2 flex items-baseline justify-between border-b border-foreground/70 pb-2">
            <h2 className="text-xl">Recent briefings</h2>
            <Link href="/analyses" className="text-sm text-muted-foreground hover:text-foreground">
              All briefings →
            </Link>
          </div>
          <BriefingIndex />
        </section>

        <aside>
          <div className="mb-2 flex items-baseline justify-between border-b border-foreground/70 pb-2">
            <h2 className="text-xl">Datasets</h2>
            <Link href="/datasets" className="text-sm text-muted-foreground hover:text-foreground">
              Manage →
            </Link>
          </div>
          <DatasetShelf />
        </aside>
      </div>
    </div>
  );
}

function DatasetShelf() {
  const { data, isLoading } = useDatasets();
  const datasets = data?.datasets ?? [];

  if (isLoading) return <p className="py-3 text-sm text-muted-foreground">Loading…</p>;
  if (datasets.length === 0) {
    return (
      <p className="py-3 text-sm text-muted-foreground">
        None yet.{" "}
        <Link href="/datasets" className="text-primary underline underline-offset-4">
          Upload one
        </Link>
        .
      </p>
    );
  }

  return (
    <ul className="divide-y">
      {datasets.slice(0, 6).map((dataset) => (
        <li key={dataset.dataset_id}>
          <Link href={`/datasets/${dataset.dataset_id}`} className="group block py-3">
            <p className="truncate text-sm font-medium group-hover:text-primary">{dataset.metadata.filename}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatNumber(dataset.metadata.row_count)} rows · {dataset.metadata.column_count} columns · {formatRelativeTime(dataset.metadata.uploaded_at)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
