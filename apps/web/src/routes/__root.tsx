import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
	createRootRouteWithContext,
	Outlet,
	useRouterState,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { BrandingEffects } from "@/components/app-shell/branding-effects";
import { RouteErrorComponent } from "@/components/route-error-boundary";
import { Toaster } from "@/components/ui/toast";
import { useBranding } from "@/hooks/use-branding";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
	{
		component: () => (
			<>
				<BrandingEffects />
				<Outlet />
				<Toaster />
				{import.meta.env.DEV && <Devtools />}
			</>
		),
		// Global safety net: without this, any uncaught loader or render error
		// in a lazy-loaded route crashes with "Element type is invalid… Check
		// the render method of Lazy" (TanStack Router's internal lazy wrapper).
		errorComponent: ({ error }) => <RouteErrorComponent error={error} />,
	},
);

function Devtools() {
	const path = useRouterState({ select: (state) => state.location.pathname });
	const branding = useBranding();
	// Suppressed unless an admin explicitly turns them on (Show Devtools).
	if (!branding?.show_devtools) return null;
	if (path === "/" || path === "/login/mfa") return null;
	return (
		<>
			<TanStackRouterDevtools />
			<ReactQueryDevtools initialIsOpen={false} />
		</>
	);
}
