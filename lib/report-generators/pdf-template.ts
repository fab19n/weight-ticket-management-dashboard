export const COMPANY_NAME = 'IRGA DIGITAL SDN. BERHAD (2417-W)'

export function getSharedStyles(): string {
  return `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; font-size: 9px; color: #1a1a1a; padding: 15px; }

    .letterhead {
      text-align: center;
      border-bottom: 2px solid #000;
      padding-bottom: 8px;
      margin-bottom: 10px;
    }
    .letterhead .company {
      font-size: 13px;
      font-weight: bold;
      text-transform: uppercase;
    }
    .letterhead .report-title {
      font-size: 11px;
      font-weight: bold;
      margin-top: 4px;
    }

    .report-info {
      margin-bottom: 10px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2px;
      font-size: 9px;
    }
    .report-info .label { font-weight: bold; }

    table { width: 100%; border-collapse: collapse; font-size: 8.5px; margin-top: 6px; }
    thead th {
      background: #1a1a1a;
      color: white;
      padding: 5px 4px;
      text-align: center;
      font-size: 8px;
      border: 1px solid #333;
    }
    tbody td {
      padding: 4px;
      border: 1px solid #d1d5db;
      text-align: center;
    }
    tbody tr:nth-child(even) { background: #f9fafb; }

    .text-left  { text-align: left !important; }
    .text-right { text-align: right !important; }

    tfoot td {
      padding: 5px 4px;
      font-weight: bold;
      border: 1px solid #333;
      background: #e5e7eb;
    }

    .positive { color: #16a34a; }
    .negative { color: #dc2626; }

    .field-header {
      background: #374151;
      color: white;
      padding: 4px 6px;
      font-weight: bold;
      margin-top: 8px;
    }

    .footer {
      position: fixed;
      bottom: 10px;
      left: 15px;
      right: 15px;
      border-top: 1px solid #ccc;
      padding-top: 4px;
      font-size: 7.5px;
      color: #6b7280;
      display: flex;
      justify-content: space-between;
    }

    .page-break { page-break-before: always; }
  `
}

export function getLetterhead(reportTitle: string): string {
  return `
    <div class="letterhead">
      <div class="company">${COMPANY_NAME}</div>
      <div class="report-title">${reportTitle}</div>
    </div>
  `
}

export function getReportInfo(
  estateName: string,
  dateFrom: string,
  dateTo: string,
  printDate: string,
  extra?: { label: string; value: string }[]
): string {
  const extraRows = extra?.map(e => `
    <div><span class="label">${e.label} :</span> ${e.value}</div>
    <div></div>
  `).join('') || ''

  return `
    <div class="report-info">
      <div><span class="label">Estate Name :</span> ${estateName}</div>
      <div><span class="label">Print Date :</span> ${printDate}</div>
      <div><span class="label">Date From :</span> ${dateFrom}</div>
      <div><span class="label">To :</span> ${dateTo}</div>
      ${extraRows}
    </div>
  `
}

export function getFooter(companyName: string): string {
  return `
    <div class="footer">
      <span>${companyName}</span>
      <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
    </div>
  `
}