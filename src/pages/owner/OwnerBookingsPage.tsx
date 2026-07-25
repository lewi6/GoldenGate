import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { useApp } from '@/store/app-store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatMoney } from '@/lib/utils'
import type { Booking, BookingStatus } from '@/types'

const statuses: Array<BookingStatus | 'all'> = [
  'all',
  'pending',
  'confirmed',
  'checked_in',
  'completed',
  'cancelled',
]

function statusVariant(status: BookingStatus) {
  if (status === 'pending') return 'warning' as const
  if (status === 'cancelled') return 'destructive' as const
  if (status === 'confirmed' || status === 'checked_in') return 'success' as const
  return 'secondary' as const
}

export function OwnerBookingsPage() {
  const { bookings, rooms, updateBookingStatus } = useApp()
  const [filter, setFilter] = useState<BookingStatus | 'all'>('all')
  const [selected, setSelected] = useState<Booking | null>(null)

  const filtered = useMemo(
    () => (filter === 'all' ? bookings : bookings.filter((b) => b.status === filter)),
    [bookings, filter],
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">Bookings</h1>
        <p className="text-muted-foreground">Confirm, decline, and review reservations.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
          <Button
            key={s}
            size="sm"
            variant={filter === s ? 'default' : 'outline'}
            onClick={() => setFilter(s)}
            className="capitalize"
          >
            {s.replace('_', ' ')}
          </Button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Guest</th>
              <th className="px-4 py-3 font-medium">Room</th>
              <th className="px-4 py-3 font-medium">Dates</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr
                key={b.id}
                className="cursor-pointer border-b hover:bg-muted/40"
                onClick={() => setSelected(b)}
              >
                <td className="px-4 py-3">
                  <p className="font-medium">{b.guestName}</p>
                  <p className="text-xs text-muted-foreground">{b.guestContact}</p>
                </td>
                <td className="px-4 py-3">
                  {rooms.find((r) => r.id === b.roomId)?.name ?? b.roomId}
                </td>
                <td className="px-4 py-3">
                  {format(parseISO(b.checkIn), 'MMM d')} –{' '}
                  {format(parseISO(b.checkOut), 'MMM d')}
                </td>
                <td className="px-4 py-3 capitalize">{b.source}</td>
                <td className="px-4 py-3">
                  <Badge variant={statusVariant(b.status)}>
                    {b.status.replace('_', ' ')}
                  </Badge>
                </td>
                <td className="px-4 py-3">{formatMoney(b.totalAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Booking detail</SheetTitle>
            <SheetDescription>{selected?.id}</SheetDescription>
          </SheetHeader>
          {selected && (
            <div className="mt-6 space-y-4 text-sm">
              <p>
                <span className="text-muted-foreground">Guest:</span> {selected.guestName}
              </p>
              <p>
                <span className="text-muted-foreground">Contact:</span> {selected.guestContact}
              </p>
              <p>
                <span className="text-muted-foreground">Payment:</span>{' '}
                {(selected.paymentMethod ?? selected.paymentStatus).replaceAll('_', ' ')}
              </p>
              <p>
                <span className="text-muted-foreground">Total:</span>{' '}
                {formatMoney(selected.totalAmount)}
              </p>
              {selected.status === 'pending' && (
                <div className="flex gap-2 pt-2">
                  <Button
                    className="flex-1"
                    onClick={() => {
                      updateBookingStatus(selected.id, 'confirmed')
                      setSelected(null)
                    }}
                  >
                    Confirm
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => {
                      updateBookingStatus(selected.id, 'cancelled')
                      setSelected(null)
                    }}
                  >
                    Decline
                  </Button>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
