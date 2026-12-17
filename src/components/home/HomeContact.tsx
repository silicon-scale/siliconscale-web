import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import emailjs from '@emailjs/browser'

import { trackEvent } from '@/utils/analytics'
import { FOCUS_RING } from '@/lib/focus'
import founder from '@/assets/tillu.webp'
import './home.css'

/*
 * Contact — the original EmailJS form (same fields, honeypot, rate limit and
 * validation), rebuilt in the brand kit: ink panel, paper form card, chip pickers.
 */

interface ContactForm {
  name: string
  email: string
  phone: string
  company: string
  budget: string
  projectType: string
  timeline: string
  description: string
}

const INITIAL: ContactForm = {
  name: '',
  email: '',
  phone: '',
  company: '',
  budget: '',
  projectType: '',
  timeline: '',
  description: '',
}

const PROJECT_TYPES = ['Shopify store', 'Custom platform', 'AI agent', 'Integrations', 'Redesign', 'Something else']
const BUDGETS = [
  { value: '35000 INR', label: '₹35k' },
  { value: '50000 INR', label: '₹50k' },
  { value: '100000 INR', label: '₹1L' },
  { value: 'Enterprise', label: '₹1L+' },
]
const TIMELINES = ['< 1 month', '1 – 3 months', '3 – 6 months', '6+ months']

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || ''
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || ''
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || ''

function validate(form: ContactForm): string | null {
  const name = form.name.trim()
  const email = form.email.trim()
  const phone = form.phone.trim()
  const company = form.company.trim()
  const description = form.description.trim()
  if (name.length < 2 || name.length > 80) return 'Please enter your full name.'
  if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120))
    return 'Please enter a valid email address.'
  if (phone.length < 7 || phone.length > 20) return 'Please enter a valid phone number.'
  if (company.length < 2 || company.length > 120) return 'Please enter your business name.'
  if (description.length < 10 || description.length > 4000) return 'Please add a bit more detail about your project.'
  return null
}

function Field({
  id,
  label,
  required,
  children,
}: {
  id: string
  label: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <div className="hc-field">
      {children}
      <label htmlFor={id}>
        {label}
        {required ? <span aria-hidden> *</span> : <span className="hc-opt"> (optional)</span>}
      </label>
    </div>
  )
}

function Chips({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string
  name: string
  options: { value: string; label: string }[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <fieldset className="hc-chips">
      <legend>{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o.value} className="hc-chip" data-on={value === o.value}>
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(value === o.value ? '' : o.value)}
              onClick={() => value === o.value && onChange('')}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const PLAN_NAMES: Record<string, string> = { care: 'Care (₹2,999/month)', growth: 'Growth (₹5,499/month)', partner: 'Partner (₹7,499/month)' }
const SERVICE_TYPES: Record<string, string> = {
  'shopify-headless': 'Shopify store',
  development: 'Custom platform',
  'ai-agents': 'AI agent',
  integrations: 'Integrations',
  care: 'Something else',
}

export function HomeContact({ headingAs = 'h2' }: { headingAs?: 'h1' | 'h2' }) {
  const [form, setForm] = useState<ContactForm>(INITIAL)
  const [params] = useSearchParams()
  const Heading = headingAs

  // Links like /contact?plan=growth or /contact?service=ai-agents pre-fill the form.
  useEffect(() => {
    const plan = params.get('plan')
    const service = params.get('service')
    if (!plan && !service) return
    setForm((f) => ({
      ...f,
      projectType: f.projectType || (service && SERVICE_TYPES[service]) || (plan ? 'Something else' : ''),
      description:
        f.description || (plan && PLAN_NAMES[plan] ? `I'm interested in the ${PLAN_NAMES[plan]} Store Ops plan for my store.` : ''),
    }))
  }, [params])
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const honeypotRef = useRef<HTMLInputElement>(null)

  const set = (key: keyof ContactForm) => (v: string) => setForm((p) => ({ ...p, [key]: v }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      if (honeypotRef.current?.value?.trim()) {
        setError('Failed to send message. Please try again.')
        return
      }
      const key = 'ss_finalcta_last_submit'
      const now = Date.now()
      const last = Number(localStorage.getItem(key) ?? '0')
      if (Number.isFinite(last) && now - last < 45_000) {
        setError('Please wait a moment before submitting again.')
        return
      }
      const problem = validate(form)
      if (problem) {
        setError(problem)
        return
      }
      if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
        setError('Failed to send message. Please try again.')
        return
      }
      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          name: form.name,
          email: form.email,
          phone: form.phone,
          company: form.company,
          budget: form.budget,
          projectType: form.projectType,
          timeline: form.timeline,
          description: form.description,
          time: new Date().toLocaleString(),
        },
        PUBLIC_KEY,
      )
      localStorage.setItem(key, String(now))
      trackEvent('contact_form_submit', { form: 'home_contact' })
      trackEvent('generate_lead', { form: 'home_contact', service: form.projectType || 'unspecified', budget: form.budget || 'unspecified' })
      setSubmitted(true)
      setForm(INITIAL)
    } catch (err) {
      if (import.meta.env.DEV) console.error('EmailJS error:', err)
      setError('Failed to send message. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="contact" aria-labelledby="hc-heading" className="px-3 pb-3 sm:px-5 sm:pb-5 lg:px-6 lg:pb-6">
      <div className="hm-dark hc mx-auto max-w-[90rem] py-14 lg:py-24">
        <div className="hm-shell hc-grid">
          {/* ------------------------------------------------ left: pitch */}
          <div className="hc-left">
            <p className="hm-kicker">Let’s talk</p>
            <Heading id="hc-heading" className="hc-title">
              Ready to <span className="hc-dim">build</span> something that <span className="hm-mark">sells?</span>
            </Heading>
            <p className="hc-lede">
              Tell us what you sell and where it’s stuck. We’ll come back with how we’d build it, a
              timeline and a price.
            </p>

            <ol className="hc-steps">
              <li>
                <span>01</span>
                <div>
                  <b>We read your brief</b>
                  <small>We reply within 24 hours, with questions if we have any.</small>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <b>A short call</b>
                  <small>We ask about your customers, not just features.</small>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <b>A clear proposal</b>
                  <small>Scope, timeline and price, so you can decide.</small>
                </div>
              </li>
            </ol>

            <dl className="hc-stats">
              <div>
                <dt>Plaam’s store costs a month</dt>
                <dd>₹5.3K</dd>
              </div>
              <div>
                <dt>Plaam sells in an average month</dt>
                <dd>₹1.8L+</dd>
              </div>
              <div>
                <dt>To hear back from us</dt>
                <dd>24h</dd>
              </div>
            </dl>

            <div className="hc-direct">
              <img src={founder} alt="" width={56} height={56} loading="lazy" decoding="async" />
              <div>
                <p>Prefer email? Write to the founder directly.</p>
                <a href="mailto:contact@siliconscale.dev" className={`hc-mail ${FOCUS_RING}`}>
                  contact@siliconscale.dev
                </a>
              </div>
            </div>
          </div>

          {/* ------------------------------------------------ right: form */}
          <div className="hc-card">
            {submitted ? (
              <div className="hc-done" role="status">
                <span className="hc-done-icon" aria-hidden>
                  <svg viewBox="0 0 24 24" width="28" height="28">
                    <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <h3>Message sent</h3>
                <p>
                  Thank you for reaching out. We’ll review your project details and get back to you
                  within 24 hours.
                </p>
                <button type="button" className={`hm-btn hm-btn--ghost ${FOCUS_RING}`} onClick={() => setSubmitted(false)}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <p className="hc-card-title">Tell us about your project</p>
                <input
                  ref={honeypotRef}
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  className="hc-hp"
                  aria-hidden
                />
                <div className="hc-row">
                  <Field id="hc-name" label="Full name" required>
                    <input id="hc-name" name="name" autoComplete="name" placeholder="e.g. Pavan Sohith" value={form.name} onChange={(e) => set('name')(e.target.value)} required />
                  </Field>
                  <Field id="hc-company" label="Business name" required>
                    <input id="hc-company" name="company" autoComplete="organization" placeholder="e.g. SiliconScale Tech" value={form.company} onChange={(e) => set('company')(e.target.value)} required />
                  </Field>
                </div>
                <div className="hc-row">
                  <Field id="hc-phone" label="Phone or WhatsApp" required>
                    <input id="hc-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="e.g. +91 98765 43210" value={form.phone} onChange={(e) => set('phone')(e.target.value)} required />
                  </Field>
                  <Field id="hc-email" label="Email">
                    <input id="hc-email" name="email" type="email" autoComplete="email" placeholder="e.g. you@yourbrand.com" value={form.email} onChange={(e) => set('email')(e.target.value)} />
                  </Field>
                </div>

                <Chips
                  legend="What do you need?"
                  name="projectType"
                  options={PROJECT_TYPES.map((p) => ({ value: p, label: p }))}
                  value={form.projectType}
                  onChange={set('projectType')}
                />

                <Field id="hc-desc" label="What you sell and what’s stuck" required>
                  <textarea id="hc-desc" name="description" rows={4} placeholder="e.g. We sell handmade bangles on Instagram and want our own store with UPI checkout." value={form.description} onChange={(e) => set('description')(e.target.value)} required />
                </Field>

                <div className="hc-row hc-row--chips">
                  <Chips legend="Budget (optional)" name="budget" options={BUDGETS} value={form.budget} onChange={set('budget')} />
                  <Chips
                    legend="Timeline (optional)"
                    name="timeline"
                    options={TIMELINES.map((t) => ({ value: t, label: t }))}
                    value={form.timeline}
                    onChange={set('timeline')}
                  />
                </div>

                {error ? (
                  <p className="hc-error" role="alert">
                    {error}
                  </p>
                ) : null}

                <div className="hc-submit">
                  <p>We reply within 24 hours. Your details stay with us.</p>
                  <button type="submit" data-primary-cta="" disabled={submitting} className={`hm-cta hm-cta--ink hm-cta--md ${FOCUS_RING}`}>
                    <span className="hm-cta-roll" aria-hidden>
                      <span>{submitting ? 'Sending…' : 'Send message'}</span>
                      <span>{submitting ? 'Sending…' : 'Send message'}</span>
                    </span>
                    <span className="sr-only">{submitting ? 'Sending' : 'Send message'}</span>
                    <span className="hm-cta-icon" aria-hidden>
                      <span className="hm-cta-arrows">
                        <svg viewBox="0 0 16 16" width="16" height="16">
                          <path d="M3 8h9M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <svg viewBox="0 0 16 16" width="16" height="16">
                          <path d="M3 8h9M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
