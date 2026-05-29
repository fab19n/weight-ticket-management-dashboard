'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import type { TripData } from '@/types/dashboard'

interface MetricCardsProps {
  tripsIn: TripData
  tripsOut: TripData
}

export function MetricCards({ tripsIn, tripsOut }: MetricCardsProps) {
  const variance = tripsIn.totalTonnage - tripsOut.totalTonnage
  const variancePercentage = tripsIn.totalTonnage > 0 
    ? ((variance / tripsIn.totalTonnage) * 100).toFixed(2)
    : '0.00'

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Trips IN */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Total Trips IN
          </CardTitle>
          <ArrowDownRight className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{tripsIn.totalTrips.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            {tripsIn.totalTonnage.toLocaleString(undefined, { maximumFractionDigits: 2 })} MT
          </p>
        </CardContent>
      </Card>

      {/* Trips OUT */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Total Trips OUT
          </CardTitle>
          <ArrowUpRight className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{tripsOut.totalTrips.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            {tripsOut.totalTonnage.toLocaleString(undefined, { maximumFractionDigits: 2 })} MT
          </p>
        </CardContent>
      </Card>

      {/* Variance */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Tonnage Variance
          </CardTitle>
          {variance >= 0 ? (
            <TrendingUp className="h-4 w-4 text-green-600" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-600" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${variance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {variance >= 0 ? '+' : ''}{variance.toLocaleString(undefined, { maximumFractionDigits: 2 })} MT
          </div>
          <p className="text-xs text-muted-foreground">
            {variancePercentage}% of total IN
          </p>
        </CardContent>
      </Card>

      {/* Total Tonnage */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Net Movement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {(tripsIn.totalTonnage + tripsOut.totalTonnage).toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-muted-foreground">
            Total MT (IN + OUT)
          </p>
        </CardContent>
      </Card>
    </div>
  )
}