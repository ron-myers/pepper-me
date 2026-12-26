import type { MetadataRoute } from 'next'
import { getArticles, lastUpdated } from '@/lib/articles'
import { SITE_URL } from '@/lib/site'
import { TOPICS } from '@/lib/topics'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getArticles()
  const pages: MetadataRoute.Sitemap = [
    '',
    '/skills/pepper-me',
    '/skills/pepper-me/hooks',
    '/skills/pepper-me/prompt-check',
    '/skills/pepper-me-init',
    '/skills/pepper-me-chat',
    '/skills/pepper-me-feedback',
    '/install/desktop',
    '/install/personal-agents',
    '/changelog',
  ].map((p) => ({
    url: `${SITE_URL}${p}`,
  }))
  if (articles.length === 0) return pages
  return [
    ...pages,
    { url: `${SITE_URL}/articles`, lastModified: lastUpdated(articles[0]) },
    // Only hubs with articles; empty hubs are noindex.
    ...TOPICS.flatMap((t) => {
      const inTopic = articles.filter((a) => a.topic === t.slug)
      if (!inTopic.length) return []
      // ISO dates sort as strings, so the max is the hub's latest change.
      const lastModified = inTopic.map(lastUpdated).sort().at(-1)
      return [{ url: `${SITE_URL}/topics/${t.slug}`, lastModified }]
    }),
    ...articles.map((a) => ({ url: `${SITE_URL}/articles/${a.slug}`, lastModified: lastUpdated(a) })),
  ]
}
