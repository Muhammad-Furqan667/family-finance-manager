import './Filter.css'

const datePresets = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'custom', label: 'Custom Date' },
]

export default function Filter({
  datePreset,
  onDatePresetChange,
  customStart,
  customEnd,
  onCustomStartChange,
  onCustomEndChange,
  typeFilter,
  onTypeFilterChange,
  showTypeFilter = true,
  memberFilter,
  onMemberFilterChange,
  members = [],
  showMemberFilter = false,
  categoryFilter,
  onCategoryFilterChange,
  categories = [],
  showCategoryFilter = false,
}) {
  return (
    <div className="filter-bar">
      <select value={datePreset} onChange={(e) => onDatePresetChange(e.target.value)}>
        {datePresets.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </select>

      {datePreset === 'custom' && (
        <>
          <input
            type="date"
            value={customStart}
            onChange={(e) => onCustomStartChange(e.target.value)}
          />
          <input type="date" value={customEnd} onChange={(e) => onCustomEndChange(e.target.value)} />
        </>
      )}

      {showTypeFilter && (
        <select value={typeFilter} onChange={(e) => onTypeFilterChange(e.target.value)}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      )}

      {showMemberFilter && (
        <select value={memberFilter} onChange={(e) => onMemberFilterChange(e.target.value)}>
          <option value="all">All Members</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.full_name}
            </option>
          ))}
        </select>
      )}

      {showCategoryFilter && (
        <select value={categoryFilter} onChange={(e) => onCategoryFilterChange(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      )}
    </div>
  )
}
