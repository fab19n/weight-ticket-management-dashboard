interface Column {
  key: string
  label: string
  align?: 'left' | 'right' | 'center'
}

interface PreviewTableProps {
  columns: Column[]
  rows: Record<string, unknown>[]
  totals?: Record<string, unknown>
}

export function PreviewTable({ columns, rows, totals }: PreviewTableProps) {
  return (
    <table style={{
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: '9px',
      marginTop: '6px'
    }}>
      <thead>
        <tr>
          {columns.map(col => (
            <th key={col.key} style={{
              background: '#1a1a1a',
              color: 'white',
              padding: '5px 4px',
              textAlign: col.align || 'center',
              fontSize: '8px',
              border: '1px solid #333'
            }}>
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} style={{ background: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
            {columns.map(col => (
              <td key={col.key} style={{
                padding: '4px',
                border: '1px solid #d1d5db',
                textAlign: col.align || 'center'
              }}>
                {String(row[col.key] ?? '')}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      {totals && (
        <tfoot>
          <tr>
            {columns.map(col => (
              <td key={col.key} style={{
                padding: '5px 4px',
                fontWeight: 'bold',
                border: '1px solid #333',
                background: '#e5e7eb',
                textAlign: col.align || 'center'
              }}>
                {totals[col.key] !== undefined ? String(totals[col.key]) : ''}
              </td>
            ))}
          </tr>
        </tfoot>
      )}
    </table>
  )
}