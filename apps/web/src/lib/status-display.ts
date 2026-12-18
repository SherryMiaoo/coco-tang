import i18next from "@/i18n/config";

// Default status names are seeded in English as DB data, not i18n copy;
// localize the display only so stored names and custom statuses stay untouched.
const ZH_DEFAULT_STATUS_NAMES: Record<string, string> = {
	Backlog: "待办列表",
	Refinement: "需求澄清",
	Todo: "等待开发",
	"In Progress": "进行中",
	Done: "已完成",
};

export function displayStatusName(name: string): string {
	if (!i18next.language?.startsWith("zh")) return name;
	return ZH_DEFAULT_STATUS_NAMES[name.trim()] ?? name;
}
