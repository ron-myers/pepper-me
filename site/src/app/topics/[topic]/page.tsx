import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleCards } from '@/components/ArticleCards'
import { getArticlesByTopic } from '@/lib/articles'
import { pageMeta } from '@/lib/meta'
import { SITE_URL } from '@/lib/site'
import { getTopic, TOPICS } from '@/lib/topics'

// One hub per topic. Hubs with no articles build but stay out of search, so none ships thin.
type Props = { params: Promise<{ topic: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = getTopic((await params).topic)
  if (!topic) return {}
  const meta = pageMeta({ title: topic.name, description: topic.description, path: `/topics/${topic.slug}` })
  return getArticlesByTopic(topic.slug).length === 0 ? { ...meta, robots: { index: false } } : meta
}

function jsonLd(slug: string) {
  const topic = getTopic(slug)!
  const url = `${SITE_URL}/topics/${slug}`
  const articles = getArticlesByTopic(slug)
  const graph = [
    {
      '@type': 'CollectionPage',
      name: topic.name,
      description: topic.description,
      url,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: articles.map((a, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${SITE_URL}/articles/${a.slug}`,
          name: a.title,
        })),
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Articles', item: `${SITE_URL}/articles` },
        { '@type': 'ListItem', position: 2, name: topic.name, item: url },
      ],
    },
  ]
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

export default async function TopicPage({ params }: Props) {
  const topic = getTopic((await params).topic)
  if (!topic) notFound()
  const articles = getArticlesByTopic(topic.slug)
  return (
    <div className="page doc articles-index">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(topic.slug) }} />
      <p className="kicker fine">
        <Link href="/articles">Articles</Link>
      </p>
      <h1>{topic.name}</h1>
      <p className="lede">{topic.description}</p>
      {articles.length === 0 ? (
        <p className="fine">The first articles on this topic are on the way.</p>
      ) : (
        <ArticleCards articles={articles} level="h2" />
      )}
      <nav className="next" aria-label="Next steps">
        <a className="go" href="/#install">
          Install Pepper Me
        </a>
        <Link href="/articles">All articles</Link>
      </nav>
    </div>
  )
}
