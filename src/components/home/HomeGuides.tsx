import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

import guides from '@/data/latest-guides.json'
import { useI18n } from '@/i18n/I18nContext'
import { FOCUS_RING } from '@/lib/focus'
import { trackEvent } from '@/utils/analytics'

/*
 * The three newest guides from the blog, so the home page links straight to them.
 * The list is written at build time by scripts/build-static-posts.mjs, so it needs
 * no request and is in the page's first HTML. The guides are in English, so the
 * block shows on the English home page only.
 */
export function HomeGuides() {
  const { locale } = useI18n()
  if (locale !== null || guides.length === 0) return null
  return (
    <section aria-labelledby="hm-guides" className="hm-section hm-guides !pt-0">
      <div className="hm-shell">
        <div className="hm-guides-head">
          <div>
            <p className="hm-kicker">Guides</p>
            <h2 id="hm-guides" className="hm-h2 mt-5">
              The costs, written down.
            </h2>
          </div>
          <div className="hm-guides-aside">
            <p className="hm-lede !text-[0.95rem]">
              Plain guides to Shopify prices, headless builds and payments in India, with our own figures in them.
            </p>
            <Link to="/blog" className={`hm-link ${FOCUS_RING}`}>
              All guides
            </Link>
          </div>
        </div>
        <ul className="bl-grid">
          {guides.map((g) => (
            <li key={g.slug}>
              <Link
                to={`/blog/${g.slug}`}
                className={`bl-card ${FOCUS_RING}`}
                onClick={() => trackEvent('blog_open', { slug: g.slug, from: 'home' })}
              >
                <span className="bl-card-media">
                  {g.cover ? <img src={g.cover} alt="" width={2064} height={1152} loading="lazy" decoding="async" /> : null}
                </span>
                <span className="bl-card-body">
                  {g.tag ? <span className="bl-card-tag">{g.tag}</span> : null}
                  <span className="bl-card-title">{g.title}</span>
                  <span className="bl-card-excerpt">{g.excerpt}</span>
                  <span className="bl-read">
                    {g.minutes} min read
                    <ArrowUpRight aria-hidden className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
