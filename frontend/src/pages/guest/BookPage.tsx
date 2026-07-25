import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { format, eachDayOfInterval, parseISO } from 'date-fns'
import { useApp } from '@/store/app-store'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, Separator } from '@/components/ui/misc'
import { formatMoney, nightsBetween, whatsappBookingUrl } from '@/lib/utils'
import type { GuestCount, PaymentMethod } from '@/types'

type Step = 1 | 2 | 3

export function BookPage() {
  const { roomId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { getRoom, createBooking, rangeHasClosedNight, getNightlyPrice } = useApp()
  const room = getRoom(roomId ?? '')

  const checkIn = params.get('checkIn') ?? ''
  const checkOut = params.get('checkOut') ?? ''
  const initialGuests = Number(params.get('guests') ?? 2)

  const [step, setStep] = useState<Step>(1)
  const [guestCount, setGuestCount] = useState<GuestCount>({
    adults: Math.max(1, initialGuests),
    children: 0,
    infants: 0,
    pets: 0,
  })
  const [guestName, setGuestName] = useState('')
  const [guestContact, setGuestContact] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('whatsapp')
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '' })
  const [error, setError] = useState<string | null>(null)

  const total = useMemo(() => {
    if (!room || !checkIn || !checkOut) return 0
    return eachDayOfInterval({
      start: parseISO(checkIn),
      end: parseISO(checkOut),
    })
      .slice(0, -1)
      .reduce((sum, day) => sum + getNightlyPrice(room.id, format(day, 'yyyy-MM-dd')), 0)
  }, [room, checkIn, checkOut, getNightlyPrice])

  if (!room || !checkIn || !checkOut) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20">
        <p>Missing booking details.</p>
        <Button asChild className="mt-4">
          <Link to="/">Start over</Link>
        </Button>
      </div>
    )
  }

  if (rangeHasClosedNight(room.id, checkIn, checkOut)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20">
        <Alert variant="destructive">Those dates are not available.</Alert>
        <Button asChild className="mt-4">
          <Link to={`/rooms/${room.id}`}>Pick new dates</Link>
        </Button>
      </div>
    )
  }

  function confirm() {
    setError(null)
    if (!guestName.trim() || !guestContact.trim()) {
      setError('Please add your name and contact details.')
      setStep(2)
      return
    }
    if (paymentMethod === 'card') {
      if (card.number.replace(/\s/g, '').length < 12 || !card.expiry || card.cvc.length < 3) {
        setError('Enter mock card details to continue, or choose WhatsApp / pay on arrival.')
        setStep(2)
        return
      }
    }

    const booking = createBooking({
      roomId: room!.id,
      guestName: guestName.trim(),
      guestContact: guestContact.trim(),
      checkIn,
      checkOut,
      guestCount,
      status: 'pending',
      source: paymentMethod === 'whatsapp' ? 'whatsapp' : 'direct',
      totalAmount: total,
      paymentStatus:
        paymentMethod === 'card'
          ? 'mock_authorized'
          : paymentMethod === 'pay_on_arrival'
            ? 'pay_on_arrival'
            : 'unpaid',
      paymentMethod,
    })
    navigate(`/trips/${booking.id}`)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl">Complete your reservation</h1>
      <p className="mt-1 text-muted-foreground">
        {room.name} · {format(parseISO(checkIn), 'MMM d')} –{' '}
        {format(parseISO(checkOut), 'MMM d')} · {nightsBetween(checkIn, checkOut)} nights
      </p>

      <div className="mt-6 flex gap-2 text-sm">
        {([1, 2, 3] as Step[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStep(s)}
            className={`rounded-full px-3 py-1 ${
              step === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}
          >
            {s === 1 ? 'Trip' : s === 2 ? 'Payment' : 'Review'}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_280px]">
        <Card>
          <CardHeader>
            <CardTitle>
              {step === 1 && 'Trip details'}
              {step === 2 && 'Contact & payment'}
              {step === 3 && 'Review & confirm'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && <Alert variant="destructive">{error}</Alert>}

            {step === 1 && (
              <>
                {(
                  [
                    ['adults', 'Adults'],
                    ['children', 'Children'],
                    ['infants', 'Infants'],
                    ['pets', 'Pets'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between gap-4">
                    <Label htmlFor={key}>{label}</Label>
                    <Input
                      id={key}
                      type="number"
                      min={key === 'adults' ? 1 : 0}
                      className="w-24"
                      value={guestCount[key]}
                      onChange={(e) =>
                        setGuestCount((g) => ({ ...g, [key]: Number(e.target.value) }))
                      }
                    />
                  </div>
                ))}
                <Button className="w-full" onClick={() => setStep(2)}>
                  Continue
                </Button>
              </>
            )}

            {step === 2 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input
                    id="name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact">Email or phone</Label>
                  <Input
                    id="contact"
                    value={guestContact}
                    onChange={(e) => setGuestContact(e.target.value)}
                    placeholder="you@email.com or +250…"
                  />
                </div>
                <Separator />
                <p className="text-sm font-medium">How would you like to pay?</p>
                <div className="space-y-2">
                  {(
                    [
                      ['whatsapp', 'Reserve now — confirm via WhatsApp'],
                      ['pay_on_arrival', 'Reserve now — pay on arrival'],
                      ['card', 'Pay by card (mock · no real charge)'],
                    ] as const
                  ).map(([value, label]) => (
                    <label
                      key={value}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 ${
                        paymentMethod === value ? 'border-primary bg-primary/5' : 'border-border'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === value}
                        onChange={() => setPaymentMethod(value)}
                      />
                      <span className="text-sm">{label}</span>
                    </label>
                  ))}
                </div>
                {paymentMethod === 'card' && (
                  <div className="space-y-3 rounded-lg bg-muted/50 p-4">
                    <div className="space-y-2">
                      <Label>Card number</Label>
                      <Input
                        value={card.number}
                        onChange={(e) => setCard((c) => ({ ...c, number: e.target.value }))}
                        placeholder="4242 4242 4242 4242"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Expiry</Label>
                        <Input
                          value={card.expiry}
                          onChange={(e) => setCard((c) => ({ ...c, expiry: e.target.value }))}
                          placeholder="MM/YY"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>CVC</Label>
                        <Input
                          value={card.cvc}
                          onChange={(e) => setCard((c) => ({ ...c, cvc: e.target.value }))}
                          placeholder="123"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Demo only — nothing is charged or stored.
                    </p>
                  </div>
                )}
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button className="flex-1" onClick={() => setStep(3)}>
                    Continue
                  </Button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Guest</dt>
                    <dd>{guestName || '—'}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Contact</dt>
                    <dd>{guestContact || '—'}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Guests</dt>
                    <dd>
                      {guestCount.adults} adults
                      {guestCount.children ? `, ${guestCount.children} children` : ''}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Payment</dt>
                    <dd className="capitalize">{paymentMethod.replaceAll('_', ' ')}</dd>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <dt>Total</dt>
                    <dd>{formatMoney(total)}</dd>
                  </div>
                </dl>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(2)}>
                    Back
                  </Button>
                  <Button className="flex-1" onClick={confirm}>
                    Request to book
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <aside className="h-fit rounded-xl border bg-white p-4">
          <img src={room.photos[0]} alt="" className="mb-3 aspect-video w-full rounded-lg object-cover" />
          <p className="font-medium">{room.name}</p>
          <p className="mt-3 text-sm text-muted-foreground">
            {nightsBetween(checkIn, checkOut)} nights
          </p>
          <p className="mt-1 text-xl font-semibold">{formatMoney(total)}</p>
        </aside>
      </div>
    </div>
  )
}

export function buildWhatsAppLink(booking: {
  guestName: string
  roomName: string
  checkIn: string
  checkOut: string
  totalAmount: number
}) {
  return whatsappBookingUrl(booking)
}
