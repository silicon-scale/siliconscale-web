'use client'

import { marked } from 'marked'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'

import { getPublishedPost, getRelatedPosts, listPublishedPosts } from '@/lib/blog-api'
import { applyBlogPostDocumentSeo } from '@/lib/document-seo'
import { normalizeMarkdownContent } from '@/lib/normalize-markdown'
import { resolveMediaUrl } from '@/lib/media-url'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import type { Post } from '@/types/post'
import { Byline, PostCover, tagLabel } from '@/components/blog/BlogBits'
import { CtaButton } from '@/components/home/CtaButton'
import '@/components/home/home.css'
import { useMoney } from '@/context/CurrencyContext'
import { annotateHtmlMoney } from '@/lib/currency'

marked.setOptions({ gfm: true, breaks: false })

function rewriteMarkdownMedia(markdown: string): string {
  return markdown.replace(
    /(!?\[[^\]]*]\()(https?:\/\/[^)\s]+\.private\.blob\.vercel-storage\.com\/[^)\s]+)(\))/g,
    (_match, open: string, url: string, close: string) => `${open}${resolveMediaUrl(url)}${close}`,
  )
}

type Heading = { id: string; text: string }

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/<[^>]+>/g, '')
      .replace(/&[a-z#0-9]+;/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  )
}

/**
 * Wrap each table, and prepare the wide ones for phones. A table with three or more columns
 * cannot fit a phone, so there each row is shown as its own block: the first cell is the
 * row's title and every other cell carries its column heading as a label. The roles keep it
 * a table for screen readers once the CSS stops laying it out as one.
 */
function prepareTables(html: string): string {
  return html.replace(/<table>([\s\S]*?)<\/table>/g, (_m, inner: string) => {
    const heads = [...inner.matchAll(/<th(?:\s[^>]*)?>([\s\S]*?)<\/th>/g)].map((h) =>
      h[1].replace(/<[^>]+>/g, '').replace(/"/g, '&quot;').trim(),
    )
    if (heads.length < 3) return `<div class="bp-table"><table>${inner}</table></div>`
    const body = inner
      .replace(/<thead>/g, '<thead role="rowgroup">')
      .replace(/<tbody>/g, '<tbody role="rowgroup">')
      .replace(/<th(?=[\s>])/g, '<th role="columnheader"')
      .replace(/<tr>([\s\S]*?)<\/tr>/g, (_row, cells: string) => {
        let i = 0
        const labelled = cells.replace(/<td(?=[\s>])/g, () => {
          const label = heads[i++] ?? ''
          return `<td role="cell"${label ? ` data-label="${label}"` : ''}`
        })
        return `<tr role="row">${labelled}</tr>`
      })
    // Long column headings sit above their value instead of beside it.
    const tall = heads.slice(1).some((h) => h.length > 22)
    return `<div class="bp-table bp-table--stack${tall ? ' bp-table--tall' : ''}"><table role="table">${body}</table></div>`
  })
}

/** Render markdown and give every h2 an id, so the contents list can link to it. */
function renderPost(content: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = []
  const used = new Set<string>()
  let html: string
  try {
    html = marked.parse(rewriteMarkdownMedia(normalizeMarkdownContent(content || '')), { async: false }) as string
  } catch {
    return { html: '<p>Unable to render this post.</p>', headings }
  }
  html = prepareTables(html)
  html = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_m, inner: string) => {
    let id = slugify(inner)
    while (used.has(id)) id += '-2'
    used.add(id)
    const text = inner.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, '’').replace(/&quot;/g, '"')
    headings.push({ id, text })
    return `<h2 id="${id}">${inner}</h2>`
  })
  return { html, headings }
}

function ShareRow({ post }: { post: Post }) {
  const [copied, setCopied] = useState(false)
  const url = typeof window !== 'undefined' ? `${window.location.origin}/blog/${post.slug}` : ''
  return (
    <div className="bp-share">
      <p className="bp-side-label">Share</p>
      <div className="bp-share-row">
        <button
          type="button"
          className={`bp-share-btn ${FOCUS_RING}`}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url)
              setCopied(true)
              window.setTimeout(() => setCopied(false), 2000)
              trackEvent('blog_share', { slug: post.slug, via: 'copy' })
            } catch {
              /* clipboard unavailable */
            }
          }}
        >
          {copied ? 'Link copied' : 'Copy link'}
        </button>
        <a
          className={`bp-share-btn ${FOCUS_RING}`}
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('blog_share', { slug: post.slug, via: 'linkedin' })}
        >
          LinkedIn
        </a>
        <a
          className={`bp-share-btn ${FOCUS_RING}`}
          href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('blog_share', { slug: post.slug, via: 'whatsapp' })}
        >
          WhatsApp
        </a>
      </div>
    </div>
  )
}

function Contents({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string | null>(headings[0]?.id ?? null)
  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[]
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-20% 0px -70% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [headings])
  if (headings.length < 2) return null
  return (
    <nav className="bp-toc" aria-label="In this post">
      <p className="bp-side-label">In this post</p>
      <ol>
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? 'true' : undefined}
              className={FOCUS_RING}
              onClick={(e) => {
                e.preventDefault()
                const el = document.getElementById(h.id)
                if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' })
              }}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function StatePage({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="hm bp">
      <div className="hm-shell bp-state">
        <p className="hm-kicker">Blog</p>
        <h1 className="bp-state-title">{title}</h1>
        <p className="hm-lede mt-4">{body}</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">{children}</div>
      </div>
    </div>
  )
}

export default function BlogPost() {
  const { slug = '' } = useParams<{ slug: string }>()
  const [post, setPost] = useState<Post | null>(null)
  const [related, setRelated] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [retryKey, setRetryKey] = useState(0)
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    setNotFound(false)
    setPost(null)
    setRelated([])
    ;(async () => {
      try {
        const [fetched, all] = await Promise.all([getPublishedPost(slug), listPublishedPosts().catch(() => [] as Post[])])
        if (cancelled) return
        setPost(fetched)
        setRelated(getRelatedPosts(fetched, all, 3))
      } catch (err) {
        if (cancelled) return
        const status = (err as { status?: number })?.status
        if (status === 404) setNotFound(true)
        else setError(err instanceof Error ? err.message : 'Failed to load post')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [slug, retryKey])

  useEffect(() => {
    if (!post) return
    return applyBlogPostDocumentSeo(post)
  }, [post])

  // Reading progress, written straight to the DOM so scrolling never re-renders.
  useEffect(() => {
    if (!post) return
    let raf = 0
    const update = () => {
      raf = 0
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [post])

  const { currency } = useMoney()
  const { html: baseHtml, headings } = useMemo(() => renderPost(post?.content ?? ''), [post])
  const html = useMemo(() => annotateHtmlMoney(baseHtml, currency), [baseHtml, currency])

  if (loading) {
    return (
      <div className="hm bp">
        <div className="hm-shell bp-state" role="status" aria-label="Loading post">
          <span className="bp-skel bp-skel--kick" />
          <span className="bp-skel bp-skel--title" />
          <span className="bp-skel bp-skel--title bp-skel--short" />
          <span className="bp-skel bp-skel--cover" />
        </div>
      </div>
    )
  }

  if (notFound) {
    return (
      <StatePage title="This post isn’t here." body="It may have moved, or it hasn’t been published yet.">
        <Link to="/blog" className={`hm-btn hm-btn--ink ${FOCUS_RING}`}>
          See all posts
        </Link>
      </StatePage>
    )
  }

  if (error || !post) {
    return (
      <StatePage title="The post didn’t load." body="Check your connection and try again.">
        <button type="button" className={`hm-btn hm-btn--ink ${FOCUS_RING}`} onClick={() => setRetryKey((n) => n + 1)}>
          Try again
        </button>
        <Link to="/blog" className={`hm-link ${FOCUS_RING}`}>
          See all posts
        </Link>
      </StatePage>
    )
  }

  return (
    <article className="hm bp" aria-labelledby="blog-post-title">
      <div className="bp-progress" aria-hidden>
        <div ref={barRef} className="bp-progress-bar" />
      </div>

      <header className="bp-head">
        <div className="hm-shell">
          <Link to="/blog" className={`bp-back tm-in ${FOCUS_RING}`}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
              <path d="M13 8H3M7 4 3 8l4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            All posts
          </Link>
          <div className="bp-head-grid">
            <div>
              {post.tags.length ? (
                <p className="bl-tags tm-in" style={{ '--d': '0.05s' } as CSSProperties}>
                  {post.tags.map((t) => (
                    <span key={t}>{tagLabel(t)}</span>
                  ))}
                </p>
              ) : null}
              <h1 id="blog-post-title" className="bp-title tm-in" style={{ '--d': '0.1s' } as CSSProperties}>
                {post.title}
              </h1>
            </div>
            <div className="tm-in" style={{ '--d': '0.2s' } as CSSProperties}>
              {post.excerpt ? <p className="bp-deck">{post.excerpt}</p> : null}
              <Byline post={post} showUpdated />
            </div>
          </div>
          <figure className="bp-cover tm-in" style={{ '--d': '0.28s' } as CSSProperties}>
            <PostCover post={post} eager sizes="(max-width: 1279px) 94vw, 1200px" />
          </figure>
        </div>
      </header>

      <div className="hm-shell bp-body">
        <aside className="bp-side">
          <div className="bp-side-inner">
            <Contents headings={headings} />
            <ShareRow post={post} />
          </div>
        </aside>
        <div className="bp-main">
          <div className="bp-prose" dangerouslySetInnerHTML={{ __html: html }} />

          <div className="bp-end">
            <span className="bp-end-mark" aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </span>
            <p className="bp-end-title">Written by the SiliconScale Tech team</p>
            <p className="bp-end-body">
              We build headless Shopify stores, custom platforms and AI agents for growing businesses.
            </p>
            <Link to="/about" className={`hm-link mt-4 inline-block ${FOCUS_RING}`}>
              Our story
            </Link>
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="hm-section !pb-0" aria-labelledby="bp-related">
          <div className="hm-shell">
            <h2 id="bp-related" className="bl-bar-title">
              Keep reading
            </h2>
            <ul className="bl-grid mt-6">
              {related.map((p) => (
                <li key={p.id} className="bl-card-li">
                  <Link to={`/blog/${p.slug}`} className={`bl-card ${FOCUS_RING}`}>
                    <span className="bl-card-media">
                      <PostCover post={p} />
                    </span>
                    <span className="bl-card-body">
                      {p.tags[0] ? <span className="bl-card-tag">{tagLabel(p.tags[0])}</span> : null}
                      <span className="bl-card-title">{p.title}</span>
                      {p.excerpt ? <span className="bl-card-excerpt">{p.excerpt}</span> : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="hm-section" aria-labelledby="bp-cta">
        <div className="hm-shell">
          <div className="hm-dark tm-cta">
            <div>
              <p className="hm-kicker">Facing the same problem?</p>
              <h2 id="bp-cta" className="tm-cta-title">
                Tell us about it. We’ll tell you how we’d build the fix.
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'blog_post', slug: post.slug })}>
                Grow your business
              </CtaButton>
              <Link to="/blog" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
                More posts
              </Link>
            </div>
          </div>
        </div>
      </section>
    </article>
  )
}
