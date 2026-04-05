export function formatCurrency(value, currency = 'USD') {
  const safe = Number.isFinite(value) ? value : 0
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    maximumFractionDigits: safe % 1 === 0 ? 0 : 2,
  }).format(safe)
}

export function formatSignedCurrency(value, currency = 'USD') {
  const safe = Number.isFinite(value) ? value : 0
  const prefix = safe > 0 ? '+' : ''
  return `${prefix}${formatCurrency(safe, currency)}`
}

export function formatPercent(value) {
  const safe = Number.isFinite(value) ? value : 0
  return new Intl.NumberFormat(undefined, {
    style: 'percent',
    maximumFractionDigits: 0,
  }).format(safe)
}
