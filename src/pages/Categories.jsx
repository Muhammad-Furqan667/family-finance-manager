import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { addCategory, editCategory, removeCategory } from '../services/categoryService'
import CategoryCard from '../components/CategoryCard'
import Modal from '../components/Modal'
import Input from '../components/Input'
import Button from '../components/Button'
import ConfirmDialog from '../components/ConfirmDialog'
import LoadingSpinner from '../components/LoadingSpinner'
import { validateRequired } from '../utils/validation'

export default function Categories() {
  const { profile } = useAuth()
  const { incomeCategories, expenseCategories, loading, refreshCategories } = useData()

  const [tab, setTab] = useState('income')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    refreshCategories()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile])

  const table = tab === 'income' ? 'income_categories' : 'expense_categories'
  const list = tab === 'income' ? incomeCategories : expenseCategories

  function openAdd() {
    setEditingCategory(null)
    setName('')
    setError('')
    setServerError('')
    setModalOpen(true)
  }

  function openEdit(cat) {
    setEditingCategory(cat)
    setName(cat.name)
    setError('')
    setServerError('')
    setModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')
    const err = validateRequired(name, 'Category name')
    if (err) {
      setError(err)
      return
    }
    try {
      setSubmitting(true)
      if (editingCategory) {
        await editCategory(table, editingCategory.id, name.trim())
      } else {
        await addCategory(table, profile.family_id, name.trim())
      }
      await refreshCategories()
      setModalOpen(false)
    } catch (err2) {
      setServerError(err2.message || 'Failed to save category.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    await removeCategory(table, deleteTarget.id)
    await refreshCategories()
    setDeleteTarget(null)
  }

  return (
    <div>
      <div className="section-title">
        <h2>Categories</h2>
        <Button onClick={openAdd}>+ Add Category</Button>
      </div>

      <div className="form-row-inline" style={{ marginBottom: 'var(--space-md)' }}>
        <Button variant={tab === 'income' ? 'primary' : 'secondary'} onClick={() => setTab('income')}>
          Income Categories
        </Button>
        <Button variant={tab === 'expense' ? 'primary' : 'secondary'} onClick={() => setTab('expense')}>
          Expense Categories
        </Button>
      </div>

      {loading && list.length === 0 ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-3">
          {list.length === 0 && <div className="empty-state">No categories yet.</div>}
          {list.map((c) => (
            <CategoryCard key={c.id} name={c.name} onEdit={() => openEdit(c)} onDelete={() => setDeleteTarget(c)} />
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Add Category'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Saving...' : 'Save'}
            </Button>
          </>
        }
      >
        {serverError && <div className="error-text" style={{ marginBottom: 12 }}>{serverError}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <Input label="Category Name" value={name} onChange={(e) => setName(e.target.value)} error={error} required />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Existing transactions using this category will keep their data, but it will no longer be selectable.`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
