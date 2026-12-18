import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { LayoutGroup, MotionConfig } from 'motion/react'
import { AccessProvider } from './AccessContext'
import { AppShell } from './AppShell'
import { NotFoundPage } from './NotFoundPage'
import { ToastProvider } from '../lib/toast'
import type { AccountPreview } from '../manage-fixtures'
import ProgramsLayout from '../features/programs/ProgramsLayout'
import CalendarSummaryPage from '../features/programs/CalendarSummaryPage'
import MonthDetailPage from '../features/programs/MonthDetailPage'
import TimelinePage from '../features/programs/TimelinePage'

const RoomsPage = lazy(() => import('../features/room-usages/RoomsPage'))
const ThisWeekPage = lazy(() => import('../features/week/ThisWeekPage'))
const ManagePage = lazy(() => import('../features/manage/ManagePage'))
const AdminPage = lazy(() => import('../features/admin/AdminPage'))
const LoginPage = lazy(() => import('../features/auth/LoginPage'))

function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      Memuat halaman…
    </div>
  )
}

export function AppRoutes({ initialAccount = 'public' }: { initialAccount?: AccountPreview }) {
  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <AccessProvider initialAccount={initialAccount}>
          <ToastProvider>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route element={<AppShell />}>
                  <Route path="/" element={<Navigate to="/minggu-ini" replace />} />
                  <Route path="/minggu-ini" element={<ThisWeekPage />} />
                  <Route element={<ProgramsLayout />}>
                    <Route path="/kalender" element={<CalendarSummaryPage />} />
                    <Route path="/kalender/:bulan" element={<MonthDetailPage />} />
                    <Route path="/timeline" element={<TimelinePage />} />
                  </Route>
                  <Route path="/ruangan" element={<RoomsPage />} />
                  <Route path="/jadwalku" element={<ManagePage />} />
                  <Route path="/kelola" element={<Navigate to="/jadwalku" replace />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/masuk" element={<LoginPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </ToastProvider>
        </AccessProvider>
      </LayoutGroup>
    </MotionConfig>
  )
}
