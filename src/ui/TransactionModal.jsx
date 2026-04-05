import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES } from '../data/mockTransactions.js'
import { toISODate } from '../utils/date.js'
import { ConfirmDialog } from './ConfirmDialog.jsx'

function normalizeAmount(value) {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : 0
}

function findTx(transactions, txId) {
  return transactions.find((t) => t.id === txId) || null
}

export function TransactionModal({
  role,
  modal,
  transactions,
  categories,
  pending,
  onClose,
  onCreate,
  onUpdate,
}) {
  const isAdmin = role === 'admin'
  const isEdit = modal?.type === 'edit'
  const tx = isEdit ? findTx(transactions, modal.txId) : null

  const categoryOptions = useMemo(() => {
    const merged = new Set([...CATEGORIES, ...categories])
    return Array.from(merged).sort((a, b) => a.localeCompare(b))
  }, [categories])

  const [form, setForm] = useState(() => ({
    date: tx?.date || toISODate(new Date()),
    description: tx?.description || '',
    category: tx?.category || categoryOptions[0] || 'Food',
    type: tx?.type || 'expense',
    amount: tx?.amount ?? 0,
  }))

  const title = isEdit ? 'Edit transaction' : 'Add transaction'
  const [confirmEditSave, setConfirmEditSave] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!isAdmin) {
    return (
      <div className="modalOverlay" role="presentation" onMouseDown={onClose}>
        <div
          className="modal"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="modalTitle">
            <h2>Admin required</h2>
            <button type="button" className="iconButton" onClick={onClose}>
              Close
            </button>
          </div>
          <div className="empty">
            Switch role to <span className="pill">Admin</span> to add or edit
            transactions.
          </div>
        </div>
      </div>
    )
  }

  const canSave = form.description.trim().length > 0 && form.date

  const submit = async () => {
    setError('')
    const payload = {
      date: form.date,
      description: form.description.trim(),
      category: form.category,
      type: form.type,
      amount: normalizeAmount(form.amount),
    }
    try {
      if (isEdit && tx) await onUpdate(tx.id, payload)
      if (!isEdit) await onCreate(payload)
      onClose()
    } catch {
      setError('Something went wrong. Please try again.')
    }
  }

  return (
    <div className="modalOverlay" role="presentation" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modalTitle">
          <h2>{title}</h2>
          <button type="button" className="iconButton" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="modalGrid">
          <div className="field">
            <label htmlFor="tx_date">Date</label>
            <input
              id="tx_date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            />
          </div>

          <div className="field">
            <label htmlFor="tx_type">Type</label>
            <select
              id="tx_type"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            >
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <div className="field fieldWide">
            <label htmlFor="tx_desc">Description</label>
            <input
              id="tx_desc"
              placeholder="e.g. Rent, Salary, Groceries…"
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
            />
          </div>

          <div className="field">
            <label htmlFor="tx_cat">Category</label>
            <select
              id="tx_cat"
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({ ...f, category: e.target.value }))
              }
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="tx_amount">Amount</label>
            <input
              id="tx_amount"
              inputMode="decimal"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            />
          </div>
        </div>

        <div className="footerActions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btnPrimary"
            onClick={() => {
              if (isEdit) setConfirmEditSave(true)
              else submit()
            }}
            disabled={!canSave || pending}
          >
            {pending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmEditSave}
        title="Confirm your edits"
        message={`Save changes to “${form.description.trim() || 'this transaction'}”?`}
        confirmLabel="Save changes"
        cancelLabel="Keep editing"
        tone="success"
        onCancel={() => (pending ? null : setConfirmEditSave(false))}
        onConfirm={async () => {
          if (pending) return
          setConfirmEditSave(false)
          await submit()
        }}
      />

      {error ? (
        <div style={{ marginTop: 10 }} className="empty" role="alert">
          <strong>Couldn’t save.</strong>
          <div className="sub">{error}</div>
        </div>
      ) : null}
    </div>
  )
}
