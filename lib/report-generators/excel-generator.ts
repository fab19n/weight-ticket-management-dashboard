import ExcelJS from 'exceljs'
import type { FFBMonthlyReportData } from '@/types/reports'

export async function generateFFBExcelReport(data: FFBMonthlyReportData): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()

  workbook.creator = data.generatedBy
  workbook.created = data.generatedAt
  workbook.title = 'FFB Monthly Tonnage Summary'

  // ── SHEET 1: SUMMARY ──────────────────────────────
  const summarySheet = workbook.addWorksheet('Monthly Summary', {
    pageSetup: { paperSize: 9, orientation: 'portrait' }
  })

  summarySheet.columns = [
    { key: 'month', width: 18 },
    { key: 'tripsIn', width: 12 },
    { key: 'tonnageIn', width: 18 },
    { key: 'tripsOut', width: 12 },
    { key: 'tonnageOut', width: 18 },
    { key: 'variance', width: 18 },
    { key: 'variancePct', width: 14 }
  ]

  // Title rows
  summarySheet.mergeCells('A1:G1')
  const titleCell = summarySheet.getCell('A1')
  titleCell.value = data.estateName.toUpperCase()
  titleCell.font = { bold: true, size: 16, color: { argb: 'FF16a34a' } }
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
  summarySheet.getRow(1).height = 30

  summarySheet.mergeCells('A2:G2')
  const subtitleCell = summarySheet.getCell('A2')
  subtitleCell.value = 'MONTHLY FFB TONNAGE SUMMARY REPORT'
  subtitleCell.font = { bold: true, size: 12, color: { argb: 'FF374151' } }
  subtitleCell.alignment = { horizontal: 'center', vertical: 'middle' }
  summarySheet.getRow(2).height = 22

  summarySheet.mergeCells('A3:G3')
  const periodCell = summarySheet.getCell('A3')
  periodCell.value = `Period: ${data.period} | Generated: ${data.generatedAt.toLocaleString('en-MY')}`
  periodCell.font = { size: 10, color: { argb: 'FF6B7280' } }
  periodCell.alignment = { horizontal: 'center' }
  summarySheet.getRow(3).height = 18

  // Empty row
  summarySheet.addRow([])

  // Summary stats
  const summaryTitleRow = summarySheet.addRow(['EXECUTIVE SUMMARY'])
  summaryTitleRow.font = { bold: true, color: { argb: 'FF16a34a' } }
  summarySheet.mergeCells(`A${summaryTitleRow.number}:G${summaryTitleRow.number}`)

  const statsRow1 = summarySheet.addRow([
    'Total Trips IN', data.summary.totalTripsIn,
    '', 'Total Trips OUT', data.summary.totalTripsOut, '', ''
  ])
  statsRow1.font = { bold: true }

  const statsRow2 = summarySheet.addRow([
    'Tonnage IN (MT)', data.summary.totalTonnageIn,
    '', 'Tonnage OUT (MT)', data.summary.totalTonnageOut, '', ''
  ])
  statsRow2.font = { bold: true }
  statsRow2.getCell(2).numFmt = '#,##0.000'
  statsRow2.getCell(5).numFmt = '#,##0.000'

  const statsRow3 = summarySheet.addRow([
    'Net Variance (MT)', data.summary.totalVariance, '', '', '', '', ''
  ])
  statsRow3.font = { bold: true }
  statsRow3.getCell(2).numFmt = '+#,##0.000;-#,##0.000'
  statsRow3.getCell(2).font = {
    bold: true,
    color: { argb: data.summary.totalVariance >= 0 ? 'FF16a34a' : 'FFDC2626' }
  }

  // Empty row
  summarySheet.addRow([])

  // Monthly table header
  const headerRow = summarySheet.addRow([
    'Month',
    'Trips IN',
    'Tonnage IN (MT)',
    'Trips OUT',
    'Tonnage OUT (MT)',
    'Variance (MT)',
    'Variance %'
  ])

  headerRow.height = 20
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF16a34a' }
    }
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 }
    cell.alignment = { horizontal: 'center', vertical: 'middle' }
    cell.border = {
      top: { style: 'thin', color: { argb: 'FF059669' } },
      bottom: { style: 'thin', color: { argb: 'FF059669' } }
    }
  })

  // Monthly data rows
  data.monthlyData.forEach((row, index) => {
    const dataRow = summarySheet.addRow([
      row.monthName,
      row.tripsIn,
      row.tonnageIn,
      row.tripsOut,
      row.tonnageOut,
      row.variance,
      row.variancePercentage / 100
    ])

    // Alternating row colors
    if (index % 2 === 0) {
      dataRow.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF9FAFB' }
        }
      })
    }

    // Number formats
    dataRow.getCell(3).numFmt = '#,##0.000'
    dataRow.getCell(5).numFmt = '#,##0.000'
    dataRow.getCell(6).numFmt = '+#,##0.000;-#,##0.000'
    dataRow.getCell(7).numFmt = '+0.00%;-0.00%'

    // Color variance
    const varianceCell = dataRow.getCell(6)
    varianceCell.font = {
      color: { argb: row.variance >= 0 ? 'FF16a34a' : 'FFDC2626' },
      bold: true
    }

    const variancePctCell = dataRow.getCell(7)
    variancePctCell.font = {
      color: { argb: row.variancePercentage >= 0 ? 'FF16a34a' : 'FFDC2626' },
      bold: true
    }

    dataRow.alignment = { horizontal: 'center' }
    dataRow.getCell(1).alignment = { horizontal: 'left' }
  })

  // Totals row
  const totalRow = summarySheet.addRow([
    'TOTAL',
    data.summary.totalTripsIn,
    data.summary.totalTonnageIn,
    data.summary.totalTripsOut,
    data.summary.totalTonnageOut,
    data.summary.totalVariance,
    data.summary.totalTonnageIn > 0
      ? data.summary.totalVariance / data.summary.totalTonnageIn
      : 0
  ])

  totalRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1F2937' }
    }
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    cell.alignment = { horizontal: 'center' }
  })

  totalRow.getCell(1).alignment = { horizontal: 'left' }
  totalRow.getCell(3).numFmt = '#,##0.000'
  totalRow.getCell(5).numFmt = '#,##0.000'
  totalRow.getCell(6).numFmt = '+#,##0.000;-#,##0.000'
  totalRow.getCell(7).numFmt = '+0.00%;-0.00%'

  // ── SHEET 2: DAILY RAW DATA ───────────────────────
  const dailySheet = workbook.addWorksheet('Daily Raw Data', {
    pageSetup: { paperSize: 9, orientation: 'portrait' }
  })

  dailySheet.columns = [
    { header: 'Date', key: 'date', width: 16 },
    { header: 'Trips IN', key: 'tripsIn', width: 12 },
    { header: 'Tonnage IN (MT)', key: 'tonnageIn', width: 18 },
    { header: 'Trips OUT', key: 'tripsOut', width: 12 },
    { header: 'Tonnage OUT (MT)', key: 'tonnageOut', width: 18 },
    { header: 'Variance (MT)', key: 'variance', width: 16 }
  ]

  // Daily header styling
  const dailyHeaderRow = dailySheet.getRow(1)
  dailyHeaderRow.height = 20
  dailyHeaderRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1D4ED8' }
    }
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 }
    cell.alignment = { horizontal: 'center', vertical: 'middle' }
  })

  // Daily data
  data.dailyData.forEach((row, index) => {
    const dataRow = dailySheet.addRow([
      row.date,
      row.tripsIn,
      row.tonnageIn,
      row.tripsOut,
      row.tonnageOut,
      row.variance
    ])

    if (index % 2 === 0) {
      dataRow.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF0F9FF' }
        }
      })
    }

    dataRow.getCell(3).numFmt = '#,##0.000'
    dataRow.getCell(5).numFmt = '#,##0.000'
    dataRow.getCell(6).numFmt = '+#,##0.000;-#,##0.000'
    dataRow.getCell(6).font = {
      color: { argb: row.variance >= 0 ? 'FF16a34a' : 'FFDC2626' }
    }
    dataRow.alignment = { horizontal: 'center' }
    dataRow.getCell(1).alignment = { horizontal: 'left' }
  })

  // Daily totals
  const dailyTotalRow = dailySheet.addRow([
    'TOTAL',
    data.summary.totalTripsIn,
    data.summary.totalTonnageIn,
    data.summary.totalTripsOut,
    data.summary.totalTonnageOut,
    data.summary.totalVariance
  ])

  dailyTotalRow.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F2937' } }
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    cell.alignment = { horizontal: 'center' }
  })

  dailyTotalRow.getCell(1).alignment = { horizontal: 'left' }
  dailyTotalRow.getCell(3).numFmt = '#,##0.000'
  dailyTotalRow.getCell(5).numFmt = '#,##0.000'
  dailyTotalRow.getCell(6).numFmt = '+#,##0.000;-#,##0.000'

  // Write to buffer
  const buffer = await workbook.xlsx.writeBuffer()
  return Buffer.from(buffer)
}