import { AlignmentType, Document, Footer, Packer, PageNumber, Paragraph, TextRun } from 'docx'

import { type TzDoc } from './brief'
export { parseTz } from './brief'

const F = 'Times New Roman'
const t = (text: string, o: { bold?: boolean; size?: number; italics?: boolean } = {}) => new TextRun({ text, font: F, size: o.size || 24, bold: o.bold, italics: o.italics })
const p = (children: TextRun[], o: { align?: (typeof AlignmentType)[keyof typeof AlignmentType]; before?: number; after?: number; keepNext?: boolean } = {}) =>
  new Paragraph({ children, alignment: o.align ?? AlignmentType.JUSTIFIED, spacing: { before: o.before ?? 0, after: o.after ?? 80, line: 264 }, keepNext: o.keepNext })

export async function tzDocx(d: TzDoc): Promise<Buffer> {
  const body: Paragraph[] = [p([t(d.title.toUpperCase(), { bold: true, size: 28 })], { align: AlignmentType.CENTER, after: 120 })]
  for (const m of d.meta) body.push(p([t(m, { size: 22 })], { align: AlignmentType.CENTER, after: 40 }))
  for (const s of d.sections) {
    body.push(p([t(`${s.no}. ${s.title}`, { bold: true })], { before: 240, after: 100, keepNext: true }))
    for (const it of s.items) {
      const m = it.text.match(/^([^:]{2,60}):\s+(.+)$/)
      body.push(p([...(it.no ? [t(`${it.no}. `, { bold: true })] : []), ...(m ? [t(`${m[1]}: `, { bold: true }), t(m[2])] : [t(it.text)])]))
    }
  }
  for (const l of d.tail) body.push(p([t(l, { italics: true })], { before: 200 }))
  body.push(p([t('Заказчик: _______________ / _______________', {})], { before: 600, align: AlignmentType.LEFT }))
  body.push(p([t('Исполнитель: _______________ / _______________', {})], { before: 240, align: AlignmentType.LEFT }))
  const doc = new Document({
    title: d.title,
    styles: { default: { document: { run: { font: F, size: 24 } } } },
    sections: [
      {
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 850 } } },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ font: F, size: 18, children: ['Техническое задание · стр. ', PageNumber.CURRENT, ' из ', PageNumber.TOTAL_PAGES] })] })] }) },
        children: body,
      },
    ],
  })
  return Packer.toBuffer(doc)
}
