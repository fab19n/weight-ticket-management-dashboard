'use client'

import { useState, useEffect } from 'react'
import { getFiveMonthRange } from '@/lib/date-utils'
import type {
  DashboardFilters,
  DashboardApiResponse,
  DashboardData,
  Product,
  Estate,
  ConsolidatedSummary,
  EstateDashboardData,
} from '@/types/dashboard'

interface DashboardState {
  mode: 'single' | 'all' | null
  // populated when mode === 'single'
  singleData: DashboardData | null
  // populated when mode === 'all'
  consolidated: ConsolidatedSummary | null
  byEstate: EstateDashboardData[]
}

const EMPTY_STATE: DashboardState = {
  mode: null,
  singleData: null,
  consolidated: null,
  byEstate: [],
}

export function useDashboard() {
  const [state,    setState]    = useState<DashboardState>(EMPTY_STATE)
  const [products, setProducts] = useState<Product[]>([])
  const [estates,  setEstates]  = useState<Estate[]>([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState<string | null>(null)

  const [filters, setFilters] = useState<DashboardFilters>(() => ({
    dateRange: getFiveMonthRange(),
  }))

  const fetchDashboardData = async (currentFilters: DashboardFilters) => {
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      params.append('startDate', currentFilters.dateRange.startDate.toISOString())
      params.append('endDate',   currentFilters.dateRange.endDate.toISOString())
      if (currentFilters.estateId)         params.append('estateId',   currentFilters.estateId)
      if (currentFilters.productIds?.length) params.append('productIds', currentFilters.productIds.join(','))

      const response = await fetch(`/api/dashboard?${params.toString()}`)
      const result: DashboardApiResponse = await response.json()

      if (!result.success) {
        setError((result as { success: false; error: string }).error || 'Failed to fetch data')
        return
      }

      if (result.mode === 'single') {
        setState({ mode: 'single', singleData: result.data, consolidated: null, byEstate: [] })
      } else {
        setState({ mode: 'all', singleData: null, consolidated: result.consolidated, byEstate: result.byEstate })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  // Fetch filter options once on mount
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [productsRes, estatesRes] = await Promise.all([
          fetch('/api/filters/products'),
          fetch('/api/filters/estates'),
        ])
        const productsData = await productsRes.json()
        const estatesData  = await estatesRes.json()
        if (productsData.success) setProducts(productsData.data)
        if (estatesData.success)  setEstates(estatesData.data)
      } catch (err) {
        console.error('Failed to fetch filter options:', err)
      }
    }
    fetchFilters()
  }, [])

  useEffect(() => {
    fetchDashboardData(filters)
  }, [filters])

  return {
    ...state,
    products,
    estates,
    loading,
    error,
    filters,
    setFilters,
    refetch: () => fetchDashboardData(filters),
  }
}