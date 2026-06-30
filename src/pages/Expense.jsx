import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { createTransaction, updateTransaction, deleteTransaction } from '../services/transactionService'
import { useTransactionFilters } from '../hooks/useTransactionFilters'
import TransactionCard from '../components/TransactionCard'
import TransactionFormModal from '../components/TransactionFormModal'
import ConfirmDialog from '../components/ConfirmDialog'
import SearchBar from '../components/SearchBar'
import Filter from '../components/Filter'
import Button from '../components/Button'
import Pagination from '../components/Pagination'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Expense() {
  const { profile } = useAuth()
  const { transactions, expenseCategories, members, loading, refreshAll, refreshTransactions } = useData()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [pageError, setPageError] = useState('')

  useEffect(() => {
    refreshAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile])

  const categoryNameById = useMemo(() => {
    const map = {}
    expenseCategories.forEach((c) => (map[c.id] = c.name))
    return map
  }, [expenseCategories])

  const f = useTransactionFilters(transactions, categoryNameById, { defaultType: 'expense' })

  async function handleSubmit(payload) {
    if (editing) {
      await updateTransaction(editing.id, payload)
    } else {
      await createTransaction({
        ...payload,
        family_id: profile.family_id,
        user_id: profile.id,
      })
    }
    await refreshTransactions()
  }

  async function handleDelete() {
    try {
      await deleteTransaction(deleteTarget.id)
      await refreshTransactions()
    } catch (e) {
      setPageError(e.message)
    } finally {
      setDeleteTarget(null)
    }
  }

  return (
    <div>
      <div className="section-title">
        <h2>Expense</h2>
        <Button onClick={() => { setEditing(null); setModalOpen(true) }}>+ Add Expense</Button>
      </div>

      {pageError && <div className="error-text" style={{ marginBottom: 12 }}>{pageError}</div>}

      <div className="form-row-inline" style={{ marginBottom: 'var(--space-md)' }}>
        <SearchBar value={f.search} onChange={f.setSearch} placeholder="Search expenses..." />
        <Filter
          datePreset={f.datePreset}
          onDatePresetChange={f.setDatePreset}
          customStart={f.customStart}
          customEnd={f.customEnd}
          onCustomStartChange={f.setCustomStart}
          onCustomEndChange={f.setCustomEnd}
          showTypeFilter={false}
          showMemberFilter={profile?.role === 'admin'}
          memberFilter={f.memberFilter}
          onMemberFilterChange={f.setMemberFilter}
          members={members}
          showCategoryFilter
          categoryFilter={f.categoryFilter}
          onCategoryFilterChange={f.setCategoryFilter}
          categories={expenseCategories}
        />
      </div>

      {loading && transactions.length === 0 ? (
        <LoadingSpinner />
      ) : (
        <>
          <div className="card-list" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            {f.paginated.length === 0 && <div className="empty-state">No expense records found.</div>}
            {f.paginated.map((t) => {
              const canEdit = profile?.role === 'admin' || t.user_id === profile?.id
              return (
                <TransactionCard
                  key={t.id}
                  transaction={t}
                  categoryName={categoryNameById[t.category_id]}
                  canEdit={canEdit}
                  onEdit={(tx) => { setEditing(tx); setModalOpen(true) }}
                  onDelete={(tx) => setDeleteTarget(tx)}
                />
              )
            })}
          </div>
          <Pagination page={f.page} totalPages={f.totalPages} onPageChange={f.setPage} />
        </>
      )}

      <TransactionFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        type="expense"
        categories={expenseCategories}
        initialData={editing}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Expense"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
