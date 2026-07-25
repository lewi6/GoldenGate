export type PropertyId = string
export type RoomType = '1-bedroom' | '2-bedroom'
export type RoomStatus = 'active' | 'inactive'
export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'completed'
  | 'cancelled'
export type BookingSource = 'direct' | 'airbnb' | 'whatsapp'
export type PaymentStatus =
  | 'unpaid'
  | 'mock_authorized'
  | 'pay_on_arrival'
  | 'paid'
export type PaymentMethod = 'card' | 'whatsapp' | 'pay_on_arrival'
export type TransactionType = 'payment' | 'refund' | 'payout' | 'fee'
export type PayoutStatus = 'pending' | 'paid'
export type UserRole = 'owner' | 'cohost'

export interface GuestCount {
  adults: number
  children: number
  infants: number
  pets: number
}

export interface Room {
  id: string
  propertyId: PropertyId
  name: string
  type: RoomType
  photos: string[]
  description: string
  amenities: string[]
  maxGuests: number
  basePrice: number
  currency: string
  status: RoomStatus
  instantBook: boolean
  bedrooms: number
  beds: number
  baths: number
  updatedAt: string
  guestFavorite?: boolean
}

export interface RateOverride {
  id: string
  propertyId: PropertyId
  roomId: string
  date: string
  price: number
  isClosed: boolean
  roomsToSell: number
}

export interface Booking {
  id: string
  propertyId: PropertyId
  roomId: string
  guestName: string
  guestContact: string
  checkIn: string
  checkOut: string
  guestCount: GuestCount
  status: BookingStatus
  source: BookingSource
  totalAmount: number
  paymentStatus: PaymentStatus
  paymentMethod?: PaymentMethod
  createdAt: string
}

export interface Transaction {
  id: string
  propertyId: PropertyId
  bookingId?: string
  type: TransactionType
  amount: number
  currency: string
  date: string
  method: string
  status: 'completed' | 'pending' | 'failed'
}

export interface Payout {
  id: string
  propertyId: PropertyId
  periodStart: string
  periodEnd: string
  amount: number
  status: PayoutStatus
  paidDate?: string
}

export interface Session {
  name: string
  email: string
  role: UserRole
}

export interface AppSettings {
  propertyId: PropertyId
  propertyName: string
  payoutConfigured: boolean
  yearlyRevenueGoal: number
  hostName: string
  hostResponseRate: string
  hostRating: number
}

export interface AppState {
  settings: AppSettings
  rooms: Room[]
  rateOverrides: RateOverride[]
  bookings: Booking[]
  transactions: Transaction[]
  payouts: Payout[]
  session: Session | null
}
