import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../supabase/client'
import { getCurrentProfile, loginWithUsername, logout as logoutService } from '../services/authService'

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(async () => {
    const p = await getCurrentProfile()
    setProfile(p)
    return p
  }, [])

  useEffect(() => {
    let mounted = true

    async function init() {
      setLoading(true)
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (session) {
        await loadProfile()
      }
      if (mounted) setLoading(false)
    }
    init()

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        await loadProfile()
      } else {
        setProfile(null)
      }
    })

    return () => {
      mounted = false
      listener?.subscription?.unsubscribe()
    }
  }, [loadProfile])

  async function login(username, password) {
    await loginWithUsername({ username, password })
    const p = await loadProfile()
    return p
  }

  async function logout() {
    await logoutService()
    setProfile(null)
  }

  const value = {
    profile,
    loading,
    isAdmin: profile?.role === 'admin',
    login,
    logout,
    refreshProfile: loadProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (ctx === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
