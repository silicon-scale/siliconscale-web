import { Fragment, useLayoutEffect, useRef, useState } from 'react'

import { useI18n } from './I18nContext'

/**
 * A headline with a highlighted phrase, written as one sentence:
 *
 *   <Marked>{'Ready to {{build}} something that [[sells?]]'}</Marked>
 *
 * [[…]] gets the Signal Blue highlight, {{…}} is dimmed. Keeping the sentence
 * whole lets each language put the highlight where its own word order needs it.
 */
const PART = /(\[\[.+?\]\]|\{\{.+?\}\})/

export type MarkedPart = { text: string; kind: 'plain' | 'mark' | 'dim' }

export function parseMarked(text: string): MarkedPart[] {
  return text
    .split(PART)
    .filter((p) => p !== '')
    .map((p) =>
      p.startsWith('[[')
        ? { text: p.slice(2, -2), kind: 'mark' as const }
        : p.startsWith('{{')
          ? { text: p.slice(2, -2), kind: 'dim' as const }
          : { text: p, kind: 'plain' as const },
    )
}

/** The sentence without its markers, for aria-labels and titles. */
export function plainMarked(text: string): string {
  return text.replace(/\[\[|\]\]|\{\{|\}\}/g, '')
}

/** Turns a headline and its highlighted phrase into the marked form. */
export function markPhrase(text: string, mark: string): string {
  const at = text.lastIndexOf(mark)
  return at < 0 ? text : `${text.slice(0, at)}[[${mark}]]${text.slice(at + mark.length)}`
}

/**
 * The highlighted phrase. It normally stays on one line, as in English. A
 * translation can be longer than a phone is wide; then it wraps, and each line
 * gets its own slanted band (.hm-mark--wrap).
 */
function Mark({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [wrap, setWrap] = useState(false)
  useLayoutEffect(() => {
    const el = ref.current
    const box = el?.closest('h1, h2, h3')
    if (!el || !box) return
    const measure = () => {
      // Read the room with the phrase wrapped: on one line it can stretch its own column.
      el.classList.add('hm-mark--wrap')
      const room = box.clientWidth
      el.classList.remove('hm-mark--wrap')
      const tooWide = el.offsetWidth > room
      el.classList.toggle('hm-mark--wrap', tooWide)
      setWrap(tooWide)
    }
    measure()
    let width = box.clientWidth
    const ro = new ResizeObserver(() => {
      if (box.clientWidth === width) return
      width = box.clientWidth
      measure()
    })
    ro.observe(box)
    document.fonts?.ready.then(() => el.isConnected && measure()).catch(() => {})
    return () => ro.disconnect()
  }, [text])
  return (
    <span ref={ref} className={wrap ? 'hm-mark hm-mark--wrap' : 'hm-mark'}>
      {text}
    </span>
  )
}

export function Marked({ children }: { children: string }) {
  const { t, locale } = useI18n()
  const body = parseMarked(t(children)).map((part, i) =>
    part.kind === 'mark' ? (
      <Mark key={i} text={part.text} />
    ) : part.kind === 'dim' ? (
      <span key={i} className="hc-dim">
        {part.text}
      </span>
    ) : (
      <Fragment key={i}>{part.text}</Fragment>
    ),
  )
  // English keeps its original markup; a translated sentence is already final text.
  return locale ? <span data-i18n-done>{body}</span> : <>{body}</>
}
