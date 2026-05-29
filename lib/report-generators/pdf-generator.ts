import puppeteer from 'puppeteer'
import type { FFBMonthlyReportData } from '@/types/reports'

function formatNumber(value: number): string {
  return value.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function generateReportHTML(data: FFBMonthlyReportData): string {
  const totalIn = data.summary.totalTonnageIn
  const totalOut = data.summary.totalTonnageOut
  const totalVariance = data.summary.totalVariance
  const variancePct = totalIn > 0 ? ((totalVariance / totalIn) * 100).toFixed(2) : '0.00'

  const monthlyRows = data.monthlyData.map(row => `
    <tr>
      <td>${row.monthName}</td>
      <td class="number">${row.tripsIn}</td>
      <td class="number">${formatNumber(row.tonnageIn)}</td>
      <td class="number">${row.tripsOut}</td>
      <td class="number">${formatNumber(row.tonnageOut)}</td>
      <td class="number ${row.variance >= 0 ? 'positive' : 'negative'}">
        ${row.variance >= 0 ? '+' : ''}${formatNumber(row.variance)}
      </td>
      <td class="number ${row.variancePercentage >= 0 ? 'positive' : 'negative'}">
        ${row.variancePercentage >= 0 ? '+' : ''}${row.variancePercentage.toFixed(2)}%
      </td>
    </tr>
  `).join('')

  const dailyRows = data.dailyData.map(row => `
    <tr>
      <td>${row.date}</td>
      <td class="number">${row.tripsIn}</td>
      <td class="number">${formatNumber(row.tonnageIn)}</td>
      <td class="number">${row.tripsOut}</td>
      <td class="number">${formatNumber(row.tonnageOut)}</td>
      <td class="number ${row.variance >= 0 ? 'positive' : 'negative'}">
        ${row.variance >= 0 ? '+' : ''}${formatNumber(row.variance)}
      </td>
    </tr>
  `).join('')

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
          font-family: Arial, sans-serif;
          font-size: 10px;
          color: #1a1a1a;
          padding: 20px;
        }

        /* ── HEADER / LETTERHEAD ── */
        .letterhead {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: 12px;
          border-bottom: 3px solid #16a34a;
          margin-bottom: 16px;
        }

        .company-info h1 {
          font-size: 16px;
          font-weight: bold;
          color: #16a34a;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .company-info p {
          font-size: 9px;
          color: #666;
          margin-top: 2px;
        }

        .logo-placeholder {
          width: 80px;
          height: 50px;
          background: #f0fdf4;
          border: 2px solid #16a34a;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 8px;
          color: #16a34a;
          font-weight: bold;
          text-align: center;
        }

        /* ── REPORT TITLE ── */
        .report-title {
          background: #16a34a;
          color: white;
          padding: 10px 14px;
          border-radius: 4px;
          margin-bottom: 14px;
        }

        .report-title h2 {
          font-size: 13px;
          font-weight: bold;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .report-title p {
          font-size: 9px;
          margin-top: 3px;
          opacity: 0.85;
        }

        /* ── REPORT META ── */
        .report-meta {
          display: flex;
          gap: 20px;
          margin-bottom: 14px;
          background: #f9fafb;
          padding: 8px 12px;
          border-radius: 4px;
          border: 1px solid #e5e7eb;
        }

        .meta-item label {
          font-size: 8px;
          color: #6b7280;
          text-transform: uppercase;
          font-weight: bold;
        }

        .meta-item p {
          font-size: 10px;
          color: #1a1a1a;
          font-weight: 600;
          margin-top: 1px;
        }

        /* ── SUMMARY CARDS ── */
        .summary-section {
          margin-bottom: 16px;
        }

        .section-title {
          font-size: 11px;
          font-weight: bold;
          color: #16a34a;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
          padding-bottom: 4px;
          border-bottom: 1px solid #d1fae5;
        }

        .summary-cards {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 8px;
        }

        .summary-card {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          padding: 8px;
          text-align: center;
        }

        .summary-card.green {
          background: #f0fdf4;
          border-color: #bbf7d0;
        }

        .summary-card.blue {
          background: #eff6ff;
          border-color: #bfdbfe;
        }

        .summary-card.red {
          background: #fef2f2;
          border-color: #fecaca;
        }

        .summary-card label {
          font-size: 7.5px;
          color: #6b7280;
          text-transform: uppercase;
          font-weight: bold;
        }

        .summary-card .value {
          font-size: 12px;
          font-weight: bold;
          margin-top: 3px;
          color: #1a1a1a;
        }

        .summary-card .unit {
          font-size: 7.5px;
          color: #6b7280;
          margin-top: 1px;
        }

        /* ── TABLES ── */
        .table-section {
          margin-bottom: 16px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 9px;
        }

        thead tr {
          background: #16a34a;
          color: white;
        }

        thead th {
          padding: 7px 6px;
          text-align: left;
          font-weight: bold;
          text-transform: uppercase;
          letter-spacing: 0.3px;
          font-size: 8px;
        }

        thead th.number {
          text-align: right;
        }

        tbody tr:nth-child(even) {
          background: #f9fafb;
        }

        tbody tr:hover {
          background: #f0fdf4;
        }

        tbody td {
          padding: 6px;
          border-bottom: 1px solid #e5e7eb;
        }

        .number {
          text-align: right;
        }

        .positive {
          color: #16a34a;
          font-weight: bold;
        }

        .negative {
          color: #dc2626;
          font-weight: bold;
        }

        tfoot tr {
          background: #1a1a1a;
          color: white;
          font-weight: bold;
        }

        tfoot td {
          padding: 7px 6px;
        }

        /* ── FOOTER ── */
        .report-footer {
          position: fixed;
          bottom: 15px;
          left: 20px;
          right: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid #e5e7eb;
          padding-top: 6px;
          font-size: 8px;
          color: #9ca3af;
        }

        .page-break {
          page-break-before: always;
        }
      </style>
    </head>
    <body>

      <!-- LETTERHEAD -->
      <div class="letterhead">
        <div class="company-info">
          <h1>${data.estateName}</h1>
          <p>Weighbridge Management System</p>
          <p>FFB Monthly Tonnage Summary Report</p>
        </div>
        <div class="logo-placeholder">
          COMPANY<br/>LOGO
        </div>
      </div>

      <!-- REPORT TITLE -->
      <div class="report-title">
        <h2>Monthly FFB Tonnage Summary</h2>
        <p>Report Period: ${data.period} &nbsp;|&nbsp; Generated: ${data.generatedAt.toLocaleDateString('en-MY')} at ${data.generatedAt.toLocaleTimeString('en-MY')}</p>
      </div>

      <!-- REPORT META -->
      <div class="report-meta">
        <div class="meta-item">
          <label>Estate</label>
          <p>${data.estateName}</p>
        </div>
        <div class="meta-item">
          <label>Period</label>
          <p>${data.period}</p>
        </div>
        <div class="meta-item">
          <label>Generated By</label>
          <p>${data.generatedBy}</p>
        </div>
        <div class="meta-item">
          <label>Date Printed</label>
          <p>${data.generatedAt.toLocaleDateString('en-MY', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      <!-- SUMMARY CARDS -->
      <div class="summary-section">
        <div class="section-title">Executive Summary</div>
        <div class="summary-cards">
          <div class="summary-card green">
            <label>Total Trips IN</label>
            <div class="value">${data.summary.totalTripsIn.toLocaleString()}</div>
            <div class="unit">Trips</div>
          </div>
          <div class="summary-card green">
            <label>Tonnage IN</label>
            <div class="value">${formatNumber(data.summary.totalTonnageIn)}</div>
            <div class="unit">Metric Tonnes</div>
          </div>
          <div class="summary-card blue">
            <label>Total Trips OUT</label>
            <div class="value">${data.summary.totalTripsOut.toLocaleString()}</div>
            <div class="unit">Trips</div>
          </div>
          <div class="summary-card blue">
            <label>Tonnage OUT</label>
            <div class="value">${formatNumber(data.summary.totalTonnageOut)}</div>
            <div class="unit">Metric Tonnes</div>
          </div>
          <div class="summary-card ${totalVariance >= 0 ? 'green' : 'red'}">
            <label>Net Variance</label>
            <div class="value">${totalVariance >= 0 ? '+' : ''}${formatNumber(totalVariance)}</div>
            <div class="unit">${variancePct}% of IN</div>
          </div>
        </div>
      </div>

      <!-- MONTHLY SUMMARY TABLE -->
      <div class="table-section">
        <div class="section-title">Monthly Breakdown</div>
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th class="number">Trips IN</th>
              <th class="number">Tonnage IN (MT)</th>
              <th class="number">Trips OUT</th>
              <th class="number">Tonnage OUT (MT)</th>
              <th class="number">Variance (MT)</th>
              <th class="number">Variance %</th>
            </tr>
          </thead>
          <tbody>
            ${monthlyRows}
          </tbody>
          <tfoot>
            <tr>
              <td>TOTAL</td>
              <td class="number">${data.summary.totalTripsIn}</td>
              <td class="number">${formatNumber(data.summary.totalTonnageIn)}</td>
              <td class="number">${data.summary.totalTripsOut}</td>
              <td class="number">${formatNumber(data.summary.totalTonnageOut)}</td>
              <td class="number">${totalVariance >= 0 ? '+' : ''}${formatNumber(totalVariance)}</td>
              <td class="number">${totalVariance >= 0 ? '+' : ''}${variancePct}%</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- DAILY DETAIL TABLE -->
      <div class="page-break"></div>

      <!-- Repeat letterhead on page 2 -->
      <div class="letterhead">
        <div class="company-info">
          <h1>${data.estateName}</h1>
          <p>Weighbridge Management System</p>
          <p>FFB Monthly Tonnage Summary Report - Daily Detail</p>
        </div>
        <div class="logo-placeholder">
          COMPANY<br/>LOGO
        </div>
      </div>

      <div class="table-section">
        <div class="section-title">Daily Breakdown</div>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th class="number">Trips IN</th>
              <th class="number">Tonnage IN (MT)</th>
              <th class="number">Trips OUT</th>
              <th class="number">Tonnage OUT (MT)</th>
              <th class="number">Variance (MT)</th>
            </tr>
          </thead>
          <tbody>
            ${dailyRows}
          </tbody>
          <tfoot>
            <tr>
              <td>TOTAL</td>
              <td class="number">${data.summary.totalTripsIn}</td>
              <td class="number">${formatNumber(data.summary.totalTonnageIn)}</td>
              <td class="number">${data.summary.totalTripsOut}</td>
              <td class="number">${formatNumber(data.summary.totalTonnageOut)}</td>
              <td class="number">${totalVariance >= 0 ? '+' : ''}${formatNumber(totalVariance)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- FOOTER -->
      <div class="report-footer">
        <span>${data.estateName} - Weighbridge Management System</span>
        <span>Generated: ${data.generatedAt.toLocaleString('en-MY')}</span>
        <span>Page <span class="page-number"></span></span>
      </div>

    </body>
    </html>
  `
}

export async function generateFFBPDFReport(data: FFBMonthlyReportData): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage'
    ]
  })

  try {
    const page = await browser.newPage()
    const html = generateReportHTML(data)

    await page.setContent(html, { waitUntil: 'domcontentloaded' })

    // Add page numbers via JavaScript
    await page.evaluate(() => {
      const footer = document.querySelector('.report-footer')
      if (footer) {
        const pageSpan = footer.querySelector('.page-number')
        if (pageSpan) pageSpan.textContent = '1'
      }
    })

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '15mm',
        bottom: '25mm',
        left: '15mm',
        right: '15mm'
      },
      displayHeaderFooter: true,
      footerTemplate: `
        <div style="width:100%; font-size:8px; color:#9ca3af; padding:0 15mm; display:flex; justify-content:space-between;">
          <span>CONFIDENTIAL - For internal use only</span>
          <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
        </div>
      `,
      headerTemplate: '<div></div>'
    })

    return Buffer.from(pdf)
  } finally {
    await browser.close()
  }
}