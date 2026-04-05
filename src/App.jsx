import { DashboardProvider } from './state/DashboardProvider.jsx'
import { AppShell } from './ui/AppShell.jsx'
import './App.css'

export default function App() {
  return (
    <DashboardProvider>
      <AppShell />
    </DashboardProvider>
  )
}
