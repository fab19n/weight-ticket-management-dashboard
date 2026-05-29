import sql from 'mssql'
import type { TenantConnection } from './db'
import type { ReportFilters } from '@/types/reports'

export const COMPANY_NAME = 'HEAH SEOK YEONG REALTY SDN. BERHAD (2417-W)'

export function getReportMeta(filters: ReportFilters) {
  return {
    companyName: COMPANY_NAME,
    estateName:  filters.estateName || filters.estateId || 'All Estates',
    dateFrom:    filters.startDate.toLocaleDateString('en-MY'),
    dateTo:      filters.endDate.toLocaleDateString('en-MY'),
    printDate:   new Date().toLocaleDateString('en-MY'),
  }
}

// ── HELPER ────────────────────────────────────────────────────────────────────
// Builds the base request and estate WHERE fragment. tableAlias is the alias
// on the primary table that carries the EstateID column.

function baseReq(conn: TenantConnection, filters: ReportFilters, tableAlias = 'p') {
  const req = conn.pool.request()
    .input('startDate', sql.Date, filters.startDate)
    .input('endDate',   sql.Date, filters.endDate)

  let estateFilter = ''
  if (filters.estateId) {
    req.input('estateId', sql.VarChar(50), filters.estateId)
    estateFilter = `AND ${tableAlias}.EstateID = @estateId`
  }

  return { req, estateFilter }
}

// ── 1. MONTHLY INTERNAL RECEIVING BY DATE ─────────────────────────────────────

export async function getInternalReceivingByDate(conn: TenantConnection, filters: ReportFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt, ticketNo: tn } = conn.columns
  const { req, estateFilter } = baseReq(conn, filters, 'p')

  const result = await req.query<{
    WeighingDate: Date; WBTicketNo: string; VHRegNo: string
    FirstWeight: number; WeighingTime: string; SecondWeight: number
    TimeOut: string; NetWeight: number; Block1: string; Bunches1: number; Remarks: string
  }>(`
    SELECT
      p.${wd}                                  AS WeighingDate,
      p.${tn}                                  AS WBTicketNo,
      ISNULL(v.VHRegNo, p.WBVehicleID)         AS VHRegNo,
      ISNULL(p.FirstWeight, 0)                 AS FirstWeight,
      CONVERT(VARCHAR(8), p.WeighingTime, 108) AS WeighingTime,
      ISNULL(p.SecondWeight, 0)                AS SecondWeight,
      CONVERT(VARCHAR(8), p.TimeOut, 108)      AS TimeOut,
      ISNULL(p.${nw}, 0)                       AS NetWeight,
      ISNULL(p.Block1, '')                     AS Block1,
      ISNULL(p.Bunches1, 0)                    AS Bunches1,
      ISNULL(p.Remarks, '')                    AS Remarks
    FROM ${schema}.WBInoutPrint p
    LEFT JOIN ${schema}.WBVehicle v ON p.WBVehicleID = v.WBVehicleID
    WHERE p.${wd} >= @startDate
      AND p.${wd} <= @endDate
      AND p.${pt} = 'Product_In'
      ${estateFilter}
    ORDER BY p.${wd}, p.WeighingTime
  `)

  return result.recordset.map(r => ({
    date:        new Date(r.WeighingDate).toLocaleDateString('en-MY'),
    ticketNo:    r.WBTicketNo,
    lorryNo:     r.VHRegNo,
    grossWeight: Number(r.FirstWeight),
    timeIn:      r.WeighingTime,
    tareWeight:  Number(r.SecondWeight),
    timeOut:     r.TimeOut,
    netWeight:   Number(r.NetWeight),
    block:       r.Block1,
    bunches:     Number(r.Bunches1),
    remarks:     r.Remarks,
  }))
}

// ── 2. BLACK BUNCHES REPORT ───────────────────────────────────────────────────

export async function getBlackBunchesReport(conn: TenantConnection, filters: ReportFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt, ticketNo: tn } = conn.columns
  const { req, estateFilter } = baseReq(conn, filters, 'p')

  const result = await req.query<{
    WeighingDate: Date; WBTicketNo: string; WeighingTime: string; TimeOut: string
    NetWeight: number; Black_Bunches: number; Black_No_Bunches: number; Bunches1: number; Remarks: string
  }>(`
    SELECT
      p.${wd}                                  AS WeighingDate,
      p.${tn}                                  AS WBTicketNo,
      CONVERT(VARCHAR(8), p.WeighingTime, 108) AS WeighingTime,
      CONVERT(VARCHAR(8), p.TimeOut, 108)      AS TimeOut,
      ISNULL(p.${nw}, 0)                       AS NetWeight,
      ISNULL(g.Black_Bunches, 0)               AS Black_Bunches,
      ISNULL(g.Black_No_Bunches, 0)            AS Black_No_Bunches,
      ISNULL(p.Bunches1, 0)                    AS Bunches1,
      ISNULL(p.Remarks, '')                    AS Remarks
    FROM ${schema}.WBInoutPrint p
    INNER JOIN ${schema}.Grading g ON p.${tn} = g.${tn}
    WHERE p.${wd} >= @startDate
      AND p.${wd} <= @endDate
      AND p.${pt} = 'Product_In'
      AND g.Black_Bunches > 0
      ${estateFilter}
    ORDER BY p.${wd}, p.WeighingTime
  `)

  return result.recordset.map(r => ({
    date:           new Date(r.WeighingDate).toLocaleDateString('en-MY'),
    ticketNo:       r.WBTicketNo,
    timeIn:         r.WeighingTime,
    timeOut:        r.TimeOut,
    netWeight:      Number(r.NetWeight),
    blackBunches:   Number(r.Black_Bunches),
    noBlackBunches: Number(r.Black_No_Bunches),
    bunches:        Number(r.Bunches1),
    remarks:        r.Remarks,
  }))
}

// ── 3. MONTHLY RECEIVING BY FIELD ─────────────────────────────────────────────

export async function getReceivingByField(conn: TenantConnection, filters: ReportFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt } = conn.columns
  const { req, estateFilter } = baseReq(conn, filters, 'p')

  const result = await req.query<{
    WeighingDate: Date; WBTicketNo: string; VHRegNo: string
    FirstWeight: number; WeighingTime: string; SecondWeight: number
    TimeOut: string; NetWeight: number; Field: string; Division: string
  }>(`
    SELECT
      p.${wd}                                  AS WeighingDate,
      p.WBTicketNo,
      ISNULL(v.VHRegNo, p.WBVehicleID)         AS VHRegNo,
      ISNULL(p.FirstWeight, 0)                 AS FirstWeight,
      CONVERT(VARCHAR(8), p.WeighingTime, 108) AS WeighingTime,
      ISNULL(p.SecondWeight, 0)                AS SecondWeight,
      CONVERT(VARCHAR(8), p.TimeOut, 108)      AS TimeOut,
      ISNULL(p.${nw}, 0)                       AS NetWeight,
      ISNULL(p.Block1, 'UNASSIGNED')           AS Field,
      ISNULL(p.Div1, '')                       AS Division
    FROM ${schema}.WBInoutPrint p
    LEFT JOIN ${schema}.WBVehicle v ON p.WBVehicleID = v.WBVehicleID
    WHERE p.${wd} >= @startDate
      AND p.${wd} <= @endDate
      AND p.${pt} = 'Product_In'
      ${estateFilter}
    ORDER BY p.Block1, p.${wd}
  `)

  return result.recordset.map(r => ({
    date:        new Date(r.WeighingDate).toLocaleDateString('en-MY'),
    ticketNo:    r.WBTicketNo,
    lorryNo:     r.VHRegNo,
    grossWeight: Number(r.FirstWeight),
    timeIn:      r.WeighingTime,
    tareWeight:  Number(r.SecondWeight),
    timeOut:     r.TimeOut,
    netWeight:   Number(r.NetWeight),
    field:       r.Field,
    division:    r.Division,
  }))
}

// ── 4. PRODUCT IN SUMMARY ─────────────────────────────────────────────────────

export async function getProductInSummary(conn: TenantConnection, filters: ReportFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt, ticketNo: tn } = conn.columns
  const { req, estateFilter } = baseReq(conn, filters, 'w')

  const result = await req.query<{
    SupplierName: string; ProductName: string; Field: string
    NoOfLoad: number; Bunches: number; BlackBunches: number; NetWeight: number
  }>(`
    SELECT
      ISNULL(w.WB_SupplierName, w.SupplierCustID)                 AS SupplierName,
      ISNULL(p.ProductDescp, w.ProductID)                         AS ProductName,
      ISNULL(w.Field, '')                                         AS Field,
      COUNT(*)                                                    AS NoOfLoad,
      SUM(ISNULL(TRY_CAST(w.Bunches   AS DECIMAL(18,2)), 0))      AS Bunches,
      SUM(ISNULL(TRY_CAST(g.Black_Bunches AS DECIMAL(18,2)), 0))  AS BlackBunches,
      SUM(ISNULL(TRY_CAST(w.${nw}    AS DECIMAL(18,2)), 0))       AS NetWeight
    FROM ${schema}.WBWeighingInOut w
    LEFT JOIN ${schema}.WBProductMaster p ON w.ProductID = p.ProductID
    LEFT JOIN ${schema}.Grading g ON w.${tn} = g.${tn}
    WHERE w.${wd} >= @startDate
      AND w.${wd} <= @endDate
      AND w.${pt} = 'Product_In'
      ${estateFilter}
    GROUP BY w.WB_SupplierName, w.SupplierCustID, p.ProductDescp, w.ProductID, w.Field
    ORDER BY SupplierName, ProductName, Field
  `)

  return result.recordset.map(r => ({
    supplierName: r.SupplierName,
    productName:  r.ProductName,
    field:        r.Field,
    noOfLoad:     r.NoOfLoad,
    bunches:      Number(r.Bunches),
    blackBunches: Number(r.BlackBunches),
    netWeight:    Number(r.NetWeight),
  }))
}

// ── 5. PRODUCT OUT SUMMARY ────────────────────────────────────────────────────

export async function getProductOutSummary(conn: TenantConnection, filters: ReportFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt } = conn.columns
  const { req, estateFilter } = baseReq(conn, filters, 'w')

  const result = await req.query<{
    WeighingDate: Date; WBTicketNo: string; VHRegNo: string; SupplierName: string
    ProductName: string; NetWeight: number; DO_Number: string; Transporter: string
    WeighingTime: string; TimeOut: string
  }>(`
    SELECT
      w.${wd}                                          AS WeighingDate,
      w.WBTicketNo,
      ISNULL(v.VHRegNo, w.WBVehicleID)                 AS VHRegNo,
      ISNULL(w.WB_SupplierName, w.SupplierCustID)       AS SupplierName,
      ISNULL(p.ProductDescp, w.ProductID)               AS ProductName,
      ISNULL(w.${nw}, 0)                                AS NetWeight,
      ISNULL(w.DO_Number, '')                           AS DO_Number,
      ISNULL(w.Transporter, '')                         AS Transporter,
      CONVERT(VARCHAR(8), w.WeighingTime, 108)          AS WeighingTime,
      CONVERT(VARCHAR(8), w.TimeOut, 108)               AS TimeOut
    FROM ${schema}.WBWeighingInOut w
    LEFT JOIN ${schema}.WBVehicle v ON w.WBVehicleID = v.WBVehicleID
    LEFT JOIN ${schema}.WBProductMaster p ON w.ProductID = p.ProductID
    WHERE w.${wd} >= @startDate
      AND w.${wd} <= @endDate
      AND w.${pt} = 'Product_Out'
      ${estateFilter}
    ORDER BY w.${wd}, w.WBTicketNo
  `)

  return result.recordset.map(r => ({
    date:        new Date(r.WeighingDate).toLocaleDateString('en-MY'),
    ticketNo:    r.WBTicketNo,
    lorryNo:     r.VHRegNo,
    supplier:    r.SupplierName,
    product:     r.ProductName,
    netWeight:   Number(r.NetWeight),
    doNumber:    r.DO_Number,
    transporter: r.Transporter,
    timeIn:      r.WeighingTime,
    timeOut:     r.TimeOut,
  }))
}

// ── 6. SUNDAY CROP BY FIELD ───────────────────────────────────────────────────

export async function getSundayCropByField(conn: TenantConnection, filters: ReportFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, ticketNo: tn } = conn.columns
  const { req, estateFilter } = baseReq(conn, filters, 'p')

  const result = await req.query<{
    WeighingDate: Date; Ticket_No: string; Block: string; Division: string
    YOP: string; Loader: string; Bunches: number; NetWeight: number
  }>(`
    SELECT
      p.${wd}              AS WeighingDate,
      n.Ticket_No,
      ISNULL(n.Block, '')    AS Block,
      ISNULL(n.Division, '') AS Division,
      ISNULL(n.YOP, '')      AS YOP,
      ISNULL(n.Loader, '')   AS Loader,
      ISNULL(n.Bunches, 0)   AS Bunches,
      ISNULL(p.${nw}, 0)     AS NetWeight
    FROM ${schema}.NLFCS_Detail n
    LEFT JOIN ${schema}.WBInoutPrint p ON n.Ticket_No = p.${tn}
    WHERE p.${wd} >= @startDate
      AND p.${wd} <= @endDate
      AND n.SundayCrop = 'Y'
      ${estateFilter}
    ORDER BY n.Block, p.${wd}
  `)

  return result.recordset.map(r => ({
    date:      new Date(r.WeighingDate).toLocaleDateString('en-MY'),
    ticketNo:  r.Ticket_No,
    block:     r.Block,
    division:  r.Division,
    yop:       r.YOP,
    loader:    r.Loader,
    bunches:   Number(r.Bunches),
    netWeight: Number(r.NetWeight),
  }))
}

// ── 7. MONTHLY DISPATCH ───────────────────────────────────────────────────────

export async function getMonthlyDispatch(conn: TenantConnection, filters: ReportFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt } = conn.columns
  const { req, estateFilter } = baseReq(conn, filters, 'w')

  const result = await req.query<{
    WeighingDate: Date; WBTicketNo: string; VHRegNo: string; Transporter: string
    ProductName: string; FirstWeight: number; SecondWeight: number; NetWeight: number
    DO_Number: string; WeighingTime: string; TimeOut: string
  }>(`
    SELECT
      w.${wd}                                          AS WeighingDate,
      w.WBTicketNo,
      ISNULL(v.VHRegNo, w.WBVehicleID)                 AS VHRegNo,
      ISNULL(w.Transporter, '')                         AS Transporter,
      ISNULL(p.ProductDescp, w.ProductID)               AS ProductName,
      ISNULL(w.FirstWeight, 0)                          AS FirstWeight,
      ISNULL(w.SecondWeight, 0)                         AS SecondWeight,
      ISNULL(w.${nw}, 0)                                AS NetWeight,
      ISNULL(w.DO_Number, '')                           AS DO_Number,
      CONVERT(VARCHAR(8), w.WeighingTime, 108)          AS WeighingTime,
      CONVERT(VARCHAR(8), w.WeighingTime2, 108)         AS TimeOut
    FROM ${schema}.WBWeighingInOut w
    LEFT JOIN ${schema}.WBVehicle v ON w.WBVehicleID = v.WBVehicleID
    LEFT JOIN ${schema}.WBProductMaster p ON w.ProductID = p.ProductID
    WHERE w.${wd} >= @startDate
      AND w.${wd} <= @endDate
      AND w.${pt} = 'Product_Out'
      ${estateFilter}
    ORDER BY w.${wd}, w.WBTicketNo
  `)

  return result.recordset.map(r => ({
    date:        new Date(r.WeighingDate).toLocaleDateString('en-MY'),
    ticketNo:    r.WBTicketNo,
    lorryNo:     r.VHRegNo,
    transporter: r.Transporter,
    product:     r.ProductName,
    grossWeight: Number(r.FirstWeight),
    tareWeight:  Number(r.SecondWeight),
    netWeight:   Number(r.NetWeight),
    doNumber:    r.DO_Number,
    timeIn:      r.WeighingTime,
    timeOut:     r.TimeOut,
  }))
}

// ── 8. MONTHLY EXTERNAL WEIGHT ────────────────────────────────────────────────

export async function getExternalWeight(conn: TenantConnection, filters: ReportFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt } = conn.columns
  const { req, estateFilter } = baseReq(conn, filters, 'w')

  const result = await req.query<{
    WeighingDate: Date; WBTicketNo: string; VHRegNo: string; SupplierName: string
    FirstWeight: number; WeighingTime: string; SecondWeight: number; TimeOut: string; NetWeight: number
  }>(`
    SELECT
      w.${wd}                                          AS WeighingDate,
      w.WBTicketNo,
      ISNULL(v.VHRegNo, w.WBVehicleID)                 AS VHRegNo,
      ISNULL(w.WB_SupplierName, w.SupplierCustID)       AS SupplierName,
      ISNULL(w.FirstWeight, 0)                          AS FirstWeight,
      CONVERT(VARCHAR(8), w.WeighingTime, 108)          AS WeighingTime,
      ISNULL(w.SecondWeight, 0)                         AS SecondWeight,
      CONVERT(VARCHAR(8), w.WeighingTime2, 108)         AS TimeOut,
      ISNULL(w.${nw}, 0)                                AS NetWeight
    FROM ${schema}.WBWeighingInOut w
    LEFT JOIN ${schema}.WBVehicle v ON w.WBVehicleID = v.WBVehicleID
    WHERE w.${wd} >= @startDate
      AND w.${wd} <= @endDate
      AND w.${pt} = 'Product_Out'
      ${estateFilter}
    ORDER BY w.${wd}, w.WBTicketNo
  `)

  return result.recordset.map(r => ({
    date:        new Date(r.WeighingDate).toLocaleDateString('en-MY'),
    ticketNo:    r.WBTicketNo,
    lorryNo:     r.VHRegNo,
    supplier:    r.SupplierName,
    grossWeight: Number(r.FirstWeight),
    timeIn:      r.WeighingTime,
    tareWeight:  Number(r.SecondWeight),
    timeOut:     r.TimeOut,
    netWeight:   Number(r.NetWeight),
  }))
}

// ── 9. MONTHLY CROP REPORT ────────────────────────────────────────────────────

export async function getMonthlyCropReport(conn: TenantConnection, filters: ReportFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt } = conn.columns
  const { req, estateFilter } = baseReq(conn, filters, 'w')

  // Inline macro reduces repetition inside this complex CASE-heavy query
  const ffbIn  = `CASE WHEN p.ProductCode = 'FFB' THEN ISNULL(w.${nw},0) WHEN p.ProductCode NOT IN ('FFB','FFB-OUT') AND w.${pt}='Product_In'  THEN ISNULL(w.${nw},0) ELSE 0 END`
  const ffbOut = `CASE WHEN p.ProductCode = 'FFB-OUT' THEN ISNULL(w.${nw},0) WHEN p.ProductCode NOT IN ('FFB','FFB-OUT') AND w.${pt}='Product_Out' THEN ISNULL(w.${nw},0) ELSE 0 END`
  const trIn   = `CASE WHEN p.ProductCode = 'FFB' THEN 1 WHEN p.ProductCode NOT IN ('FFB','FFB-OUT') AND w.${pt}='Product_In'  THEN 1 ELSE 0 END`
  const trOut  = `CASE WHEN p.ProductCode = 'FFB-OUT' THEN 1 WHEN p.ProductCode NOT IN ('FFB','FFB-OUT') AND w.${pt}='Product_Out' THEN 1 ELSE 0 END`
  const pname  = `CASE WHEN p.ProductCode IN ('FFB','FFB-OUT') THEN 'FRESH FRUIT BUNCH' ELSE ISNULL(p.ProductDescp, w.ProductID) END`
  const pcode  = `CASE WHEN p.ProductCode IN ('FFB','FFB-OUT') THEN 'FFB/FFB-OUT'       ELSE ISNULL(p.ProductCode,  w.ProductID) END`

  const result = await req.query<{
    Year: number; Month: number; MonthName: string; ProductName: string; ProductCode: string
    TripsIn: number; TonnageIn: number; TripsOut: number; TonnageOut: number
    Variance: number; VariancePercentage: number
  }>(`
    SELECT
      YEAR(w.${wd})               AS Year,
      MONTH(w.${wd})              AS Month,
      FORMAT(w.${wd}, 'MMM yyyy') AS MonthName,
      ${pname}                    AS ProductName,
      ${pcode}                    AS ProductCode,
      SUM(${trIn})                AS TripsIn,
      SUM(${ffbIn})               AS TonnageIn,
      SUM(${trOut})               AS TripsOut,
      SUM(${ffbOut})              AS TonnageOut,
      SUM(${ffbIn}) - SUM(${ffbOut}) AS Variance,
      CASE WHEN SUM(${ffbIn}) > 0
        THEN (SUM(${ffbIn}) - SUM(${ffbOut})) / SUM(${ffbIn}) * 100
        ELSE 0
      END AS VariancePercentage
    FROM ${schema}.WBWeighingInOut w
    LEFT JOIN ${schema}.WBProductMaster p ON w.ProductID = p.ProductID
    WHERE w.${wd} >= @startDate
      AND w.${wd} <= @endDate
      ${estateFilter}
    GROUP BY
      YEAR(w.${wd}), MONTH(w.${wd}), FORMAT(w.${wd}, 'MMM yyyy'),
      ${pname}, ${pcode}
    ORDER BY Year, Month, ProductName
  `)

  return result.recordset.map(r => ({
    month:              r.MonthName,
    product:            r.ProductName,
    code:               r.ProductCode,
    tripsIn:            r.TripsIn,
    tonnageIn:          Number(r.TonnageIn),
    tripsOut:           r.TripsOut,
    tonnageOut:         Number(r.TonnageOut),
    variance:           Number(r.Variance),
    variancePercentage: Number(r.VariancePercentage),
  }))
}

// ── 10. SUNDAY CROP SUMMARY ───────────────────────────────────────────────────

export async function getSundayCropSummary(conn: TenantConnection, filters: ReportFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, ticketNo: tn } = conn.columns
  const { req, estateFilter } = baseReq(conn, filters, 'p')

  const result = await req.query<{
    WeighingDate: Date; Ticket_No: string; Block: string; Division: string
    Bunches: number; NetWeight: number; Loader: string
  }>(`
    SELECT
      p.${wd}              AS WeighingDate,
      n.Ticket_No,
      ISNULL(n.Block, '')    AS Block,
      ISNULL(n.Division, '') AS Division,
      ISNULL(n.Bunches, 0)   AS Bunches,
      ISNULL(p.${nw}, 0)     AS NetWeight,
      ISNULL(n.Loader, '')   AS Loader
    FROM ${schema}.NLFCS_Detail n
    LEFT JOIN ${schema}.WBInoutPrint p ON n.Ticket_No = p.${tn}
    WHERE p.${wd} >= @startDate
      AND p.${wd} <= @endDate
      AND n.SundayCrop = 'Y'
      ${estateFilter}
    ORDER BY p.${wd}, n.Ticket_No
  `)

  return result.recordset.map(r => ({
    date:      new Date(r.WeighingDate).toLocaleDateString('en-MY'),
    ticketNo:  r.Ticket_No,
    block:     r.Block,
    division:  r.Division,
    bunches:   Number(r.Bunches),
    netWeight: Number(r.NetWeight),
    loader:    r.Loader,
  }))
}