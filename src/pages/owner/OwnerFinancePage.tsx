import { useMemo } from 'react'
import { Navigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '@/store/app-store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, Progress } from '@/components/ui/misc'
import { formatMoney } from '@/lib/utils'

export function OwnerFinancePage() {
  const { session, transactions, payouts, bookings, settings } = useApp()

  const gross = transactions
    .filter((t) => t.type === 'payment' && t.status === 'completed')
    .reduce((s, t) => s + t.amount, 0)
  const fees = transactions
    .filter((t) => t.type === 'fee')
    .reduce((s, t) => s + Math.abs(t.amount), 0)
  const net = gross - fees
  const upcomingPayout = payouts.find((p) => p.status === 'pending')?.amount ?? 0
  const occupiedNights = bookings.filter((b) =>
    ['confirmed', 'checked_in', 'completed'].includes(b.status),
  ).length
  const occupancy = Math.min(100, Math.round((occupiedNights / 12) * 100))
  const goalProgress = Math.min(100, Math.round((net / settings.yearlyRevenueGoal) * 100))

  const chartData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']
    return months.map((month, i) => ({
      month,
      paid: i < 5 ? 800 + i * 120 : gross * 0.4,
      upcoming: i >= 5 ? upcomingPayout * 0.5 : 0,
      cancelled: i % 3 === 0 ? 90 : 40,
    }))
  }, [gross, upcomingPayout])

  if (session?.role === 'cohost') {
    return <Navigate to="/owner" replace />
  }

  function exportCsv() {
    const header = 'date,type,method,amount,status\n'
    const rows = transactions
      .map((t) => `${t.date},${t.type},${t.method},${t.amount},${t.status}`)
      .join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'golden-flame-transactions.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl">Finance</h1>
        <p className="text-muted-foreground">Revenue, payouts, and transaction history.</p>
      </div>

      {!settings.payoutConfigured && (
        <Alert>
          <p className="font-medium">Set up a payout method</p>
          <p className="mt-1 text-muted-foreground">
            Golden Flame doesn’t have payout details configured yet. Add them when you’re ready —
            charts still use demo earnings below.
          </p>
          <Button size="sm" className="mt-3" variant="accent" disabled>
            Connect payout (coming soon)
          </Button>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Net revenue', value: formatMoney(net) },
          { label: 'Gross earnings', value: formatMoney(gross) },
          { label: 'Occupancy', value: `${occupancy}%` },
          { label: 'Upcoming payout', value: formatMoney(upcomingPayout) },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Yearly revenue goal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-sm">
            <span>{formatMoney(net)} of {formatMoney(settings.yearlyRevenueGoal)}</span>
            <span>{goalProgress}%</span>
          </div>
          <Progress value={goalProgress} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Revenue trend</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="paid" fill="var(--chart-1)" name="Paid" radius={4} />
              <Bar dataKey="upcoming" fill="var(--chart-2)" name="Upcoming" radius={4} />
              <Bar dataKey="cancelled" fill="var(--chart-5)" name="Cancelled" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl">Transactions</h2>
          <Button variant="outline" size="sm" onClick={exportCsv}>
            Export CSV
          </Button>
        </div>
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="border-b">
                  <td className="px-4 py-3">{t.date}</td>
                  <td className="px-4 py-3 capitalize">{t.type}</td>
                  <td className="px-4 py-3">{t.method}</td>
                  <td className="px-4 py-3">{formatMoney(t.amount)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={t.status === 'completed' ? 'success' : 'warning'}>
                      {t.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
