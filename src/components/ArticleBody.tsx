import { richHtml } from './sections/Pages'
import { mediaUrl } from '@/lib/util'

export function ArticleBody({ data }: { data: any }) {
  const parts = (data?.root?.children ?? []).map((block: any, index: number) => {
    const render = (children: any[]) => ({ __html: richHtml({ root: { ...data.root, children } }) })
    if (block.type === 'upload' && block.relationTo === 'media' && block.value?.mimeType?.startsWith('image/')) {
      const img = block.value
      const src = mediaUrl(img, 'wide') || mediaUrl(img)
      return src ? <figure key={index}>
        <img loading="lazy" decoding="async" src={src} alt={img.alt || ''} width={img.width} height={img.height} />
        {block.fields?.caption?.root && <figcaption dangerouslySetInnerHTML={{ __html: richHtml(block.fields.caption) }} />}
      </figure> : null
    }
    if (block.type === 'table' && block.children?.every((r: any) => r.children.every((c: any) => c.colSpan === 1 && c.rowSpan === 1))) {
      // График строится по суммам из редактора и пропадает при смене формата таблицы.
      const amounts = block.children.slice(1).map((row: any) => {
        if (row.children.length !== 2) return NaN
        const value = row.children[1]?.children?.[0]?.children?.[0]?.text || ''
        const match = /^(?:[0-9 ]+) ₽$/.test(value)
        return match ? Number(value.replace(/[^0-9]/g, '')) : NaN
      })
      const max = Math.max(...amounts)
      return <div key={index} className="article-grid">
        <table><tbody>{block.children.map((row: any, r: number) => (
          <tr key={r}>{row.children.map((cell: any, i: number) => {
            const Cell = cell.headerState ? 'th' : 'td'
            return (
              <Cell key={i} scope={cell.headerState ? (r === 0 ? 'col' : 'row') : undefined}>
                <div dangerouslySetInnerHTML={render(cell.children)} />
                {r > 0 && i === 1 && max > 0 && (
                  <span className="article-amount" aria-hidden="true" style={{ width: (100 * amounts[r - 1] / max) + '%' }} />
                )}
              </Cell>
            )
          })}</tr>
        ))}</tbody></table>
      </div>
    }
    return <div key={index} className="article-text" dangerouslySetInnerHTML={render([block])} />
  })
  return <div className="post-content" style={{ color: 'var(--white-3)', lineHeight: 1.9, fontSize: '1.05rem' }}>{parts}</div>
}
