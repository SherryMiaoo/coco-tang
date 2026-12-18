import { useQuery } from "@tanstack/react-query";
import {
	CheckCircle2,
	ChevronDown,
	ChevronRight,
	Circle,
	XCircle,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LoadMoreSentinel } from "@/components/shared/load-more-sentinel";
import {
	type AutomationRun,
	automationRunStepsQueryOptions,
} from "@/lib/automation-api";
import { taskQueryOptions } from "@/lib/interaction-api";
import { timeAgo } from "@/lib/time-ago";
import { cn } from "@/lib/utils";

interface AutomationRunHistoryPanelProps {
	projectId: string;
	automationId: string;
	runs: AutomationRun[];
	/** Paging state for the run list: older runs load on scroll or click. */
	pagination: {
		hasMore: boolean;
		isLoadingMore: boolean;
		isError?: boolean;
		onLoadMore: () => void;
	};
	nodeLabel: (nodeId: string, matchedHandle?: unknown) => string;
}

const RUN_STATUS_ICON = {
	running: Circle,
	completed: CheckCircle2,
	failed: XCircle,
};

const STEP_STATUS_ICON = {
	completed: CheckCircle2,
	failed: XCircle,
	skipped: Circle,
};

export function AutomationRunHistoryPanel({
	projectId,
	automationId,
	runs,
	pagination,
	nodeLabel,
}: AutomationRunHistoryPanelProps) {
	const { t } = useTranslation("projects");
	const { t: tCommon } = useTranslation("common");
	const [expandedRunId, setExpandedRunId] = useState<string | null>(null);

	if (runs.length === 0) {
		return (
			<div className="flex flex-1 items-center justify-center p-10 text-sm text-muted-foreground">
				{t("automation.runHistory.empty")}
			</div>
		);
	}

	return (
		<div className="flex-1 overflow-y-auto p-5 space-y-3 bg-muted/25">
			{runs.map((run) => {
				const Icon = RUN_STATUS_ICON[run.status];
				const expanded = expandedRunId === run.id;
				return (
					<div
						key={run.id}
						className="rounded-xl border border-border bg-card shadow-sm overflow-hidden"
					>
						<button
							type="button"
							onClick={() => setExpandedRunId(expanded ? null : run.id)}
							className="flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-muted/40"
						>
							{expanded ? (
								<ChevronDown className="size-4 shrink-0 text-muted-foreground" />
							) : (
								<ChevronRight className="size-4 shrink-0 text-muted-foreground" />
							)}
							<Icon
								className={cn(
									"size-4 shrink-0",
									run.status === "completed" && "text-success",
									run.status === "failed" && "text-destructive",
									run.status === "running" && "text-blue-500 animate-pulse",
								)}
							/>
							<span
								className={cn(
									"rounded-full px-3 py-1 text-sm font-semibold",
									run.status === "completed" && "bg-success/10 text-success",
									run.status === "failed" &&
										"bg-destructive/10 text-destructive",
									run.status === "running" &&
										"bg-blue-500/10 text-blue-600 dark:text-blue-400",
								)}
							>
								{t(`automation.runHistory.status.${run.status}`)}
							</span>
							{run.task_id && (
								<RunTask projectId={projectId} taskId={run.task_id} />
							)}
							<span
								className="ml-auto text-sm text-muted-foreground"
								title={new Date(run.started_at).toLocaleString()}
							>
								{t("automation.runHistory.startedAt", {
									time: timeAgo(run.started_at, tCommon),
								})}
							</span>
						</button>
						{expanded && (
							<RunSteps
								projectId={projectId}
								automationId={automationId}
								key={run.status}
								running={run.status === "running"}
								runId={run.id}
								nodeLabel={nodeLabel}
							/>
						)}
					</div>
				);
			})}
			<LoadMoreSentinel
				hasMore={pagination.hasMore}
				isLoadingMore={pagination.isLoadingMore}
				isError={pagination.isError}
				onLoadMore={pagination.onLoadMore}
			/>
		</div>
	);
}

function RunTask({ projectId, taskId }: { projectId: string; taskId: string }) {
	const { data: task } = useQuery({
		...taskQueryOptions(projectId, taskId),
		retry: false,
	});
	return task ? (
		<span className="min-w-0 flex-1 truncate text-sm font-medium">
			{task.title}
		</span>
	) : null;
}

function RunSteps({
	projectId,
	automationId,
	runId,
	running,
	nodeLabel,
}: {
	projectId: string;
	automationId: string;
	runId: string;
	running: boolean;
	nodeLabel: (nodeId: string, matchedHandle?: unknown) => string;
}) {
	const { t } = useTranslation("projects");
	const { t: tCommon } = useTranslation("common");
	const { data: steps = [], isLoading } = useQuery({
		...automationRunStepsQueryOptions(projectId, automationId, runId),
		refetchInterval: running ? 3000 : false,
		refetchOnMount: "always",
	});

	if (isLoading) {
		return <div className="px-3 py-2 text-xs text-muted-foreground">…</div>;
	}

	return (
		<div className="border-t border-border/60 divide-y divide-border/60">
			{steps.map((step) => {
				const Icon = STEP_STATUS_ICON[step.status];
				return (
					<div key={step.id} className="space-y-2 px-5 py-3">
						<div className="flex items-center gap-2">
							<Icon
								className={cn(
									"size-3 shrink-0",
									step.status === "completed" && "text-success",
									step.status === "failed" && "text-destructive",
									step.status === "skipped" && "text-muted-foreground",
								)}
							/>
							<span className="text-sm font-medium flex-1 break-words">
								{nodeLabel(step.node_id, step.output_snapshot?.matched_handle)}
							</span>
							<time
								dateTime={step.executed_at}
								title={new Date(step.executed_at).toLocaleString()}
								className="text-xs text-muted-foreground"
							>
								{t("automation.runHistory.step.executedAt", {
									time: timeAgo(step.executed_at, tCommon),
								})}
							</time>
							<span className="text-xs font-medium text-muted-foreground">
								{t(`automation.runHistory.stepStatus.${step.status}`)}
							</span>
						</div>
						{step.error && (
							<p className="whitespace-pre-wrap break-words rounded-md bg-destructive/10 p-3 text-sm text-destructive">
								{step.error}
							</p>
						)}
						<StepSnapshot
							label={t("automation.runHistory.step.output")}
							snapshot={step.output_snapshot}
						/>
						<StepSnapshot
							label={t("automation.runHistory.step.input")}
							snapshot={step.input_snapshot}
						/>
					</div>
				);
			})}
		</div>
	);
}

function StepSnapshot({
	label,
	snapshot,
}: {
	label: string;
	snapshot: Record<string, unknown> | null;
}) {
	const { t } = useTranslation("projects");
	if (!snapshot || Object.keys(snapshot).length === 0) {
		return null;
	}
	const { text, truncated } = formatStepSnapshot(snapshot);
	return (
		<details className="text-xs">
			<summary className="cursor-pointer text-muted-foreground">
				{label}
			</summary>
			<pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-all rounded bg-muted/50 p-2 font-mono text-[10px]">
				{text}
			</pre>
			{truncated && (
				<p className="mt-1 text-xs text-muted-foreground">
					{t("automation.runHistory.step.truncated", {
						limit: STEP_SNAPSHOT_CHARACTER_LIMIT,
					})}
				</p>
			)}
		</details>
	);
}

export const STEP_SNAPSHOT_CHARACTER_LIMIT = 2000;
const REDACTED_VALUE = "[redacted]";
const SENSITIVE_KEY =
	/authorization|cookie|password|passwd|secret|token|credential|api[-_]?key|private[-_]?key/i;

export function redactStepSnapshot(value: unknown): unknown {
	if (Array.isArray(value)) {
		return value.map(redactStepSnapshot);
	}
	if (value !== null && typeof value === "object") {
		return Object.fromEntries(
			Object.entries(value).map(([key, entry]) => [
				key,
				SENSITIVE_KEY.test(key) ? REDACTED_VALUE : redactStepSnapshot(entry),
			]),
		);
	}
	return value;
}

export function formatStepSnapshot(snapshot: Record<string, unknown>): {
	text: string;
	truncated: boolean;
} {
	const text = JSON.stringify(redactStepSnapshot(snapshot), null, 2);
	if (text.length <= STEP_SNAPSHOT_CHARACTER_LIMIT) {
		return { text, truncated: false };
	}
	return {
		text: `${text.slice(0, STEP_SNAPSHOT_CHARACTER_LIMIT)}…`,
		truncated: true,
	};
}
