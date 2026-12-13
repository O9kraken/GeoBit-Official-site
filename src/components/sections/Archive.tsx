import { BlogCard } from '@/components/sections/Cards'
import { Newsletter, PageHero } from '@/components/sections/Pages'
import Cta from '@/components/sections/Cta'
import LegacyScripts from '@/components/LegacyScripts'
import { paths } from '@/lib/util'

/** category.php / archive.php — список статей рубрики или тега */
export function PostArchive({
  kind,
  term,
  posts,
  cats,
}: {
  kind: 'category' | 'tag'
  term: any
  posts: any[]
  cats: { c: any; n: number }[]
}) {
  const desc = term.description || (kind === 'category' ? 'Статьи по теме — делимся знаниями о веб-разработке, дизайне и SEO' : 'Делимся знаниями о веб-разработке, дизайне и SEO')
  return (
    <main id="main" role="main">
      <PageHero
        crumbs={kind === 'category' ? [{ label: 'Блог', href: '/blog/' }, { label: term.name }] : [{ label: `Метка: ${term.name}` }]}
        path={kind === 'category' ? paths.category(term.slug) : paths.tag(term.slug)}
        tag="Блог"
        title={`Статьи: <span class="gradient-text">${escape(term.name)}</span>`}
        subtitle={desc}
      />
      <section className="section-padding">
        <div className="container">
          <div className="portfolio-filter" style={{ marginBottom: 48 }}>
            <a href="/blog/" className={`filter-btn ${kind === 'tag' ? 'active' : ''}`}>
              Все статьи
            </a>
            {cats.map(({ c }) => (
              <a key={c.id} href={paths.category(c.slug)} className={`filter-btn ${kind === 'category' && c.id === term.id ? 'active' : ''}`}>
                {c.name}
              </a>
            ))}
          </div>
          <div className="blog-grid-full">
            {posts.length ? (
              posts.map((post) => <BlogCard key={post.id} post={post} archive={kind} />)
            ) : (
              <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--gray-2)' }}>{kind === 'category' ? 'В этой рубрике пока нет статей.' : 'Статьи пока не добавлены.'}</p>
            )}
          </div>
        </div>
      </section>
      <Newsletter />
      <Cta />
      <LegacyScripts src={['/legacy/js/newsletter.js', '/legacy/js/inline-cta-0.js']} />
    </main>
  )
}

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
export { escape as escapeHtmlText }
