import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabase/client'
import Input from '../components/Input'
import Button from '../components/Button'
import { validateRequired } from '../utils/validation'

export default function Settings() {
  const { profile, refreshProfile } = useAuth()
  const [familyName, setFamilyName] = useState('')
  const [loadedName, setLoadedName] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function loadFamilyName() {
    const { data, error: fetchError } = await supabase
      .from('families')
      .select('name')
      .eq('id', profile.family_id)
      .single()
    if (!fetchError && data) {
      setFamilyName(data.name)
    }
    setLoadedName(true)
  }

  if (!loadedName) {
    loadFamilyName()
  }

  async function handleSave(e) {
    e.preventDefault()
    setMessage('')
    setServerError('')
    const err = validateRequired(familyName, 'Family name')
    if (err) {
      setError(err)
      return
    }
    setError('')

    try {
      setSubmitting(true)
      const { error: updateError } = await supabase
        .from('families')
        .update({ name: familyName.trim() })
        .eq('id', profile.family_id)
      if (updateError) throw updateError
      setMessage('Family name updated.')
      await refreshProfile()
    } catch (err2) {
      setServerError(err2.message || 'Failed to update family name.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <div className="section-title">
        <h2>Settings</h2>
      </div>

      <div className="dashboard-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--space-sm)', maxWidth: 420 }}>
        <h3>Family Workspace</h3>
        {message && <div className="text-income" style={{ marginBottom: 8 }}>{message}</div>}
        {serverError && <div className="error-text" style={{ marginBottom: 8 }}>{serverError}</div>}
        <form onSubmit={handleSave} noValidate>
          <Input
            label="Family/Home Name"
            value={familyName}
            onChange={(e) => setFamilyName(e.target.value)}
            error={error}
            required
          />
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </div>
    </div>
  )
}
