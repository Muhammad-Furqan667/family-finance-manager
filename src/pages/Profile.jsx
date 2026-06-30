import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabase/client'
import Input from '../components/Input'
import Button from '../components/Button'
import { validatePassword, validateConfirmPassword } from '../utils/validation'

export default function Profile() {
  const { profile, isAdmin } = useAuth()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handlePasswordChange(e) {
    e.preventDefault()
    setMessage('')
    setServerError('')
    const errs = {}
    const passErr = validatePassword(newPassword)
    if (passErr) errs.newPassword = passErr
    const confirmErr = validateConfirmPassword(newPassword, confirmPassword)
    if (confirmErr) errs.confirmPassword = confirmErr
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    try {
      setSubmitting(true)
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error
      setMessage('Your password has been updated.')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setServerError(err.message || 'Failed to update password.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <div className="section-title">
        <h2>Profile</h2>
      </div>

      <div className="grid grid-2">
        <div className="dashboard-card" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--space-sm)' }}>
          <h3>Account Details</h3>
          <p><strong>Full Name:</strong> {profile?.full_name}</p>
          <p><strong>Username:</strong> {profile?.username}</p>
          <p><strong>Role:</strong> {isAdmin ? 'Admin' : 'Member'}</p>
        </div>

        <div className="dashboard-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--space-sm)' }}>
          <h3>Change Password</h3>
          {message && <div className="text-income" style={{ marginBottom: 8 }}>{message}</div>}
          {serverError && <div className="error-text" style={{ marginBottom: 8 }}>{serverError}</div>}
          <form onSubmit={handlePasswordChange} noValidate>
            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              error={errors.newPassword}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              required
            />
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Updating...' : 'Update Password'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
