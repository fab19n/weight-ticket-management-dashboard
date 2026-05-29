'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { VarianceData } from '@/types/dashboard'

interface VarianceTableProps {
  data: VarianceData[]
}

export function VarianceTable({ data }: VarianceTableProps) {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Variance Analysis</CardTitle>
        <CardDescription>
          Detailed monthly variance between IN and OUT tonnage
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead className="text-right">Tonnage IN</TableHead>
              <TableHead className="text-right">Trips IN</TableHead>
              <TableHead className="text-right">Tonnage OUT</TableHead>
              <TableHead className="text-right">Trips OUT</TableHead>
              <TableHead className="text-right">Variance</TableHead>
              <TableHead className="text-right">Variance %</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={`${row.year}-${row.month}`}>
                <TableCell className="font-medium">{row.monthName}</TableCell>
                <TableCell className="text-right">
                  {row.tonnageIn.toLocaleString(undefined, { maximumFractionDigits: 2 })} MT
                </TableCell>
                <TableCell className="text-right">{row.tripsIn}</TableCell>
                <TableCell className="text-right">
                  {row.tonnageOut.toLocaleString(undefined, { maximumFractionDigits: 2 })} MT
                </TableCell>
                <TableCell className="text-right">{row.tripsOut}</TableCell>
                <TableCell className="text-right">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold
                    ${row.variance >= 0 
                      ? 'bg-green-800 text-white' 
                      : 'bg-red-600 text-white'}`}>
                    {row.variance >= 0 ? '+' : ''}
                    {row.variance.toLocaleString(undefined, { maximumFractionDigits: 2 })} MT
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <span className={`font-semibold ${row.variancePercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {row.variancePercentage >= 0 ? '+' : ''}{row.variancePercentage.toFixed(2)}%
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}