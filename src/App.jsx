import { Routes, Route } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AppLayout from './layouts/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import RoleProtectedRoute from './components/RoleProtectedRoute'
import LoadingSpinner from './components/LoadingSpinner'

import Splash from './pages/Splash'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Income from './pages/Income'
import Expense from './pages/Expense'
import Transactions from './pages/Transactions'
import Members from './pages/Members'
import Categories from './pages/Categories'
import Profile from './pages/Profile'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'

function Protected({ children, adminOnly = false }) {
  if (adminOnly) {
    return (
      <ProtectedRoute>
        <RoleProtectedRoute allow={['admin']}>
          <AppLayout>{children}</AppLayout>
        </RoleProtectedRoute>
      </ProtectedRoute>
    )
  }
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  )
}

export default function App() {
  const { loading } = useAuth()

  if (loading) {
    return <LoadingSpinner label="Loading Family Finance Manager..." />
  }

  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/income" element={<Protected><Income /></Protected>} />
      <Route path="/expense" element={<Protected><Expense /></Protected>} />
      <Route path="/transactions" element={<Protected><Transactions /></Protected>} />
      <Route path="/members" element={<Protected adminOnly><Members /></Protected>} />
      <Route path="/categories" element={<Protected adminOnly><Categories /></Protected>} />
      <Route path="/profile" element={<Protected><Profile /></Protected>} />
      <Route path="/settings" element={<Protected adminOnly><Settings /></Protected>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
