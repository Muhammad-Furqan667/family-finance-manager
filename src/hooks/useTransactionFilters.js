import { useMemo, useState } from 'react'
import { isToday, isThisWeek, isThisMonth, isInCustomRange } from '../utils/dateFilters'

export function useTransactionFilters(transactions, categoryNameById, options = {}) {
  const { defaultType = 'all' } = options

  const [search, setSearch] = useState('')
  const [datePreset, setDatePreset] = useState('all')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [typeFilter, setTypeFilter] = useState(defaultType)
  const [memberFilter, setMemberFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [page, setPage] = useState(1)
  const pageSize = 10

  const filtered = useMemo(() => {
    let result = transactions

    if (defaultType !== 'all') {
      result = result.filter((t) => t.type === defaultType)
    } else if (typeFilter !== 'all') {
      result = result.filter((t) => t.type === typeFilter)
    }

    if (datePreset === 'today') result = result.filter((t) => isToday(t.transaction_date))
    else if (datePreset === 'week') result = result.filter((t) => isThisWeek(t.transaction_date))
    else if (datePreset === 'month') result = result.filter((t) => isThisMonth(t.transaction_date))
    else if (datePreset === 'custom' && (customStart || customEnd)) {
      result = result.filter((t) => isInCustomRange(t.transaction_date, customStart, customEnd))
    }

    if (memberFilter !== 'all') {
      result = result.filter((t) => t.user_id === memberFilter)
    }

    if (categoryFilter !== 'all') {
      result = result.filter((t) => t.category_id === categoryFilter)
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      result = result.filter((t) => {
        const categoryName = (categoryNameById[t.category_id] || '').toLowerCase()
        const memberName = (t.profiles?.full_name || '').toLowerCase()
        return (
          t.title?.toLowerCase().includes(q) ||
          categoryName.includes(q) ||
          memberName.includes(q) ||
          String(t.amount).includes(q) ||
          t.transaction_date?.includes(q)
        )
      })
    }

    return result
  }, [
    transactions,
    typeFilter,
    defaultType,
    datePreset,
    customStart,
    customEnd,
    memberFilter,
    categoryFilter,
    search,
    categoryNameById,
  ])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize)

  return {
    search,
    setSearch: (v) => {
      setSearch(v)
      setPage(1)
    },
    datePreset,
    setDatePreset: (v) => {
      setDatePreset(v)
      setPage(1)
    },
    customStart,
    setCustomStart,
    customEnd,
    setCustomEnd,
    typeFilter,
    setTypeFilter: (v) => {
      setTypeFilter(v)
      setPage(1)
    },
    memberFilter,
    setMemberFilter: (v) => {
      setMemberFilter(v)
      setPage(1)
    },
    categoryFilter,
    setCategoryFilter: (v) => {
      setCategoryFilter(v)
      setPage(1)
    },
    page,
    setPage,
    totalPages,
    filtered,
    paginated,
  }
}
