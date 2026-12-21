import { createContext, useContext, useMemo, type ReactNode } from 'react'

import type { Locale } from '../../lib/server/locales'
import { normKey, type Dictionary } from './dom-key'

type I18nValue = {
  /** null means English, the language the site is written in. */
  locale: Locale | null
  /** Translation of an English string, or the string itself when there is none. */
  t: (text: string) => string
}

const I18nContext = createContext<I18nValue>({ locale: null, t: (text) => text })

export function I18nProvider({
  locale,
  dict,
  children,
}: {
  locale: Locale | null
  dict: Dictionary | null
  children: ReactNode
}) {
  const value = useMemo<I18nValue>(
    () => ({ locale, t: (text) => (dict ? dict[normKey(text)] ?? text : text) }),
    [locale, dict],
  )
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  return useContext(I18nContext)
}
