export function validateRequired(value, fieldName) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return `${fieldName} is required.`
  }
  return null
}

export function validateUsername(username) {
  if (!username || username.trim() === '') return 'Username is required.'
  if (username.length < 3) return 'Username must be at least 3 characters.'
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return 'Username can only contain letters, numbers, and underscores.'
  }
  return null
}

export function validatePassword(password) {
  if (!password) return 'Password is required.'
  if (password.length < 6) return 'Password must be at least 6 characters.'
  return null
}

export function validateConfirmPassword(password, confirmPassword) {
  if (password !== confirmPassword) return 'Passwords do not match.'
  return null
}

export function validateAmount(amount) {
  const num = Number(amount)
  if (amount === '' || amount === null || amount === undefined) {
    return 'Amount is required.'
  }
  if (Number.isNaN(num)) return 'Amount must be a valid number.'
  if (num <= 0) return 'Amount must be greater than zero.'
  return null
}

export function validateDate(dateStr) {
  if (!dateStr) return 'Date is required.'
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return 'Please enter a valid date.'
  return null
}
