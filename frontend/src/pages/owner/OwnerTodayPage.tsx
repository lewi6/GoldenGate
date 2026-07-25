import { Link } from 'react-router-dom'
import { format, parseISO, isToday, isBefore, isAfter, addDays } from 'date-fns'
import { useApp } from '@/store/app-store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert } from '@/components/ui/misc'
import { formatMoney } from '@/lib/utils'
import type { Booking } from '@/types'

function bookingRoomName(rooms: ReturnType<typeof useApp>['rooms'], b: Booking) {
  return rooms.find((r) => r.id === b.roomId)?.name ?? b.roomId
}

export function OwnerTodayPage() {
  const { session, bookings, rooms, settings, resetDemo } = useApp()
  const today = new Date()

  const buckets = {
    checkout: bookings.filter(
      (b) => b.status !== 'cancelled' && format(parseISO(b.checkOut), 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd'),
    ),
    hosting: bookings.filter(
      (b) =>
        b.status === 'checked_in' ||
        (b.status === 'confirmed' &&
          !isAfter(parseISO(b.checkIn), today) &&
          isAfter(parseISO(b.checkOut), today)),
    ),
    arriving: bookings.filter(
      (b) =>
        b.status === 'confirmed' &&
        !isBefore(parseISO(b.checkIn), today) &&
        !isAfter(parseISO(b.checkIn), addDays(today, 2)),
    ),
    upcoming: bookings.filter(
      (b) => b.status === 'confirmed' && isAfter(parseISO(b.checkIn), addDays(today, 2)),
    ),
    pending: bookings.filter((b) => b.status === 'pending'),
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Welcome back, {session?.name}</h1>
          <p className="text-muted-foreground">
            {isToday(today) ? format(today, 'EEEE, MMMM d') : format(today, 'PPP')}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={resetDemo}>
          Reset demo data
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {!settings.payoutConfigured && (
          <Alert className="md:col-span-2">
            <p className="font-medium">Finish setting up payouts</p>
            <p className="mt-1 text-muted-foreground">
              Add a payout method so earnings can land in your account.
            </p>
            <Button asChild size="sm" className="mt-3" variant="accent">
              <Link to="/owner/finance">Go to Finance</Link>
            </Button>
          </Alert>
        )}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Setup checklist</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>✓ Rooms published</p>
            <p>✓ Calendar rates ready</p>
            <p className="text-muted-foreground">○ Payout details</p>
            <p className="text-muted-foreground">○ House rules page</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="checkout">Checking out ({buckets.checkout.length})</TabsTrigger>
          <TabsTrigger value="hosting">Currently hosting ({buckets.hosting.length})</TabsTrigger>
          <TabsTrigger value="arriving">Arriving soon ({buckets.arriving.length})</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming ({buckets.upcoming.length})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({buckets.pending.length})</TabsTrigger>
        </TabsList>
        {(Object.keys(buckets) as Array<keyof typeof buckets>).map((key) => (
          <TabsContent key={key} value={key} className="space-y-3">
            {buckets[key].length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing here right now.</p>
            ) : (
              buckets[key].map((b) => (
                <Card key={b.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="font-medium">{b.guestName}</p>
                      <p className="text-sm text-muted-foreground">
                        {bookingRoomName(rooms, b)} ·{' '}
                        {format(parseISO(b.checkIn), 'MMM d')} –{' '}
                        {format(parseISO(b.checkOut), 'MMM d')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{formatMoney(b.totalAmount)}</Badge>
                      <Button asChild size="sm" variant="outline">
                        <Link to="/owner/bookings">Open</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
