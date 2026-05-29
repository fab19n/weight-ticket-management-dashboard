import { PreviewTable } from './PreviewTable'

const COMPANY_NAME = 'IRGA DIGITAL SDN. BERHAD (2417-W)'

function fmt(n: number) {
  return Number(n).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

interface PreviewMeta {
  estateName: string
  dateFrom: string
  dateTo: string
  printDate: string
}

function Letterhead({ title }: { title: string }) {
  return (
    <div style={{
      textAlign: 'center',
      borderBottom: '2px solid #000',
      paddingBottom: '8px',
      marginBottom: '10px'
    }}>
      <div style={{ fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase' }}>
        {COMPANY_NAME}
      </div>
      <div style={{ fontSize: '11px', fontWeight: 'bold', marginTop: '4px' }}>
        {title}
      </div>
    </div>
  )
}

function ReportMeta({ meta, extra }: {
  meta: PreviewMeta
  extra?: { label: string; value: string }[]
}) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '4px',
      fontSize: '9px',
      marginBottom: '10px'
    }}>
      <div><strong>Estate Name :</strong> {meta.estateName}</div>
      <div><strong>Print Date :</strong> {meta.printDate}</div>
      <div><strong>Date From :</strong> {meta.dateFrom}</div>
      <div><strong>To :</strong> {meta.dateTo}</div>
      {extra?.map(e => (
        <div key={e.label}><strong>{e.label} :</strong> {e.value}</div>
      ))}
    </div>
  )
}

// ── 1. INTERNAL RECEIVING BY DATE ───────────────────
export function InternalReceivingPreview({ data, meta }: { data: any[]; meta: PreviewMeta }) {
  const totalNet = data.reduce((s: number, r: any) => s + Number(r.netWeight), 0)
  const totalBunches = data.reduce((s: number, r: any) => s + Number(r.bunches), 0)

  const columns = [
    { key: 'date', label: 'Date', align: 'left' as const },
    { key: 'ticketNo', label: 'Ticket' },
    { key: 'lorryNo', label: 'No Lorry/Tractor' },
    { key: 'grossWeightFmt', label: 'Gross Weight', align: 'right' as const },
    { key: 'timeIn', label: 'Time In' },
    { key: 'tareWeightFmt', label: 'Tare Weight', align: 'right' as const },
    { key: 'timeOut', label: 'Time Out' },
    { key: 'netWeightFmt', label: 'Net Weight', align: 'right' as const },
    { key: 'block', label: 'Block' },
    { key: 'bunches', label: 'Bunches', align: 'right' as const },
    { key: 'remarks', label: 'Remarks', align: 'left' as const }
  ]

  const rows = data.map((r: any) => ({
    ...r,
    grossWeightFmt: fmt(r.grossWeight),
    tareWeightFmt: fmt(r.tareWeight),
    netWeightFmt: fmt(r.netWeight)
  }))

  const totals = {
    date: '', ticketNo: '', lorryNo: '', grossWeightFmt: '',
    timeIn: '', tareWeightFmt: 'TOTAL :',
    netWeightFmt: fmt(totalNet),
    block: '', bunches: totalBunches.toLocaleString(), remarks: ''
  }

  return (
    <div>
      <Letterhead title="Monthly Internal Receiving By Date" />
      <ReportMeta meta={meta} />
      <PreviewTable columns={columns} rows={rows} totals={totals} />
    </div>
  )
}

// ── 2. BLACK BUNCHES ────────────────────────────────
export function BlackBunchesPreview({ data, meta }: { data: any[]; meta: PreviewMeta }) {
  const totalNet = data.reduce((s: number, r: any) => s + Number(r.netWeight), 0)
  const totalBlack = data.reduce((s: number, r: any) => s + Number(r.blackBunches), 0)
  const totalBunches = data.reduce((s: number, r: any) => s + Number(r.bunches), 0)

  const columns = [
    { key: 'date', label: 'Date', align: 'left' as const },
    { key: 'ticketNo', label: 'Ticket No' },
    { key: 'timeIn', label: 'Time In' },
    { key: 'timeOut', label: 'Time Out' },
    { key: 'netWeightFmt', label: 'Net Weight', align: 'right' as const },
    { key: 'blackBunchesFmt', label: 'Black Bunches', align: 'right' as const },
    { key: 'weight', label: 'Weight', align: 'right' as const },
    { key: 'remarks', label: 'Remarks', align: 'left' as const },
    { key: 'noBlackBunches', label: 'No Black Bunches', align: 'right' as const },
    { key: 'bunches', label: 'Bunches', align: 'right' as const }
  ]

  const rows = data.map((r: any) => ({
    ...r,
    netWeightFmt: fmt(r.netWeight),
    blackBunchesFmt: fmt(r.blackBunches),
    weight: '-'
  }))

  const totals = {
    date: '', ticketNo: '', timeIn: '', timeOut: 'TOTAL :',
    netWeightFmt: fmt(totalNet),
    blackBunchesFmt: fmt(totalBlack),
    weight: '', remarks: '', noBlackBunches: '',
    bunches: totalBunches.toLocaleString()
  }

  return (
    <div>
      <Letterhead title="Monthly Internal Receiving - Black Bunches" />
      <ReportMeta meta={meta} />
      <PreviewTable columns={columns} rows={rows} totals={totals} />
    </div>
  )
}

// ── 3. RECEIVING BY FIELD ───────────────────────────
export function ReceivingByFieldPreview({ data, meta }: { data: any[]; meta: PreviewMeta }) {
  const fieldMap = new Map<string, any[]>()
  data.forEach((r: any) => {
    if (!fieldMap.has(r.field)) fieldMap.set(r.field, [])
    fieldMap.get(r.field)!.push(r)
  })

  const columns = [
    { key: 'date', label: 'Date', align: 'left' as const },
    { key: 'ticketNo', label: 'Ticket No' },
    { key: 'lorryNo', label: 'Lorry/Tractor' },
    { key: 'grossWeightFmt', label: 'Gross Weight', align: 'right' as const },
    { key: 'timeIn', label: 'Time In' },
    { key: 'tareWeightFmt', label: 'Tare Weight', align: 'right' as const },
    { key: 'timeOut', label: 'Time Out' },
    { key: 'netWeightFmt', label: 'Net Weight', align: 'right' as const }
  ]

  let grandTotal = 0
  let grandTrips = 0

  return (
    <div>
      <Letterhead title="Monthly Receiving By Field" />
      <ReportMeta meta={meta} />
      {Array.from(fieldMap.entries()).map(([field, rows]) => {
        const fieldTotal = rows.reduce((s: number, r: any) => s + Number(r.netWeight), 0)
        grandTotal += fieldTotal
        grandTrips += rows.length
        const fmtRows = rows.map((r: any) => ({
          ...r,
          grossWeightFmt: fmt(r.grossWeight),
          tareWeightFmt: fmt(r.tareWeight),
          netWeightFmt: fmt(r.netWeight)
        }))
        const totals = {
          date: '', ticketNo: '', lorryNo: '',
          grossWeightFmt: '', timeIn: '',
          tareWeightFmt: 'Total by Field :',
          timeOut: '', netWeightFmt: fmt(fieldTotal)
        }
        return (
          <div key={field} style={{ marginBottom: '8px' }}>
            <div style={{
              background: '#374151', color: 'white',
              padding: '4px 6px', fontWeight: 'bold',
              fontSize: '9px', marginTop: '8px'
            }}>
              Field : {field} | Division : {rows[0]?.division || '-'}
            </div>
            <PreviewTable columns={columns} rows={fmtRows} totals={totals} />
          </div>
        )
      })}
      <div style={{
        marginTop: '12px', padding: '6px',
        background: '#1a1a1a', color: 'white',
        fontWeight: 'bold', fontSize: '9px',
        display: 'flex', justifyContent: 'space-between'
      }}>
        <span>GRAND TOTAL : {grandTrips} Trips</span>
        <span>{fmt(grandTotal)} MT</span>
      </div>
    </div>
  )
}

// ── 4. PRODUCT IN SUMMARY ───────────────────────────
export function ProductInSummaryPreview({ data, meta }: { data: any[]; meta: PreviewMeta }) {
  const supplierMap = new Map<string, Map<string, any[]>>()
  data.forEach((r: any) => {
    if (!supplierMap.has(r.supplierName)) supplierMap.set(r.supplierName, new Map())
    const pm = supplierMap.get(r.supplierName)!
    if (!pm.has(r.productName)) pm.set(r.productName, [])
    pm.get(r.productName)!.push(r)
  })

  let grandNet = 0; let grandLoads = 0

  return (
    <div>
      <Letterhead title="Summary by Supplier" />
      <ReportMeta meta={meta} extra={[
        { label: 'Report Date', value: meta.printDate },
        { label: 'Weighing Type', value: 'RECEIVING' }
      ]} />
      {Array.from(supplierMap.entries()).map(([supplier, productMap]) => {
        let supplierTotal = 0; let supplierLoads = 0
        const rows: any[] = []

        Array.from(productMap.entries()).forEach(([product, pRows]) => {
          const pTotal = pRows.reduce((s: number, r: any) => s + Number(r.netWeight), 0)
          const pLoads = pRows.reduce((s: number, r: any) => s + Number(r.noOfLoad), 0)
          supplierTotal += pTotal; supplierLoads += pLoads
          rows.push({ isProductHeader: true, label: `PRODUCT : ${product}` })
          pRows.forEach((r: any) => rows.push({ ...r, netWeightFmt: fmt(r.netWeight), isProductHeader: false }))
          rows.push({ isTotal: true, label: 'Total :', loads: pLoads, net: fmt(pTotal) })
        })

        grandNet += supplierTotal; grandLoads += supplierLoads

        return (
          <div key={supplier} style={{ marginBottom: '10px' }}>
            <div style={{
              background: '#374151', color: 'white',
              padding: '4px 6px', fontWeight: 'bold', fontSize: '9px'
            }}>
              Supplier : {supplier}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '8.5px' }}>
              <thead>
                <tr>
                  {['Field', 'No of Load', 'Bunches', 'Black Bunches', 'Net Weight'].map(h => (
                    <th key={h} style={{
                      background: '#1a1a1a', color: 'white',
                      padding: '5px 4px', border: '1px solid #333',
                      textAlign: h === 'Field' ? 'left' : 'right'
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r: any, i: number) => {
                  if (r.isProductHeader) return (
                    <tr key={i}>
                      <td colSpan={5} style={{
                        background: '#e5e7eb', fontWeight: 'bold',
                        padding: '4px 6px', border: '1px solid #d1d5db'
                      }}>{r.label}</td>
                    </tr>
                  )
                  if (r.isTotal) return (
                    <tr key={i} style={{ background: '#f3f4f6', fontWeight: 'bold' }}>
                      <td style={{ textAlign: 'right', padding: '4px', border: '1px solid #d1d5db' }}>{r.label}</td>
                      <td style={{ textAlign: 'right', padding: '4px', border: '1px solid #d1d5db' }}>{r.loads}</td>
                      <td style={{ padding: '4px', border: '1px solid #d1d5db' }}></td>
                      <td style={{ padding: '4px', border: '1px solid #d1d5db' }}></td>
                      <td style={{ textAlign: 'right', padding: '4px', border: '1px solid #d1d5db' }}>{r.net}</td>
                    </tr>
                  )
                  return (
                    <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
                      <td style={{ textAlign: 'left', padding: '4px', border: '1px solid #d1d5db' }}>{r.field || '-'}</td>
                      <td style={{ textAlign: 'right', padding: '4px', border: '1px solid #d1d5db' }}>{r.noOfLoad}</td>
                      <td style={{ textAlign: 'right', padding: '4px', border: '1px solid #d1d5db' }}>{Number(r.bunches).toLocaleString()}</td>
                      <td style={{ textAlign: 'right', padding: '4px', border: '1px solid #d1d5db' }}>{Number(r.blackBunches).toLocaleString()}</td>
                      <td style={{ textAlign: 'right', padding: '4px', border: '1px solid #d1d5db' }}>{r.netWeightFmt}</td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td style={{ textAlign: 'right', padding: '5px 4px', fontWeight: 'bold', border: '1px solid #333', background: '#e5e7eb' }}>Subtotal :</td>
                  <td style={{ textAlign: 'right', padding: '5px 4px', fontWeight: 'bold', border: '1px solid #333', background: '#e5e7eb' }}>{supplierLoads}</td>
                  <td style={{ border: '1px solid #333', background: '#e5e7eb' }}></td>
                  <td style={{ border: '1px solid #333', background: '#e5e7eb' }}></td>
                  <td style={{ textAlign: 'right', padding: '5px 4px', fontWeight: 'bold', border: '1px solid #333', background: '#e5e7eb' }}>{fmt(supplierTotal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )
      })}
      <div style={{
        marginTop: '12px', padding: '6px', background: '#1a1a1a',
        color: 'white', fontWeight: 'bold', fontSize: '9px',
        display: 'flex', justifyContent: 'space-between'
      }}>
        <span>GRAND TOTAL : {grandLoads} Loads</span>
        <span>{fmt(grandNet)} MT</span>
      </div>
    </div>
  )
}

// ── 5. PRODUCT OUT SUMMARY ──────────────────────────
export function ProductOutSummaryPreview({ data, meta }: { data: any[]; meta: PreviewMeta }) {
  const totalNet = data.reduce((s: number, r: any) => s + Number(r.netWeight), 0)
  const columns = [
    { key: 'date', label: 'Date', align: 'left' as const },
    { key: 'ticketNo', label: 'Ticket No' },
    { key: 'lorryNo', label: 'Lorry No' },
    { key: 'supplier', label: 'Supplier', align: 'left' as const },
    { key: 'product', label: 'Product', align: 'left' as const },
    { key: 'netWeightFmt', label: 'Net Weight', align: 'right' as const },
    { key: 'doNumber', label: 'DO No' },
    { key: 'transporter', label: 'Transporter', align: 'left' as const },
    { key: 'timeIn', label: 'Time In' },
    { key: 'timeOut', label: 'Time Out' }
  ]
  const rows = data.map((r: any) => ({ ...r, netWeightFmt: fmt(r.netWeight) }))
  const totals = {
    date: '', ticketNo: '', lorryNo: '', supplier: '',
    product: 'TOTAL :', netWeightFmt: fmt(totalNet),
    doNumber: '', transporter: '', timeIn: '', timeOut: ''
  }
  return (
    <div>
      <Letterhead title="Product Out Summary Report" />
      <ReportMeta meta={meta} />
      <PreviewTable columns={columns} rows={rows} totals={totals} />
    </div>
  )
}

// ── 6. SUNDAY CROP BY FIELD ─────────────────────────
export function SundayCropByFieldPreview({ data, meta }: { data: any[]; meta: PreviewMeta }) {
  const blockMap = new Map<string, any[]>()
  data.forEach((r: any) => {
    if (!blockMap.has(r.block)) blockMap.set(r.block, [])
    blockMap.get(r.block)!.push(r)
  })

  const columns = [
    { key: 'date', label: 'Date', align: 'left' as const },
    { key: 'ticketNo', label: 'Ticket No' },
    { key: 'block', label: 'Block' },
    { key: 'division', label: 'Division' },
    { key: 'yop', label: 'YOP' },
    { key: 'loader', label: 'Loader', align: 'left' as const },
    { key: 'bunches', label: 'Bunches', align: 'right' as const },
    { key: 'netWeightFmt', label: 'Net Weight', align: 'right' as const }
  ]

  let grandBunches = 0; let grandWeight = 0

  return (
    <div>
      <Letterhead title="Monthly Sunday Crop By Field Report" />
      <ReportMeta meta={meta} />
      {Array.from(blockMap.entries()).map(([block, rows]) => {
        const bBunches = rows.reduce((s: number, r: any) => s + Number(r.bunches), 0)
        const bWeight = rows.reduce((s: number, r: any) => s + Number(r.netWeight), 0)
        grandBunches += bBunches; grandWeight += bWeight
        const fmtRows = rows.map((r: any) => ({ ...r, netWeightFmt: fmt(r.netWeight) }))
        const totals = {
          date: '', ticketNo: '', block: '', division: '',
          yop: '', loader: 'Total :',
          bunches: bBunches.toLocaleString(), netWeightFmt: fmt(bWeight)
        }
        return (
          <div key={block}>
            <div style={{
              background: '#374151', color: 'white',
              padding: '4px 6px', fontWeight: 'bold',
              fontSize: '9px', marginTop: '8px'
            }}>Block : {block}</div>
            <PreviewTable columns={columns} rows={fmtRows} totals={totals} />
          </div>
        )
      })}
      <div style={{
        marginTop: '12px', padding: '6px', background: '#1a1a1a',
        color: 'white', fontWeight: 'bold', fontSize: '9px',
        display: 'flex', justifyContent: 'space-between'
      }}>
        <span>GRAND TOTAL Bunches: {grandBunches.toLocaleString()}</span>
        <span>Net Weight: {fmt(grandWeight)} MT</span>
      </div>
    </div>
  )
}

// ── 7. DISPATCH ─────────────────────────────────────
export function DispatchPreview({ data, meta }: { data: any[]; meta: PreviewMeta }) {
  const totalNet = data.reduce((s: number, r: any) => s + Number(r.netWeight), 0)
  const columns = [
    { key: 'date', label: 'Date', align: 'left' as const },
    { key: 'ticketNo', label: 'Ticket No' },
    { key: 'lorryNo', label: 'Lorry No' },
    { key: 'transporter', label: 'Transporter', align: 'left' as const },
    { key: 'product', label: 'Product', align: 'left' as const },
    { key: 'grossWeightFmt', label: 'Gross Wt', align: 'right' as const },
    { key: 'tareWeightFmt', label: 'Tare Wt', align: 'right' as const },
    { key: 'netWeightFmt', label: 'Net Wt', align: 'right' as const },
    { key: 'doNumber', label: 'DO No' },
    { key: 'timeIn', label: 'Time In' },
    { key: 'timeOut', label: 'Time Out' }
  ]
  const rows = data.map((r: any) => ({
    ...r,
    grossWeightFmt: fmt(r.grossWeight),
    tareWeightFmt: fmt(r.tareWeight),
    netWeightFmt: fmt(r.netWeight)
  }))
  const totals = {
    date: '', ticketNo: '', lorryNo: '', transporter: '', product: '',
    grossWeightFmt: '', tareWeightFmt: 'TOTAL :',
    netWeightFmt: fmt(totalNet), doNumber: '', timeIn: '', timeOut: ''
  }
  return (
    <div>
      <Letterhead title="Monthly Dispatch Report" />
      <ReportMeta meta={meta} />
      <PreviewTable columns={columns} rows={rows} totals={totals} />
    </div>
  )
}

// ── 8. EXTERNAL WEIGHT ──────────────────────────────
export function ExternalWeightPreview({ data, meta }: { data: any[]; meta: PreviewMeta }) {
  const totalNet = data.reduce((s: number, r: any) => s + Number(r.netWeight), 0)
  const columns = [
    { key: 'date', label: 'Date', align: 'left' as const },
    { key: 'ticketNo', label: 'Ticket No' },
    { key: 'lorryNo', label: 'Lorry No' },
    { key: 'supplier', label: 'Supplier', align: 'left' as const },
    { key: 'grossWeightFmt', label: 'Gross Weight', align: 'right' as const },
    { key: 'timeIn', label: 'Time In' },
    { key: 'tareWeightFmt', label: 'Tare Weight', align: 'right' as const },
    { key: 'timeOut', label: 'Time Out' },
    { key: 'netWeightFmt', label: 'Net Weight', align: 'right' as const }
  ]
  const rows = data.map((r: any) => ({
    ...r,
    grossWeightFmt: fmt(r.grossWeight),
    tareWeightFmt: fmt(r.tareWeight),
    netWeightFmt: fmt(r.netWeight)
  }))
  const totals = {
    date: '', ticketNo: '', lorryNo: '', supplier: '',
    grossWeightFmt: '', timeIn: '', tareWeightFmt: 'TOTAL :',
    timeOut: '', netWeightFmt: fmt(totalNet)
  }
  return (
    <div>
      <Letterhead title="Monthly External Weight By Field Report" />
      <ReportMeta meta={meta} />
      <PreviewTable columns={columns} rows={rows} totals={totals} />
    </div>
  )
}

// ── 9. CROP REPORT ──────────────────────────────────
export function CropReportPreview({ data, meta }: { data: any[]; meta: PreviewMeta }) {
  const totalIn = data.reduce((s: number, r: any) => s + Number(r.tonnageIn), 0)
  const totalOut = data.reduce((s: number, r: any) => s + Number(r.tonnageOut), 0)
  const totalVariance = totalIn - totalOut
  const columns = [
    { key: 'month', label: 'Month', align: 'left' as const },
    { key: 'product', label: 'Product', align: 'left' as const },
    { key: 'code', label: 'Code', align: 'left' as const },    
    { key: 'tripsIn', label: 'Trips IN', align: 'right' as const },
    { key: 'tonnageInFmt', label: 'Tonnage IN (MT)', align: 'right' as const },
    { key: 'tripsOut', label: 'Trips OUT', align: 'right' as const },
    { key: 'tonnageOutFmt', label: 'Tonnage OUT (MT)', align: 'right' as const },
    { key: 'varianceFmt', label: 'Variance (MT)', align: 'right' as const },
    { key: 'variancePct', label: 'Variance %', align: 'right' as const }
  ]
  const rows = data.map((r: any) => ({
    ...r,
    tonnageInFmt: fmt(r.tonnageIn),
    tonnageOutFmt: fmt(r.tonnageOut),
    varianceFmt: `${r.variance >= 0 ? '+' : ''}${fmt(r.variance)}`,
    variancePct: `${r.variancePercentage >= 0 ? '+' : ''}${Number(r.variancePercentage).toFixed(2)}%`
  }))
  const totals = {
    month: '', product: 'TOTAL :',
    tripsIn: '', tonnageInFmt: fmt(totalIn),
    tripsOut: '', tonnageOutFmt: fmt(totalOut),
    varianceFmt: `${totalVariance >= 0 ? '+' : ''}${fmt(totalVariance)}`,
    variancePct: ''
  }
  return (
    <div>
      <Letterhead title="Monthly Crop Report" />
      <ReportMeta meta={meta} />
      <PreviewTable columns={columns} rows={rows} totals={totals} />
    </div>
  )
}

// ── 10. SUNDAY CROP SUMMARY ─────────────────────────
export function SundayCropSummaryPreview({ data, meta }: { data: any[]; meta: PreviewMeta }) {
  const totalBunches = data.reduce((s: number, r: any) => s + Number(r.bunches), 0)
  const totalWeight = data.reduce((s: number, r: any) => s + Number(r.netWeight), 0)
  const columns = [
    { key: 'date', label: 'Date', align: 'left' as const },
    { key: 'ticketNo', label: 'Ticket No' },
    { key: 'block', label: 'Block' },
    { key: 'division', label: 'Division' },
    { key: 'bunches', label: 'Bunches', align: 'right' as const },
    { key: 'netWeightFmt', label: 'Net Weight', align: 'right' as const },
    { key: 'loader', label: 'Loader', align: 'left' as const }
  ]
  const rows = data.map((r: any) => ({ ...r, netWeightFmt: fmt(r.netWeight) }))
  const totals = {
    date: '', ticketNo: '', block: '', division: 'TOTAL :',
    bunches: totalBunches.toLocaleString(),
    netWeightFmt: fmt(totalWeight), loader: ''
  }
  return (
    <div>
      <Letterhead title="Sunday Crop Summary Report" />
      <ReportMeta meta={meta} />
      <PreviewTable columns={columns} rows={rows} totals={totals} />
    </div>
  )
}