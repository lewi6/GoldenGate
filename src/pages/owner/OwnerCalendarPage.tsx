import { useMemo, useState } from 'react'
import { addDays, format, eachDayOfInterval } from 'date-fns'
import { useApp } from '@/store/app-store'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { formatMoney, toISODate } from '@/lib/utils'

export function OwnerCalendarPage() {
  const { rooms, getNightlyPrice, isDateClosed, upsertRateOverride, bulkUpdateRates, rateOverrides } =
    useApp()
  const [start, setStart] = useState(() => new Date())
  const days = useMemo(
    () => eachDayOfInterval({ start, end: addDays(start, 13) }),
    [start],
  )

  const [bulkOpen, setBulkOpen] = useState(false)
  const [bulkPrice, setBulkPrice] = useState('')
  const [bulkClosed, setBulkClosed] = useState(false)
  const [bulkFrom, setBulkFrom] = useState(toISODate(new Date()))
  const [bulkTo, setBulkTo] = useState(toISODate(addDays(new Date(), 6)))
  const [bulkRooms, setBulkRooms] = useState<string[]>(rooms.map((r) => r.id))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Availability & rates</h1>
          <p className="text-muted-foreground">
            Toggle nights open/closed and edit prices inline — or bulk edit a range.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setStart((d) => addDays(d, -7))}>
            ← Prev
          </Button>
          <Button variant="outline" onClick={() => setStart(new Date())}>
            Today
          </Button>
          <Button variant="outline" onClick={() => setStart((d) => addDays(d, 7))}>
            Next →
          </Button>
          <Dialog open={bulkOpen} onOpenChange={setBulkOpen}>
            <DialogTrigger asChild>
              <Button>Bulk edit</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Bulk edit rates</DialogTitle>
                <DialogDescription>
                  Apply a price or close nights across a date range.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>From</Label>
                    <Input type="date" value={bulkFrom} onChange={(e) => setBulkFrom(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>To</Label>
                    <Input type="date" value={bulkTo} onChange={(e) => setBulkTo(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Price (optional)</Label>
                  <Input
                    type="number"
                    placeholder="Leave blank to keep prices"
                    value={bulkPrice}
                    onChange={(e) => setBulkPrice(e.target.value)}
                  />
                </div>
                <label className="flex items-center justify-between gap-3 text-sm">
                  Close these nights
                  <Switch checked={bulkClosed} onCheckedChange={setBulkClosed} />
                </label>
                <div className="space-y-2">
                  <Label>Rooms</Label>
                  {rooms.map((r) => (
                    <label key={r.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={bulkRooms.includes(r.id)}
                        onChange={(e) =>
                          setBulkRooms((ids) =>
                            e.target.checked ? [...ids, r.id] : ids.filter((id) => id !== r.id),
                          )
                        }
                      />
                      {r.name}
                    </label>
                  ))}
                </div>
                <Button
                  className="w-full"
                  onClick={() => {
                    const dates = eachDayOfInterval({
                      start: new Date(bulkFrom),
                      end: new Date(bulkTo),
                    }).map((d) => toISODate(d))
                    bulkUpdateRates({
                      roomIds: bulkRooms,
                      dates,
                      price: bulkPrice ? Number(bulkPrice) : undefined,
                      isClosed: bulkClosed,
                      roomsToSell: bulkClosed ? 0 : 1,
                    })
                    setBulkOpen(false)
                  }}
                >
                  Apply
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="min-w-[900px] w-full border-collapse text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="sticky left-0 z-10 bg-muted/50 px-3 py-3 text-left font-medium">
                Room
              </th>
              {days.map((day) => (
                <th key={day.toISOString()} className="px-2 py-3 text-center font-medium">
                  <div>{format(day, 'EEE')}</div>
                  <div className="text-xs text-muted-foreground">{format(day, 'MMM d')}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room.id} className="border-b align-top">
                <td className="sticky left-0 z-10 bg-white px-3 py-3 font-medium">{room.name}</td>
                {days.map((day) => {
                  const iso = toISODate(day)
                  const closed = isDateClosed(room.id, iso)
                  const price = getNightlyPrice(room.id, iso)
                  const override = rateOverrides.find(
                    (r) => r.roomId === room.id && r.date === iso,
                  )
                  return (
                    <td
                      key={iso}
                      className={`min-w-[88px] px-2 py-2 ${closed ? 'bg-destructive/10' : ''}`}
                    >
                      <div className="flex flex-col items-center gap-1 rounded-md border border-transparent p-1 hover:border-border">
                        <Switch
                          checked={!closed}
                          onCheckedChange={(open) =>
                            upsertRateOverride({
                              roomId: room.id,
                              date: iso,
                              price,
                              isClosed: !open,
                              roomsToSell: open ? 1 : 0,
                            })
                          }
                        />
                        <Input
                          className="h-8 w-20 px-1 text-center text-xs"
                          type="number"
                          value={price}
                          disabled={closed}
                          onChange={(e) =>
                            upsertRateOverride({
                              roomId: room.id,
                              date: iso,
                              price: Number(e.target.value),
                              isClosed: closed,
                              roomsToSell: override?.roomsToSell ?? 1,
                            })
                          }
                        />
                        <span className="text-[10px] text-muted-foreground">
                          {closed ? 'Closed' : formatMoney(price)}
                        </span>
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
