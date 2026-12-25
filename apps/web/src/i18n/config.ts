import i18next from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import { onStorageKeyChange } from "@/lib/storage-sync";

export const SUPPORTED_LANGUAGES = [
	"en",
	"vi",
	"ko",
	"zh-CN",
	"ja",
	"es",
	"fr",
	"ru",
	"pt-BR",
	"ka",
] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const LOCALE_LABELS: Record<SupportedLanguage, string> = {
	en: "English",
	vi: "Tiếng Việt",
	ko: "한국어",
	"zh-CN": "简体中文",
	ja: "日本語",
	es: "Español",
	fr: "Français",
	ru: "Русский",
	"pt-BR": "Português (Brasil)",
	ka: "ქართული",
};

export const LOCALE_STORAGE_KEY = "locale";

// zh-CN is the fallbackLng, so it must always be available synchronously;
// en ships eagerly as well (it is both the second most common default and
// what the unit tests run under). Every other language is fetched on demand
// via loadLanguage() below. Eagerly globbing all ten locales here would
// bundle ~1.2MB of translation JSON into main.tsx's entry chunk on every
// page load, regardless of which single language a given session actually
// uses.
const eagerModules = import.meta.glob(
	["./locales/en/*.json", "./locales/zh-CN/*.json"],
	{ eager: true },
) as Record<string, { default: Record<string, unknown> }>;

const otherLocaleLoaders = import.meta.glob("./locales/*/*.json") as Record<
	string,
	() => Promise<{ default: Record<string, unknown> }>
>;

function namespaceFromPath(path: string): string {
	return path.match(/\/([^/]+)\.json$/)?.[1] ?? "";
}

function languageFromPath(path: string): string {
	return path.match(/\/locales\/([^/]+)\//)?.[1] ?? "";
}

const eagerResources: Record<string, Record<string, Record<string, unknown>>> =
	{ en: {}, "zh-CN": {} };
for (const [path, mod] of Object.entries(eagerModules)) {
	const lang = languageFromPath(path);
	if (!lang) continue;
	eagerResources[lang] ??= {};
	eagerResources[lang][namespaceFromPath(path)] = mod.default;
}

export function resolveLocale(language: string): SupportedLanguage {
	const exact = SUPPORTED_LANGUAGES.find((code) => code === language);
	if (exact) return exact;

	const base = language.split("-")[0];
	const baseMatch = SUPPORTED_LANGUAGES.find((code) => code === base);
	return baseMatch ?? "zh-CN";
}

const loadedLanguages = new Set<SupportedLanguage>(["en", "zh-CN"]);

/**
 * Fetches and registers a language's namespace bundles, once per language.
 * "en" and "zh-CN" are already loaded eagerly (see eagerResources above), so
 * this is a no-op for them.
 */
export async function loadLanguage(lang: SupportedLanguage): Promise<void> {
	if (loadedLanguages.has(lang)) return;

	const entries = Object.entries(otherLocaleLoaders).filter(([path]) =>
		path.startsWith(`./locales/${lang}/`),
	);
	const modules = await Promise.all(
		entries.map(async ([path, load]) => {
			const mod = await load();
			return [namespaceFromPath(path), mod.default] as const;
		}),
	);
	for (const [namespace, data] of modules) {
		i18next.addResourceBundle(lang, namespace, data, true, true);
	}
	loadedLanguages.add(lang);
}

function detectInitialLanguage(): SupportedLanguage {
	if (typeof window === "undefined") return "zh-CN";
	const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
	if (stored) return resolveLocale(stored);
	// Follow a supported browser language; unsupported ones fall back to zh-CN.
	return resolveLocale(window.navigator.language || "zh-CN");
}

const initialLanguage = detectInitialLanguage();

i18next
	.use(LanguageDetector)
	.use(initReactI18next)
	.init({
		resources: eagerResources,
		lng: initialLanguage,
		fallbackLng: "zh-CN",
		supportedLngs: SUPPORTED_LANGUAGES,
		defaultNS: "common",
		interpolation: {
			escapeValue: false,
		},
		detection: {
			order: ["localStorage", "navigator"],
			lookupLocalStorage: LOCALE_STORAGE_KEY,
			caches: ["localStorage"],
		},
	});

// Resolves once the *initial* language's resources are ready. "en" and
// "zh-CN" resolve immediately since they are bundled eagerly; any other
// language waits on one dynamic import. main.tsx awaits this before its first
// render so components never flash untranslated/raw keys.
export const i18nReady: Promise<void> =
	initialLanguage === "en" || initialLanguage === "zh-CN"
		? Promise.resolve()
		: loadLanguage(initialLanguage);

if (typeof window !== "undefined") {
	onStorageKeyChange(LOCALE_STORAGE_KEY, (event) => {
		if (event.newValue && event.newValue !== i18next.language) {
			const next = resolveLocale(event.newValue);
			loadLanguage(next)
				.then(() => i18next.changeLanguage(next))
				.catch((error) => {
					console.error(`i18n: failed to load language "${next}"`, error);
				});
		}
	});

	const syncHtmlLang = (language: string) => {
		document.documentElement.lang = language;
	};
	syncHtmlLang(i18next.language);
	i18next.on("languageChanged", syncHtmlLang);
}

export default i18next;
