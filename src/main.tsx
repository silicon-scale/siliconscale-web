import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { CurrencyProvider } from "./context/CurrencyContext";
import { I18nProvider } from "./i18n/I18nContext";
import type { Dictionary } from "./i18n/dom-key";
import {
  LANG_COOKIE,
  LOCALE_INFO,
  isLocale,
  isLocalizedPath,
  localeForLanguageTag,
  localePath,
  splitLocale,
} from "../lib/server/locales";
import { setSeoLocale } from "./lib/document-seo";
import { normKey } from "./i18n/dom-key";
import "./styles/fonts.css";
import "./index.css";

const dictionaries = import.meta.glob<{ default: Dictionary }>("./i18n/locales/*.json");
// Fonts for scripts Sora does not cover. Latin-script languages have no file here.
const scriptFonts = import.meta.glob("./i18n/fonts/*.css");

/**
 * The edge sends a first-time visitor to their language. A returning visitor is
 * served from the offline cache without touching the edge, so the same rule is
 * applied here: an earlier choice wins, otherwise the device's first language.
 */
function openInVisitorLanguage(): boolean {
  try {
    const { locale, path } = splitLocale(window.location.pathname);
    if (locale || !isLocalizedPath(path) || navigator.webdriver) return false;
    const chosen = document.cookie
      .split(";")
      .map((c) => c.trim().split("="))
      .find(([k]) => k === LANG_COOKIE)?.[1];
    let target: string | null = null;
    if (chosen) {
      target = chosen !== "en" && isLocale(chosen) ? chosen : null;
    } else {
      const wanted = localeForLanguageTag(navigator.languages?.[0] ?? navigator.language ?? "");
      target = wanted && wanted !== "en" ? wanted : null;
    }
    if (!target || !isLocale(target) || !isLocalizedPath(path, target)) return false;
    window.location.replace(localePath(target, path) + window.location.search + window.location.hash);
    return true;
  } catch {
    return false;
  }
}

async function start() {
  if (openInVisitorLanguage()) return;
  const root = document.getElementById("root")!;
  const { locale } = splitLocale(window.location.pathname);
  let dict: Dictionary | null = null;

  if (locale) {
    // Another language: fetch its text and the layer that applies it. English loads neither.
    try {
      const [mod, dom] = await Promise.all([
        dictionaries[`./i18n/locales/${locale}.json`](),
        import("./i18n/dom"),
        scriptFonts[`./i18n/fonts/font-${locale}.css`]?.(),
      ]);
      dict = mod.default;
      const info = LOCALE_INFO[locale];
      const html = document.documentElement;
      html.lang = info.tag;
      html.dir = info.dir;
      html.dataset.script = info.script;
      const misses = new Set<string>();
      (window as unknown as { __ssI18nMisses?: Set<string> }).__ssI18nMisses = misses;
      dom.installDomTranslator(root, dict, (key) => misses.add(key));
      const table = dict;
      setSeoLocale(locale, (text) => table[normKey(text)] ?? text);
    } catch {
      dict = null; // the English page is a better fallback than a blank one
    }
  }

  createRoot(root).render(
    <I18nProvider locale={dict ? locale : null} dict={dict}>
      <CurrencyProvider>
        <App />
      </CurrencyProvider>
    </I18nProvider>,
  );
}

void start();
