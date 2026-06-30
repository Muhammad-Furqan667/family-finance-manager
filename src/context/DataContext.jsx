import { createContext, useContext, useState, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { fetchTransactions } from '../services/transactionService'
import { fetchCategories } from '../services/categoryService'
import { fetchFamilyMembers } from '../services/memberService'

const DataContext = createContext(undefined)

export function DataProvider({ children }) {
  const { profile, isAdmin } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [incomeCategories, setIncomeCategories] = useState([])
  const [expenseCategories, setExpenseCategories] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const refreshTransactions = useCallback(async () => {
    if (!profile) return
    try {
      setLoading(true)
      setError(null)
      const data = await fetchTransactions({
        familyId: profile.family_id,
        isAdmin,
        userId: profile.id,
      })
      setTransactions(data)
    } catch (e) {
      setError(e.message || 'Failed to load transactions.')
    } finally {
      setLoading(false)
    }
  }, [profile, isAdmin])

  const refreshCategories = useCallback(async () => {
    if (!profile) return
    try {
      const [inc, exp] = await Promise.all([
        fetchCategories('income_categories', profile.family_id),
        fetchCategories('expense_categories', profile.family_id),
      ])
      setIncomeCategories(inc)
      setExpenseCategories(exp)
    } catch (e) {
      setError(e.message || 'Failed to load categories.')
    }
  }, [profile])

  const refreshMembers = useCallback(async () => {
    if (!profile) return
    try {
      const data = await fetchFamilyMembers(profile.family_id)
      setMembers(data)
    } catch (e) {
      setError(e.message || 'Failed to load members.')
    }
  }, [profile])

  const refreshAll = useCallback(async () => {
    await Promise.all([refreshTransactions(), refreshCategories(), refreshMembers()])
  }, [refreshTransactions, refreshCategories, refreshMembers])

  const value = {
    transactions,
    incomeCategories,
    expenseCategories,
    members,
    loading,
    error,
    refreshTransactions,
    refreshCategories,
    refreshMembers,
    refreshAll,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (ctx === undefined) {
    throw new Error('useData must be used within a DataProvider')
  }
  return ctx
}
