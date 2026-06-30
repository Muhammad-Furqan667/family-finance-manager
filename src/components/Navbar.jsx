import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

export default function Navbar({ onMenuClick }) {
  const { profile, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <button className="navbar-menu-btn" onClick={onMenuClick} aria-label="Toggle menu">
        &#9776;
      </button>
      <div className="navbar-spacer" />
      <div className="navbar-user">
        <div className="navbar-user-info">
          <span className="navbar-user-name">{profile?.full_name}</span>
          <span className={`badge ${isAdmin ? 'badge-admin' : 'badge-member'}`}>
            {isAdmin ? 'Admin' : 'Member'}
          </span>
        </div>
        <button className="navbar-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  )
}
