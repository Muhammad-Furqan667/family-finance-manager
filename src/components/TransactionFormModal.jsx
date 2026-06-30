import { useEffect, useState } from 'react'
import Modal from './Modal'
import Input from './Input'
import Select from './Select'
import Button from './Button'
import { validateRequired, validateAmount, validateDate } from '../utils/validation'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { addCategory } from '../services/categoryService'

const emptyForm = {
  title: '',
  amount: '',
  category_id: '',
  transaction_date: new Date().toISOString().slice(0, 10),
  notes: '',
}

export default function TransactionFormModal({
  isOpen,
  onClose,
  onSubmit,
  type, // 'income' | 'expense'
  categories,
  initialData = null,
}) {
  const { profile, isAdmin } = useAuth()
  const { refreshCategories } = useData()

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  // Inline category creation state
  const [isCreatingCategory, setIsCreatingCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryError, setNewCategoryError] = useState('')

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setForm({
          title: initialData.title || '',
          amount: String(initialData.amount ?? ''),
          category_id: initialData.category_id || '',
          transaction_date: initialData.transaction_date || new Date().toISOString().slice(0, 10),
          notes: initialData.notes || '',
        })
      } else {
        setForm({ ...emptyForm, category_id: categories[0]?.id || '' })
      }
      setErrors({})
      setServerError('')
      setIsCreatingCategory(false)
      setNewCategoryName('')
      setNewCategoryError('')
    }
  }, [isOpen, initialData, categories])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function validate() {
    const errs = {}
    const titleErr = validateRequired(form.title, 'Title')
    if (titleErr) errs.title = titleErr

    const amountErr = validateAmount(form.amount)
    if (amountErr) errs.amount = amountErr

    const dateErr = validateDate(form.transaction_date)
    if (dateErr) errs.transaction_date = dateErr

    if (isCreatingCategory) {
      if (!newCategoryName.trim()) {
        setNewCategoryError('Category name is required.')
        return false
      }
    } else {
      if (!form.category_id) errs.category_id = 'Please select a category.'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')
    setNewCategoryError('')
    if (!validate()) return

    try {
      setSubmitting(true)

      let categoryId = form.category_id

      // If admin is creating a new category inline, insert it first
      if (isCreatingCategory) {
        const table = type === 'income' ? 'income_categories' : 'expense_categories'
        const created = await addCategory(table, profile.family_id, newCategoryName.trim())
        categoryId = created.id
        await refreshCategories()
      }

      await onSubmit({
        title: form.title.trim(),
        amount: Number(form.amount),
        category_id: categoryId,
        transaction_date: form.transaction_date,
        notes: form.notes.trim(),
        type,
      })
      onClose()
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const categoryOptions = categories.map((c) => ({ value: c.id, label: c.name }))

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${initialData ? 'Edit' : 'Add'} ${type === 'income' ? 'Income' : 'Expense'}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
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
        <Input
          label="Title"
          name="title"
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
          error={errors.title}
          required
        />
        <div className="form-row-inline">
          <Input
            label="Amount"
            type="number"
            step="0.01"
            min="0"
            name="amount"
            value={form.amount}
            onChange={(e) => update('amount', e.target.value)}
            error={errors.amount}
            required
          />
          <Input
            label="Date"
            type="date"
            name="transaction_date"
            value={form.transaction_date}
            onChange={(e) => update('transaction_date', e.target.value)}
            error={errors.transaction_date}
            required
          />
        </div>

        {/* Category: dropdown for members, dropdown + inline-create for admins */}
        {isCreatingCategory ? (
          <div className="form-row">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="input-label" style={{ margin: 0 }}>
                New Category Name <span className="input-required">*</span>
              </span>
              <button
                type="button"
                style={{
                  fontSize: '0.8rem',
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-primary)',
                  cursor: 'pointer',
                  padding: 0,
                  fontFamily: 'inherit',
                }}
                onClick={() => { setIsCreatingCategory(false); setNewCategoryName(''); setNewCategoryError('') }}
              >
                ← Select existing
              </button>
            </div>
            <input
              type="text"
              className={`input-field ${newCategoryError ? 'input-error' : ''}`}
              placeholder={`e.g. ${type === 'income' ? 'Bonus' : 'Health & Wellness'}`}
              value={newCategoryName}
              onChange={(e) => { setNewCategoryName(e.target.value); setNewCategoryError('') }}
              autoFocus
            />
            {newCategoryError && <span className="error-text">{newCategoryError}</span>}
          </div>
        ) : (
          <div className="form-row">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="input-label" style={{ margin: 0 }}>
                Category <span className="input-required">*</span>
              </span>
              {isAdmin && (
                <button
                  type="button"
                  style={{
                    fontSize: '0.8rem',
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-primary)',
                    cursor: 'pointer',
                    padding: 0,
                    fontFamily: 'inherit',
                  }}
                  onClick={() => setIsCreatingCategory(true)}
                >
                  + Create New Category
                </button>
              )}
            </div>
            <select
              name="category_id"
              value={form.category_id}
              onChange={(e) => update('category_id', e.target.value)}
              className={`input-field ${errors.category_id ? 'input-error' : ''}`}
            >
              {categoryOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            {errors.category_id && <span className="error-text">{errors.category_id}</span>}
          </div>
        )}

        <Input
          label="Notes (optional)"
          name="notes"
          value={form.notes}
          onChange={(e) => update('notes', e.target.value)}
        />
      </form>
    </Modal>
  )
}

