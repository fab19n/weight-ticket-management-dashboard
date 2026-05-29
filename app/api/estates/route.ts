import { NextResponse } from 'next/server'
import { getTenants } from '@/lib/tenants'

export async function GET() {
  try {
    const estates = getTenants().map(t => ({ id: t.estateId, name: t.displayName }))
    return NextResponse.json({ success: true, data: estates })
  } catch (error) {
    console.error('Estates filter error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
