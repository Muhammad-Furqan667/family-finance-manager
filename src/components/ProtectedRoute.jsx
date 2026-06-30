import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from './LoadingSpinner'

export default function ProtectedRoute({ children }) {
  const { profile, loading } = useAuth()

  if (loading) return <LoadingSpinner label="Checking your session..." />
  if (!profile) return <Navigate to="/login" replace />

  return children
}
