export interface DateRange {
  startDate: Date
  endDate: Date
}

export function getFiveMonthRange(): DateRange {
  const now = new Date()
  const startDate = new Date(now.getFullYear(), now.getMonth() - 4, 1)
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  endDate.setHours(23, 59, 59, 999)
  return { startDate, endDate }
}