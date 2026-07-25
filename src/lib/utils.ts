import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatMoney(amount: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function nightsBetween(checkIn: string, checkOut: string) {
  const start = new Date(checkIn)
  const end = new Date(checkOut)
  const ms = end.getTime() - start.getTime()
  return Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)))
}

export function toISODate(date: Date) {
  return date.toISOString().slice(0, 10)
}

export function whatsappBookingUrl(booking: {
  guestName: string
  roomName: string
  checkIn: string
  checkOut: string
  totalAmount: number
}) {
  const text = encodeURIComponent(
    `Hi Michael — I'd like to reserve ${booking.roomName} at Golden Flame.\n` +
      `Guest: ${booking.guestName}\n` +
      `Dates: ${booking.checkIn} → ${booking.checkOut}\n` +
      `Total: $${booking.totalAmount}\n` +
      `Happy to confirm via WhatsApp / pay on arrival.`,
  )
  return `https://wa.me/250788000000?text=${text}`
}
