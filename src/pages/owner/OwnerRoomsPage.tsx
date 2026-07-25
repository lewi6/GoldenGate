import { useState } from 'react'
import { useApp } from '@/store/app-store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input, Label, Textarea } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatMoney } from '@/lib/utils'
import type { Room } from '@/types'

export function OwnerRoomsPage() {
  const { rooms, updateRoom } = useApp()
  const [selected, setSelected] = useState<Room | null>(null)
  const [draft, setDraft] = useState<Partial<Room>>({})

  function openEditor(room: Room) {
    setSelected(room)
    setDraft(room)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">Rooms</h1>
        <p className="text-muted-foreground">Manage listings, pricing, and instant book.</p>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Room</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Instant book</th>
              <th className="px-4 py-3 font-medium">Beds</th>
              <th className="px-4 py-3 font-medium">Base price</th>
              <th className="px-4 py-3 font-medium">Updated</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => (
              <tr
                key={room.id}
                className="cursor-pointer border-b hover:bg-muted/40"
                onClick={() => openEditor(room)}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={room.photos[0]}
                      alt=""
                      className="h-12 w-16 rounded-md object-cover"
                    />
                    <div>
                      <p className="font-medium">{room.name}</p>
                      <p className="text-xs text-muted-foreground">{room.type}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={room.status === 'active' ? 'success' : 'secondary'}>
                    {room.status}
                  </Badge>
                </td>
                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                  <Switch
                    checked={room.instantBook}
                    onCheckedChange={(v) => updateRoom(room.id, { instantBook: v })}
                  />
                </td>
                <td className="px-4 py-3">
                  {room.bedrooms}bd · {room.beds} beds · {room.baths}ba
                </td>
                <td className="px-4 py-3">{formatMoney(room.basePrice)}</td>
                <td className="px-4 py-3 text-muted-foreground">{room.updatedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit room</SheetTitle>
            <SheetDescription>Updates save to local demo state.</SheetDescription>
          </SheetHeader>
          {selected && (
            <div className="mt-6 space-y-4">
              <img
                src={selected.photos[0]}
                alt=""
                className="aspect-video w-full rounded-lg object-cover"
              />
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={draft.name ?? ''}
                  onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={draft.description ?? ''}
                  onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Amenities (comma-separated)</Label>
                <Input
                  value={(draft.amenities ?? []).join(', ')}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      amenities: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    }))
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Base price</Label>
                  <Input
                    type="number"
                    value={draft.basePrice ?? 0}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, basePrice: Number(e.target.value) }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max guests</Label>
                  <Input
                    type="number"
                    value={draft.maxGuests ?? 1}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, maxGuests: Number(e.target.value) }))
                    }
                  />
                </div>
              </div>
              <Button
                className="w-full"
                onClick={() => {
                  updateRoom(selected.id, draft)
                  setSelected(null)
                }}
              >
                Save changes
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
