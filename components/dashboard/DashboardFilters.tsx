'use client'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DateRangePicker } from './DateRangePicker'
import { MultiSelect } from './MultiSelect'
import { RefreshCw, Download } from 'lucide-react'
import type { DashboardFilters as Filters, Product, Estate } from '@/types/dashboard'

interface DashboardFiltersProps {
  filters: Filters
  products: Product[]
  estates: Estate[]
  onFiltersChange: (filters: Filters) => void
  onRefresh: () => void
}

export function DashboardFilters({
  filters,
  products,
  estates,
  onFiltersChange,
  onRefresh,
}: DashboardFiltersProps) {
  const productOptions = products.map(p => ({ value: p.id, label: `${p.name} - ${p.code}`}))

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        {/* Date Range Picker */}
        <DateRangePicker
          dateRange={filters.dateRange}
          onChange={(dateRange) => onFiltersChange({ ...filters, dateRange })}
        />

        {/* Estate Filter */}
        <Select
          value={filters.estateId || 'all'}
          onValueChange={(value) =>
            onFiltersChange({
              ...filters,
              estateId: value === 'all' ? undefined : value
            })
          }
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select Estate" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Estates</SelectItem>
            {estates.map((estate) => (
              <SelectItem key={estate.id} value={estate.id}>
                {estate.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Product Multi-Select */}
        <MultiSelect
          options={productOptions}
          selected={filters.productIds || []}
          onChange={(productIds) =>
            onFiltersChange({
              ...filters,
              productIds: productIds.length > 0 ? productIds : undefined
            })
          }
          placeholder="Select Products"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onRefresh}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>
    </div>
  )
}