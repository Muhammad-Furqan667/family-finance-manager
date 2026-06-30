import { formatDate, formatCurrency } from '../utils/dateFilters'
import './TransactionCard.css'

export default function TransactionCard({ transaction, categoryName, canEdit, onEdit, onDelete }) {
  const isIncome = transaction.type === 'income'

  return (
    <div className="transaction-card">
      <div className="transaction-card-main">
        <div className={`transaction-dot ${isIncome ? 'dot-income' : 'dot-expense'}`} />
        <div>
          <div className="transaction-title">{transaction.title}</div>
          <div className="transaction-meta text-muted">
            {categoryName || 'Uncategorized'} &middot; {formatDate(transaction.transaction_date)}
            {transaction.profiles?.full_name && <> &middot; {transaction.profiles.full_name}</>}
          </div>
          {transaction.notes && <div className="transaction-notes text-muted">{transaction.notes}</div>}
        </div>
      </div>
      <div className="transaction-card-right">
        <span className={isIncome ? 'text-income' : 'text-expense'}>
          {isIncome ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </span>
        {canEdit && (
          <div className="transaction-actions">
            <button className="link-btn" onClick={() => onEdit(transaction)}>
              Edit
            </button>
            <button className="link-btn link-btn-danger" onClick={() => onDelete(transaction)}>
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
