import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { LayoutGroup, MotionConfig } from 'motion/react'
import { AccessProvider } from './AccessContext'
import { AppShell } from './AppShell'
import { NotFoundPage } from './NotFoundPage'
import { ToastProvider } from '../lib/toast'
import type { AccountPreview } from '../manage-fixtures'
import ProgramsLayout from '../features/programs/ProgramsLayout'

const CalendarSummaryPage = lazy(() => import('../features/programs/CalendarSummaryPage'))
const MonthDetailPage = lazy(() => import('../features/programs/MonthDetailPage'))
const TimelinePage = lazy(() => import('../features/programs/TimelinePage'))
const RoomsPage = lazy(() => import('../features/room-usages/RoomsPage'))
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
                  <Route path="/" element={<Navigate to="/kalender" replace />} />
                  <Route element={<ProgramsLayout />}>
                    <Route path="/kalender" element={<CalendarSummaryPage />} />
                    <Route path="/kalender/:bulan" element={<MonthDetailPage />} />
                    <Route path="/timeline" element={<TimelinePage />} />
                  </Route>
                  <Route path="/ruangan" element={<RoomsPage />} />
                  <Route path="/kelola" element={<ManagePage />} />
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
