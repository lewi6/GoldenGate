import { Link } from 'react-router-dom'
import { Star, Wifi, Car, Coffee } from 'lucide-react'
import { useApp } from '@/store/app-store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatMoney } from '@/lib/utils'

export function HomePage() {
  const { rooms } = useApp()

  return (
    <>
      <section className="relative min-h-[88vh] overflow-hidden">
        <img
          src="/images/hero.jpg"
          alt="Golden Flame property"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#241f1b]/85 via-[#241f1b]/55 to-transparent" />
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 md:justify-center md:pb-0">
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-primary">
            Stay with us
          </p>
          <h1 className="max-w-xl text-5xl leading-tight text-white sm:text-6xl md:text-7xl">
            Golden Flame
          </h1>
          <p className="mt-4 max-w-md text-lg text-white/85">
            Warm rooms, quiet gardens, and hospitality that feels like home — book your dates in
            minutes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <a href="#rooms">Browse rooms</a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/40 bg-white/10 text-white hover:bg-white/20"
              asChild
            >
              <Link to="/rooms/room-2br">View Flame Residence</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="rooms" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl sm:text-4xl">Rooms at Golden Flame</h2>
          <p className="mt-2 text-muted-foreground">
            Two thoughtfully prepared spaces — choose the stay that fits your trip.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          {rooms
            .filter((r) => r.status === 'active')
            .map((room) => (
              <Link
                key={room.id}
                to={`/rooms/${room.id}`}
                className="group overflow-hidden rounded-xl bg-white shadow-[0_12px_40px_-24px_rgba(36,31,27,0.45)] transition hover:-translate-y-0.5"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={room.photos[0]}
                    alt={room.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {room.guestFavorite && (
                    <Badge className="absolute left-3 top-3 gap-1 bg-white/95">
                      <Star className="h-3 w-3 fill-primary text-primary" />
                      Guest favorite
                    </Badge>
                  )}
                </div>
                <div className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl">{room.name}</h3>
                    <p className="shrink-0 text-sm">
                      <span className="text-lg font-semibold">{formatMoney(room.basePrice)}</span>
                      <span className="text-muted-foreground"> / night</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {room.amenities.slice(0, 4).map((a) => (
                      <span
                        key={a}
                        className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
                      >
                        {a === 'Wifi' ? <Wifi className="h-3 w-3" /> : null}
                        {a === 'Parking' ? <Car className="h-3 w-3" /> : null}
                        {a.includes('kitchen') || a === 'Kitchenette' ? (
                          <Coffee className="h-3 w-3" />
                        ) : null}
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
        </div>
      </section>
    </>
  )
}
