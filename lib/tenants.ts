// ── COLUMN OVERRIDES ─────────────────────────────────────────────────────────
// Only specify columns that differ from the defaults in COLUMN_DEFAULTS (lib/db.ts).
// Any column not listed here will use its default name.
export interface TenantColumns {
  weighingDate?: string  // default: 'WeighingDate'
  netWeight?:    string  // default: 'NetWeight'
  productType?:  string  // default: 'Product_Type'
  ticketNo?:     string  // default: 'WBTicketNo'
}

// ── TENANT ────────────────────────────────────────────────────────────────────
export interface Tenant {
  estateId:    string
  dbName:      string        // database name on the shared SQL Server instance
  displayName: string
  schema?:     string        // default: 'Weighbridge'  — use 'dbo' if needed
  columns?:    TenantColumns // only required when column names diverge
}

function parse(): Tenant[] {
  const raw = process.env.TENANTS
  if (!raw) throw new Error('TENANTS env var is required. See .env.example.')
  return JSON.parse(raw) as Tenant[]
}

export function getTenants(): Tenant[] {
  return parse()
}

export function getTenantByEstateId(estateId: string): Tenant {
  const tenant = getTenants().find(t => t.estateId === estateId)
  if (!tenant) throw new Error(`No tenant configured for estateId: "${estateId}"`)
  return tenant
}