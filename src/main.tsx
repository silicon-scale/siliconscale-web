import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { CurrencyProvider } from "./context/CurrencyContext";
import { I18nProvider } from "./i18n/I18nContext";
import type { Dictionary } from "./i18n/dom-key";
import { splitLocale } from "../lib/server/locales";
import { setSeoLocale } from "./lib/document-seo";
import { normKey } from "./i18n/dom-key";
import "./styles/fonts.css";
import "./index.css";

const dictionaries = import.meta.glob<{ default: Dictionary }>("./i18n/locales/*.json");

async function start() {
  const root = document.getElementById("root")!;
  const { locale } = splitLocale(window.location.pathname);
  let dict: Dictionary | null = null;

  if (locale) {
    // Another language: fetch its text and the layer that applies it. English loads neither.
    try {
      const [mod, dom] = await Promise.all([
        dictionaries[`./i18n/locales/${locale}.json`](),
        import("./i18n/dom"),
      ]);
      dict = mod.default;
      document.documentElement.lang = locale;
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
