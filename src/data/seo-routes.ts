/**
 * Client copy of the route SEO. It re-exports the server's single source
 * (lib/server/route-meta.ts) so the title and description that React sets
 * after load always match what the edge middleware sent.
 */
export { CASE_STUDY_SEO, STATIC_ROUTE_SEO } from "../../lib/server/route-meta"
export type { PageSeoMeta as ClientPageSeo } from "../../lib/server/route-meta"
