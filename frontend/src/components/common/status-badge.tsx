import { CheckCircle2, CircleDashed, Clock, Loader2, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AnalysisStatus } from "@/types/analysis";

const STATUS_CONFIG: Record<AnalysisStatus, { label: string; icon: typeof CheckCircle2; className: string }> = {
  queued: { label: "Queued", icon: CircleDashed, className: "border-border bg-muted text-muted-foreground" },
  running: { label: "Running", icon: Loader2, className: "border-chart-3/40 bg-transparent text-chart-3" },
  waiting_for_approval: { label: "Needs approval", icon: Clock, className: "border-chart-2/50 bg-transparent text-chart-2" },
  completed: { label: "Completed", icon: CheckCircle2, className: "border-chart-4/50 bg-transparent text-chart-4" },
  failed: { label: "Failed", icon: XCircle, className: "border-destructive/40 bg-transparent text-destructive" },
  cancelled: { label: "Cancelled", icon: XCircle, className: "border-border bg-muted text-muted-foreground" },
};

export function StatusBadge({ status, className }: { status: AnalysisStatus; className?: string }) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;
  return (
    <Badge variant="secondary" className={cn("h-6 gap-1 rounded-md px-2 font-medium", config.className, className)}>
      <Icon className={cn("size-3", status === "running" && "animate-spin")} aria-hidden="true" />
      {config.label}
    </Badge>
  );
}
