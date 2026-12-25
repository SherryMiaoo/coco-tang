import type { LucideIcon } from "lucide-react";
import {
	AlertTriangle,
	BookOpen,
	Bug,
	CheckSquare,
	CircleDot,
	ClipboardList,
	FileText,
	Flame,
	FlaskConical,
	GitBranch,
	Hammer,
	Layers,
	Lightbulb,
	MessageSquare,
	Package,
	RefreshCw,
	Shield,
	Star,
	Target,
	Ticket,
	TrendingUp,
	Wrench,
	Zap,
} from "lucide-react";

export interface TaskTypeIconDef {
	name: string;
	component: LucideIcon;
	label: string;
}

export const TASK_TYPE_ICONS: TaskTypeIconDef[] = [
	{ name: "Bug", component: Bug, label: "缺陷" },
	{ name: "Zap", component: Zap, label: "功能" },
	{ name: "BookOpen", component: BookOpen, label: "用户故事" },
	{ name: "Layers", component: Layers, label: "史诗" },
	{ name: "CheckSquare", component: CheckSquare, label: "任务" },
	{ name: "Lightbulb", component: Lightbulb, label: "想法" },
	{ name: "Shield", component: Shield, label: "安全" },
	{ name: "Wrench", component: Wrench, label: "杂务" },
	{ name: "GitBranch", component: GitBranch, label: "分支" },
	{ name: "Flame", component: Flame, label: "紧急" },
	{ name: "Star", component: Star, label: "重要" },
	{ name: "Target", component: Target, label: "目标" },
	{ name: "AlertTriangle", component: AlertTriangle, label: "警告" },
	{ name: "FileText", component: FileText, label: "文档" },
	{ name: "MessageSquare", component: MessageSquare, label: "反馈" },
	{ name: "Package", component: Package, label: "发布包" },
	{ name: "Hammer", component: Hammer, label: "构建" },
	{ name: "FlaskConical", component: FlaskConical, label: "测试" },
	{ name: "TrendingUp", component: TrendingUp, label: "改进" },
	{ name: "RefreshCw", component: RefreshCw, label: "重构" },
	{ name: "CircleDot", component: CircleDot, label: "通用" },
	{ name: "Ticket", component: Ticket, label: "工单" },
	{ name: "ClipboardList", component: ClipboardList, label: "清单" },
];

export function getTaskTypeIconComponent(
	iconName: string | null | undefined,
): LucideIcon | null {
	if (!iconName) return null;
	return TASK_TYPE_ICONS.find((i) => i.name === iconName)?.component ?? null;
}
