import { DEFAULT_TRANSACTIONS } from '../data/mockTransactions.js'
import { loadPersistedState } from './storage.js'

function generateId() {
  return `t_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`
}

function generateToastId() {
  return `toast_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`
}

export function initialDashboardState() {
  const persisted = typeof window !== 'undefined' ? loadPersistedState() : null
  return {
    role: persisted?.role === 'admin' ? 'admin' : 'viewer',
    theme: persisted?.theme === 'light' ? 'light' : 'dark',
    transactions: Array.isArray(persisted?.transactions)
      ? persisted.transactions
      : DEFAULT_TRANSACTIONS,
    ui: {
      tab: 'overview',
      modal: null,
    },
    toasts: [],
    filters: {
      query: '',
      type: 'all',
      category: 'all',
      startDate: '',
      endDate: '',
      minAmount: '',
      maxAmount: '',
      sortKey: 'date',
      sortDir: 'desc',
      groupBy: 'none',
    },
  }
}

export function dashboardReducer(state, action) {
  switch (action.type) {
    case 'role/set':
      return { ...state, role: action.role }
    case 'theme/set':
      return { ...state, theme: action.theme }
    case 'tab/set':
      return { ...state, ui: { ...state.ui, tab: action.tab } }
    case 'filters/patch':
      return { ...state, filters: { ...state.filters, ...action.patch } }
    case 'modal/open':
      return { ...state, ui: { ...state.ui, modal: action.modal } }
    case 'modal/close':
      return { ...state, ui: { ...state.ui, modal: null } }
    case 'tx/add': {
      const tx = { ...action.tx, id: generateId() }
      return { ...state, transactions: [tx, ...state.transactions] }
    }
    case 'tx/update': {
      const next = state.transactions.map((t) =>
        t.id === action.id ? { ...t, ...action.patch } : t,
      )
      return { ...state, transactions: next }
    }
    case 'tx/delete':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.id),
      }
    case 'tx/reset':
      return { ...state, transactions: DEFAULT_TRANSACTIONS }
    case 'tx/setAll':
      return { ...state, transactions: action.transactions }
    case 'toast/push': {
      const toast = {
        id: generateToastId(),
        tone: action.toast?.tone || 'info',
        title: action.toast?.title || '',
        message: action.toast?.message || '',
        createdAt: Date.now(),
      }
      return { ...state, toasts: [toast, ...state.toasts].slice(0, 5) }
    }
    case 'toast/dismiss':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) }
    default:
      return state
  }
}
