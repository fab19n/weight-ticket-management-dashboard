import { NextRequest, NextResponse } from 'next/server'
import { format } from 'date-fns'
import type { ReportFilters } from '@/types/reports'
import { getTenantByEstateId } from '@/lib/tenants'
import { getTenantConnection } from '@/lib/db'
import {
  getInternalReceivingByDate, getBlackBunchesReport, getReceivingByField,
  getProductInSummary, getProductOutSummary, getSundayCropByField,
  getMonthlyDispatch, getExternalWeight, getMonthlyCropReport, getSundayCropSummary,
} from '@/lib/report-queries'
import {
  generateInternalReceivingPDF, generateBlackBunchesPDF, generateReceivingByFieldPDF,
  generateProductInSummaryPDF, generateProductOutSummaryPDF, generateSundayCropByFieldPDF,
  generateDispatchPDF, generateExternalWeightPDF, generateCropReportPDF, generateSundayCropSummaryPDF,
} from '@/lib/report-generators/all-reports-pdf'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ report: string }> }
) {
  const { report } = await context.params
  const searchParams = request.nextUrl.searchParams
  const estateId = searchParams.get('estateId')

  if (!estateId) {
    return NextResponse.json(
      { success: false, error: 'estateId is required for report generation' },
      { status: 400 }
    )
  }

  try {
    const tenant = getTenantByEstateId(estateId)
    const conn   = await getTenantConnection(tenant)

    const startDateParam = searchParams.get('startDate')
    const endDateParam   = searchParams.get('endDate')
    const estateName     = searchParams.get('estateName') || tenant.displayName

    const now = new Date()
    const filters: ReportFilters = {
      startDate:   startDateParam ? new Date(startDateParam) : new Date(now.getFullYear(), now.getMonth(), 1),
      endDate:     endDateParam   ? new Date(endDateParam)   : new Date(now.getFullYear(), now.getMonth() + 1, 0),
      estateId,
      estateName,
    }

    let pdfBuffer: Uint8Array
    let filename: string
    const ts = format(new Date(), 'yyyyMMdd_HHmmss')

    switch (report) {
      case 'internal-receiving':   { const rows = await getInternalReceivingByDate(conn, filters); pdfBuffer = await generateInternalReceivingPDF(rows, filters);  filename = `Internal_Receiving_${ts}.pdf`;    break }
      case 'black-bunches':        { const rows = await getBlackBunchesReport(conn, filters);      pdfBuffer = await generateBlackBunchesPDF(rows, filters);       filename = `Black_Bunches_${ts}.pdf`;         break }
      case 'receiving-by-field':   { const rows = await getReceivingByField(conn, filters);        pdfBuffer = await generateReceivingByFieldPDF(rows, filters);   filename = `Receiving_By_Field_${ts}.pdf`;    break }
      case 'product-in-summary':   { const rows = await getProductInSummary(conn, filters);        pdfBuffer = await generateProductInSummaryPDF(rows, filters);   filename = `Product_In_Summary_${ts}.pdf`;    break }
      case 'product-out-summary':  { const rows = await getProductOutSummary(conn, filters);       pdfBuffer = await generateProductOutSummaryPDF(rows, filters);  filename = `Product_Out_Summary_${ts}.pdf`;   break }
      case 'sunday-crop-by-field': { const rows = await getSundayCropByField(conn, filters);       pdfBuffer = await generateSundayCropByFieldPDF(rows, filters);  filename = `Sunday_Crop_By_Field_${ts}.pdf`;  break }
      case 'dispatch':             { const rows = await getMonthlyDispatch(conn, filters);         pdfBuffer = await generateDispatchPDF(rows, filters);           filename = `Monthly_Dispatch_${ts}.pdf`;      break }
      case 'external-weight':      { const rows = await getExternalWeight(conn, filters);          pdfBuffer = await generateExternalWeightPDF(rows, filters);     filename = `External_Weight_${ts}.pdf`;       break }
      case 'crop-report':          { const rows = await getMonthlyCropReport(conn, filters);       pdfBuffer = await generateCropReportPDF(rows, filters);         filename = `Monthly_Crop_Report_${ts}.pdf`;   break }
      case 'sunday-crop-summary':  { const rows = await getSundayCropSummary(conn, filters);       pdfBuffer = await generateSundayCropSummaryPDF(rows, filters);  filename = `Sunday_Crop_Summary_${ts}.pdf`;   break }
      default:
        return NextResponse.json({ success: false, error: `Unknown report type: ${report}` }, { status: 400 })
    }

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        'Content-Type':        'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length':      pdfBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('Report generation error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
