/**
 * Structured data for a blog post, built from the post's own markdown.
 * One source for the HTML the edge sends and for the tags React sets after
 * a client-side navigation, so the two never drift apart.
 *
 * Everything here is read from what the reader sees: the questions come from
 * the post's "Common questions" section and the citations are the outbound
 * links in the text. Nothing is added that is not on the page.
 * Edge- and browser-safe: no Node or DOM APIs.
 */
import { entitiesIn, entityThing } from "./entities.js"

export type PostFaq = { q: string; a: string }
export type PostCitation = { name: string; url: string }

const FAQ_HEADING = /^##\s+(common questions|frequently asked questions|faqs?)\s*$/i
const OWN_HOST = /^https?:\/\/(www\.)?siliconscale\.dev(\/|$)/i

/** Markdown inline syntax to plain text. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(^|[\s(])[*_]([^*_\n]+)[*_](?=[\s).,;:!?]|$)/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * Question-and-answer pairs from the post's "Common questions" section:
 * each `###` heading is a question and the text up to the next heading is
 * its answer.
 */
export function extractFaqs(markdown: string | undefined): PostFaq[] {
  if (!markdown) return []
  const lines = markdown.split(/\r?\n/)
  const start = lines.findIndex((l) => FAQ_HEADING.test(l.trim()))
  if (start === -1) return []

  const faqs: PostFaq[] = []
  let question: string | null = null
  let answer: string[] = []
  const flush = () => {
    if (question) {
      const a = plainText(answer.join(" "))
      if (a) faqs.push({ q: question, a })
    }
    question = null
    answer = []
  }

  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (/^#{1,2}\s/.test(line)) break
    if (line.startsWith("### ")) {
      flush()
      question = plainText(line.slice(4))
      continue
    }
    if (question && line) answer.push(line.replace(/^[-*]\s+/, "").replace(/^\d+\.\s+/, ""))
  }
  flush()
  return faqs
}

/** Outbound links in the post, first mention of each address only. */
export function extractCitations(markdown: string | undefined): PostCitation[] {
  if (!markdown) return []
  const seen = new Set<string>()
  const out: PostCitation[] = []
  // Images (`![alt](src)`) are skipped by the leading character check.
  const re = /(^|[^!])\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(markdown))) {
    const url = m[3]
    if (OWN_HOST.test(url) || seen.has(url)) continue
    seen.add(url)
    out.push({ name: plainText(m[2]), url })
  }
  return out
}

export function faqPageJsonLd(faqs: PostFaq[], pageUrl: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }
}

export type BlogPostingInput = {
  siteUrl: string
  slug: string
  title: string
  description: string
  image: string
  published: string
  modified: string
  words?: number
  tags: string[]
  content?: string
}

/** BlogPosting, plus FAQPage when the post has a questions section. */
export function blogPostJsonLd(input: BlogPostingInput): Record<string, unknown>[] {
  const pageUrl = `${input.siteUrl}/blog/${input.slug}`
  const organization = {
    "@type": "Organization",
    "@id": `${input.siteUrl}/#organization`,
    name: "SiliconScale Tech",
    url: `${input.siteUrl}/`,
  }

  const posting: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${pageUrl}#article`,
    headline: input.title,
    description: input.description,
    image: [input.image],
    datePublished: input.published,
    dateModified: input.modified,
    inLanguage: "en-IN",
    author: organization,
    publisher: {
      ...organization,
      logo: {
        "@type": "ImageObject",
        url: `${input.siteUrl}/android-chrome-512x512.png`,
      },
    },
    isPartOf: { "@id": `${input.siteUrl}/#website` },
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
  }

  if (input.words) posting.wordCount = input.words
  if (input.tags.length) {
    posting.articleSection = input.tags
    posting.keywords = input.tags.join(", ")
  }

  const about = entitiesIn(`${input.title} ${input.tags.join(" ")}`)
  if (about.length) posting.about = about.map(entityThing)

  const citations = extractCitations(input.content)
  if (citations.length) {
    posting.citation = citations.map((c) => ({ "@type": "WebPage", name: c.name, url: c.url }))
  }

  const blocks: Record<string, unknown>[] = [posting]
  const faqs = extractFaqs(input.content)
  if (faqs.length) blocks.push(faqPageJsonLd(faqs, pageUrl))
  return blocks
}
