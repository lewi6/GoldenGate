import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppProvider } from '@/store/app-store'
import { GuestLayout } from '@/layouts/GuestLayout'
import { OwnerLayout } from '@/layouts/OwnerLayout'
import { HomePage } from '@/pages/guest/HomePage'
import { RoomDetailPage } from '@/pages/guest/RoomDetailPage'
import { BookPage } from '@/pages/guest/BookPage'
import { TripPage } from '@/pages/guest/TripPage'
import { OwnerLoginPage } from '@/pages/owner/OwnerLoginPage'
import { OwnerTodayPage } from '@/pages/owner/OwnerTodayPage'
import { OwnerCalendarPage } from '@/pages/owner/OwnerCalendarPage'
import { OwnerRoomsPage } from '@/pages/owner/OwnerRoomsPage'
import { OwnerBookingsPage } from '@/pages/owner/OwnerBookingsPage'
import { OwnerFinancePage } from '@/pages/owner/OwnerFinancePage'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<GuestLayout />}>
            <Route index element={<HomePage />} />
            <Route path="rooms/:roomId" element={<RoomDetailPage />} />
            <Route path="book/:roomId" element={<BookPage />} />
            <Route path="trips/:bookingId" element={<TripPage />} />
          </Route>
          <Route path="owner/login" element={<OwnerLoginPage />} />
          <Route path="owner" element={<OwnerLayout />}>
            <Route index element={<OwnerTodayPage />} />
            <Route path="calendar" element={<OwnerCalendarPage />} />
            <Route path="rooms" element={<OwnerRoomsPage />} />
            <Route path="bookings" element={<OwnerBookingsPage />} />
            <Route path="finance" element={<OwnerFinancePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster richColors position="top-right" />
      </BrowserRouter>
    </AppProvider>
  )
}
