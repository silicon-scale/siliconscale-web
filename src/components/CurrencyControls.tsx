import { CURRENCIES, isCurrency, rateLine } from '@/lib/currency'
import { useMoney } from '@/context/CurrencyContext'
import { useI18n } from '@/i18n/I18nContext'
import { LOCALES, LOCALE_NAMES, isLocalizedPath, localePath, splitLocale } from '../../lib/server/locales'

/** Footer control: which currency prices are shown in. */
export function CurrencySwitcher() {
  const { currency, setCurrency } = useMoney()
  return (
    <label className="ft-cur">
      <span>Prices in</span>
      <select
        value={currency}
        onChange={(e) => {
          if (isCurrency(e.target.value)) setCurrency(e.target.value)
        }}
        aria-label="Currency for prices"
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.code} · {c.label}
          </option>
        ))}
      </select>
    </label>
  )
}

/** One quiet line under converted prices, so the billing currency is never in doubt. */
export function CurrencyNote({ className = '' }: { className?: string }) {
  const { currency } = useMoney()
  if (currency === 'INR') return null
  return <p className={`fx-note ${className}`}>{rateLine(currency)}</p>
}

/**
 * Footer control: site language. A language change is a full page load, because
 * each language is its own address (/te/…) with its own text file.
 */
export function LanguageSwitcher() {
  const { locale } = useI18n()
  const here = typeof window === 'undefined' ? '/' : splitLocale(window.location.pathname).path
  const target = isLocalizedPath(here) ? here : '/'
  const options: { code: 'en' | (typeof LOCALES)[number]; href: string }[] = [
    { code: 'en', href: here },
    ...LOCALES.map((l) => ({ code: l, href: localePath(l, target) })),
  ]
  const current = locale ?? 'en'
  return (
    <span className="ft-lang" data-no-i18n>
      {options.map((o) =>
        o.code === current ? (
          <b key={o.code} aria-current="true" lang={o.code}>
            {LOCALE_NAMES[o.code]}
          </b>
        ) : (
          <a key={o.code} href={o.href} hrefLang={o.code} lang={o.code}>
            {LOCALE_NAMES[o.code]}
          </a>
        ),
      )}
    </span>
  )
}

/**
 * Menu-bar language link. With one extra language it is a single link to the
 * other version of this page; the footer lists every language.
 */
export function NavLanguage({ className = '' }: { className?: string }) {
  const { locale } = useI18n()
  const here = typeof window === 'undefined' ? '/' : splitLocale(window.location.pathname).path
  const other = locale ? ('en' as const) : LOCALES[0]
  const href = other === 'en' ? here : localePath(other, isLocalizedPath(here) ? here : '/')
  return (
    <a className={className} href={href} hrefLang={other} lang={other} data-no-i18n>
      <span className="nv-lang-tile" aria-hidden />
      {LOCALE_NAMES[other]}
    </a>
  )
}
