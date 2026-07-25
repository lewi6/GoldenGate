import { Link, useParams } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { CheckCircle2, Clock } from 'lucide-react'
import { useApp } from '@/store/app-store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatMoney, whatsappBookingUrl } from '@/lib/utils'

export function TripPage() {
  const { bookingId } = useParams()
  const { getBooking, getRoom, settings } = useApp()
  const booking = getBooking(bookingId ?? '')
  const room = booking ? getRoom(booking.roomId) : undefined

  if (!booking || !room) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20">
        <p>Booking not found.</p>
        <Button asChild className="mt-4">
          <Link to="/">Home</Link>
        </Button>
      </div>
    )
  }

  const pending = booking.status === 'pending'
  const waUrl = whatsappBookingUrl({
    guestName: booking.guestName,
    roomName: room.name,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    totalAmount: booking.totalAmount,
  })

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-start gap-3">
        {pending ? (
          <Clock className="mt-1 h-8 w-8 text-primary" />
        ) : (
          <CheckCircle2 className="mt-1 h-8 w-8 text-accent" />
        )}
        <div>
          <h1 className="text-3xl">
            {pending ? 'Your stay is pending' : 'Your stay is confirmed'}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {pending
              ? `${settings.hostName} usually responds within an hour. You'll hear back by email or WhatsApp.`
              : `You're all set — ${settings.hostName} looks forward to hosting you.`}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle>Reservation summary</CardTitle>
          <Badge variant={pending ? 'warning' : 'success'}>
            {pending ? 'Pending confirmation' : booking.status.replace('_', ' ')}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <img
            src={room.photos[0]}
            alt=""
            className="aspect-[21/9] w-full rounded-lg object-cover"
          />
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Room</dt>
              <dd className="font-medium">{room.name}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Guest</dt>
              <dd className="font-medium">{booking.guestName}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Check-in</dt>
              <dd className="font-medium">{format(parseISO(booking.checkIn), 'EEE, MMM d')}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Check-out</dt>
              <dd className="font-medium">{format(parseISO(booking.checkOut), 'EEE, MMM d')}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Payment</dt>
              <dd className="font-medium capitalize">
                {(booking.paymentMethod ?? booking.paymentStatus).replaceAll('_', ' ')}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Total</dt>
              <dd className="font-medium">{formatMoney(booking.totalAmount)}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2 pt-2">
            {(booking.paymentMethod === 'whatsapp' ||
              booking.paymentMethod === 'pay_on_arrival' ||
              pending) && (
              <Button variant="accent" asChild>
                <a href={waUrl} target="_blank" rel="noreferrer">
                  Message Michael on WhatsApp
                </a>
              </Button>
            )}
            <Button variant="outline" asChild>
              <Link to="/">Back to Golden Flame</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
