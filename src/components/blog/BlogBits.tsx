import { formatJournalDate } from '@/lib/blog-journal'
import { resolveMediaUrl } from '@/lib/media-url'
import type { Post } from '@/types/post'
import markWhite from '@/assets/siliconscale-mark-white.svg'

/* Shared pieces for the blog list and post pages. */

export function tagLabel(tag: string): string {
  const ACRONYMS = new Set(['ai', 'seo', 'ui', 'ux', 'api', 'crm', 'd2c', 'upi', 'gst'])
  const t = tag.trim().replace(/[-_]+/g, ' ')
  const words = t.split(' ').map((w) => (ACRONYMS.has(w.toLowerCase()) ? w.toUpperCase() : w))
  const out = words.join(' ')
  return out.charAt(0).toUpperCase() + out.slice(1)
}

export function readingLabel(min: number): string {
  return `${Math.max(1, min || 1)} min read`
}

export function PostCover({ post, eager = false, sizes }: { post: Post; eager?: boolean; sizes?: string }) {
  if (post.cover_image_url) {
    return (
      <img
        src={resolveMediaUrl(post.cover_image_url)}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        width={1376}
        height={768}
        sizes={sizes}
      />
    )
  }
  return (
    <span className="bl-fallback" aria-hidden>
      <img src={markWhite} alt="" width={48} height={48} />
    </span>
  )
}

/** Calendar day in India, so a same-day edit is not shown as an update. */
function istDay(value: string | null): string {
  if (!value) return ''
  const t = new Date(value).getTime()
  return Number.isNaN(t) ? '' : new Date(t + 5.5 * 3600 * 1000).toISOString().slice(0, 10)
}

export function Byline({ post, showUpdated = false }: { post: Post; showUpdated?: boolean }) {
  const when = post.published_at ?? post.created_at
  const date = formatJournalDate(when)
  const updated =
    showUpdated && post.updated_at && istDay(post.updated_at) > istDay(when)
      ? formatJournalDate(post.updated_at)
      : ''
  return (
    <p className="bl-byline">
      <span className="bl-byline-mark" aria-hidden>
        <img src={markWhite} alt="" width={14} height={14} />
      </span>
      <span className="bl-byline-name">SiliconScale Tech</span>
      {date ? (
        <time dateTime={when} className="bl-byline-meta">
          {date.charAt(0) + date.slice(1).toLowerCase()}
        </time>
      ) : null}
      {updated && post.updated_at ? (
        <time dateTime={post.updated_at} className="bl-byline-meta">
          Updated {updated.charAt(0) + updated.slice(1).toLowerCase()}
        </time>
      ) : null}
      <span className="bl-byline-meta">{readingLabel(post.reading_time_minutes)}</span>
    </p>
  )
}

