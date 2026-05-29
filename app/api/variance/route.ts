import { NextRequest, NextResponse } from 'next/server'
import { getVarianceAnalysis } from '@/lib/dashboard-queries'
import { getTenantByEstateId } from '@/lib/tenants'
import { getTenantConnection } from '@/lib/db'
import { getFiveMonthRange } from '@/lib/date-utils'

export async function GET(request: NextRequest) {
  try {
    const searchParams   = request.nextUrl.searchParams
    const startDateParam = searchParams.get('startDate')
    const endDateParam   = searchParams.get('endDate')
    const estateId       = searchParams.get('estateId')

    if (!estateId) {
      return NextResponse.json({ success: false, error: 'estateId is required' }, { status: 400 })
    }

    const dateRange = startDateParam && endDateParam
      ? { startDate: new Date(startDateParam), endDate: new Date(endDateParam) }
      : getFiveMonthRange()

    const tenant = getTenantByEstateId(estateId)
    const conn   = await getTenantConnection(tenant)
    const data   = await getVarianceAnalysis(conn, { dateRange, estateId })

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Variance API error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
