import { NextResponse } from 'next/server'
import { getTenants } from '@/lib/tenants'
import { getTenantConnection } from '@/lib/db'
import { getAllProducts } from '@/lib/dashboard-queries'

export async function GET() {
  try {
    const tenants = getTenants()
    const conns   = await Promise.all(tenants.map(t => getTenantConnection(t)))
    const results = await Promise.all(conns.map(conn => getAllProducts(conn)))

    const seen = new Set<string>()
    const products = results
      .flat()
      .filter(p => {
        if (seen.has(p.id)) return false
        seen.add(p.id)
        return true
      })

    return NextResponse.json({ success: true, data: products })
  } catch (error) {
    console.error('Products filter error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
