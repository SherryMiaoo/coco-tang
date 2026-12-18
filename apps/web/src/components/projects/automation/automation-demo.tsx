import { Pause, Play, RotateCcw, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import "./automation-demo.css";

const scenes = [
	[
		"项目启动",
		"科研智能体对比两条偏航控制路线",
		"项目负责人提出目标，希望减少频繁偏航，同时控制对发电量的影响。",
	],
	[
		"方案决策",
		"负责人选择方案 B",
		"科研报告建议采用动态阈值。负责人确认方案，并要求验证低风速下的表现。",
	],
	[
		"任务拆解",
		"项目经理智能体拆分两项任务",
		"控制策略设计与反例构造可以同步开展。两项成果都提交后，才进入验收。",
	],
	[
		"并行研发",
		"两个智能体分别提交设计和反例",
		"工程智能体提交动态阈值方案 v1，测试智能体构造低风速下风向反复变化的场景。",
	],
	[
		"自动验收",
		"首验未通过，退回设计任务",
		"验证智能体发现，风向在阈值附近波动时，方案仍可能频繁触发偏航。反例保留用于复测。",
	],
	[
		"返工复测",
		"工程智能体提交修订版 v2",
		"工程智能体增加持续时间判定，短时波动不再触发偏航。修订版重新送验。",
	],
	[
		"返工复测",
		"同一反例复测通过",
		"验证智能体确认，短时波动不触发偏航，持续偏差仍能触发调整。两项成果可以汇总。",
	],
	[
		"成果交付",
		"负责人确认接收，项目关闭",
		"项目经理智能体汇总方案 v2、反例和两轮验收记录。负责人确认接收，项目留下完整的决策与修订记录。",
	],
] as const;
const duration = scenes.length * 10;
const nodes = [
	[0, 110, 112, "路线调研", "科研智能体"],
	[1, 355, 112, "方案确认", "项目负责人"],
	[2, 600, 112, "拆分任务", "项目经理智能体"],
	[3, 845, 58, "控制策略", "工程智能体"],
	[3, 845, 166, "构造反例", "测试智能体"],
	[4, 1090, 112, "首验退回", "验证智能体"],
	[5, 845, 302, "修订方案", "工程智能体"],
	[6, 600, 302, "复测通过", "验证智能体"],
	[7, 355, 302, "汇总交付", "项目经理智能体"],
	[7, 110, 302, "确认接收", "项目负责人"],
] as const;
const edges = [
	[1, "M200 112H260"],
	[2, "M445 112H505"],
	[3, "M690 112H709Q722 112 722 99V71Q722 58 735 58H750"],
	[3, "M690 112H709Q722 112 722 125V153Q722 166 735 166H750"],
	[4, "M935 58H954Q967 58 967 71V99Q967 112 980 112H995"],
	[4, "M935 166H954Q967 166 967 153V125Q967 112 980 112H995"],
	[5, "M1090 152V280Q1090 302 1068 302H940"],
	[6, "M755 302H695"],
	[7, "M510 302H450"],
	[7, "M265 302H205"],
] as const;

function DemoGraph({
	step,
	playing,
	speed,
}: {
	step: number;
	playing: boolean;
	speed: number;
}) {
	function color(index: number) {
		if (index > step) return "#94a3b8";
		if (index === 4 || (index === 5 && step === 5)) return "#dc3545";
		if (index === step && index < 6) return index === 1 ? "#a16207" : "#2563eb";
		return "#078565";
	}
	return (
		<svg
			viewBox="0 0 1200 360"
			role="img"
			aria-label="偏航控制优化流程，从调研、决策、并行研发到首验退回、修订、复测与交付"
			className="w-full min-w-[850px]"
		>
			<defs>
				<marker
					id="demo-arrow"
					viewBox="0 0 10 10"
					refX="8"
					refY="5"
					markerWidth="4"
					markerHeight="4"
					orient="auto"
				>
					<path d="M0 0L10 5L0 10Z" fill="context-stroke" />
				</marker>
			</defs>
			{edges.map(([index, path]) => (
				<g
					key={path}
					fill="none"
					stroke={index === 5 && step >= 5 ? "#dc3545" : color(index)}
					strokeWidth="3"
				>
					<path
						d={path}
						opacity={index > step ? 0.45 : 1}
						markerEnd="url(#demo-arrow)"
					/>
					{index === step && (
						<path
							d={path}
							className="automation-demo-flow"
							stroke="white"
							strokeDasharray="5 12"
							style={{
								animationPlayState: playing ? "running" : "paused",
								animationDuration: `${0.75 / speed}s`,
							}}
						/>
					)}
				</g>
			))}
			{nodes.map(([index, x, y, label, role]) => {
				const active = index === step;
				const ink = color(index);
				return (
					<g
						key={label}
						transform={`translate(${x} ${y})`}
						opacity={index > step ? 0.62 : 1}
					>
						{active && (
							<rect
								x="-96"
								y="-46"
								width="192"
								height="92"
								rx="17"
								fill={ink}
								opacity=".15"
							/>
						)}
						<rect
							x="-90"
							y="-40"
							width="180"
							height="80"
							rx="12"
							fill="var(--background)"
							stroke={ink}
							strokeWidth={active ? 3 : 1.5}
						/>
						<circle cx="-65" cy="-11" r="6" fill={ink} />
						<text
							x="-49"
							y="-4"
							fontSize="20"
							fontWeight="650"
							fill={index <= step ? ink : "currentColor"}
						>
							{label}
						</text>
						<text x="-49" y="22" fontSize="16" fill="currentColor">
							{role}
						</text>
					</g>
				);
			})}
		</svg>
	);
}

function DemoPlayer() {
	const [time, setTime] = useState(0);
	const [paused, setPaused] = useState(false);
	const [speed, setSpeed] = useState(1);
	const done = time >= duration;
	const playing = !paused && !done;
	const step = Math.min(Math.floor(time / 10), scenes.length - 1);
	const [stage, title, detail] = scenes[step];
	useEffect(() => {
		if (!playing) return;
		let last = performance.now();
		const timer = window.setInterval(() => {
			const now = performance.now();
			const delta = ((now - last) * speed) / 1000;
			last = now;
			setTime((t) => Math.min(duration, t + delta));
		}, 100);
		return () => window.clearInterval(timer);
	}, [playing, speed]);
	function restart() {
		setTime(0);
		setPaused(false);
	}
	return (
		<>
			<div className="flex flex-wrap items-center gap-3 px-6 pt-5">
				<DialogTitle className="text-xl font-semibold">
					偏航控制优化
				</DialogTitle>
				<span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
					模拟演示
				</span>
				<span className="text-sm text-muted-foreground">
					预设数据 · 人工决策自动演示 · 不执行真实任务
				</span>
				<DialogClose render={<Button variant="ghost" className="ml-auto" />}>
					<X />
					退出
				</DialogClose>
			</div>
			<div aria-live="polite" className="px-6 py-5">
				<div className="flex flex-wrap items-center gap-3">
					<span className="text-base font-semibold text-muted-foreground">
						{done ? "演示结束" : stage}
					</span>
					<h2 className="text-2xl font-semibold">{title}</h2>
				</div>
				<p className="mt-2 min-h-12 text-base leading-6">{detail}</p>
			</div>
			<div className="automation-demo-grid overflow-x-auto border-y px-4 py-3">
				<DemoGraph step={step} playing={playing} speed={speed} />
			</div>
			<div className="p-5">
				<div className="flex flex-wrap items-center gap-3">
					<Button
						size="lg"
						onClick={() => (done ? restart() : setPaused(!paused))}
					>
						{playing ? <Pause /> : <Play />}
						{done ? "重新播放" : paused ? "继续" : "暂停"}
					</Button>
					{!done && (
						<Button variant="outline" onClick={restart}>
							<RotateCcw />
							重新播放
						</Button>
					)}
					<input
						type="range"
						aria-label="演示进度"
						min={0}
						max={duration}
						step={0.1}
						value={time}
						onChange={(e) => setTime(e.currentTarget.valueAsNumber)}
						className="min-w-24 flex-1 cursor-pointer accent-blue-600"
					/>
					<span className="tabular-nums">
						{Math.floor(time / 60)}:
						{String(Math.floor(time % 60)).padStart(2, "0")} / 1:20
					</span>
					<div className="flex gap-1 rounded-lg bg-muted p-1">
						{[0.5, 1, 1.5, 2].map((rate) => (
							<Button
								key={rate}
								size="sm"
								variant={rate === speed ? "default" : "ghost"}
								aria-pressed={rate === speed}
								onClick={() => setSpeed(rate)}
							>
								{rate}×
							</Button>
						))}
					</div>
				</div>
			</div>
		</>
	);
}

export function AutomationDemo() {
	return (
		<Dialog>
			<DialogTrigger render={<Button variant="outline" />}>
				<Play />
				一键演示
			</DialogTrigger>
			<DialogContent
				showCloseButton={false}
				overlayClassName="z-[80]"
				className="z-[81] max-h-[96dvh] gap-0 overflow-y-auto p-0 sm:max-w-[min(96vw,1280px)]"
			>
				<DemoPlayer />
			</DialogContent>
		</Dialog>
	);
}
