import { Link } from 'react-router-dom'
import './Splash.css'

export default function Splash() {
  return (
    <div className="splash-page">
      <div className="splash-card">
        <div className="splash-mark">FF</div>
        <h1>Family Finance Manager</h1>
        <p className="text-muted">
          A simple, private space for your family to track income and expenses together.
        </p>
        <div className="splash-actions">
          <Link to="/login" className="splash-btn splash-btn-primary">
            Login
          </Link>
          <Link to="/register" className="splash-btn splash-btn-secondary">
            Create a Family
          </Link>
        </div>
      </div>
    </div>
  )
}
