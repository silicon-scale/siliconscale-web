import { CURRENCIES, isCurrency, rateLine } from '@/lib/currency'
import { useMoney } from '@/context/CurrencyContext'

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
