import { useMemo, useState } from 'react'
import { STARTING_BALANCE } from '../data/mockTransactions.js'
import { useDashboard } from '../state/dashboardContext.js'
import { mockFetch } from '../api/mockApi.js'
import {
  filterTransactions,
  sortTransactions,
  totals,
  uniqueCategories,
} from '../utils/finance.js'
import { Insights } from './Insights.jsx'
import { Overview } from './Overview.jsx'
import { ToastHost } from './ToastHost.jsx'
import { TransactionModal } from './TransactionModal.jsx'
import { Transactions } from './Transactions.jsx'

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'transactions', label: 'Transactions' },
  { key: 'insights', label: 'Insights' },
]

export function AppShell() {
  const { state, dispatch } = useDashboard()
  const [pending, setPending] = useState({
    createOrUpdate: false,
    deleteId: null,
    reset: false,
    exporting: false,
  })

  const pushToast = (toast) => dispatch({ type: 'toast/push', toast })

  const categories = useMemo(
    () => uniqueCategories(state.transactions),
    [state.transactions],
  )

  const filtered = useMemo(() => {
    const base = filterTransactions(state.transactions, state.filters)
    return sortTransactions(base, state.filters.sortKey, state.filters.sortDir)
  }, [state.transactions, state.filters])

  const totalsAll = useMemo(() => totals(state.transactions), [state.transactions])
  const currentBalance = STARTING_BALANCE + totalsAll.net

  const active = state.ui.tab
  const activeTab = TABS.find((t) => t.key === active) ? active : 'overview'

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brandMark" aria-hidden="true">
            FD
          </div>
          <div className="brandTitle">
            <strong>Finance Dashboard</strong>
            <span className="muted">Mock data • Role-based UI</span>
          </div>
        </div>

        <nav className="tabs" aria-label="Primary">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => dispatch({ type: 'tab/set', tab: tab.key })}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="controls">
          <div className="control">
            <label htmlFor="role">Role</label>
            <select
              id="role"
              value={state.role}
              onChange={(e) => {
                const role = e.target.value
                dispatch({ type: 'role/set', role })
                pushToast({
                  tone: 'info',
                  title: 'Role switched',
                  message: role === 'admin' ? 'Admin mode enabled.' : 'Viewer mode enabled.',
                })
              }}
            >
              <option value="viewer">Viewer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="button"
            className="iconButton"
            onClick={() => {
              const theme = state.theme === 'dark' ? 'light' : 'dark'
              dispatch({ type: 'theme/set', theme })
              pushToast({
                tone: 'info',
                title: 'Theme updated',
                message: theme === 'dark' ? 'Dark mode enabled.' : 'Light mode enabled.',
              })
            }}
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            {state.theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      <main className="content">
        {activeTab === 'overview' && (
          <Overview
            startingBalance={STARTING_BALANCE}
            currentBalance={currentBalance}
            transactions={state.transactions}
          />
        )}

        {activeTab === 'transactions' && (
          <Transactions
            role={state.role}
            categories={categories}
            transactions={filtered}
            allTransactions={state.transactions}
            filters={state.filters}
            onPatchFilters={(patch) => dispatch({ type: 'filters/patch', patch })}
            onAdd={() => dispatch({ type: 'modal/open', modal: { type: 'create' } })}
            onEdit={(tx) =>
              dispatch({ type: 'modal/open', modal: { type: 'edit', txId: tx.id } })
            }
            pending={{
              deletingId: pending.deleteId,
              resetting: pending.reset,
              exporting: pending.exporting,
            }}
            onDelete={async (tx) => {
              try {
                setPending((p) => ({ ...p, deleteId: tx.id }))
                await mockFetch(() => true)
                dispatch({ type: 'tx/delete', id: tx.id })
                pushToast({
                  tone: 'danger',
                  title: 'Transaction deleted',
                  message: `Deleted “${tx.description}”.`,
                })
              } catch {
                pushToast({
                  tone: 'danger',
                  title: 'Delete failed',
                  message: 'Please try again.',
                })
              } finally {
                setPending((p) => ({ ...p, deleteId: null }))
              }
            }}
            onReset={async () => {
              try {
                setPending((p) => ({ ...p, reset: true }))
                await mockFetch(() => true)
                dispatch({ type: 'tx/reset' })
                pushToast({
                  tone: 'info',
                  title: 'Mock data reset',
                  message: 'Transactions restored to defaults.',
                })
              } catch {
                pushToast({
                  tone: 'danger',
                  title: 'Reset failed',
                  message: 'Please try again.',
                })
              } finally {
                setPending((p) => ({ ...p, reset: false }))
              }
            }}
            onExportStart={() => setPending((p) => ({ ...p, exporting: true }))}
            onExportDone={() => {
              setPending((p) => ({ ...p, exporting: false }))
              pushToast({
                tone: 'success',
                title: 'Export ready',
                message: 'Downloaded your transactions file.',
              })
            }}
          />
        )}

        {activeTab === 'insights' && (
          <Insights
            startingBalance={STARTING_BALANCE}
            currentBalance={currentBalance}
            transactions={state.transactions}
          />
        )}
      </main>

      {state.ui.modal && (
        <TransactionModal
          role={state.role}
          modal={state.ui.modal}
          categories={categories}
          transactions={state.transactions}
          onClose={() => dispatch({ type: 'modal/close' })}
          pending={pending.createOrUpdate}
          onCreate={async (tx) => {
            try {
              setPending((p) => ({ ...p, createOrUpdate: true }))
              await mockFetch(() => true)
              dispatch({ type: 'tx/add', tx })
              pushToast({
                tone: 'success',
                title: 'Transaction added',
                message: `Added “${tx.description}”.`,
              })
            } catch {
              pushToast({
                tone: 'danger',
                title: 'Add failed',
                message: 'Please try again.',
              })
              throw new Error('create_failed')
            } finally {
              setPending((p) => ({ ...p, createOrUpdate: false }))
            }
          }}
          onUpdate={async (id, patch) => {
            try {
              setPending((p) => ({ ...p, createOrUpdate: true }))
              await mockFetch(() => true)
              dispatch({ type: 'tx/update', id, patch })
              pushToast({
                tone: 'success',
                title: 'Changes saved',
                message: `Updated “${patch.description || 'transaction'}”.`,
              })
            } catch {
              pushToast({
                tone: 'danger',
                title: 'Save failed',
                message: 'Please try again.',
              })
              throw new Error('update_failed')
            } finally {
              setPending((p) => ({ ...p, createOrUpdate: false }))
            }
          }}
        />
      )}

      <ToastHost />
    </div>
  )
}
