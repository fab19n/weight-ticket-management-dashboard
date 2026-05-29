import type { DateRange } from '@/lib/date-utils'

export type { DateRange }

export interface DashboardFilters {
  dateRange: DateRange
  estateId?: string
  productIds?: string[]
}

// ── DATA SHAPES ───────────────────────────────────────────────────────────────

export interface FFBTonnageData {
  year: number
  month: number
  monthName: string
  totalTonnage: number
  tripCount: number
}

export interface TripData {
  totalTrips: number
  totalTonnage: number
}

export interface ProductTonnageData {
  productId: string
  productName: string
  productType: string
  totalTonnage: number
  tripCount: number
  avgTonnagePerTrip: number
}

export interface VarianceData {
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

export interface DashboardData {
  ffbTonnage: FFBTonnageData[]
  tripsIn: TripData
  tripsOut: TripData
  tonnageByProduct: ProductTonnageData[]
  ffbTonnageIn: FFBTonnageData[]
  ffbTonnageOut: FFBTonnageData[]
  varianceAnalysis: VarianceData[]
}

export interface Product {
  id: string
  code: string
  name: string
}

export interface Estate {
  id: string
  name: string | null
}

// ── MULTI-TENANT ──────────────────────────────────────────────────────────────

/**
 * Consolidated FFB KPIs shown at the top of the "All Estates" view.
 * Summed across all databases; charts below break these down by estate.
 */
export interface ConsolidatedSummary {
  totalTripsIn: number
  totalTripsOut: number
  totalTonnageIn: number
  totalTonnageOut: number
  /** totalTonnageOut - totalTonnageIn */
  variance: number
  /** totalTonnageIn - totalTonnageOut */
  netMovement: number
}

export interface EstateDashboardData {
  estateId: string
  displayName: string
  data: DashboardData
}

// ── API RESPONSE DISCRIMINATED UNION ─────────────────────────────────────────

export type DashboardApiResponse =
  | {
      success: true
      mode: 'single'
      estateId: string
      data: DashboardData
    }
  | {
      success: true
      mode: 'all'
      consolidated: ConsolidatedSummary
      byEstate: EstateDashboardData[]
    }
  | {
      success: false
      error: string
    }