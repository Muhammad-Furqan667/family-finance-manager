import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { registerFamily } from '../services/authService'
import Input from '../components/Input'
import Button from '../components/Button'
import {
  validateRequired,
  validateUsername,
  validatePassword,
  validateConfirmPassword,
} from '../utils/validation'
import './Auth.css'

export default function Register() {
  const { refreshProfile } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    familyName: '',
    fullName: '',
    username: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function validate() {
    const errs = {}
    const familyErr = validateRequired(form.familyName, 'Family/Home name')
    if (familyErr) errs.familyName = familyErr

    const nameErr = validateRequired(form.fullName, 'Full name')
    if (nameErr) errs.fullName = nameErr

    const userErr = validateUsername(form.username)
    if (userErr) errs.username = userErr

    const passErr = validatePassword(form.password)
    if (passErr) errs.password = passErr

    const confirmErr = validateConfirmPassword(form.password, form.confirmPassword)
    if (confirmErr) errs.confirmPassword = confirmErr

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')
    if (!validate()) return

    try {
      setSubmitting(true)
      await registerFamily({
        familyName: form.familyName.trim(),
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        password: form.password,
      })
      await refreshProfile()
      navigate('/dashboard')
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create your family workspace</h1>
        <p className="auth-subtitle text-muted">
          This sets you up as the Admin of a brand new, private family workspace.
        </p>

        {serverError && <div className="auth-alert">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <Input
            label="Family/Home Name"
            name="familyName"
            value={form.familyName}
            onChange={(e) => update('familyName', e.target.value)}
            error={errors.familyName}
            placeholder="e.g. Ahmed Family"
            required
          />
          <Input
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            error={errors.fullName}
            placeholder="e.g. Ahmed"
            required
          />
          <Input
            label="Username"
            name="username"
            value={form.username}
            onChange={(e) => update('username', e.target.value)}
            error={errors.username}
            placeholder="e.g. ahmed123"
            required
            autoComplete="username"
          />
          <Input
            label="Password"
            type="password"
            name="password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            error={errors.password}
            required
            autoComplete="new-password"
          />
          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            error={errors.confirmPassword}
            required
            autoComplete="new-password"
          />
          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? 'Creating your workspace...' : 'Create Family Workspace'}
          </Button>
        </form>

        <p className="auth-footer-text text-muted">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  )
}
