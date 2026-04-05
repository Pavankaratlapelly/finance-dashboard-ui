const KEY = 'finance_dashboard_ui_v1'

export function loadPersistedState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed
  } catch {
    return null
  }
}

export function savePersistedState(state) {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        role: state.role,
        theme: state.theme,
        transactions: state.transactions,
      }),
    )
  } catch {
    // ignore
  }
}
