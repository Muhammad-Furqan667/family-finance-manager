import './DashboardCard.css'

export default function DashboardCard({ title, value, tone = 'default', icon }) {
  return (
    <div className={`dashboard-card tone-${tone}`}>
      {icon && <div className="dashboard-card-icon">{icon}</div>}
      <div>
        <div className="dashboard-card-title">{title}</div>
        <div className="dashboard-card-value">{value}</div>
      </div>
    </div>
  )
}
