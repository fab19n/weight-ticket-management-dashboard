import sql from 'mssql'
import type { TenantConnection } from './db'
import type { DashboardFilters } from '@/types/dashboard'

export type { DashboardFilters }

// ── HELPERS ───────────────────────────────────────────────────────────────────

function addEstateFilter(req: sql.Request, estateId: string | undefined, alias = ''): string {
  if (!estateId) return ''
  req.input('estateId', sql.VarChar(50), estateId)
  const col = alias ? `${alias}.EstateID` : 'EstateID'
  return `AND ${col} = @estateId`
}

function addProductIdsFilter(
  req: sql.Request,
  productIds: string[] | undefined,
  alias = 'w'
): string {
  if (!productIds?.length) return ''
  const placeholders = productIds.map((_, i) => `@pid${i}`).join(', ')
  productIds.forEach((id, i) => req.input(`pid${i}`, sql.VarChar(50), id))
  return `AND ${alias}.ProductID IN (${placeholders})`
}

// ── 1. FFB TONNAGE BY MONTH ───────────────────────────────────────────────────

export async function getTotalFFBTonnage(conn: TenantConnection, filters: DashboardFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw } = conn.columns

  const req = conn.pool.request()
    .input('startDate', sql.Date, filters.dateRange.startDate)
    .input('endDate',   sql.Date, filters.dateRange.endDate)

  const estateFilter = addEstateFilter(req, filters.estateId)

  const result = await req.query<{
    Year: number; Month: number; MonthName: string; TotalTonnage: number; TripCount: number
  }>(`
    SELECT
      YEAR(${wd})               AS Year,
      MONTH(${wd})              AS Month,
      FORMAT(${wd}, 'MMM yyyy') AS MonthName,
      SUM(ISNULL(${nw}, 0))     AS TotalTonnage,
      COUNT(*)                   AS TripCount
    FROM ${schema}.WBWeighingInOut
    WHERE ${wd} >= @startDate
      AND ${wd} <= @endDate
      AND ProductID LIKE 'LKBC%'
      ${estateFilter}
    GROUP BY YEAR(${wd}), MONTH(${wd}), FORMAT(${wd}, 'MMM yyyy')
    ORDER BY Year, Month
  `)

  return result.recordset.map(r => ({
    year: r.Year, month: r.Month, monthName: r.MonthName,
    totalTonnage: Number(r.TotalTonnage), tripCount: r.TripCount,
  }))
}

// ── 2. TOTAL TRIPS IN ─────────────────────────────────────────────────────────

export async function getTotalTripsIn(conn: TenantConnection, filters: DashboardFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt } = conn.columns

  const req = conn.pool.request()
    .input('startDate', sql.Date, filters.dateRange.startDate)
    .input('endDate',   sql.Date, filters.dateRange.endDate)

  const estateFilter = addEstateFilter(req, filters.estateId)

  const result = await req.query<{ TotalTrips: number; TotalTonnage: number }>(`
    SELECT COUNT(*) AS TotalTrips, SUM(ISNULL(${nw}, 0)) AS TotalTonnage
    FROM ${schema}.WBWeighingInOut
    WHERE ${wd} >= @startDate
      AND ${wd} <= @endDate
      AND ${pt} = 'Product_In'
      ${estateFilter}
  `)

  return {
    totalTrips:   result.recordset[0]?.TotalTrips   ?? 0,
    totalTonnage: Number(result.recordset[0]?.TotalTonnage ?? 0),
  }
}

// ── 3. TOTAL TRIPS OUT ────────────────────────────────────────────────────────

export async function getTotalTripsOut(conn: TenantConnection, filters: DashboardFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt } = conn.columns

  const req = conn.pool.request()
    .input('startDate', sql.Date, filters.dateRange.startDate)
    .input('endDate',   sql.Date, filters.dateRange.endDate)

  const estateFilter = addEstateFilter(req, filters.estateId)

  const result = await req.query<{ TotalTrips: number; TotalTonnage: number }>(`
    SELECT COUNT(*) AS TotalTrips, SUM(ISNULL(${nw}, 0)) AS TotalTonnage
    FROM ${schema}.WBWeighingInOut
    WHERE ${wd} >= @startDate
      AND ${wd} <= @endDate
      AND ${pt} = 'Product_Out'
      ${estateFilter}
  `)

  return {
    totalTrips:   result.recordset[0]?.TotalTrips   ?? 0,
    totalTonnage: Number(result.recordset[0]?.TotalTonnage ?? 0),
  }
}

// ── 4. TONNAGE BREAKDOWN BY PRODUCT ──────────────────────────────────────────

export async function getTonnageByProduct(conn: TenantConnection, filters: DashboardFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt } = conn.columns

  const req = conn.pool.request()
    .input('startDate', sql.Date, filters.dateRange.startDate)
    .input('endDate',   sql.Date, filters.dateRange.endDate)

  const estateFilter  = addEstateFilter(req, filters.estateId, 'w')
  const productFilter = addProductIdsFilter(req, filters.productIds, 'w')

  const result = await req.query<{
    ProductID: string; ProductName: string | null; Product_Type: string
    TotalTonnage: number; TripCount: number; AvgTonnagePerTrip: number
  }>(`
    SELECT
      w.ProductID,
      p.ProductDescp              AS ProductName,
      w.${pt}                     AS Product_Type,
      SUM(ISNULL(w.${nw}, 0))    AS TotalTonnage,
      COUNT(*)                    AS TripCount,
      AVG(ISNULL(w.${nw}, 0))    AS AvgTonnagePerTrip
    FROM ${schema}.WBWeighingInOut w
    LEFT JOIN ${schema}.WBProductMaster p ON w.ProductID = p.ProductID
    WHERE w.${wd} >= @startDate
      AND w.${wd} <= @endDate
      ${estateFilter}
      ${productFilter}
    GROUP BY w.ProductID, p.ProductDescp, w.${pt}
    ORDER BY TotalTonnage DESC
  `)

  return result.recordset.map(r => ({
    productId:        r.ProductID,
    productName:      r.ProductName ?? r.ProductID,
    productType:      r.Product_Type,
    totalTonnage:     Number(r.TotalTonnage),
    tripCount:        r.TripCount,
    avgTonnagePerTrip: Number(r.AvgTonnagePerTrip),
  }))
}

// ── 5. FFB TONNAGE IN BY MONTH ────────────────────────────────────────────────

export async function getFFBTonnageIn(conn: TenantConnection, filters: DashboardFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt } = conn.columns

  const req = conn.pool.request()
    .input('startDate', sql.Date, filters.dateRange.startDate)
    .input('endDate',   sql.Date, filters.dateRange.endDate)

  const estateFilter = addEstateFilter(req, filters.estateId, 'w')

  const result = await req.query<{
    Year: number; Month: number; MonthName: string
    ProductID: string; ProductName: string | null; TotalTonnage: number; TripCount: number
  }>(`
    SELECT
      YEAR(w.${wd})               AS Year,
      MONTH(w.${wd})              AS Month,
      FORMAT(w.${wd}, 'MMM yyyy') AS MonthName,
      w.ProductID,
      p.ProductDescp              AS ProductName,
      SUM(ISNULL(w.${nw}, 0))    AS TotalTonnage,
      COUNT(*)                    AS TripCount
    FROM ${schema}.WBWeighingInOut w
    LEFT JOIN ${schema}.WBProductMaster p ON w.ProductID = p.ProductID
    WHERE w.${wd} >= @startDate
      AND w.${wd} <= @endDate
      AND w.${pt} = 'Product_In'
      ${estateFilter}
    GROUP BY YEAR(w.${wd}), MONTH(w.${wd}), FORMAT(w.${wd}, 'MMM yyyy'), w.ProductID, p.ProductDescp
    ORDER BY Year, Month, TotalTonnage DESC
  `)

  return result.recordset.map(r => ({
    year: r.Year, month: r.Month, monthName: r.MonthName,
    productId: r.ProductID, productName: r.ProductName ?? r.ProductID,
    totalTonnage: Number(r.TotalTonnage), tripCount: r.TripCount,
  }))
}

// ── 6. FFB TONNAGE OUT BY MONTH ───────────────────────────────────────────────

export async function getFFBTonnageOut(conn: TenantConnection, filters: DashboardFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt } = conn.columns

  const req = conn.pool.request()
    .input('startDate', sql.Date, filters.dateRange.startDate)
    .input('endDate',   sql.Date, filters.dateRange.endDate)

  const estateFilter = addEstateFilter(req, filters.estateId, 'w')

  const result = await req.query<{
    Year: number; Month: number; MonthName: string
    ProductID: string; ProductName: string | null; TotalTonnage: number; TripCount: number
  }>(`
    SELECT
      YEAR(w.${wd})               AS Year,
      MONTH(w.${wd})              AS Month,
      FORMAT(w.${wd}, 'MMM yyyy') AS MonthName,
      w.ProductID,
      p.ProductDescp              AS ProductName,
      SUM(ISNULL(w.${nw}, 0))    AS TotalTonnage,
      COUNT(*)                    AS TripCount
    FROM ${schema}.WBWeighingInOut w
    LEFT JOIN ${schema}.WBProductMaster p ON w.ProductID = p.ProductID
    WHERE w.${wd} >= @startDate
      AND w.${wd} <= @endDate
      AND w.${pt} = 'Product_Out'
      ${estateFilter}
    GROUP BY YEAR(w.${wd}), MONTH(w.${wd}), FORMAT(w.${wd}, 'MMM yyyy'), w.ProductID, p.ProductDescp
    ORDER BY Year, Month, TotalTonnage DESC
  `)

  return result.recordset.map(r => ({
    year: r.Year, month: r.Month, monthName: r.MonthName,
    productId: r.ProductID, productName: r.ProductName ?? r.ProductID,
    totalTonnage: Number(r.TotalTonnage), tripCount: r.TripCount,
  }))
}

// ── 7. VARIANCE ANALYSIS ──────────────────────────────────────────────────────

export async function getVarianceAnalysis(conn: TenantConnection, filters: DashboardFilters) {
  const { schema } = conn
  const { weighingDate: wd, netWeight: nw, productType: pt } = conn.columns

  const req = conn.pool.request()
    .input('startDate', sql.Date, filters.dateRange.startDate)
    .input('endDate',   sql.Date, filters.dateRange.endDate)

  const estateFilter = addEstateFilter(req, filters.estateId)

  const result = await req.query<{
    Year: number; Month: number; MonthName: string
    TonnageIn: number; TonnageOut: number; Variance: number
    VariancePercentage: number; TripsIn: number; TripsOut: number
  }>(`
    SELECT
      YEAR(${wd})               AS Year,
      MONTH(${wd})              AS Month,
      FORMAT(${wd}, 'MMM yyyy') AS MonthName,
      SUM(CASE WHEN ${pt} = 'Product_In'  THEN ISNULL(${nw}, 0) ELSE 0 END) AS TonnageIn,
      SUM(CASE WHEN ${pt} = 'Product_Out' THEN ISNULL(${nw}, 0) ELSE 0 END) AS TonnageOut,
      SUM(CASE WHEN ${pt} = 'Product_Out' THEN ISNULL(${nw}, 0) ELSE 0 END) -
        SUM(CASE WHEN ${pt} = 'Product_In' THEN ISNULL(${nw}, 0) ELSE 0 END) AS Variance,
      CASE
        WHEN SUM(CASE WHEN ${pt} = 'Product_Out' THEN ISNULL(${nw}, 0) ELSE 0 END) > 0
        THEN ((SUM(CASE WHEN ${pt} = 'Product_Out' THEN ISNULL(${nw}, 0) ELSE 0 END) -
               SUM(CASE WHEN ${pt} = 'Product_In'  THEN ISNULL(${nw}, 0) ELSE 0 END)) /
              SUM(CASE WHEN ${pt} = 'Product_Out' THEN ISNULL(${nw}, 0) ELSE 0 END)) * 100
        ELSE 0
      END AS VariancePercentage,
      SUM(CASE WHEN ${pt} = 'Product_In'  THEN 1 ELSE 0 END) AS TripsIn,
      SUM(CASE WHEN ${pt} = 'Product_Out' THEN 1 ELSE 0 END) AS TripsOut
    FROM ${schema}.WBWeighingInOut
    WHERE ${wd} >= @startDate
      AND ${wd} <= @endDate
      ${estateFilter}
      AND ProductID IN ('LKBC6','LKBC7','LKBC8','LKBC9','LKB6','LKB7','LKB8','LKB9')
    GROUP BY YEAR(${wd}), MONTH(${wd}), FORMAT(${wd}, 'MMM yyyy')
    ORDER BY Year, Month
  `)

  return result.recordset.map(r => ({
    year: r.Year, month: r.Month, monthName: r.MonthName,
    tonnageIn:          Number(r.TonnageIn),
    tonnageOut:         Number(r.TonnageOut),
    variance:           Number(r.Variance),
    variancePercentage: Number(r.VariancePercentage),
    tripsIn:  r.TripsIn,
    tripsOut: r.TripsOut,
  }))
}

// ── 8. PRODUCTS LIST ──────────────────────────────────────────────────────────

export async function getAllProducts(conn: TenantConnection) {
  const result = await conn.pool.request().query<{
    ProductID: string; ProductCode: string; ProductDescp: string
  }>(`
    SELECT TOP 200 ProductID, ProductCode, ProductDescp
    FROM ${conn.schema}.WBProductMaster
    ORDER BY ProductID
  `)

  return result.recordset.map(p => ({ id: p.ProductID, code: p.ProductCode, name: p.ProductDescp }))
}