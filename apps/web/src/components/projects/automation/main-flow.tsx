import { useQueries, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, GitBranch, RotateCcw } from "lucide-react";
import { automationQueryOptions } from "@/lib/automation-api";
import { taskQueryOptions } from "@/lib/interaction-api";
import { taskStatusesQueryOptions } from "@/lib/project-api";

export function readMainFlow(value: unknown) {
	if (
		!value ||
		typeof value !== "object" ||
		!("tasks" in value) ||
		!("review" in value)
	)
		return;
	const { tasks, review } = value;
	if (
		!Array.isArray(tasks) ||
		tasks.length !== 17 ||
		typeof review !== "string" ||
		!tasks.every((t) => typeof t === "string" && /^[a-f0-9-]{36}$/i.test(t))
	)
		return;
	return { tasks: tasks as string[], review };
}

export function MainFlow({
	projectId,
	flow,
	openPhase,
}: {
	projectId: string;
	flow: NonNullable<ReturnType<typeof readMainFlow>>;
	openPhase: (phase: string) => void;
}) {
	const tasks = useQueries({
		queries: flow.tasks.map((id) => ({
			...taskQueryOptions(projectId, id),
			refetchInterval: 30000,
		})),
	});
	const { data: statuses } = useQuery(taskStatusesQueryOptions(projectId));
	const { data: review } = useQuery(
		automationQueryOptions(projectId, flow.review),
	);
	const task = (n: number, title: string, human = false) => {
		const item = tasks[n - 1].data;
		const compact = [6, 8, 9, 11, 12, 13].includes(n);
		const status = statuses?.find((s) => s.id === item?.status_id)?.name;
		return (
			<a
				href={`/WT-${n}`}
				target="_blank"
				rel="noreferrer"
				title={item?.title}
				className={`flex min-w-0 flex-1 flex-col gap-1 rounded-lg border px-2 py-2 transition-shadow hover:shadow-md ${human ? "border-amber-500/40 bg-amber-500/5" : "border-sky-500/30 bg-sky-500/5"}`}
			>
				<span
					className={`flex flex-wrap justify-between gap-1 text-xs whitespace-nowrap ${compact ? "flex-col" : ""}`}
				>
					<span
						className={
							human
								? "text-amber-700 dark:text-amber-400"
								: "text-sky-700 dark:text-sky-400"
						}
					>
						WT-{n} {human && !compact ? "· 人工" : ""}
					</span>
					<span
						className={
							status === "已完成" ? "text-emerald-600" : "text-muted-foreground"
						}
					>
						{status ?? "—"}
					</span>
				</span>
				<strong className="text-sm text-foreground">{title}</strong>
			</a>
		);
	};
	const phase = (s: string) => (
		<button
			type="button"
			onClick={() => openPhase(s)}
			className="inline-flex items-center gap-1 text-sm font-semibold hover:underline"
		>
			{s}
			<ChevronRight className="size-4" />
		</button>
	);
	const arrow = (
		<ArrowRight className="size-4 shrink-0 text-muted-foreground" />
	);
	return (
		<div className="min-h-0 flex-1 overflow-auto bg-muted/20">
			<div className="mx-auto min-w-[970px] max-w-[1500px] space-y-3 p-4">
				<header className="flex items-center justify-between text-sm text-muted-foreground">
					<span>任务当前状态 · 点击任务查看原始记录，点击阶段查看执行节点</span>
					<span>
						合成项目　
						<span className="text-amber-700 dark:text-amber-400">
							● 人工决策
						</span>
						　<span className="text-sky-700 dark:text-sky-400">● 智能体</span>
					</span>
				</header>
				<section className="rounded-xl border bg-card p-4">
					<div className="mb-3 flex items-center gap-3">
						<b className="text-sm text-muted-foreground">01</b>
						{phase("调研与决策")}
						{arrow}
						{phase("计划与基线")}
						<span className="ml-auto text-xs text-muted-foreground">
							路线与安全边界均确认后拆解，排期获批后研发
						</span>
					</div>
					<div className="flex items-center gap-2">
						{task(1, "启动预研", true)}
						{arrow}
						{task(2, "科研 · 路线调研")}
						{arrow}
						<div className="flex flex-1 flex-col gap-1">
							{task(3, "技术路线", true)}
							{task(4, "数据与安全", true)}
						</div>
						{arrow}
						{task(5, "项目经理 · 拆解")}
						{arrow}
						{task(10, "排期放行", true)}
						{arrow}
						{task(7, "工程 · 架构基线")}
					</div>
				</section>
				<section className="rounded-xl border bg-card p-4">
					<div className="mb-3 flex items-center gap-3">
						<b className="text-sm text-muted-foreground">02</b>
						{phase("并行研发")}
						{arrow}
						<Link
							className="text-sm font-semibold hover:underline"
							to="/projects/$projectId/automation/$automationId"
							params={{ projectId, automationId: flow.review }}
						>
							独立验收 ↗
						</Link>
						<span className="text-xs text-muted-foreground">
							{review?.automation.status === "active"
								? "已启用"
								: review
									? "已停用"
									: "状态待核实"}
						</span>
						{arrow}
						{phase("返工复测")}
						<span className="ml-auto text-xs text-muted-foreground">
							WT-14 ·{" "}
							<a
								className="underline"
								href="/WT-14"
								target="_blank"
								rel="noreferrer"
							>
								文档治理归档
							</a>
							，不参与派发
						</span>
					</div>
					<div className="grid grid-cols-[1fr_auto_1fr_auto_1.4fr] items-center gap-3">
						<div className="space-y-1">
							<div className="mb-2 flex items-center gap-2 text-sm">
								<GitBranch className="size-4" />
								WT-7 验收通过后并行派发
							</div>
							<div className="flex gap-2">
								{task(6, "变桨")}
								{task(8, "偏航")}
								{task(9, "安全链")}
							</div>
						</div>
						{arrow}
						<div className="rounded-lg border border-emerald-500/40 bg-emerald-500/5 p-3 text-sm">
							<b>验证智能体 · 逐项核查</b>
							<p className="mt-1">基线与分项各自转入「验证中」</p>
							<p className="text-emerald-700 dark:text-emerald-400">
								通过 ↓ 计入汇总　异常 → 人工核查
							</p>
						</div>
						<span className="text-sm text-rose-600">退回 →</span>
						<div>
							<div className="flex gap-2">
								{task(11, "基线范围", true)}
								{task(12, "接口范围", true)}
								{task(13, "偏航输入", true)}
							</div>
							<p className="mt-2 flex items-center gap-1 text-xs">
								<RotateCcw className="size-4" />
								人工按项放行 → 工程修订 → 重新送验
							</p>
						</div>
					</div>
				</section>
				<section className="rounded-xl border bg-card p-4">
					<div className="mb-3 flex items-center gap-3">
						<b className="text-sm text-muted-foreground">03</b>
						{phase("汇总与审定")}
						{arrow}
						{phase("样机准备")}
					</div>
					<div className="flex items-center gap-3">
						<div className="flex-1 text-sm">
							<strong>WT-7 + 6 + 8 + 9 全部通过</strong>
							<p className="text-muted-foreground">项目经理汇总证据与未决项</p>
						</div>
						{arrow}
						{task(15, "审定结论与授权", true)}
						{arrow}
						{task(17, "项目经理 · 拆解现场与回放")}
						{arrow}
						{task(16, "现场窗口与运行部评审", true)}
					</div>
				</section>
				<div className="space-y-1 text-xs leading-relaxed text-muted-foreground">
					<p>
						启用仅监听新事件。首次启动在 WT-1 添加「启动主控预研」。若 WT-15
						已授权且 WT-17 仍等待开发，在 WT-17
						添加「启动样机准备」即可接续，无需另行指派。
					</p>
					<p>
						退回后在原任务记录本轮批准意见，WT-7 须完成 WT-11，WT-9 须完成
						WT-12，WT-8 须完成 WT-12 和
						WT-13。为退回项新增「主控返工放行」标签，下一轮需移除后再添加。
					</p>
				</div>
			</div>
		</div>
	);
}
