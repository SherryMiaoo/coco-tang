import { useTranslation } from "react-i18next";

export function BrandPanel() {
	const { t } = useTranslation("auth");
	return (
		<section className="hidden lg:block">
			<h2 className="text-[clamp(34px,3.3vw,46px)] font-bold leading-tight tracking-tight text-[#152949]">
				{t("brand.headingPrefix")}
			</h2>
			<p className="mt-4 max-w-[30rem] text-base leading-7 text-[#526681]">
				{t("brand.tagline")}
			</p>
			<img
				src="/project-plan.svg"
				alt=""
				className="mt-8 w-full max-w-[490px]"
			/>
		</section>
	);
}
