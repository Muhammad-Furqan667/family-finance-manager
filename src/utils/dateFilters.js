function toDateOnly(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function isToday(dateStr) {
  const today = toDateOnly(new Date())
  const target = toDateOnly(new Date(dateStr))
  return today.getTime() === target.getTime()
}

export function isThisWeek(dateStr) {
  const now = new Date()
  const target = new Date(dateStr)
  const startOfWeek = new Date(now)
  const day = now.getDay()
  startOfWeek.setDate(now.getDate() - day)
  const start = toDateOnly(startOfWeek)
  const end = toDateOnly(now)
  const t = toDateOnly(target)
  return t >= start && t <= end
}

export function isThisMonth(dateStr) {
  const now = new Date()
  const target = new Date(dateStr)
  return (
    now.getFullYear() === target.getFullYear() && now.getMonth() === target.getMonth()
  )
}

export function isInCustomRange(dateStr, startStr, endStr) {
  const target = toDateOnly(new Date(dateStr))
  if (startStr) {
    const start = toDateOnly(new Date(startStr))
    if (target < start) return false
  }
  if (endStr) {
    const end = toDateOnly(new Date(endStr))
    if (target > end) return false
  }
  return true
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export function formatCurrency(amount) {
  const num = Number(amount) || 0
  return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
