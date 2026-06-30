import './CategoryCard.css'

export default function CategoryCard({ name, onEdit, onDelete }) {
  return (
    <div className="category-card">
      <span className="category-name">{name}</span>
      <div className="category-actions">
        <button className="link-btn" onClick={onEdit}>
          Edit
        </button>
        <button className="link-btn link-btn-danger" onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  )
}
