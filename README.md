# Finance Dashboard UI (Frontend-only)

A clean and interactive finance dashboard UI built with React + Vite using static/mock data (no backend required).

## Features (mapped to requirements)

- Dashboard overview
  - Summary cards: Total Balance, Income, Expenses
  - Time-based visualization: 30-day balance trend (SVG line chart)
  - Categorical visualization: spending breakdown by category (SVG donut chart)
- Transactions
  - Table with Date, Amount, Category, Type, Description
  - Search, filtering (type/category/date range/amount range), sorting (date/amount/category/description)
  - Grouping summaries (by month / by category)
  - Empty state when no results match
  - Export (CSV / JSON) of the current filtered view
- Basic role-based UI (frontend simulation)
  - Viewer: read-only
  - Admin: add/edit/delete transactions (modal form)
  - Role switch via dropdown
- Insights
  - Highest spending category
  - Month-over-month income/expense comparison (when available)
  - Largest single expense + balance snapshot
- State management + persistence
  - Context + reducer for transactions, filters, role, theme
  - LocalStorage persistence for transactions + role + theme
- Mock API integration
  - Async “network-like” calls with jittered latency for create/update/delete/reset flows
- UX touches
  - Responsive layout
  - Dark/light theme toggle
  - Animations/transitions (toasts, modals, page sections)

## Getting started

```bash
npm install
npm run dev
```

## Notes / assumptions

- All amounts are stored as positive numbers; `type` determines income vs expense.
- “Total Balance” is computed as `STARTING_BALANCE + (income - expenses)` using mock data in `src/data/mockTransactions.js`.

## Tech notes (for reviewers)

- State: `DashboardProvider` (Context + reducer) is the single source of truth for UI state and transactions.
- Persistence: `src/state/storage.js` saves `transactions`, `role`, `theme` to LocalStorage.
- Mock API: `src/api/mockApi.js` wraps actions in a Promise with a small randomized delay to simulate real async flows.
- Charts: lightweight SVG charts (no external charting library).
