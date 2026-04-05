import { useMemo, useState } from 'react'
import { formatCurrency } from '../utils/format.js'
import { formatShortDate } from '../utils/date.js'
import { ConfirmDialog } from './ConfirmDialog.jsx'
import { downloadTextFile, transactionsToCsv } from '../utils/download.js'
import { groupByCategory, groupByMonth } from '../utils/finance.js'

const SORT_OPTIONS = [
  { key: 'date', label: 'Date' },
  { key: 'amount', label: 'Amount' },
  { key: 'category', label: 'Category' },
  { key: 'description', label: 'Description' },
]

export function Transactions({
  role,
  categories,
  transactions,
  allTransactions,
  filters,
  onPatchFilters,
  pending,
  onAdd,
  onEdit,
  onDelete,
  onReset,
  onExportStart,
  onExportDone,
}) {
  const isAdmin = role === 'admin'
  const shownCount = transactions.length
  const totalCount = allTransactions.length
  const empty = shownCount === 0

  const categoryOptions = useMemo(() => ['all', ...categories], [categories])
  const [confirmDelete, setConfirmDelete] = useState(null)

  const grouping = filters.groupBy || 'none'
  const grouped = useMemo(() => {
    if (grouping === 'month') return groupByMonth(transactions)
    if (grouping === 'category') return groupByCategory(transactions)
    return []
  }, [transactions, grouping])

  const doExportCsv = async () => {
    try {
      onExportStart?.()
      const csv = transactionsToCsv(transactions)
      downloadTextFile({
        filename: `transactions_${new Date().toISOString().slice(0, 10)}.csv`,
        mime: 'text/csv;charset=utf-8',
        text: csv,
      })
    } finally {
      onExportDone?.()
    }
  }

  const doExportJson = async () => {
    try {
      onExportStart?.()
      downloadTextFile({
        filename: `transactions_${new Date().toISOString().slice(0, 10)}.json`,
        mime: 'application/json;charset=utf-8',
        text: JSON.stringify(transactions, null, 2),
      })
    } finally {
      onExportDone?.()
    }
  }

  return (
    <section className="card">
      <div className="splitHeader">
        <h1>Transactions</h1>
        <span className="muted">
          Showing {shownCount} of {totalCount}
        </span>
      </div>

      <div className="filters">
        <div className="field">
          <label htmlFor="query">Search</label>
          <input
            id="query"
            placeholder="e.g. rent, food, freelance…"
            value={filters.query}
            onChange={(e) => onPatchFilters({ query: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor="type">Type</label>
          <select
            id="type"
            value={filters.type}
            onChange={(e) => onPatchFilters({ type: e.target.value })}
          >
            <option value="all">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={filters.category}
            onChange={(e) => onPatchFilters({ category: e.target.value })}
          >
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? 'All' : c}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="startDate">From</label>
          <input
            id="startDate"
            type="date"
            value={filters.startDate}
            onChange={(e) => onPatchFilters({ startDate: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor="endDate">To</label>
          <input
            id="endDate"
            type="date"
            value={filters.endDate}
            onChange={(e) => onPatchFilters({ endDate: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor="sortKey">Sort</label>
          <select
            id="sortKey"
            value={filters.sortKey}
            onChange={(e) => onPatchFilters({ sortKey: e.target.value })}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="sortDir">Dir</label>
          <select
            id="sortDir"
            value={filters.sortDir}
            onChange={(e) => onPatchFilters({ sortDir: e.target.value })}
          >
            <option value="desc">Desc</option>
            <option value="asc">Asc</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="minAmount">Min amount</label>
          <input
            id="minAmount"
            inputMode="decimal"
            placeholder="0"
            value={filters.minAmount}
            onChange={(e) => onPatchFilters({ minAmount: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor="maxAmount">Max amount</label>
          <input
            id="maxAmount"
            inputMode="decimal"
            placeholder="Any"
            value={filters.maxAmount}
            onChange={(e) => onPatchFilters({ maxAmount: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor="groupBy">Group by</label>
          <select
            id="groupBy"
            value={filters.groupBy}
            onChange={(e) => onPatchFilters({ groupBy: e.target.value })}
          >
            <option value="none">None</option>
            <option value="month">Month</option>
            <option value="category">Category</option>
          </select>
        </div>

        <div className="actions">
          {isAdmin ? (
            <button type="button" className="btn btnPrimary" onClick={onAdd}>
              Add transaction
            </button>
          ) : (
            <span className="pill">Viewer mode: read-only</span>
          )}
          <button
            type="button"
            className="btn"
            onClick={onReset}
            disabled={pending?.resetting}
          >
            Reset mock data
          </button>
          <button
            type="button"
            className="btn"
            onClick={doExportCsv}
            disabled={pending?.exporting}
          >
            Export CSV
          </button>
          <button
            type="button"
            className="btn"
            onClick={doExportJson}
            disabled={pending?.exporting}
          >
            Export JSON
          </button>
        </div>
      </div>

      {grouping !== 'none' ? (
        <>
          <div style={{ height: 12 }} />
          <div className="tableWrap" role="region" aria-label="Grouped summary">
            <table style={{ minWidth: 520 }}>
              <thead>
                <tr>
                  <th>{grouping === 'month' ? 'Month' : 'Category'}</th>
                  <th style={{ textAlign: 'right' }}>Income</th>
                  <th style={{ textAlign: 'right' }}>Expenses</th>
                  <th style={{ textAlign: 'right' }}>Count</th>
                </tr>
              </thead>
              <tbody>
                {grouped.map((g) => (
                  <tr key={grouping === 'month' ? g.month : g.category}>
                    <td>
                      <span className="pill">
                        {grouping === 'month' ? g.month : g.category}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }} className="amountPos">
                      {formatCurrency(g.income)}
                    </td>
                    <td style={{ textAlign: 'right' }} className="amountNeg">
                      -{formatCurrency(g.expenses)}
                    </td>
                    <td style={{ textAlign: 'right' }} className="muted">
                      {g.count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      <div style={{ height: 12 }} />

      {empty ? (
        <div className="empty">
          <strong>No matching transactions.</strong>
          <div className="sub">
            Try clearing filters, or switch to <span className="pill">Admin</span>{' '}
            to add a new transaction.
          </div>
        </div>
      ) : (
        <div className="tableWrap" role="region" aria-label="Transactions table">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td>{formatShortDate(tx.date)}</td>
                  <td className="truncate" title={tx.description}>
                    {tx.description}
                  </td>
                  <td>
                    <span className="pill">{tx.category}</span>
                  </td>
                  <td>
                    <span className="pill">
                      {tx.type === 'income' ? 'Income' : 'Expense'}
                    </span>
                  </td>
                  <td
                    style={{ textAlign: 'right' }}
                    className={tx.type === 'income' ? 'amountPos' : 'amountNeg'}
                  >
                    {tx.type === 'income'
                      ? formatCurrency(tx.amount)
                      : `-${formatCurrency(tx.amount)}`}
                  </td>
                  {isAdmin && (
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="btn" onClick={() => onEdit(tx)}>
                        Edit
                      </button>{' '}
                      <button
                        type="button"
                        className="btn btnDanger"
                        onClick={() => setConfirmDelete(tx)}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete transaction?"
        message={
          confirmDelete
            ? `Are you sure you want to delete “${confirmDelete.description}” (${formatShortDate(
                confirmDelete.date,
              )})? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        tone="danger"
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return
          await onDelete(confirmDelete)
          setConfirmDelete(null)
        }}
      />
    </section>
  )
}
