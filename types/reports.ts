export interface ReportFilters {
  startDate: Date
  endDate: Date
  estateId?: string
  estateName?: string
  productIds?: string[]
}

export interface FFBMonthlyReportData {
  estateName: string
  period: string
  generatedAt: Date
  generatedBy: string
  summary: {
    totalTonnageIn: number
    totalTonnageOut: number
    totalVariance: number
    totalTripsIn: number
    totalTripsOut: number
  }
  monthlyData: MonthlyRow[]
  dailyData: DailyRow[]
}

export interface MonthlyRow {
  year: number
  month: number
  monthName: string
  tonnageIn: number
  tonnageOut: number
  variance: number
  variancePercentage: number
  tripsIn: number
  tripsOut: number
}

export interface DailyRow {
  date: string
  tonnageIn: number
  tonnageOut: number
  variance: number
  tripsIn: number
  tripsOut: number
}

export const COMPANY_NAME = 'IRGA DIGITAL SDN BHD'

// ── SHARED ──────────────────────────────────────────
export interface ReportFilters {
  startDate: Date
  endDate: Date
  estateId?: string
  estateName?: string
}

export interface ReportMeta {
  companyName: string
  estateName: string
  dateFrom: string
  dateTo: string
  printDate: string
}

// ── ROW TYPES ────────────────────────────────────────
export interface InternalReceivingRow {
  date: string
  ticketNo: string
  lorryNo: string
  grossWeight: number
  timeIn: string
  tareWeight: number
  timeOut: string
  netWeight: number
  block: string
  bunches: number
  remarks: string
}

export interface BlackBunchesRow {
  date: string
  ticketNo: string
  timeIn: string
  timeOut: string
  netWeight: number
  blackBunches: number
  noBlackBunches: number
  bunches: number
  remarks: string
}

export interface ReceivingByFieldRow {
  date: string
  ticketNo: string
  lorryNo: string
  grossWeight: number
  timeIn: string
  tareWeight: number
  timeOut: string
  netWeight: number
  field: string
  division: string
}

export interface ProductOutRow {
  date: string
  ticketNo: string
  lorryNo: string
  supplier: string
  product: string
  netWeight: number
  doNumber: string
  transporter: string
  timeIn: string
  timeOut: string
}

export interface DispatchRow {
  date: string
  ticketNo: string
  lorryNo: string
  transporter: string
  product: string
  grossWeight: number
  tareWeight: number
  netWeight: number
  doNumber: string
  timeIn: string
  timeOut: string
}

export interface ExternalWeightRow {
  date: string
  ticketNo: string
  lorryNo: string
  supplier: string
  grossWeight: number
  timeIn: string
  tareWeight: number
  timeOut: string
  netWeight: number
}

export interface CropReportRow {
  month: string
  product: string
  tripsIn: number
  tonnageIn: number
  tripsOut: number
  tonnageOut: number
  variance: number
  variancePercentage: number
}

export interface SundayCropRow {
  date: string
  ticketNo: string
  block: string
  division: string
  yop: string
  loader: string
  bunches: number
  netWeight: number
}

export interface SundayCropSummaryRow {
  date: string
  ticketNo: string
  block: string
  division: string
  bunches: number
  netWeight: number
  loader: string
}

// ── FFB MONTHLY (existing) ───────────────────────────
export interface FFBMonthlyReportData {
  estateName: string
  period: string
  generatedAt: Date
  generatedBy: string
  summary: {
    totalTonnageIn: number
    totalTonnageOut: number
    totalVariance: number
    totalTripsIn: number
    totalTripsOut: number
  }
  monthlyData: MonthlyRow[]
  dailyData: DailyRow[]
}

export interface MonthlyRow {
  year: number
  month: number
  monthName: string
  tonnageIn: number
  tonnageOut: number
  variance: number
  variancePercentage: number
  tripsIn: number
  tripsOut: number
}

export interface DailyRow {
  date: string
  tonnageIn: number
  tonnageOut: number
  variance: number
  tripsIn: number
  tripsOut: number
}