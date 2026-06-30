import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from './LoadingSpinner'

export default function RoleProtectedRoute({ children, allow = ['admin'] }) {
  const { profile, loading, isAdmin } = useAuth()

  if (loading) return <LoadingSpinner label="Checking permissions..." />
  if (!profile) return <Navigate to="/login" replace />

  const role = isAdmin ? 'admin' : 'member'
  if (!allow.includes(role)) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
