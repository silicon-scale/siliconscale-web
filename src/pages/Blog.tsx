'use client'

import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'

import { listPublishedPosts } from '@/lib/blog-api'
import { matchesJournalSearch } from '@/lib/blog-journal'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'
import type { Post } from '@/types/post'
import { Byline, PostCover, tagLabel } from '@/components/blog/BlogBits'
import { CtaButton } from '@/components/home/CtaButton'
import '@/components/home/home.css'

/*
 * Blog — the newest post as a cover story, then the archive with topic
 * filters and search. Copes gracefully with one post or many.
 */

function Featured({ post }: { post: Post }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      className={`bl-feat tm-in ${FOCUS_RING}`}
      style={{ '--d': '0.28s' } as CSSProperties}
      onClick={() => trackEvent('blog_open', { slug: post.slug, from: 'featured' })}
    >
      <span className="bl-feat-media">
        <PostCover post={post} eager sizes="(max-width: 1023px) 92vw, 56vw" />
        <span className="bl-feat-badge">Latest</span>
      </span>
      <span className="bl-feat-copy">
        {post.tags.length ? (
          <span className="bl-tags">
            {post.tags.slice(0, 3).map((t) => (
              <span key={t}>{tagLabel(t)}</span>
            ))}
          </span>
        ) : null}
        <span className="bl-feat-title">{post.title}</span>
        {post.excerpt ? <span className="bl-feat-excerpt">{post.excerpt}</span> : null}
        <Byline post={post} />
        <span className="bl-read">
          Read the post
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
            <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
    </Link>
  )
}

function Card({ post, i }: { post: Post; i: number }) {
  return (
    <li className="bl-card-li" style={{ '--i': Math.min(i, 6) } as CSSProperties}>
      <Link
        to={`/blog/${post.slug}`}
        className={`bl-card ${FOCUS_RING}`}
        onClick={() => trackEvent('blog_open', { slug: post.slug, from: 'archive' })}
      >
        <span className="bl-card-media">
          <PostCover post={post} sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 30vw" />
        </span>
        <span className="bl-card-body">
          {post.tags[0] ? <span className="bl-card-tag">{tagLabel(post.tags[0])}</span> : null}
          <span className="bl-card-title">{post.title}</span>
          {post.excerpt ? <span className="bl-card-excerpt">{post.excerpt}</span> : null}
          <Byline post={post} />
        </span>
      </Link>
    </li>
  )
}

function Skeleton() {
  return (
    <div className="bl-skel" role="status" aria-label="Loading posts">
      <span className="bl-skel-media" />
      <span className="bl-skel-lines">
        <span />
        <span />
        <span />
      </span>
    </div>
  )
}

export default function Blog() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState(0)
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    listPublishedPosts()
      .then((data) => {
        if (!cancelled) setPosts(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load posts')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [retryKey])

  const featured = posts[0] ?? null
  const topics = useMemo(() => {
    const counts = new Map<string, number>()
    posts.forEach((p) => p.tags.forEach((t) => counts.set(t.toLowerCase(), (counts.get(t.toLowerCase()) ?? 0) + 1)))
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t)
  }, [posts])

  const filtering = query.trim().length > 0 || topic !== null
  const list = useMemo(() => {
    let l = posts
    if (topic) l = l.filter((p) => p.tags.some((t) => t.toLowerCase() === topic))
    if (query.trim()) l = l.filter((p) => matchesJournalSearch(p, query))
    // When nothing is filtered, the cover story is already shown above.
    return filtering ? l : l.slice(1)
  }, [posts, topic, query, filtering])

  const showArchive = posts.length > 1 || filtering

  return (
    <div className="hm bl">
      {/* ---------------------------------------------------------- hero */}
      <section className="bl-hero" aria-labelledby="blog-heading">
        <div className="hm-shell">
          <div className="bl-hero-top">
            <div>
              <p className="hm-kicker tm-in">Blog</p>
              <h1 id="blog-heading" className="bl-title tm-in" style={{ '--d': '0.08s' } as CSSProperties}>
                Notes from <span className="hm-mark">the build.</span>
              </h1>
            </div>
            <p className="hm-lede tm-in bl-hero-lede" style={{ '--d': '0.18s' } as CSSProperties}>
              How we build stores, platforms and AI agents: the decisions, the trade-offs and what we would do again.
            </p>
          </div>

          <div className="bl-hero-feat">
            {loading ? (
              <Skeleton />
            ) : error ? (
              <div className="bl-state" role="alert">
                <p className="bl-state-title">The posts didn’t load.</p>
                <p>Check your connection and try again.</p>
                <button type="button" className={`hm-btn hm-btn--ink mt-5 ${FOCUS_RING}`} onClick={() => setRetryKey((n) => n + 1)}>
                  Try again
                </button>
              </div>
            ) : featured ? (
              <Featured post={featured} />
            ) : (
              <div className="bl-state">
                <p className="bl-state-title">The first post is on its way.</p>
                <p>In the meantime, see what we have been building.</p>
                <Link to="/work" className={`hm-link mt-5 inline-block ${FOCUS_RING}`}>
                  See our work
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ archive */}
      {!loading && !error && posts.length > 0 ? (
        <section className="bl-archive" aria-labelledby="bl-archive-h">
          <div className="hm-shell">
            <div className="bl-bar">
              <h2 id="bl-archive-h" className="bl-bar-title">
                {filtering ? `${list.length} ${list.length === 1 ? 'post' : 'posts'}` : 'All posts'}
              </h2>
              <div className="bl-filters">
                <div className="bl-topics" role="group" aria-label="Filter by topic">
                  <button
                    type="button"
                    className={`bl-topic ${FOCUS_RING}`}
                    aria-pressed={topic === null}
                    onClick={() => setTopic(null)}
                  >
                    All
                  </button>
                  {topics.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`bl-topic ${FOCUS_RING}`}
                      aria-pressed={topic === t}
                      onClick={() => setTopic(topic === t ? null : t)}
                    >
                      {tagLabel(t)}
                    </button>
                  ))}
                </div>
                <label className="bl-search">
                  <span className="sr-only">Search posts</span>
                  <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
                    <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <path d="m13.2 13.2 3.3 3.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search posts"
                    autoComplete="off"
                    className={FOCUS_RING}
                  />
                </label>
              </div>
            </div>

            {showArchive ? (
              list.length ? (
                <ul className="bl-grid">
                  {list.map((p, i) => (
                    <Card key={p.id} post={p} i={i} />
                  ))}
                </ul>
              ) : (
                <div className="bl-none">
                  <p>No posts match {query.trim() ? `“${query.trim()}”` : 'that topic'} yet.</p>
                  <button
                    type="button"
                    className={`hm-link mt-3 ${FOCUS_RING}`}
                    onClick={() => {
                      setQuery('')
                      setTopic(null)
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              )
            ) : (
              <div className="bl-soon">
                <span className="bl-soon-tiles" aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
                <div>
                  <p className="bl-soon-title">More notes are on the way.</p>
                  <p className="bl-soon-body">Follow SiliconScale Tech on LinkedIn to catch the next one when it’s out.</p>
                </div>
                <a
                  href="https://www.linkedin.com/company/siliconscale"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`hm-btn hm-btn--ghost ${FOCUS_RING}`}
                >
                  Follow on LinkedIn
                </a>
              </div>
            )}
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------------ CTA */}
      <section className="hm-section" aria-labelledby="bl-cta">
        <div className="hm-shell">
          <div className="hm-dark tm-cta">
            <div>
              <p className="hm-kicker">Reading about your problem?</p>
              <h2 id="bl-cta" className="tm-cta-title">
                We can build the fix, not just write about it.
              </h2>
            </div>
            <div className="tm-cta-actions">
              <CtaButton to="/contact" variant="blue" onClick={() => trackEvent('cta_click', { location: 'blog' })}>
                Grow your business
              </CtaButton>
              <Link to="/services" className={`hm-btn hm-btn--night-ghost ${FOCUS_RING}`}>
                See our services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
