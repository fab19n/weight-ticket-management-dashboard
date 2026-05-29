import { NextRequest, NextResponse } from 'next/server'
import type { ReportFilters } from '@/types/reports'
import { getTenantByEstateId } from '@/lib/tenants'
import { getTenantConnection } from '@/lib/db'
import {
  getInternalReceivingByDate, getBlackBunchesReport, getReceivingByField,
  getProductInSummary, getProductOutSummary, getSundayCropByField,
  getMonthlyDispatch, getExternalWeight, getMonthlyCropReport, getSundayCropSummary,
} from '@/lib/report-queries'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ report: string }> }
) {
  try {
    const { report }     = await context.params
    const searchParams   = request.nextUrl.searchParams
    const startDateParam = searchParams.get('startDate')
    const endDateParam   = searchParams.get('endDate')
    const estateId       = searchParams.get('estateId')
    const estateName     = searchParams.get('estateName') || 'All Estates'

    if (!estateId) {
      return NextResponse.json({ success: false, error: 'estateId is required' }, { status: 400 })
    }

    const tenant = getTenantByEstateId(estateId)
    const conn   = await getTenantConnection(tenant)

    const now = new Date()
    const filters: ReportFilters = {
      startDate:   startDateParam ? new Date(startDateParam) : new Date(now.getFullYear(), now.getMonth(), 1),
      endDate:     endDateParam   ? new Date(endDateParam)   : new Date(now.getFullYear(), now.getMonth() + 1, 0),
      estateId,
      estateName,
    }

    let data: unknown

    switch (report) {
      case 'internal-receiving':   data = await getInternalReceivingByDate(conn, filters); break
      case 'black-bunches':        data = await getBlackBunchesReport(conn, filters);      break
      case 'receiving-by-field':   data = await getReceivingByField(conn, filters);        break
      case 'product-in-summary':   data = await getProductInSummary(conn, filters);        break
      case 'product-out-summary':  data = await getProductOutSummary(conn, filters);       break
      case 'sunday-crop-by-field': data = await getSundayCropByField(conn, filters);       break
      case 'dispatch':             data = await getMonthlyDispatch(conn, filters);         break
      case 'external-weight':      data = await getExternalWeight(conn, filters);          break
      case 'crop-report':          data = await getMonthlyCropReport(conn, filters);       break
      case 'sunday-crop-summary':  data = await getSundayCropSummary(conn, filters);       break
      default:
        return NextResponse.json({ success: false, error: 'Unknown report' }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      data,
      filters: {
        estateName,
        dateFrom:  filters.startDate.toLocaleDateString('en-MY'),
        dateTo:    filters.endDate.toLocaleDateString('en-MY'),
        printDate: new Date().toLocaleDateString('en-MY'),
      },
    })
  } catch (error) {
    console.error('Data fetch error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
