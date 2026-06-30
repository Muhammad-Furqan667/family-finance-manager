import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Sidebar.css'

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/income', label: 'Income' },
  { to: '/expense', label: 'Expense' },
  { to: '/transactions', label: 'Transactions' },
  { to: '/members', label: 'Members', adminOnly: true },
  { to: '/categories', label: 'Categories', adminOnly: true },
  { to: '/profile', label: 'Profile' },
  { to: '/settings', label: 'Settings', adminOnly: true },
]

export default function Sidebar({ isOpen, onClose }) {
  const { isAdmin } = useAuth()

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand">
        <span className="sidebar-brand-mark">FF</span>
        <span className="sidebar-brand-text">Family Finance</span>
      </div>
      <nav className="sidebar-nav">
        {links
          .filter((l) => !l.adminOnly || isAdmin)
          .map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
              onClick={onClose}
            >
              {l.label}
            </NavLink>
          ))}
      </nav>
    </aside>
  )
}
