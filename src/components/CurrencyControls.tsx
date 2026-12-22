import { CURRENCIES, RATES_AS_OF, RATE_NOTE, isCurrency, rateText } from '@/lib/currency'
import { useMoney } from '@/context/CurrencyContext'
import { useI18n } from '@/i18n/I18nContext'

/** Footer control: which currency prices are shown in. */
export function CurrencySwitcher() {
  const { currency, setCurrency } = useMoney()
  const { t } = useI18n()
  return (
    <label className="ft-cur" data-i18n-done>
      <span>{t('Prices in')}</span>
      <select
        value={currency}
        onChange={(e) => {
          if (isCurrency(e.target.value)) setCurrency(e.target.value)
        }}
        aria-label={t('Currency for prices')}
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {t(`${c.code} · ${c.label}`)}
          </option>
        ))}
      </select>
    </label>
  )
}

/** One quiet line under converted prices, so the billing currency is never in doubt. */
export function CurrencyNote({ className = '' }: { className?: string }) {
  const { currency } = useMoney()
  const { t } = useI18n()
  if (currency === 'INR') return null
  const text = t(RATE_NOTE).replace('{rate}', `\u2066${rateText(currency)}\u2069`).replace('{date}', t(RATES_AS_OF))
  return (
    <p className={`fx-note ${className}`} data-i18n-done>
      {text}
    </p>
  )
}
