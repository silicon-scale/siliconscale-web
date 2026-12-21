import { Fragment } from 'react'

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

export function Marked({ children }: { children: string }) {
  const { t, locale } = useI18n()
  const body = parseMarked(t(children)).map((part, i) =>
    part.kind === 'mark' ? (
      <span key={i} className="hm-mark">
        {part.text}
      </span>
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
