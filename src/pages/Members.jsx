import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { createFamilyMember } from '../services/authService'
import { setMemberRole, deleteMember } from '../services/memberService'
import Table from '../components/Table'
import Modal from '../components/Modal'
import Input from '../components/Input'
import Button from '../components/Button'
import ConfirmDialog from '../components/ConfirmDialog'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  validateRequired,
  validateUsername,
  validatePassword,
  validateConfirmPassword,
} from '../utils/validation'

const emptyForm = {
  fullName: '',
  username: '',
  password: '',
  confirmPassword: '',
  adminPassword: '',
}

export default function Members() {
  const { profile, refreshProfile } = useAuth()
  const { members, loading, refreshMembers } = useData()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [roleTarget, setRoleTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    refreshMembers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function validate() {
    const errs = {}
    const nameErr = validateRequired(form.fullName, 'Full name')
    if (nameErr) errs.fullName = nameErr
    const userErr = validateUsername(form.username)
    if (userErr) errs.username = userErr
    const passErr = validatePassword(form.password)
    if (passErr) errs.password = passErr
    const confirmErr = validateConfirmPassword(form.password, form.confirmPassword)
    if (confirmErr) errs.confirmPassword = confirmErr
    if (!form.adminPassword) errs.adminPassword = 'Re-enter your admin password to confirm.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')
    if (!validate()) return

    try {
      setSubmitting(true)
      await createFamilyMember({
        familyId: profile.family_id,
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        password: form.password,
        role: 'member',
        adminUsername: profile.username,
        adminPassword: form.adminPassword,
      })
      await refreshProfile()
      await refreshMembers()
      setModalOpen(false)
      setForm(emptyForm)
    } catch (err) {
      setServerError(err.message || 'Failed to create member.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRoleToggle() {
    const newRole = roleTarget.role === 'admin' ? 'member' : 'admin'
    await setMemberRole(roleTarget.id, newRole)
    await refreshMembers()
    setRoleTarget(null)
  }

  async function handleDelete() {
    await deleteMember(deleteTarget.id)
    await refreshMembers()
    setDeleteTarget(null)
  }

  if (loading && members.length === 0) return <LoadingSpinner />

  return (
    <div>
      <div className="section-title">
        <h2>Members</h2>
        <Button onClick={() => { setForm(emptyForm); setErrors({}); setServerError(''); setModalOpen(true) }}>
          + Add Member
        </Button>
      </div>

      <Table
        columns={[
          { key: 'full_name', label: 'Name' },
          { key: 'username', label: 'Username' },
          {
            key: 'role',
            label: 'Role',
            render: (row) => (
              <span className={`badge ${row.role === 'admin' ? 'badge-admin' : 'badge-member'}`}>
                {row.role === 'admin' ? 'Admin' : 'Member'}
              </span>
            ),
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (row) =>
              row.id === profile.id ? (
                <span className="text-muted">You</span>
              ) : (
                <div style={{ display: 'flex', gap: 12 }}>
                  <button className="link-btn" onClick={() => setRoleTarget(row)}>
                    {row.role === 'admin' ? 'Demote to Member' : 'Promote to Admin'}
                  </button>
                  <button className="link-btn link-btn-danger" onClick={() => setDeleteTarget(row)}>
                    Delete
                  </button>
                </div>
              ),
          },
        ]}
        rows={members}
        emptyMessage="No members yet."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Family Member"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Member'}
            </Button>
          </>
        }
      >
        {serverError && <div className="error-text" style={{ marginBottom: 12 }}>{serverError}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <Input
            label="Full Name"
            value={form.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            error={errors.fullName}
            required
          />
          <Input
            label="Username"
            value={form.username}
            onChange={(e) => update('username', e.target.value)}
            error={errors.username}
            required
          />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            error={errors.password}
            required
          />
          <Input
            label="Confirm Password"
            type="password"
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            error={errors.confirmPassword}
            required
          />
          <Input
            label="Your Admin Password (to confirm)"
            type="password"
            value={form.adminPassword}
            onChange={(e) => update('adminPassword', e.target.value)}
            error={errors.adminPassword}
            required
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!roleTarget}
        title="Change Role"
        message={
          roleTarget
            ? `Are you sure you want to ${roleTarget.role === 'admin' ? 'demote' : 'promote'} ${roleTarget.full_name}?`
            : ''
        }
        confirmLabel="Confirm"
        onConfirm={handleRoleToggle}
        onCancel={() => setRoleTarget(null)}
      />

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Member"
        message={`Are you sure you want to remove ${deleteTarget?.full_name} from the family? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
