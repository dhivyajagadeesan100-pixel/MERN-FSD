export const formatDate = (value) => (value ? new Date(value).toLocaleString() : '-')
export const formatAmount = (value) => Number(value).toLocaleString('en-IN')
