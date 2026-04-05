import {
  addDays,
  isWithinInclusive,
  parseISODate,
  startOfMonth,
  toISODate,
} from './date.js'

export function sumBy(transactions, predicate) {
  return transactions.reduce((acc, tx) => acc + (predicate(tx) ? tx.amount : 0), 0)
}

export function netAmount(tx) {
  return tx.type === 'income' ? tx.amount : -tx.amount
}

export function totals(transactions) {
  const income = sumBy(transactions, (t) => t.type === 'income')
  const expenses = sumBy(transactions, (t) => t.type === 'expense')
  return { income, expenses, net: income - expenses }
}

export function uniqueCategories(transactions) {
  const set = new Set()
  for (const tx of transactions) set.add(tx.category)
  return Array.from(set).sort((a, b) => a.localeCompare(b))
}

export function filterTransactions(transactions, filters) {
  const query = (filters.query || '').trim().toLowerCase()
  const type = filters.type || 'all'
  const category = filters.category || 'all'
  const start = filters.startDate ? parseISODate(filters.startDate) : null
  const end = filters.endDate ? parseISODate(filters.endDate) : null
  const minAmount = filters.minAmount !== '' ? Number(filters.minAmount) : null
  const maxAmount = filters.maxAmount !== '' ? Number(filters.maxAmount) : null

  return transactions.filter((tx) => {
    if (type !== 'all' && tx.type !== type) return false
    if (category !== 'all' && tx.category !== category) return false

    const txDate = parseISODate(tx.date)
    if (!isWithinInclusive(txDate, start, end)) return false

    if (minAmount !== null && Number.isFinite(minAmount) && tx.amount < minAmount)
      return false
    if (maxAmount !== null && Number.isFinite(maxAmount) && tx.amount > maxAmount)
      return false

    if (!query) return true
    const haystack = `${tx.description} ${tx.category} ${tx.type}`.toLowerCase()
    return haystack.includes(query)
  })
}

export function groupByMonth(transactions) {
  const map = new Map()
  for (const tx of transactions) {
    const key = monthKey(tx.date)
    if (!key) continue
    const existing = map.get(key) || { month: key, income: 0, expenses: 0, count: 0 }
    existing.count += 1
    if (tx.type === 'income') existing.income += tx.amount
    if (tx.type === 'expense') existing.expenses += tx.amount
    map.set(key, existing)
  }
  return Array.from(map.values()).sort((a, b) => b.month.localeCompare(a.month))
}

export function groupByCategory(transactions) {
  const map = new Map()
  for (const tx of transactions) {
    const key = tx.category || 'Uncategorized'
    const existing = map.get(key) || { category: key, income: 0, expenses: 0, count: 0 }
    existing.count += 1
    if (tx.type === 'income') existing.income += tx.amount
    if (tx.type === 'expense') existing.expenses += tx.amount
    map.set(key, existing)
  }
  return Array.from(map.values()).sort(
    (a, b) => b.expenses + b.income - (a.expenses + a.income),
  )
}

export function sortTransactions(transactions, sortKey, direction) {
  const dir = direction === 'asc' ? 1 : -1
  const key = sortKey || 'date'
  const getValue = (tx) => {
    if (key === 'amount') return tx.amount
    if (key === 'category') return tx.category
    if (key === 'type') return tx.type
    if (key === 'description') return tx.description
    return tx.date
  }

  return [...transactions].sort((a, b) => {
    const va = getValue(a)
    const vb = getValue(b)
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir
    return String(va).localeCompare(String(vb)) * dir
  })
}

export function groupExpensesByCategory(transactions, { startDate, endDate } = {}) {
  const start = startDate ? parseISODate(startDate) : null
  const end = endDate ? parseISODate(endDate) : null
  const map = new Map()
  for (const tx of transactions) {
    if (tx.type !== 'expense') continue
    const date = parseISODate(tx.date)
    if (!isWithinInclusive(date, start, end)) continue
    map.set(tx.category, (map.get(tx.category) || 0) + tx.amount)
  }
  return Array.from(map.entries())
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)
}

export function buildDailyBalanceSeries({
  transactions,
  startingBalance,
  days = 30,
  endDateISO,
}) {
  const end = endDateISO ? parseISODate(endDateISO) : new Date()
  if (!end) return []
  const start = addDays(end, -days + 1)

  const txByDate = new Map()
  for (const tx of transactions) {
    const iso = toISODate(tx.date)
    if (!txByDate.has(iso)) txByDate.set(iso, [])
    txByDate.get(iso).push(tx)
  }

  const series = []
  let running = startingBalance

  const allTx = [...transactions].sort((a, b) =>
    (a.date || '').localeCompare(b.date || ''),
  )
  for (const tx of allTx) {
    const dt = parseISODate(tx.date)
    if (!dt) continue
    if (dt < start) running += netAmount(tx)
  }

  for (let i = 0; i < days; i++) {
    const day = addDays(start, i)
    const iso = toISODate(day)
    const todays = txByDate.get(iso) || []
    for (const tx of todays) running += netAmount(tx)
    series.push({ date: iso, balance: running })
  }

  return series
}

export function monthKey(dateISO) {
  return (dateISO || '').slice(0, 7)
}

export function totalsByMonth(transactions) {
  const map = new Map()
  for (const tx of transactions) {
    const key = monthKey(tx.date)
    if (!key) continue
    const existing = map.get(key) || { income: 0, expenses: 0 }
    if (tx.type === 'income') existing.income += tx.amount
    if (tx.type === 'expense') existing.expenses += tx.amount
    map.set(key, existing)
  }
  return map
}

export function monthRangeLabel(dateISO) {
  const dt = parseISODate(dateISO)
  if (!dt) return ''
  const start = startOfMonth(dt)
  return start.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}
