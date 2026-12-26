import Link from 'next/link'
import { type Article, formatDate, KIND_LABEL, lastUpdated } from '@/lib/articles'

function Dates({ article }: { article: Article }) {
  const updated = lastUpdated(article)
  return (
    <>
      <span>
        <time dateTime={article.date}>{formatDate(article.date, 'short')}</time>
      </span>
      {updated !== article.date && (
        <span>
          Updated <time dateTime={updated}>{formatDate(updated, 'short')}</time>
        </span>
      )}
    </>
  )
}

export function ArticleCards({ articles, level }: { articles: Article[]; level: 'h2' | 'h3' }) {
  const H = level
  return (
    <ul className="grid articles">
      {articles.map((a) => (
        <li key={a.slug} className="panel">
          <span className="tab">{KIND_LABEL[a.kind]}</span>
          <H>
            <Link href={`/articles/${a.slug}`}>{a.title}</Link>
          </H>
          <p>{a.description}</p>
          <p className="meta fine">
            <Dates article={a} />
          </p>
          {/* The whole card is the link (the title's ::after), so this is a visual cue only. */}
          <span className="act" aria-hidden="true">
            Read
          </span>
        </li>
      ))}
    </ul>
  )
}

