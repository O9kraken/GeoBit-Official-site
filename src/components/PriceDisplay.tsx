import type { PriceDiscount } from '@/lib/site-rates'

const priceText = (price: string, from: boolean) => {
  const trimmed = price.trim()
  const label = from && /^\d/.test(trimmed) ? 'от ' + trimmed : trimmed
  return label.replace(/\s+₽/g, '\u00a0₽')
}

export default function PriceDisplay({ price, discount, from = false, compact = false }: {
  price: string
  discount?: PriceDiscount
  from?: boolean
  compact?: boolean
}) {
  return (
    <span className={compact ? 'gb-price gb-price--compact' : 'gb-price'}>
      <span className="gb-price__amount">{priceText(price, from)}</span>
      {discount && (
        <span className="gb-price__details">
          {!compact && <del className="gb-price__old" aria-label={`Базовая цена: ${priceText(discount.original, from)}`}>{priceText(discount.original, from)}</del>}
          <span className="gb-price__badge" title={`Новогодняя скидка ${discount.percent}%`} aria-label={`Новогодняя скидка ${discount.percent}%`}>−{discount.percent}%</span>
        </span>
      )}
    </span>
  )
}
