import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

import {
  detectCurrency,
  localizeDeep,
  localizeMoney,
  CURRENCIES,
  rememberCurrency,
  setActiveCurrency,
  type CurrencyCode,
} from '@/lib/currency'

type CurrencyContextValue = {
  currency: CurrencyCode
  setCurrency: (code: CurrencyCode) => void
  /** Short symbol of the current currency: ₹, $, £… */
  symbol: string
  /** Rupee amounts in a string, shown in the visitor's currency. */
  m: (text: string) => string
  /** The same, for every string inside plain data. */
  mAll: <T>(value: T) => T
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: 'INR',
  symbol: '₹',
  setCurrency: () => {},
  m: (text) => text,
  mAll: (value) => value,
})

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const code = detectCurrency()
    setActiveCurrency(code)
    return code
  })

  const setCurrency = useCallback((code: CurrencyCode) => {
    rememberCurrency(code)
    setActiveCurrency(code)
    setCurrencyState(code)
  }, [])

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      symbol: (CURRENCIES.find((c) => c.code === currency)?.prefix ?? '₹'),
      setCurrency,
      m: (text) => localizeMoney(text, currency),
      mAll: (v) => localizeDeep(v, currency),
    }),
    [currency, setCurrency],
  )

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
}

export function useMoney() {
  return useContext(CurrencyContext)
}

/** Inline text whose rupee amounts follow the visitor's currency. */
export function Money({ children }: { children: string }) {
  const { m } = useMoney()
  return <>{m(children)}</>
}
