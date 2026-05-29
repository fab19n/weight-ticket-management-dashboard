'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { X, FileText, FileSpreadsheet, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import {
  InternalReceivingPreview,
  BlackBunchesPreview,
  ReceivingByFieldPreview,
  ProductInSummaryPreview,
  ProductOutSummaryPreview,
  SundayCropByFieldPreview,
  DispatchPreview,
  ExternalWeightPreview,
  CropReportPreview,
  SundayCropSummaryPreview
} from './previews/index'

// estateName is intentionally absent — the server resolves it from
// WBEstateDetails and returns it in the response. Only estateId is sent.
interface ReportPreviewModalProps {
  reportId:    string
  reportLabel: string
  dateRange:   { startDate: Date; endDate: Date }
  estateId:    string
  onClose:     () => void
}

const PREVIEW_MAP: Record<string, React.ComponentType<{ data: any[]; meta: any }>> = {
  'internal-receiving':   InternalReceivingPreview,
  'black-bunches':        BlackBunchesPreview,
  'receiving-by-field':   ReceivingByFieldPreview,
  'product-in-summary':   ProductInSummaryPreview,
  'product-out-summary':  ProductOutSummaryPreview,
  'sunday-crop-by-field': SundayCropByFieldPreview,
  'dispatch':             DispatchPreview,
  'external-weight':      ExternalWeightPreview,
  'crop-report':          CropReportPreview,
  'sunday-crop-summary':  SundayCropSummaryPreview,
}

export function ReportPreviewModal({
  reportId,
  reportLabel,
  dateRange,
  estateId,
  onClose,
}: ReportPreviewModalProps) {
  const [data,             setData]             = useState<any[]>([])
  const [meta,             setMeta]             = useState<any>(null)
  const [loading,          setLoading]          = useState(true)
  const [error,            setError]            = useState<string | null>(null)
  const [downloadingPdf,   setDownloadingPdf]   = useState(false)
  const [downloadingExcel, setDownloadingExcel] = useState(false)

  // estateId is all the server needs — company name and estate name come back
  // in the response body from WBEstateDetails, not from the client.
  const params = new URLSearchParams({
    startDate: dateRange.startDate.toISOString(),
    endDate:   dateRange.endDate.toISOString(),
    estateId,
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const res = await fetch(`/api/reports/${reportId}/data?${params}`)
        if (!res.ok) {
          const json = await res.json().catch(() => ({}))
          throw new Error(json.error || `HTTP ${res.status}`)
        }
        const json = await res.json()
        setData(json.data || [])
        setMeta(json.filters) // { companyName, estateName, dateFrom, dateTo, printDate }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [reportId, estateId])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const handleDownload = async (type: 'pdf' | 'excel') => {
    const setDl = type === 'pdf' ? setDownloadingPdf : setDownloadingExcel
    setDl(true)
    try {
      const url = type === 'pdf'
        ? `/api/reports/${reportId}?${params}`
        : `/api/reports/${reportId}/excel?${params}`

      const res = await fetch(url)
      if (!res.ok) throw new Error('Failed to generate')

      const blob     = await res.blob()
      const ext      = type === 'pdf' ? 'pdf' : 'xlsx'
      const filename = `${reportLabel.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd')}.${ext}`
      const link     = document.createElement('a')
      link.href      = URL.createObjectURL(blob)
      link.download  = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(link.href)
    } catch {
      alert(`Failed to download ${type.toUpperCase()}. Please try again.`)
    } finally {
      setDl(false)
    }
  }

  const PreviewComponent = PREVIEW_MAP[reportId]

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.75)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <style dangerouslySetInnerHTML={{ __html: `
        .a4-page-container {
          width: 794px;
          background: white;
          padding: 40px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.3);
          font-family: Arial, sans-serif;
          position: relative;
          margin-bottom: 20px;
        }
        .a4-page-container:last-child { margin-bottom: 0; }
      `}} />

      {/* Toolbar */}
      <div style={{
        background: '#1f2937',
        padding: '10px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <div style={{ color: 'white', fontWeight: 'bold', fontSize: '14px' }}>
          Preview: {reportLabel}
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <Button
            size="sm"
            onClick={() => handleDownload('pdf')}
            disabled={downloadingPdf || loading}
            style={{ background: '#dc2626', color: 'white', border: 'none' }}
          >
            {downloadingPdf
              ? <Loader2 className="mr-2 h-3 w-3 animate-spin" />
              : <FileText className="mr-2 h-3 w-3" />}
            {downloadingPdf ? 'Generating...' : 'Download PDF'}
          </Button>

          <Button
            size="sm"
            onClick={() => handleDownload('excel')}
            disabled={downloadingExcel || loading}
            style={{ background: '#16a34a', color: 'white', border: 'none' }}
          >
            {downloadingExcel
              ? <Loader2 className="mr-2 h-3 w-3 animate-spin" />
              : <FileSpreadsheet className="mr-2 h-3 w-3" />}
            {downloadingExcel ? 'Generating...' : 'Download Excel'}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={onClose}
            style={{ color: 'white', borderColor: '#6b7280', background: 'transparent' }}
          >
            <X className="h-4 w-4 mr-1" /> Close
          </Button>
        </div>
      </div>

      {/* Preview content */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px',
        display: 'flex',
        justifyContent: 'center',
        background: '#525252',
      }}>
        <div style={{ width: '794px' }}>

          {loading && (
            <div className="a4-page-container" style={{ minHeight: '1123px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center', color: '#6b7280' }}>
                <Loader2 style={{ width: '32px', height: '32px', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
                <span>Loading report data...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="a4-page-container" style={{ minHeight: '1123px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center', color: '#dc2626' }}>
                <span style={{ fontSize: '18px', display: 'block', marginBottom: '8px' }}>⚠</span>
                <span>Error: {error}</span>
              </div>
            </div>
          )}

          {!loading && !error && data.length === 0 && (
            <div className="a4-page-container" style={{ minHeight: '1123px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center', color: '#6b7280' }}>
                <span style={{ fontSize: '18px', display: 'block', marginBottom: '8px' }}>📄</span>
                <span>No data found for the selected period.</span>
              </div>
            </div>
          )}

          {!loading && !error && data.length > 0 && meta && PreviewComponent && (
            <MultiPagePreview
              PreviewComponent={PreviewComponent}
              data={data}
              meta={meta}
            />
          )}

        </div>
      </div>
    </div>
  )
}

function MultiPagePreview({ PreviewComponent, data, meta }: {
  PreviewComponent: React.ComponentType<{ data: any[]; meta: any }>
  data: any[]
  meta: any
}) {
  const ROWS_PER_PAGE = 30
  const pageCount     = Math.ceil(data.length / ROWS_PER_PAGE)
  const pages         = Array.from({ length: pageCount }, (_, i) =>
    data.slice(i * ROWS_PER_PAGE, (i + 1) * ROWS_PER_PAGE)
  )

  return (
    <>
      {pages.map((pageData, i) => (
        <div key={i} className="a4-page-container">
          <PreviewComponent data={pageData} meta={meta} />
        </div>
      ))}
    </>
  )
}