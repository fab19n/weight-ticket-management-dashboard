import puppeteer from 'puppeteer'
import { getSharedStyles, getLetterhead, getReportInfo, getFooter, COMPANY_NAME } from './pdf-template'
import type {
  ReportFilters,
  InternalReceivingRow,
  BlackBunchesRow,
  ReceivingByFieldRow,
  ProductOutRow,
  DispatchRow,
  ExternalWeightRow,
  CropReportRow,
  SundayCropRow,
  SundayCropSummaryRow
} from '@/types/reports'

function fmt(n: number) {
  return n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

async function renderPDF(html: string): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  })
  try {
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'domcontentloaded' })
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '15mm', bottom: '20mm', left: '10mm', right: '10mm' },
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: `
        <div style="width:100%;font-size:7px;color:#999;padding:0 10mm;
          display:flex;justify-content:space-between;">
          <span>${COMPANY_NAME}</span>
          <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
        </div>`
    })
    return Buffer.from(pdf)
  } finally {
    await browser.close()
  }
}

// ── 1. INTERNAL RECEIVING BY DATE ───────────────────
export async function generateInternalReceivingPDF(
  rows: InternalReceivingRow[],
  filters: ReportFilters
): Promise<Buffer> {
  const meta = {
    estateName: filters.estateName || 'All Estates',
    dateFrom: filters.startDate.toLocaleDateString('en-MY'),
    dateTo: filters.endDate.toLocaleDateString('en-MY'),
    printDate: new Date().toLocaleDateString('en-MY')
  }

  const totalNetWeight = rows.reduce((s, r) => s + r.netWeight, 0)
  const totalBunches = rows.reduce((s, r) => s + r.bunches, 0)

  const tableRows = rows.map(r => `
    <tr>
      <td class="text-left">${r.date}</td>
      <td>${r.ticketNo}</td>
      <td>${r.lorryNo}</td>
      <td class="text-right">${fmt(r.grossWeight)}</td>
      <td>${r.timeIn}</td>
      <td class="text-right">${fmt(r.tareWeight)}</td>
      <td>${r.timeOut}</td>
      <td class="text-right">${fmt(r.netWeight)}</td>
      <td>${r.block}</td>
      <td class="text-right">${r.bunches}</td>
      <td>${r.remarks}</td>
    </tr>
  `).join('')

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <style>${getSharedStyles()}</style></head><body>
    ${getLetterhead('Monthly Internal Receiving By Date')}
    ${getReportInfo(meta.estateName, meta.dateFrom, meta.dateTo, meta.printDate)}
    <table>
      <thead><tr>
        <th>Date</th><th>Ticket</th><th>No Lorry/Tractor</th>
        <th>Gross Weight</th><th>Time In</th><th>Tare Weight</th>
        <th>Time Out</th><th>Net Weight</th><th>Block</th>
        <th>Bunches</th><th>Remarks</th>
      </tr></thead>
      <tbody>${tableRows}</tbody>
      <tfoot><tr>
        <td colspan="7" class="text-right">TOTAL :</td>
        <td class="text-right">${fmt(totalNetWeight)}</td>
        <td></td>
        <td class="text-right">${totalBunches.toLocaleString()}</td>
        <td></td>
      </tr></tfoot>
    </table>
    </body></html>`

  return renderPDF(html)
}

// ── 2. BLACK BUNCHES REPORT ─────────────────────────
export async function generateBlackBunchesPDF(
  rows: BlackBunchesRow[],
  filters: ReportFilters
): Promise<Buffer> {
  const meta = {
    estateName: filters.estateName || 'All Estates',
    dateFrom: filters.startDate.toLocaleDateString('en-MY'),
    dateTo: filters.endDate.toLocaleDateString('en-MY'),
    printDate: new Date().toLocaleDateString('en-MY')
  }

  const totalNetWeight = rows.reduce((s, r) => s + r.netWeight, 0)
  const totalBlack = rows.reduce((s, r) => s + r.blackBunches, 0)
  const totalBunches = rows.reduce((s, r) => s + r.bunches, 0)

  const tableRows = rows.map(r => `
    <tr>
      <td class="text-left">${r.date}</td>
      <td>${r.ticketNo}</td>
      <td>${r.timeIn}</td>
      <td>${r.timeOut}</td>
      <td class="text-right">${fmt(r.netWeight)}</td>
      <td class="text-right">${fmt(r.blackBunches)}</td>
      <td class="text-right">-</td>
      <td>${r.remarks}</td>
      <td class="text-right">${r.noBlackBunches}</td>
      <td class="text-right">${r.bunches}</td>
    </tr>
  `).join('')

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <style>${getSharedStyles()}</style></head><body>
    ${getLetterhead('Monthly Internal Receiving - Black Bunches')}
    ${getReportInfo(meta.estateName, meta.dateFrom, meta.dateTo, meta.printDate)}
    <table>
      <thead><tr>
        <th>Date</th><th>Ticket No</th><th>Time In</th><th>Time Out</th>
        <th>Net Weight</th><th>Black Bunches</th><th>Weight</th>
        <th>Remarks</th><th>No Black Bunches</th><th>Bunches</th>
      </tr></thead>
      <tbody>${tableRows}</tbody>
      <tfoot><tr>
        <td colspan="4" class="text-right">TOTAL :</td>
        <td class="text-right">${fmt(totalNetWeight)}</td>
        <td class="text-right">${fmt(totalBlack)}</td>
        <td></td><td></td><td></td>
        <td class="text-right">${totalBunches.toLocaleString()}</td>
      </tr></tfoot>
    </table>
    </body></html>`

  return renderPDF(html)
}

// ── 3. RECEIVING BY FIELD ───────────────────────────
export async function generateReceivingByFieldPDF(
  rows: ReceivingByFieldRow[],
  filters: ReportFilters
): Promise<Buffer> {
  const meta = {
    estateName: filters.estateName || 'All Estates',
    dateFrom: filters.startDate.toLocaleDateString('en-MY'),
    dateTo: filters.endDate.toLocaleDateString('en-MY'),
    printDate: new Date().toLocaleDateString('en-MY')
  }

  // Group by field
  const fieldMap = new Map<string, ReceivingByFieldRow[]>()
  rows.forEach(r => {
    if (!fieldMap.has(r.field)) fieldMap.set(r.field, [])
    fieldMap.get(r.field)!.push(r)
  })

  let fieldSections = ''
  let grandTotal = 0
  let grandTrips = 0

  fieldMap.forEach((fieldRows, fieldName) => {
    const fieldTotal = fieldRows.reduce((s, r) => s + r.netWeight, 0)
    grandTotal += fieldTotal
    grandTrips += fieldRows.length

    const tRows = fieldRows.map(r => `
      <tr>
        <td class="text-left">${r.date}</td>
        <td>${r.ticketNo}</td>
        <td>${r.lorryNo}</td>
        <td class="text-right">${fmt(r.grossWeight)}</td>
        <td>${r.timeIn}</td>
        <td class="text-right">${fmt(r.tareWeight)}</td>
        <td>${r.timeOut}</td>
        <td class="text-right">${fmt(r.netWeight)}</td>
      </tr>
    `).join('')

    fieldSections += `
      <div class="field-header">Field : ${fieldName} &nbsp;|&nbsp; Division : ${fieldRows[0]?.division || '-'}</div>
      <table>
        <thead><tr>
          <th>Date</th><th>Ticket No</th><th>Lorry/Tractor</th>
          <th>Gross Weight</th><th>Time In</th><th>Tare Weight</th>
          <th>Time Out</th><th>Net Weight</th>
        </tr></thead>
        <tbody>${tRows}</tbody>
        <tfoot><tr>
          <td colspan="7" class="text-right">Total by Field :</td>
          <td class="text-right">${fmt(fieldTotal)}</td>
        </tr></tfoot>
      </table>
    `
  })

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <style>${getSharedStyles()}</style></head><body>
    ${getLetterhead('Monthly Receiving By Field')}
    ${getReportInfo(meta.estateName, meta.dateFrom, meta.dateTo, meta.printDate)}
    ${fieldSections}
    <div style="margin-top:12px;padding:6px;background:#1a1a1a;color:white;font-weight:bold;
      display:flex;justify-content:space-between;">
      <span>GRAND TOTAL : ${grandTrips} Trips</span>
      <span>${fmt(grandTotal)} MT</span>
    </div>
    </body></html>`

  return renderPDF(html)
}

// ── 4. PRODUCT IN SUMMARY ───────────────────────────
export async function generateProductInSummaryPDF(
  rows: { supplierName: string; productName: string; field: string; noOfLoad: number; bunches: number; blackBunches: number; netWeight: number }[],
  filters: ReportFilters
): Promise<Buffer> {
  const meta = {
    estateName: filters.estateName || 'All Estates',
    dateFrom: filters.startDate.toLocaleDateString('en-MY'),
    dateTo: filters.endDate.toLocaleDateString('en-MY'),
    printDate: new Date().toLocaleDateString('en-MY')
  }

  // Group by supplier → product
  const supplierMap = new Map<string, Map<string, typeof rows>>()
  rows.forEach(r => {
    if (!supplierMap.has(r.supplierName)) supplierMap.set(r.supplierName, new Map())
    const productMap = supplierMap.get(r.supplierName)!
    if (!productMap.has(r.productName)) productMap.set(r.productName, [])
    productMap.get(r.productName)!.push(r)
  })

  let sections = ''
  let grandNetWeight = 0
  let grandLoads = 0

  supplierMap.forEach((productMap, supplierName) => {
    let supplierTotal = 0
    let supplierLoads = 0
    let productSections = ''

    productMap.forEach((productRows, productName) => {
      const pTotal = productRows.reduce((s, r) => s + r.netWeight, 0)
      const pLoads = productRows.reduce((s, r) => s + r.noOfLoad, 0)
      const pBunches = productRows.reduce((s, r) => s + r.bunches, 0)
      const pBlack = productRows.reduce((s, r) => s + r.blackBunches, 0)
      supplierTotal += pTotal
      supplierLoads += pLoads

      const tRows = productRows.map(r => `
        <tr>
          <td class="text-left">${r.field || '-'}</td>
          <td class="text-right">${r.noOfLoad}</td>
          <td class="text-right">${r.bunches.toLocaleString()}</td>
          <td class="text-right">${r.blackBunches.toLocaleString()}</td>
          <td class="text-right">${fmt(r.netWeight)}</td>
        </tr>
      `).join('')

      productSections += `
        <tr style="background:#e5e7eb;font-weight:bold;">
          <td colspan="5" class="text-left">PRODUCT : ${productName}</td>
        </tr>
        ${tRows}
        <tr style="background:#f3f4f6;font-weight:bold;">
          <td class="text-right">Total :</td>
          <td class="text-right">${pLoads}</td>
          <td class="text-right">${pBunches.toLocaleString()}</td>
          <td class="text-right">${pBlack.toLocaleString()}</td>
          <td class="text-right">${fmt(pTotal)}</td>
        </tr>
      `
    })

    grandNetWeight += supplierTotal
    grandLoads += supplierLoads

    sections += `
      <div class="field-header">Supplier : ${supplierName}</div>
      <table>
        <thead><tr>
          <th>Field</th><th>No of Load</th><th>Bunches</th>
          <th>Black Bunches</th><th>Net Weight</th>
        </tr></thead>
        <tbody>${productSections}</tbody>
        <tfoot><tr>
          <td class="text-right">Subtotal :</td>
          <td class="text-right">${supplierLoads}</td>
          <td></td><td></td>
          <td class="text-right">${fmt(supplierTotal)}</td>
        </tr></tfoot>
      </table>
    `
  })

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <style>${getSharedStyles()}</style></head><body>
    ${getLetterhead('Summary by Supplier')}
    ${getReportInfo(meta.estateName, meta.dateFrom, meta.dateTo, meta.printDate, [
      { label: 'Report Date', value: meta.printDate },
      { label: 'Weighing Type', value: 'RECEIVING' }
    ])}
    ${sections}
    <div style="margin-top:12px;padding:6px;background:#1a1a1a;color:white;
      font-weight:bold;display:flex;justify-content:space-between;">
      <span>GRAND TOTAL : ${grandLoads} Loads</span>
      <span>${fmt(grandNetWeight)} MT</span>
    </div>
    </body></html>`

  return renderPDF(html)
}

// ── 5. PRODUCT OUT SUMMARY ──────────────────────────
export async function generateProductOutSummaryPDF(
  rows: ProductOutRow[],
  filters: ReportFilters
): Promise<Buffer> {
  const meta = {
    estateName: filters.estateName || 'All Estates',
    dateFrom: filters.startDate.toLocaleDateString('en-MY'),
    dateTo: filters.endDate.toLocaleDateString('en-MY'),
    printDate: new Date().toLocaleDateString('en-MY')
  }

  const totalNetWeight = rows.reduce((s, r) => s + r.netWeight, 0)

  const tableRows = rows.map(r => `
    <tr>
      <td class="text-left">${r.date}</td>
      <td>${r.ticketNo}</td>
      <td>${r.lorryNo}</td>
      <td class="text-left">${r.supplier}</td>
      <td class="text-left">${r.product}</td>
      <td class="text-right">${fmt(r.netWeight)}</td>
      <td>${r.doNumber}</td>
      <td class="text-left">${r.transporter}</td>
      <td>${r.timeIn}</td>
      <td>${r.timeOut}</td>
    </tr>
  `).join('')

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <style>${getSharedStyles()}</style></head><body>
    ${getLetterhead('Product Out Summary Report')}
    ${getReportInfo(meta.estateName, meta.dateFrom, meta.dateTo, meta.printDate)}
    <table>
      <thead><tr>
        <th>Date</th><th>Ticket No</th><th>Lorry No</th><th>Supplier</th>
        <th>Product</th><th>Net Weight</th><th>DO No</th>
        <th>Transporter</th><th>Time In</th><th>Time Out</th>
      </tr></thead>
      <tbody>${tableRows}</tbody>
      <tfoot><tr>
        <td colspan="5" class="text-right">TOTAL :</td>
        <td class="text-right">${fmt(totalNetWeight)}</td>
        <td colspan="4"></td>
      </tr></tfoot>
    </table>
    </body></html>`

  return renderPDF(html)
}

// ── 6. SUNDAY CROP BY FIELD ─────────────────────────
export async function generateSundayCropByFieldPDF(
  rows: SundayCropRow[],
  filters: ReportFilters
): Promise<Buffer> {
  const meta = {
    estateName: filters.estateName || 'All Estates',
    dateFrom: filters.startDate.toLocaleDateString('en-MY'),
    dateTo: filters.endDate.toLocaleDateString('en-MY'),
    printDate: new Date().toLocaleDateString('en-MY')
  }

  // Group by block/field
  const blockMap = new Map<string, SundayCropRow[]>()
  rows.forEach(r => {
    if (!blockMap.has(r.block)) blockMap.set(r.block, [])
    blockMap.get(r.block)!.push(r)
  })

  let sections = ''
  let grandBunches = 0
  let grandWeight = 0

  blockMap.forEach((blockRows, block) => {
    const bBunches = blockRows.reduce((s, r) => s + r.bunches, 0)
    const bWeight = blockRows.reduce((s, r) => s + r.netWeight, 0)
    grandBunches += bBunches
    grandWeight += bWeight

    const tRows = blockRows.map(r => `
      <tr>
        <td class="text-left">${r.date}</td>
        <td>${r.ticketNo}</td>
        <td>${r.block}</td>
        <td>${r.division}</td>
        <td>${r.yop}</td>
        <td class="text-left">${r.loader}</td>
        <td class="text-right">${r.bunches.toLocaleString()}</td>
        <td class="text-right">${fmt(r.netWeight)}</td>
      </tr>
    `).join('')

    sections += `
      <div class="field-header">Block : ${block}</div>
      <table>
        <thead><tr>
          <th>Date</th><th>Ticket No</th><th>Block</th><th>Division</th>
          <th>YOP</th><th>Loader</th><th>Bunches</th><th>Net Weight</th>
        </tr></thead>
        <tbody>${tRows}</tbody>
        <tfoot><tr>
          <td colspan="6" class="text-right">Total :</td>
          <td class="text-right">${bBunches.toLocaleString()}</td>
          <td class="text-right">${fmt(bWeight)}</td>
        </tr></tfoot>
      </table>
    `
  })

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <style>${getSharedStyles()}</style></head><body>
    ${getLetterhead('Monthly Sunday Crop By Field Report')}
    ${getReportInfo(meta.estateName, meta.dateFrom, meta.dateTo, meta.printDate)}
    ${sections}
    <div style="margin-top:12px;padding:6px;background:#1a1a1a;color:white;
      font-weight:bold;display:flex;justify-content:space-between;">
      <span>GRAND TOTAL Bunches: ${grandBunches.toLocaleString()}</span>
      <span>Net Weight: ${fmt(grandWeight)} MT</span>
    </div>
    </body></html>`

  return renderPDF(html)
}

// ── 7. MONTHLY DISPATCH ─────────────────────────────
export async function generateDispatchPDF(
  rows: DispatchRow[],
  filters: ReportFilters
): Promise<Buffer> {
  const meta = {
    estateName: filters.estateName || 'All Estates',
    dateFrom: filters.startDate.toLocaleDateString('en-MY'),
    dateTo: filters.endDate.toLocaleDateString('en-MY'),
    printDate: new Date().toLocaleDateString('en-MY')
  }

  const totalNet = rows.reduce((s, r) => s + r.netWeight, 0)

  const tableRows = rows.map(r => `
    <tr>
      <td class="text-left">${r.date}</td>
      <td>${r.ticketNo}</td>
      <td>${r.lorryNo}</td>
      <td class="text-left">${r.transporter}</td>
      <td class="text-left">${r.product}</td>
      <td class="text-right">${fmt(r.grossWeight)}</td>
      <td class="text-right">${fmt(r.tareWeight)}</td>
      <td class="text-right">${fmt(r.netWeight)}</td>
      <td>${r.doNumber}</td>
      <td>${r.timeIn}</td>
      <td>${r.timeOut}</td>
    </tr>
  `).join('')

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <style>${getSharedStyles()}</style></head><body>
    ${getLetterhead('Monthly Dispatch Report')}
    ${getReportInfo(meta.estateName, meta.dateFrom, meta.dateTo, meta.printDate)}
    <table>
      <thead><tr>
        <th>Date</th><th>Ticket No</th><th>Lorry No</th><th>Transporter</th>
        <th>Product</th><th>Gross Wt</th><th>Tare Wt</th><th>Net Wt</th>
        <th>DO No</th><th>Time In</th><th>Time Out</th>
      </tr></thead>
      <tbody>${tableRows}</tbody>
      <tfoot><tr>
        <td colspan="7" class="text-right">TOTAL :</td>
        <td class="text-right">${fmt(totalNet)}</td>
        <td colspan="3"></td>
      </tr></tfoot>
    </table>
    </body></html>`

  return renderPDF(html)
}

// ── 8. EXTERNAL WEIGHT ──────────────────────────────
export async function generateExternalWeightPDF(
  rows: ExternalWeightRow[],
  filters: ReportFilters
): Promise<Buffer> {
  const meta = {
    estateName: filters.estateName || 'All Estates',
    dateFrom: filters.startDate.toLocaleDateString('en-MY'),
    dateTo: filters.endDate.toLocaleDateString('en-MY'),
    printDate: new Date().toLocaleDateString('en-MY')
  }

  const totalNet = rows.reduce((s, r) => s + r.netWeight, 0)

  const tableRows = rows.map(r => `
    <tr>
      <td class="text-left">${r.date}</td>
      <td>${r.ticketNo}</td>
      <td>${r.lorryNo}</td>
      <td class="text-left">${r.supplier}</td>
      <td class="text-right">${fmt(r.grossWeight)}</td>
      <td>${r.timeIn}</td>
      <td class="text-right">${fmt(r.tareWeight)}</td>
      <td>${r.timeOut}</td>
      <td class="text-right">${fmt(r.netWeight)}</td>
    </tr>
  `).join('')

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <style>${getSharedStyles()}</style></head><body>
    ${getLetterhead('Monthly External Weight By Field Report')}
    ${getReportInfo(meta.estateName, meta.dateFrom, meta.dateTo, meta.printDate)}
    <table>
      <thead><tr>
        <th>Date</th><th>Ticket No</th><th>Lorry No</th><th>Supplier</th>
        <th>Gross Weight</th><th>Time In</th><th>Tare Weight</th>
        <th>Time Out</th><th>Net Weight</th>
      </tr></thead>
      <tbody>${tableRows}</tbody>
      <tfoot><tr>
        <td colspan="8" class="text-right">TOTAL :</td>
        <td class="text-right">${fmt(totalNet)}</td>
      </tr></tfoot>
    </table>
    </body></html>`

  return renderPDF(html)
}

// ── 9. MONTHLY CROP REPORT ──────────────────────────
export async function generateCropReportPDF(
  rows: CropReportRow[],
  filters: ReportFilters
): Promise<Buffer> {
  const meta = {
    estateName: filters.estateName || 'All Estates',
    dateFrom: filters.startDate.toLocaleDateString('en-MY'),
    dateTo: filters.endDate.toLocaleDateString('en-MY'),
    printDate: new Date().toLocaleDateString('en-MY')
  }

  const totalIn = rows.reduce((s, r) => s + r.tonnageIn, 0)
  const totalOut = rows.reduce((s, r) => s + r.tonnageOut, 0)
  const totalVariance = totalIn - totalOut

  const tableRows = rows.map(r => `
    <tr>
      <td class="text-left">${r.month}</td>
      <td class="text-left">${r.product}</td>
      <td class="text-right">${r.tripsIn}</td>
      <td class="text-right">${fmt(r.tonnageIn)}</td>
      <td class="text-right">${r.tripsOut}</td>
      <td class="text-right">${fmt(r.tonnageOut)}</td>
      <td class="text-right ${r.variance >= 0 ? 'positive' : 'negative'}">
        ${r.variance >= 0 ? '+' : ''}${fmt(r.variance)}
      </td>
      <td class="text-right ${r.variancePercentage >= 0 ? 'positive' : 'negative'}">
        ${r.variancePercentage >= 0 ? '+' : ''}${r.variancePercentage.toFixed(2)}%
      </td>
    </tr>
  `).join('')

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <style>${getSharedStyles()}</style></head><body>
    ${getLetterhead('Monthly Crop Report')}
    ${getReportInfo(meta.estateName, meta.dateFrom, meta.dateTo, meta.printDate)}
    <table>
      <thead><tr>
        <th>Month</th><th>Product</th>
        <th>Code</th>
        <th>Trips IN</th><th>Tonnage IN (MT)</th>
        <th>Trips OUT</th><th>Tonnage OUT (MT)</th>
        <th>Variance (MT)</th><th>Variance %</th>
      </tr></thead>
      <tbody>${tableRows}</tbody>
      <tfoot><tr>
        <td colspan="3" class="text-right">TOTAL :</td>
        <td class="text-right">${fmt(totalIn)}</td>
        <td></td>
        <td class="text-right">${fmt(totalOut)}</td>
        <td class="text-right ${totalVariance >= 0 ? 'positive' : 'negative'}">
          ${totalVariance >= 0 ? '+' : ''}${fmt(totalVariance)}
        </td>
        <td></td>
      </tr></tfoot>
    </table>
    </body></html>`

  return renderPDF(html)
}

// ── 10. SUNDAY CROP SUMMARY ─────────────────────────
export async function generateSundayCropSummaryPDF(
  rows: SundayCropSummaryRow[],
  filters: ReportFilters
): Promise<Buffer> {
  const meta = {
    estateName: filters.estateName || 'All Estates',
    dateFrom: filters.startDate.toLocaleDateString('en-MY'),
    dateTo: filters.endDate.toLocaleDateString('en-MY'),
    printDate: new Date().toLocaleDateString('en-MY')
  }

  const totalBunches = rows.reduce((s, r) => s + r.bunches, 0)
  const totalWeight = rows.reduce((s, r) => s + r.netWeight, 0)

  const tableRows = rows.map(r => `
    <tr>
      <td class="text-left">${r.date}</td>
      <td>${r.ticketNo}</td>
      <td>${r.block}</td>
      <td>${r.division}</td>
      <td class="text-right">${r.bunches.toLocaleString()}</td>
      <td class="text-right">${fmt(r.netWeight)}</td>
      <td class="text-left">${r.loader}</td>
    </tr>
  `).join('')

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
    <style>${getSharedStyles()}</style></head><body>
    ${getLetterhead('Sunday Crop Summary Report')}
    ${getReportInfo(meta.estateName, meta.dateFrom, meta.dateTo, meta.printDate)}
    <table>
      <thead><tr>
        <th>Date</th><th>Ticket No</th><th>Block</th><th>Division</th>
        <th>Bunches</th><th>Net Weight</th><th>Loader</th>
      </tr></thead>
      <tbody>${tableRows}</tbody>
      <tfoot><tr>
        <td colspan="4" class="text-right">TOTAL :</td>
        <td class="text-right">${totalBunches.toLocaleString()}</td>
        <td class="text-right">${fmt(totalWeight)}</td>
        <td></td>
      </tr></tfoot>
    </table>
    </body></html>`

  return renderPDF(html)
}