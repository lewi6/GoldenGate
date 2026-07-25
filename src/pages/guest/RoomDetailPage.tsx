import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { DateRange } from 'react-day-picker'
import { format } from 'date-fns'
import { Star, ArrowLeft } from 'lucide-react'
import { useApp } from '@/store/app-store'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Badge } from '@/components/ui/badge'
import { Alert } from '@/components/ui/misc'
import { formatMoney, toISODate } from '@/lib/utils'

export function RoomDetailPage() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const { getRoom, settings, isDateClosed, getNightlyPrice, rangeHasClosedNight } = useApp()
  const room = getRoom(roomId ?? '')
  const [range, setRange] = useState<DateRange | undefined>()
  const [guests, setGuests] = useState(2)

  const unavailableMessage = useMemo(() => {
    if (!room || !range?.from || !range?.to) return null
    const checkIn = toISODate(range.from)
    const checkOut = toISODate(range.to)
    if (rangeHasClosedNight(room.id, checkIn, checkOut)) {
      return 'Those dates are not available'
    }
    return null
  }, [room, range, rangeHasClosedNight])

  const estimate = useMemo(() => {
    if (!room || !range?.from || !range?.to || unavailableMessage) return null
    let total = 0
    const cursor = new Date(range.from)
    while (cursor < range.to) {
      total += getNightlyPrice(room.id, toISODate(cursor))
      cursor.setDate(cursor.getDate() + 1)
    }
    return total
  }, [room, range, unavailableMessage, getNightlyPrice])

  if (!room) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <p>Room not found.</p>
        <Button asChild className="mt-4">
          <Link to="/">Back home</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Button variant="ghost" asChild className="mb-4 -ml-2">
        <Link to="/">
          <ArrowLeft className="h-4 w-4" />
          All rooms
        </Link>
      </Button>

      <div className="grid gap-2 overflow-hidden rounded-xl md:grid-cols-4 md:grid-rows-2">
        <img
          src={room.photos[0]}
          alt=""
          className="aspect-[4/3] h-full w-full object-cover md:col-span-2 md:row-span-2 md:aspect-auto md:min-h-[420px]"
        />
        {room.photos.slice(1, 5).map((photo) => (
          <img key={photo} src={photo} alt="" className="hidden aspect-[4/3] object-cover md:block" />
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl sm:text-4xl">{room.name}</h1>
              {room.guestFavorite && (
                <Badge className="gap-1">
                  <Star className="h-3 w-3 fill-primary text-primary" />
                  Guest favorite
                </Badge>
              )}
            </div>
            <p className="mt-2 text-muted-foreground">
              {room.bedrooms} bedroom · {room.beds} beds · {room.baths} baths · up to{' '}
              {room.maxGuests} guests
            </p>
          </div>
          <p className="max-w-2xl leading-relaxed text-foreground/90">{room.description}</p>
          <div>
            <h2 className="mb-4 text-xl">Amenities</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {room.amenities.map((a) => (
                <div key={a} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 text-sm font-medium text-accent">
                    {a.slice(0, 1)}
                  </span>
                  <span className="text-sm">{a}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-white p-5">
            <p className="font-medium">Hosted by {settings.hostName}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {settings.hostRating} rating · {settings.hostResponseRate} response rate · usually
              responds within an hour
            </p>
          </div>
        </div>

        <aside className="h-fit rounded-xl border border-border bg-white p-5 shadow-[0_20px_50px_-30px_rgba(36,31,27,0.5)] lg:sticky lg:top-24">
          <p className="text-2xl font-semibold">
            {formatMoney(room.basePrice)}{' '}
            <span className="text-sm font-normal text-muted-foreground">/ night</span>
          </p>
          <div className="mt-4">
            <Calendar
              mode="range"
              selected={range}
              onSelect={setRange}
              numberOfMonths={1}
              disabled={(date) => {
                if (date < new Date(new Date().setHours(0, 0, 0, 0))) return true
                return isDateClosed(room.id, toISODate(date))
              }}
            />
          </div>
          {unavailableMessage && (
            <Alert variant="destructive" className="mt-3">
              {unavailableMessage}
            </Alert>
          )}
          <label className="mt-4 block text-sm font-medium">
            Guests
            <select
              className="mt-1.5 flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
            >
              {Array.from({ length: room.maxGuests }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} guest{n > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </label>
          {estimate != null && range?.from && range?.to && (
            <p className="mt-4 flex justify-between text-sm">
              <span>
                {format(range.from, 'MMM d')} – {format(range.to, 'MMM d')}
              </span>
              <span className="font-semibold">{formatMoney(estimate)}</span>
            </p>
          )}
          <Button
            className="mt-5 w-full"
            disabled={!range?.from || !range?.to || !!unavailableMessage}
            onClick={() => {
              if (!range?.from || !range?.to) return
              const params = new URLSearchParams({
                checkIn: toISODate(range.from),
                checkOut: toISODate(range.to),
                guests: String(guests),
              })
              navigate(`/book/${room.id}?${params}`)
            }}
          >
            Reserve
          </Button>
        </aside>
      </div>
    </div>
  )
}
