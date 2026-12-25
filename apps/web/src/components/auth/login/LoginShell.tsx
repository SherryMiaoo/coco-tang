import type { ReactNode } from "react";
import LanguageToggle from "@/components/LanguageToggle";
import { useBranding } from "@/hooks/use-branding";
import { BrandPanel } from "./BrandPanel";

export function LoginShell({ children }: { children: ReactNode }) {
	const branding = useBranding();
	return (
		<div className="login-light flex min-h-dvh flex-col bg-[radial-gradient(ellipse_at_25%_75%,#e2edff,transparent_56%),linear-gradient(120deg,#f6faff,#fff_75%,#f1f6ff)] text-foreground scheme-light">
			<header className="flex items-center justify-between px-6 py-6 sm:px-[5vw] sm:py-8">
				<div className="flex items-center gap-3 text-2xl font-bold tracking-tight">
					<img
						src={
							branding?.logo_thumb_url ?? branding?.logo_url ?? "/default-logo.png"
						}
						alt=""
						className="size-9 object-contain"
					/>
					Cowoker
				</div>
				<LanguageToggle />
			</header>
			<main className="mx-auto grid w-full max-w-[1120px] flex-1 items-center justify-center gap-12 px-5 py-8 pb-20 lg:grid-cols-[1fr_424px] lg:px-12 lg:pb-28">
				<BrandPanel />
				<div className="w-[calc(100vw-40px)] max-w-[424px] rounded-3xl border border-[#e5ecf7] bg-white shadow-[0_18px_64px_-14px_rgba(44,84,150,0.16)]">
					{children}
				</div>
			</main>
		</div>
	);
}
