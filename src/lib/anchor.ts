import type { MouseEvent } from 'react'

/** Props for a link that may point at an id on this page (#...) or another site. */
export function linkProps(href: string) {
  if (!href.startsWith('#')) return { href, target: '_blank', rel: 'noopener noreferrer' }
  return {
    href,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      const el = document.getElementById(href.slice(1))
      if (!el) return
      e.preventDefault()
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: 'smooth' })
    },
  }
}
