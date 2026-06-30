import { useEffect, useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import DashboardCard from '../components/DashboardCard'
import TransactionCard from '../components/TransactionCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { formatCurrency } from '../utils/dateFilters'
import './Dashboard.css'

export default function Dashboard() {
  const { profile, isAdmin } = useAuth()
  const { transactions, incomeCategories, expenseCategories, loading, refreshAll } = useData()

  useEffect(() => {
    refreshAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile])

  const categoryNameById = useMemo(() => {
    const map = {}
    ;[...incomeCategories, ...expenseCategories].forEach((c) => {
      map[c.id] = c.name
    })
    return map
  }, [incomeCategories, expenseCategories])

  const totals = useMemo(() => {
    let income = 0
    let expense = 0
    transactions.forEach((t) => {
      if (t.type === 'income') income += Number(t.amount)
      else expense += Number(t.amount)
    })
    return { income, expense, balance: income - expense }
  }, [transactions])

  const recent = transactions.slice(0, 6)
  const latestIncome = transactions.filter((t) => t.type === 'income').slice(0, 4)
  const latestExpenses = transactions.filter((t) => t.type === 'expense').slice(0, 4)

  if (loading && transactions.length === 0) {
    return <LoadingSpinner label="Loading your dashboard..." />
  }

  return (
    <div className="dashboard-page">
      <div className="section-title">
        <h2>Welcome, {profile?.full_name}</h2>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 'var(--space-lg)' }}>
        <DashboardCard title="Current Balance" value={formatCurrency(totals.balance)} tone="primary" icon="💰" />
        <DashboardCard title={isAdmin ? 'Total Income (Family)' : 'Total Income (You)'} value={formatCurrency(totals.income)} tone="income" icon="⬆" />
        <DashboardCard title={isAdmin ? 'Total Expense (Family)' : 'Total Expense (You)'} value={formatCurrency(totals.expense)} tone="expense" icon="⬇" />
      </div>

      <div className="grid grid-2">
        <div>
          <div className="section-title">
            <h3>Latest Income</h3>
          </div>
          <div className="card-list">
            {latestIncome.length === 0 && <div className="empty-state">No income recorded yet.</div>}
            {latestIncome.map((t) => (
              <TransactionCard
                key={t.id}
                transaction={t}
                categoryName={categoryNameById[t.category_id]}
                canEdit={false}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="section-title">
            <h3>Latest Expenses</h3>
          </div>
          <div className="card-list">
            {latestExpenses.length === 0 && <div className="empty-state">No expenses recorded yet.</div>}
            {latestExpenses.map((t) => (
              <TransactionCard
                key={t.id}
                transaction={t}
                categoryName={categoryNameById[t.category_id]}
                canEdit={false}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="section-title" style={{ marginTop: 'var(--space-lg)' }}>
        <h3>Recent Activity</h3>
      </div>
      <div className="card-list">
        {recent.length === 0 && <div className="empty-state">Nothing here yet. Add your first transaction!</div>}
        {recent.map((t) => (
          <TransactionCard
            key={t.id}
            transaction={t}
            categoryName={categoryNameById[t.category_id]}
            canEdit={false}
          />
        ))}
      </div>
    </div>
  )
}
