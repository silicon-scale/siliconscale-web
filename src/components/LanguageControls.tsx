import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

import { useI18n } from "@/i18n/I18nContext";
import {
  LANG_COOKIE,
  LOCALES,
  LOCALE_INFO,
  SUGGEST_COOKIE,
  isLocale,
  isLocalizedPath,
  localePath,
  splitLocale,
  type Locale,
} from "../../lib/server/locales";

type Code = "en" | Locale;

/** Remembers a language the visitor picked, so the site stops guessing for them. */
export function rememberLanguage(code: Code) {
  try {
    document.cookie = `${LANG_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    /* a choice that can't be saved still applies to this page */
  }
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  for (const part of document.cookie.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

/** Every language with the address of this page in it. Pages without a translation lead to that language's home page. */
function useLanguageOptions() {
  const { locale } = useI18n();
  const here =
    typeof window === "undefined"
      ? "/"
      : splitLocale(window.location.pathname).path;
  const target = isLocalizedPath(here) ? here : "/";
  const options: { code: Code; href: string }[] = [
    { code: "en", href: here },
    ...LOCALES.map((l) => ({ code: l as Code, href: localePath(l, target) })),
  ];
  return { current: (locale ?? "en") as Code, options };
}

/**
 * Language as a native picker: the footer and the phone menu. A language change
 * is a full page load, because each language is its own address with its own text.
 */
export function LanguageSelect({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const { current, options } = useLanguageOptions();
  return (
    <label className={`ft-cur ft-lang ${className}`} data-i18n-done>
      <span>{t("Language")}</span>
      <select
        value={current}
        aria-label={t("Choose a language")}
        onChange={(e) => {
          const next = options.find((o) => o.code === e.target.value);
          if (!next) return;
          rememberLanguage(next.code);
          window.location.assign(next.href);
        }}
      >
        {options.map((o) => (
          <option key={o.code} value={o.code} lang={LOCALE_INFO[o.code].tag}>
            {LOCALE_INFO[o.code].name}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Menu-bar language menu: the current language, opening a list of plain links. */
export function NavLanguage({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const { current, options } = useLanguageOptions();
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<CSSProperties>({});
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLUListElement>(null);

  // The menu bar clips what hangs below it, so the list is drawn on the page
  // itself and pinned under the button.
  const toggle = () => {
    const r = root.current?.getBoundingClientRect();
    if (r) {
      const rtl = document.documentElement.dir === "rtl";
      setPlace(
        rtl
          ? { top: r.bottom + 10, left: Math.max(8, r.left - 10) }
          : {
              top: r.bottom + 10,
              right: Math.max(8, window.innerWidth - r.right - 10),
            },
      );
    }
    setOpen((v) => !v);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (root.current?.contains(t) || menu.current?.contains(t)) return;
      setOpen(false);
    };
    const onScroll = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        root.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className={`lgm ${className}`}
      data-open={open}
      data-i18n-done
    >
      <button
        type="button"
        className="lgm-btn"
        aria-expanded={open}
        aria-controls="lgm-menu"
        aria-label={`${t("Choose a language")}: ${LOCALE_INFO[current].name}`}
        onClick={toggle}
      >
        <span className="nv-lang-tile" aria-hidden />
        <span lang={LOCALE_INFO[current].tag}>{LOCALE_INFO[current].name}</span>
        <svg
          className="lgm-caret"
          viewBox="0 0 12 12"
          width="10"
          height="10"
          aria-hidden
        >
          <path
            d="M3 4.5 6 7.5 9 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {/* Always in the page, so every language is a plain link for people and crawlers alike. */}
      {createPortal(
        <ul
          id="lgm-menu"
          ref={menu}
          className="lgm-menu"
          role="list"
          data-open={open}
          data-i18n-done
          style={place}
        >
          {options.map((o) => (
            <li key={o.code}>
              <a
                href={o.href}
                hrefLang={LOCALE_INFO[o.code].tag}
                lang={LOCALE_INFO[o.code].tag}
                aria-current={o.code === current ? "true" : undefined}
                tabIndex={open ? 0 : -1}
                onClick={() => rememberLanguage(o.code)}
              >
                <span>{LOCALE_INFO[o.code].name}</span>
                {LOCALE_INFO[o.code].english !== LOCALE_INFO[o.code].name ? (
                  <small lang="en">{LOCALE_INFO[o.code].english}</small>
                ) : null}
              </a>
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </div>
  );
}

/**
 * A one-line offer of another language, shown on English pages when the
 * visitor's location suggests one (the edge sets a cookie with it). It is an
 * offer, not a redirect: where someone is does not say what they read.
 */
export function LanguageOffer() {
  const { locale } = useI18n();
  const [offer, setOffer] = useState<{
    code: Locale;
    text: string;
    go: string;
    href: string;
  } | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (locale || readCookie(LANG_COOKIE)) return;
    const hint = readCookie(SUGGEST_COOKIE);
    if (!hint || !isLocale(hint)) return;
    const path = splitLocale(window.location.pathname).path;
    if (!isLocalizedPath(path)) return;
    let live = true;
    let timer = 0;
    void import("@/i18n/prompts.json").then((mod) => {
      const entry = (
        mod.default as Record<string, { text: string; go: string }>
      )[hint];
      if (!live || !entry) return;
      setOffer({
        code: hint,
        text: entry.text,
        go: entry.go,
        href: localePath(hint, path),
      });
      timer = window.setTimeout(() => setShown(true), 1400);
    });
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [locale]);

  if (!offer) return null;
  const info = LOCALE_INFO[offer.code];
  return (
    <aside
      className="lo"
      data-shown={shown}
      data-i18n-done
      aria-label="Language"
    >
      <span className="nv-lang-tile" aria-hidden />
      <p lang={info.tag} dir={info.dir}>
        {offer.text}
      </p>
      <a
        className="lo-go"
        href={offer.href}
        hrefLang={info.tag}
        lang={info.tag}
        dir={info.dir}
        onClick={() => rememberLanguage(offer.code)}
      >
        {offer.go}
      </a>
      <button
        type="button"
        className="lo-x"
        aria-label="Stay in English"
        onClick={() => {
          rememberLanguage("en");
          setShown(false);
          window.setTimeout(() => setOffer(null), 300);
        }}
      >
        <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden>
          <path
            d="M2.5 2.5l7 7M9.5 2.5l-7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </aside>
  );
}
