import { useMemo } from 'react'
import { groupExpensesByCategory, totalsByMonth } from '../utils/finance.js'
import { formatCurrency, formatPercent } from '../utils/format.js'

function monthKeysSorted(keys) {
  return [...keys].filter(Boolean).sort((a, b) => a.localeCompare(b))
}

export function Insights({ startingBalance, currentBalance, transactions }) {
  const byCategory = useMemo(
    () => groupExpensesByCategory(transactions),
    [transactions],
  )

  const highest = byCategory[0]

  const byMonth = useMemo(() => totalsByMonth(transactions), [transactions])
  const keys = useMemo(() => monthKeysSorted(byMonth.keys()), [byMonth])

  const latestKey = keys[keys.length - 1]
  const previousKey = keys[keys.length - 2]
  const latest = latestKey ? byMonth.get(latestKey) : null
  const previous = previousKey ? byMonth.get(previousKey) : null

  const incomeChange =
    latest && previous && previous.income
      ? (latest.income - previous.income) / previous.income
      : null
  const expenseChange =
    latest && previous && previous.expenses
      ? (latest.expenses - previous.expenses) / previous.expenses
      : null

  const totalExpenses = byCategory.reduce((acc, c) => acc + c.total, 0) || 1
  const topShare = highest ? highest.total / totalExpenses : 0

  const biggestExpense = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === 'expense')
    return expenses.sort((a, b) => b.amount - a.amount)[0] || null
  }, [transactions])

  return (
    <section className="card">
      <div className="splitHeader">
        <h1>Insights</h1>
        <span className="muted">A few quick takeaways</span>
      </div>

      <div className="insightList">
        <div className="insight">
          <strong>Highest spending category</strong>
          <div className="muted">
            {highest
              ? `${highest.category} (${formatCurrency(highest.total)} • ${formatPercent(
                  topShare,
                )})`
              : 'No expense data yet.'}
          </div>
        </div>

        <div className="insight">
          <strong>Monthly comparison</strong>
          <div className="muted">
            {latestKey && previousKey && latest && previous ? (
              <>
                <div>
                  Income: {formatCurrency(previous.income)} →{' '}
                  {formatCurrency(latest.income)}
                  {incomeChange !== null ? ` (${formatPercent(incomeChange)})` : ''}
                </div>
                <div>
                  Expenses: {formatCurrency(previous.expenses)} →{' '}
                  {formatCurrency(latest.expenses)}
                  {expenseChange !== null ? ` (${formatPercent(expenseChange)})` : ''}
                </div>
              </>
            ) : (
              'Not enough months of data to compare.'
            )}
          </div>
        </div>

        <div className="insight">
          <strong>Largest single expense</strong>
          <div className="muted">
            {biggestExpense
              ? `${biggestExpense.description} • ${biggestExpense.category} • ${formatCurrency(
                  biggestExpense.amount,
                )}`
              : 'No expenses recorded.'}
          </div>
        </div>

        <div className="insight">
          <strong>Balance snapshot</strong>
          <div className="muted">
            Starting balance: {formatCurrency(startingBalance)} <br />
            Current balance: {formatCurrency(currentBalance)} <br />
            Delta: {formatCurrency(currentBalance - startingBalance)}
          </div>
        </div>
      </div>
    </section>
  )
}
