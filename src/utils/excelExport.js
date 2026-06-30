import * as XLSX from 'xlsx'

export function exportTransactionsToExcel(transactions, fileName = 'transactions.xlsx') {
  const rows = transactions.map((t) => ({
    Date: t.transaction_date,
    Type: t.type === 'income' ? 'Income' : 'Expense',
    Category: t.categoryName || '',
    Title: t.title,
    Amount: Number(t.amount),
    Notes: t.notes || '',
    'Created By': t.profiles?.full_name || t.createdByName || '',
  }))

  const worksheet = XLSX.utils.json_to_sheet(rows)
  worksheet['!cols'] = [
    { wch: 12 },
    { wch: 10 },
    { wch: 18 },
    { wch: 24 },
    { wch: 12 },
    { wch: 30 },
    { wch: 18 },
  ]

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions')
  XLSX.writeFile(workbook, fileName)
}
