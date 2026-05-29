'use client'

import { useDashboard } from '@/hooks/useDashboard'
import { DashboardFilters } from '@/components/dashboard/DashboardFilters'
import { MetricCards } from '@/components/dashboard/MetricCards'
import { TonnageChart } from '@/components/dashboard/TonnageChart'
import { ProductBreakdown } from '@/components/dashboard/ProductBreakdown'
import { VarianceTable } from '@/components/dashboard/VarianceTable'
import { DashboardSkeleton } from '@/components/dashboard/DashboardSkeleton'
import { DashboardError } from '@/components/dashboard/DashboardError'
import { Button } from '@/components/ui/button'
import { FileText } from 'lucide-react'
import Link from 'next/link'
import type { TripData } from '@/types/dashboard'

export default function DashboardPage() {
  const {
    mode,
    singleData,
    consolidated,
    byEstate,
    products,
    estates,
    loading,
    error,
    filters,
    setFilters,
    refetch,
  } = useDashboard()

  const hasData = mode !== null && (singleData !== null || consolidated !== null)

  if (loading && !hasData) {
    return (
      <div className="container mx-auto p-6">
        <DashboardSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <DashboardError error={error} onRetry={refetch} />
      </div>
    )
  }

  if (!hasData) {
    return (
      <div className="container mx-auto p-6">
        <p>No data available</p>
      </div>
    )
  }

  // Construct TripData shapes for MetricCards — reused unchanged for both modes.
  // Single mode: use singleData directly.
  // All mode: construct from consolidated totals so the KPI row shows aggregated numbers.
  const tripsInData: TripData = mode === 'single'
    ? singleData!.tripsIn
    : { totalTrips: consolidated!.totalTripsIn, totalTonnage: consolidated!.totalTonnageIn }

  const tripsOutData: TripData = mode === 'single'
    ? singleData!.tripsOut
    : { totalTrips: consolidated!.totalTripsOut, totalTonnage: consolidated!.totalTonnageOut }

  return (
    <div className="container mx-auto p-6 space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Weighbridge Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor and analyze weighbridge operations
          </p>
        </div>
        <Link href="/reports">
          <Button className="bg-green-700 hover:bg-green-800 text-white">
            <FileText className="mr-2 h-4 w-4" />
            Reports
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <DashboardFilters
        filters={filters}
        products={products}
        estates={estates}
        onFiltersChange={setFilters}
        onRefresh={refetch}
      />

      {/* KPI row — consolidated totals in all-estates mode, single estate otherwise */}
      <MetricCards tripsIn={tripsInData} tripsOut={tripsOutData} />

      {/* SINGLE ESTATE */}
      {mode === 'single' && singleData && (
        <>
          <div className="grid gap-4 md:grid-cols-7">
            <TonnageChart data={singleData.varianceAnalysis} />
            <ProductBreakdown data={singleData.tonnageByProduct} />
          </div>
          <VarianceTable data={singleData.varianceAnalysis} />
        </>
      )}

      {/* ALL ESTATES — one section per estate below the consolidated KPIs */}
      {mode === 'all' && byEstate.map((estate) => (
        <div key={estate.estateId} className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight border-b pb-2">
            {estate.displayName}
          </h2>
          <div className="grid gap-4 md:grid-cols-7">
            <TonnageChart data={estate.data.varianceAnalysis} />
            <ProductBreakdown data={estate.data.tonnageByProduct} />
          </div>
          <VarianceTable data={estate.data.varianceAnalysis} />
        </div>
      ))}

    </div>
  )
}