import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleCards } from '@/components/ArticleCards'
import { type Article, AUTHOR, formatDate, getArticle, getArticles, getArticlesByTopic, KIND_LABEL, lastUpdated } from '@/lib/articles'
import { EVENTS } from '@/lib/events'
import { SITE_URL } from '@/lib/site'
import { getTopic, TOPICS } from '@/lib/topics'

// One optional catch-all serves /articles (no slug) and /articles/<slug>. With
// output: export, a plain [slug] route can't build while no article exists yet.
type Props = { params: Promise<{ slug?: string[] }> }

export const dynamicParams = false

export function generateStaticParams() {
  return [{ slug: [] }, ...getArticles().map((a) => ({ slug: [a.slug] }))]
}

async function resolve(params: Props['params']): Promise<{ index: true } | { index: false; article: Article }> {
  const slug = (await params).slug
  if (!slug || slug.length === 0) return { index: true }
  const article = slug.length === 1 ? getArticle(slug[0]) : undefined
  if (!article) notFound()
  return { index: false, article }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await resolve(params)
  if (r.index) {
    return {
      title: 'Articles',
      description: 'Articles on giving AI agents the context they need: briefs, context files, skills and kickoffs.',
      alternates: { canonical: '/articles', types: { 'application/rss+xml': '/articles/rss.xml' } },
      // An empty index has nothing worth indexing.
      robots: getArticles().length === 0 ? { index: false } : undefined,
    }
  }
  const { article } = r
  const path = `/articles/${article.slug}`
  return {
    title: article.title,
    description: article.description,
    keywords: [article.query],
    alternates: { canonical: path, types: { 'application/rss+xml': '/articles/rss.xml' } },
    authors: [{ name: AUTHOR.name, url: AUTHOR.url }],
    // Next replaces the parent openGraph object, so restate siteName and the image.
    openGraph: {
      type: 'article',
      siteName: 'Pepper Me',
      images: ['/opengraph-image'],
      url: path,
      title: article.title,
      description: article.description,
      publishedTime: article.date,
      modifiedTime: lastUpdated(article),
      authors: [AUTHOR.name],
    },
  }
}

function jsonLd(article: Article) {
  const url = `${SITE_URL}/articles/${article.slug}`
  const topic = getTopic(article.topic)
  const graph: object[] = [
    {
      '@type': 'Article',
      headline: article.title,
      description: article.description,
      keywords: article.query,
      articleSection: topic?.name,
      inLanguage: 'en-US',
      datePublished: article.date,
      dateModified: lastUpdated(article),
      mainEntityOfPage: url,
      url,
      image: `${SITE_URL}/opengraph-image`,
      author: {
        '@type': 'Person',
        name: AUTHOR.name,
        url: AUTHOR.url,
        affiliation: { '@type': 'Organization', name: AUTHOR.org, url: AUTHOR.url },
      },
      publisher: { '@type': 'Organization', name: 'Pepper Me', url: SITE_URL, logo: `${SITE_URL}/icon.svg` },
    },
  ]
  graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Articles', item: `${SITE_URL}/articles` },
      ...(topic ? [{ '@type': 'ListItem', position: 2, name: topic.name, item: `${SITE_URL}/topics/${topic.slug}` }] : []),
      { '@type': 'ListItem', position: topic ? 3 : 2, name: article.title, item: url },
    ],
  })
  if (article.kind === 'glossary') {
    graph.push({
      '@type': 'DefinedTerm',
      name: article.term ?? article.query,
      description: article.description,
      url,
      inDefinedTermSet: `${SITE_URL}/topics/${article.topic}`,
    })
  }
  if (article.items?.length) {
    graph.push({
      '@type': 'ItemList',
      name: article.title,
      numberOfItems: article.items.length,
      itemListElement: article.items.map((it, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: it.name,
        url: it.url,
        description: it.description,
      })),
    })
  }
  if (article.faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: article.faq.map((f) => ({
        '@type': 'Question',
        // FAQ text mirrors the MDX, so drop inline-code backticks that would show raw in results.
        name: f.q.replace(/`/g, ''),
        acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/`/g, '') },
      })),
    })
  }
  // Escape "<" so article text can never close the script tag.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

function Index() {
  const articles = getArticles()
  return (
    <div className="page doc articles-index">
      <h1>Articles</h1>
      <p className="lede">How to give AI agents the context they need to do their best work.</p>
      {articles.length === 0 ? (
        <p className="fine">The first articles are on the way.</p>
      ) : (
        <>
          <nav className="topics-nav" aria-label="Topics">
            {TOPICS.filter((t) => getArticlesByTopic(t.slug).length > 0).map((t) => (
              <Link key={t.slug} href={`/topics/${t.slug}`}>
                {t.name}
              </Link>
            ))}
          </nav>
          <ArticleCards articles={articles} level="h2" />
          <p className="fine feed">
            <a href="/articles/rss.xml">RSS feed</a>
          </p>
        </>
      )}
    </div>
  )
}

function ArticleEnd({ current }: { current: Article }) {
  // Siblings in the same topic first, then the newest of the rest.
  const others = getArticles().filter((a) => a.slug !== current.slug)
  const more = [...others.filter((a) => a.topic === current.topic), ...others.filter((a) => a.topic !== current.topic)].slice(0, 2)
  const skill = current.skill ?? 'pepper-me'
  const topic = getTopic(current.topic)
  const all = <Link href="/articles">All articles</Link>
  return (
    <footer className="article-end">
      <nav className="next" aria-label="Next steps">
        <a className="go" href="/#install" data-track={EVENTS.articleInstall}>
          Install Pepper Me
        </a>
        <Link href={`/skills/${skill}`}>How {skill} works</Link>
        {topic && <Link href={`/topics/${topic.slug}`}>More on {topic.name.toLowerCase()}</Link>}
        {more.length === 0 && all}
      </nav>
      {more.length > 0 && (
        <section aria-labelledby="h-more">
          <h2 id="h-more">More articles</h2>
          <ArticleCards articles={more} level="h3" />
          <p className="next">{all}</p>
        </section>
      )}
    </footer>
  )
}

export default async function ArticlesPage({ params }: Props) {
  const r = await resolve(params)
  if (r.index) return <Index />
  const { article } = r
  const { default: Body } = await article.body()
  const updated = lastUpdated(article)
  const topic = getTopic(article.topic)

  return (
    <article className="page doc article">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(article) }} />
      <header>
        {topic && (
          <p className="kicker fine">
            <Link href={`/topics/${topic.slug}`}>{topic.name}</Link> · {KIND_LABEL[article.kind]}
          </p>
        )}
        <h1>{article.title}</h1>
        <p className="lede">{article.description}</p>
        <p className="byline fine">
          By {AUTHOR.name}, <a href={AUTHOR.url}>{AUTHOR.org}</a> · Last updated{' '}
          <time dateTime={updated}>{formatDate(updated)}</time>
          {updated !== article.date && (
            <>
              {' '}
              · First published <time dateTime={article.date}>{formatDate(article.date)}</time>
            </>
          )}
        </p>
      </header>
      <div className="prose">
        <Body />
      </div>
      <ArticleEnd current={article} />
    </article>
  )
}
