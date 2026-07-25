import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { seedState } from '@/data/seed'
import type {
  AppState,
  Booking,
  RateOverride,
  Room,
  Session,
} from '@/types'

const STORAGE_KEY = 'golden-flame-app-state'

type AppStore = AppState & {
  login: (email: string, name?: string) => void
  logout: () => void
  createBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'propertyId'>) => Booking
  updateBookingStatus: (id: string, status: Booking['status']) => void
  updateRoom: (id: string, patch: Partial<Room>) => void
  upsertRateOverride: (override: Omit<RateOverride, 'id' | 'propertyId'> & { id?: string }) => void
  bulkUpdateRates: (input: {
    roomIds: string[]
    dates: string[]
    price?: number
    isClosed?: boolean
    roomsToSell?: number
  }) => void
  resetDemo: () => void
  getRoom: (id: string) => Room | undefined
  getBooking: (id: string) => Booking | undefined
  isDateClosed: (roomId: string, date: string) => boolean
  getNightlyPrice: (roomId: string, date: string) => number
  rangeHasClosedNight: (roomId: string, checkIn: string, checkOut: string) => boolean
}

const AppContext = createContext<AppStore | null>(null)

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(seedState)
    return { ...structuredClone(seedState), ...JSON.parse(raw) }
  } catch {
    return structuredClone(seedState)
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const login = useCallback((email: string, name = 'Michael') => {
    const session: Session = { email, name, role: 'owner' }
    setState((s) => ({ ...s, session }))
  }, [])

  const logout = useCallback(() => {
    setState((s) => ({ ...s, session: null }))
  }, [])

  const createBooking = useCallback(
    (input: Omit<Booking, 'id' | 'createdAt' | 'propertyId'>) => {
      const booking: Booking = {
        ...input,
        id: `bk-${crypto.randomUUID().slice(0, 8)}`,
        propertyId: state.settings.propertyId,
        createdAt: new Date().toISOString().slice(0, 10),
      }
      setState((s) => ({ ...s, bookings: [booking, ...s.bookings] }))
      return booking
    },
    [state.settings.propertyId],
  )

  const updateBookingStatus = useCallback((id: string, status: Booking['status']) => {
    setState((s) => ({
      ...s,
      bookings: s.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
    }))
  }, [])

  const updateRoom = useCallback((id: string, patch: Partial<Room>) => {
    setState((s) => ({
      ...s,
      rooms: s.rooms.map((r) =>
        r.id === id
          ? { ...r, ...patch, updatedAt: new Date().toISOString().slice(0, 10) }
          : r,
      ),
    }))
  }, [])

  const upsertRateOverride = useCallback(
    (override: Omit<RateOverride, 'id' | 'propertyId'> & { id?: string }) => {
      setState((s) => {
        const existing = s.rateOverrides.find(
          (r) => r.roomId === override.roomId && r.date === override.date,
        )
        if (existing) {
          return {
            ...s,
            rateOverrides: s.rateOverrides.map((r) =>
              r.id === existing.id
                ? {
                    ...r,
                    price: override.price,
                    isClosed: override.isClosed,
                    roomsToSell: override.roomsToSell,
                  }
                : r,
            ),
          }
        }
        const next: RateOverride = {
          id: override.id ?? `rate-${crypto.randomUUID().slice(0, 8)}`,
          propertyId: s.settings.propertyId,
          roomId: override.roomId,
          date: override.date,
          price: override.price,
          isClosed: override.isClosed,
          roomsToSell: override.roomsToSell,
        }
        return { ...s, rateOverrides: [...s.rateOverrides, next] }
      })
    },
    [],
  )

  const bulkUpdateRates = useCallback(
    (input: {
      roomIds: string[]
      dates: string[]
      price?: number
      isClosed?: boolean
      roomsToSell?: number
    }) => {
      setState((s) => {
        const map = new Map<string, RateOverride>(
          s.rateOverrides.map((r) => [`${r.roomId}:${r.date}`, r]),
        )
        for (const roomId of input.roomIds) {
          const room = s.rooms.find((r) => r.id === roomId)
          for (const date of input.dates) {
            const key = `${roomId}:${date}`
            const prev = map.get(key)
            map.set(key, {
              id: prev?.id ?? `rate-${crypto.randomUUID().slice(0, 8)}`,
              propertyId: s.settings.propertyId,
              roomId,
              date,
              price: input.price ?? prev?.price ?? room?.basePrice ?? 0,
              isClosed: input.isClosed ?? prev?.isClosed ?? false,
              roomsToSell:
                input.roomsToSell ??
                prev?.roomsToSell ??
                (input.isClosed ? 0 : 1),
            })
          }
        }
        return { ...s, rateOverrides: [...map.values()] }
      })
    },
    [],
  )

  const resetDemo = useCallback(() => {
    const fresh = structuredClone(seedState)
    setState(fresh)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh))
  }, [])

  const getRoom = useCallback(
    (id: string) => state.rooms.find((r) => r.id === id),
    [state.rooms],
  )

  const getBooking = useCallback(
    (id: string) => state.bookings.find((b) => b.id === id),
    [state.bookings],
  )

  const isDateClosed = useCallback(
    (roomId: string, date: string) => {
      const override = state.rateOverrides.find(
        (r) => r.roomId === roomId && r.date === date,
      )
      if (override?.isClosed) return true
      return state.bookings.some(
        (b) =>
          b.roomId === roomId &&
          b.status !== 'cancelled' &&
          date >= b.checkIn &&
          date < b.checkOut,
      )
    },
    [state.rateOverrides, state.bookings],
  )

  const getNightlyPrice = useCallback(
    (roomId: string, date: string) => {
      const override = state.rateOverrides.find(
        (r) => r.roomId === roomId && r.date === date,
      )
      if (override) return override.price
      return state.rooms.find((r) => r.id === roomId)?.basePrice ?? 0
    },
    [state.rateOverrides, state.rooms],
  )

  const rangeHasClosedNight = useCallback(
    (roomId: string, checkIn: string, checkOut: string) => {
      const start = new Date(checkIn)
      const end = new Date(checkOut)
      for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
        const iso = d.toISOString().slice(0, 10)
        if (isDateClosed(roomId, iso)) return true
      }
      return false
    },
    [isDateClosed],
  )

  const value = useMemo<AppStore>(
    () => ({
      ...state,
      login,
      logout,
      createBooking,
      updateBookingStatus,
      updateRoom,
      upsertRateOverride,
      bulkUpdateRates,
      resetDemo,
      getRoom,
      getBooking,
      isDateClosed,
      getNightlyPrice,
      rangeHasClosedNight,
    }),
    [
      state,
      login,
      logout,
      createBooking,
      updateBookingStatus,
      updateRoom,
      upsertRateOverride,
      bulkUpdateRates,
      resetDemo,
      getRoom,
      getBooking,
      isDateClosed,
      getNightlyPrice,
      rangeHasClosedNight,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
