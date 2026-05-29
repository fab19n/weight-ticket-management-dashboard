'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DateRangePicker } from '@/components/dashboard/DateRangePicker'
import { FileText, Eye } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'
import { ReportPreviewModal } from '@/components/reports/ReportPreviewModal'

const REPORTS = [
  { id: 'internal-receiving',   label: 'Monthly Internal Receiving By Date' },
  { id: 'black-bunches',        label: 'Monthly Internal Receiving - Black Bunches' },
  { id: 'receiving-by-field',   label: 'Monthly Receiving By Field' },
  { id: 'product-in-summary',   label: 'Product In Summary Report' },
  { id: 'product-out-summary',  label: 'Product Out Summary Report' },
  { id: 'sunday-crop-by-field', label: 'Monthly Sunday Crop By Field' },
  { id: 'dispatch',             label: 'Monthly Dispatch Report' },
  { id: 'external-weight',      label: 'Monthly External Weight By Field' },
  { id: 'crop-report',          label: 'Monthly Crop Report' },
  { id: 'sunday-crop-summary',  label: 'Sunday Crop Summary Report' },
]

interface Estate {
  id: string
  name: string | null
}

export default function ReportsPage() {
  const now = new Date()
  const [dateRange, setDateRange] = useState({
    startDate: new Date(now.getFullYear(), now.getMonth(), 1),
    endDate:   new Date(now.getFullYear(), now.getMonth() + 1, 0),
  })
  const [estates,         setEstates]         = useState<Estate[]>([])
  const [selectedEstate,  setSelectedEstate]  = useState<Estate | null>(null)
  const [preview,         setPreview]         = useState<{ id: string; label: string } | null>(null)

  useEffect(() => {
    fetch('/api/filters/estates')
      .then(r => r.json())
      .then(json => {
        if (json.success) {
          setEstates(json.data)
          // Auto-select when there is only one estate
          if (json.data.length === 1) setSelectedEstate(json.data[0])
        }
      })
      .catch(console.error)
  }, [])

  return (
    <div className="container mx-auto p-6 space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">
            {selectedEstate?.name ?? 'Select an estate to generate reports'}
          </p>
        </div>
        <Link href="/dashboard">
          <Button variant="outline">← Back to Dashboard</Button>
        </Link>
      </div>

      {/* Filters row */}
      <div className="grid gap-4 md:grid-cols-2">

        {/* Estate selector */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Estate</CardTitle>
            <CardDescription className="text-xs">
              Select which estate to report on
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select
              value={selectedEstate?.id ?? ''}
              onValueChange={(id) => {
                const found = estates.find(e => e.id === id) ?? null
                setSelectedEstate(found)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select estate..." />
              </SelectTrigger>
              <SelectContent>
                {estates.map(e => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name ?? e.id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Date range */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Report Period</CardTitle>
            <CardDescription className="text-xs">
              Select date range to apply to all reports
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DateRangePicker dateRange={dateRange} onChange={setDateRange} />
          </CardContent>
        </Card>

      </div>

      {/* Report cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {REPORTS.map(report => (
          <Card
            key={report.id}
            className={`hover:shadow-md transition-shadow ${!selectedEstate ? 'opacity-50' : ''}`}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4 text-green-600" />
                {report.label}
              </CardTitle>
              <CardDescription className="text-xs">
                {format(dateRange.startDate, 'dd MMM yyyy')} — {format(dateRange.endDate, 'dd MMM yyyy')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                size="sm"
                disabled={!selectedEstate}
                onClick={() => selectedEstate && setPreview({ id: report.id, label: report.label })}
                className="bg-green-700 hover:bg-green-800 text-white"
              >
                <Eye className="mr-2 h-3 w-3" />
                Preview & Download
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Preview Modal — only mounts when both estate and report are selected */}
      {preview && selectedEstate && (
        <ReportPreviewModal
          reportId={preview.id}
          reportLabel={preview.label}
          dateRange={dateRange}
          estateId={selectedEstate.id}
          onClose={() => setPreview(null)}
        />
      )}

    </div>
  )
}