import { useMemo } from 'react'
import {
  buildDailyBalanceSeries,
  groupExpensesByCategory,
  totals,
} from '../utils/finance.js'
import { formatCurrency, formatSignedCurrency, formatPercent } from '../utils/format.js'
import { DonutChart } from './charts/DonutChart.jsx'
import { LineChart } from './charts/LineChart.jsx'

export function Overview({ startingBalance, currentBalance, transactions }) {
  const totalsAll = useMemo(() => totals(transactions), [transactions])

  const series = useMemo(
    () =>
      buildDailyBalanceSeries({
        transactions,
        startingBalance,
        days: 30,
      }),
    [transactions, startingBalance],
  )

  const expenseCats = useMemo(
    () => groupExpensesByCategory(transactions),
    [transactions],
  )

  const topCategory = expenseCats[0]
  const spendTotal = totalsAll.expenses || 1
  const topShare = topCategory ? topCategory.total / spendTotal : 0

  return (
    <>
      <div className="grid3">
        <section className="card" aria-label="Total balance">
          <div className="cardHeader">
            <h2>Total Balance</h2>
            <span className="badge">Starting {formatCurrency(startingBalance)}</span>
          </div>
          <div className="value">{formatCurrency(currentBalance)}</div>
          <div className="sub">
            Net {formatSignedCurrency(totalsAll.net)} from {transactions.length} tx
          </div>
        </section>

        <section className="card" aria-label="Income">
          <div className="cardHeader">
            <h2>Income</h2>
            <span className="badge">All time</span>
          </div>
          <div className="value">{formatCurrency(totalsAll.income)}</div>
          <div className="sub">Includes salary, freelance, refunds</div>
        </section>

        <section className="card" aria-label="Expenses">
          <div className="cardHeader">
            <h2>Expenses</h2>
            <span className="badge">All time</span>
          </div>
          <div className="value">{formatCurrency(totalsAll.expenses)}</div>
          <div className="sub">
            Top category: {topCategory ? topCategory.category : '—'}{' '}
            {topCategory ? `(${formatPercent(topShare)})` : ''}
          </div>
        </section>
      </div>

      <div className="grid2">
        <section className="card">
          <div className="splitHeader">
            <h1>Balance Trend</h1>
            <span className="muted">Last 30 days</span>
          </div>
          <div className="chartWrap">
            <LineChart series={series} />
          </div>
        </section>

        <section className="card">
          <div className="splitHeader">
            <h1>Spending Breakdown</h1>
            <span className="muted">By category</span>
          </div>
          <DonutChart items={expenseCats.slice(0, 6)} total={totalsAll.expenses} />
        </section>
      </div>
    </>
  )
}
