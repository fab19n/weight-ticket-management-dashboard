import { NextRequest, NextResponse } from 'next/server'
import { getTenants, getTenantByEstateId } from '@/lib/tenants'
import { getTenantConnection, type TenantConnection } from '@/lib/db'
import {
  getTotalFFBTonnage,
  getTotalTripsIn,
  getTotalTripsOut,
  getTonnageByProduct,
  getFFBTonnageIn,
  getFFBTonnageOut,
  getVarianceAnalysis,
  type DashboardFilters,
} from '@/lib/dashboard-queries'
import { getFiveMonthRange } from '@/lib/date-utils'
import type { DashboardData } from '@/types/dashboard'

async function fetchEstateData(conn: TenantConnection, filters: DashboardFilters): Promise<DashboardData> {
  const [
    ffbTonnage, tripsIn, tripsOut,
    tonnageByProduct, ffbTonnageIn, ffbTonnageOut, varianceAnalysis,
  ] = await Promise.all([
    getTotalFFBTonnage(conn, filters),
    getTotalTripsIn(conn, filters),
    getTotalTripsOut(conn, filters),
    getTonnageByProduct(conn, filters),
    getFFBTonnageIn(conn, filters),
    getFFBTonnageOut(conn, filters),
    getVarianceAnalysis(conn, filters),
  ])
  return { ffbTonnage, tripsIn, tripsOut, tonnageByProduct, ffbTonnageIn, ffbTonnageOut, varianceAnalysis }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDateParam = searchParams.get('startDate')
    const endDateParam   = searchParams.get('endDate')
    const estateId       = searchParams.get('estateId') || undefined
    const productIds     = searchParams.get('productIds')?.split(',') || undefined

    const dateRange = startDateParam && endDateParam
      ? { startDate: new Date(startDateParam), endDate: new Date(endDateParam) }
      : getFiveMonthRange()

    // ── SINGLE ESTATE ────────────────────────────────────────────────────────
    if (estateId) {
      const tenant  = getTenantByEstateId(estateId)
      const conn    = await getTenantConnection(tenant)
      const filters: DashboardFilters = { dateRange, estateId, productIds }
      const data    = await fetchEstateData(conn, filters)
      return NextResponse.json({ success: true, mode: 'single', estateId, data })
    }

    // ── ALL ESTATES ──────────────────────────────────────────────────────────
    const byEstate = await Promise.all(
      getTenants().map(async (tenant) => {
        const conn    = await getTenantConnection(tenant)
        const filters: DashboardFilters = { dateRange, estateId: tenant.estateId, productIds }
        const data    = await fetchEstateData(conn, filters)
        return { estateId: tenant.estateId, displayName: tenant.displayName, data }
      })
    )

    const totalTonnageIn  = byEstate.reduce((s, e) => s + e.data.tripsIn.totalTonnage,  0)
    const totalTonnageOut = byEstate.reduce((s, e) => s + e.data.tripsOut.totalTonnage, 0)

    const consolidated = {
      totalTripsIn:   byEstate.reduce((s, e) => s + e.data.tripsIn.totalTrips,  0),
      totalTripsOut:  byEstate.reduce((s, e) => s + e.data.tripsOut.totalTrips, 0),
      totalTonnageIn,
      totalTonnageOut,
      variance:    totalTonnageOut - totalTonnageIn,
      netMovement: totalTonnageIn  - totalTonnageOut,
    }

    return NextResponse.json({ success: true, mode: 'all', consolidated, byEstate })

  } catch (error) {
    console.error('Dashboard API error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}