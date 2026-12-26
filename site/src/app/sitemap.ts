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
      return inTopic.length ? [{ url: `${SITE_URL}/topics/${t.slug}`, lastModified: lastUpdated(inTopic[0]) }] : []
    }),
    ...articles.map((a) => ({ url: `${SITE_URL}/articles/${a.slug}`, lastModified: lastUpdated(a) })),
  ]
}
