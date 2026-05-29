import sql from 'mssql'
import type { Tenant, TenantColumns } from './tenants'

// ── POOL MANAGER ──────────────────────────────────────────────────────────────

function makeConfig(database: string): sql.config {
  return {
    server:   process.env.DB_SERVER!,
    port:     Number(process.env.DB_PORT ?? 1433),
    database,
    user:     process.env.DB_USER!,
    password: process.env.DB_PASSWORD!,
    options: {
      encrypt:                process.env.DB_ENCRYPT    === 'true',
      trustServerCertificate: process.env.DB_TRUST_CERT === 'true',
    },
    pool: { max: 10, min: 0, idleTimeoutMillis: 30_000 },
  }
}

declare const globalThis: {
  _dbPools: Record<string, sql.ConnectionPool>
} & typeof global

if (!globalThis._dbPools) globalThis._dbPools = {}

export async function getPool(dbName: string): Promise<sql.ConnectionPool> {
  if (!globalThis._dbPools[dbName]) {
    const pool = new sql.ConnectionPool(makeConfig(dbName))
    await pool.connect()
    globalThis._dbPools[dbName] = pool
  }
  return globalThis._dbPools[dbName]
}

// ── TENANT CONNECTION ─────────────────────────────────────────────────────────
// Resolves schema and column names once — query functions receive this
// instead of a bare ConnectionPool.

// All column names as they exist in a standard Weighbridge deployment.
// A tenant can override any of these in the TENANTS env config.
const COLUMN_DEFAULTS: Required<TenantColumns> = {
  weighingDate: 'WeighingDate',
  netWeight:    'NetWeight',
  productType:  'Product_Type',
  ticketNo:     'WBTicketNo',
}

export interface ResolvedColumns extends Required<TenantColumns> {}

export interface TenantConnection {
  pool:    sql.ConnectionPool
  /** Fully-qualified schema prefix, e.g. 'Weighbridge' or 'dbo' */
  schema:  string
  /** Column names resolved against COLUMN_DEFAULTS, with tenant overrides applied */
  columns: ResolvedColumns
}

export async function getTenantConnection(tenant: Tenant): Promise<TenantConnection> {
  const pool = await getPool(tenant.dbName)
  return {
    pool,
    schema:  tenant.schema  ?? 'Weighbridge',
    columns: { ...COLUMN_DEFAULTS, ...tenant.columns },
  }
}