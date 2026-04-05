import { useEffect, useMemo, useReducer } from 'react'
import { dashboardReducer, initialDashboardState } from './dashboardReducer.js'
import { DashboardContext } from './dashboardContext.js'
import { savePersistedState } from './storage.js'

export function DashboardProvider({ children }) {
  const [state, dispatch] = useReducer(
    dashboardReducer,
    undefined,
    initialDashboardState,
  )

  useEffect(() => {
    const theme = state.theme || 'dark'
    document.documentElement.setAttribute('data-theme', theme)
  }, [state.theme])

  useEffect(() => {
    savePersistedState(state)
  }, [state])

  const api = useMemo(() => ({ state, dispatch }), [state])

  return (
    <DashboardContext.Provider value={api}>
      {children}
    </DashboardContext.Provider>
  )
}
