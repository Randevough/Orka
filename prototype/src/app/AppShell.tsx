import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { Button, Icon } from '../components/ui'
import { useAccess } from './access-context'
import { withViewTransition } from '../lib/motion'

export function AppShell() {
  const { account, setAccount } = useAccess()
  const navigate = useNavigate()
  const location = useLocation()
  const isProgramsActive =
    location.pathname.startsWith('/kalender') || location.pathname.startsWith('/timeline')

  const go = (to: string) => {
    withViewTransition(() => navigate(to))
  }

  const bottomItems: {
    to: string
    label: string
    icon: 'clock' | 'calendar' | 'room' | 'settings'
  }[] = [
    { to: '/minggu-ini', label: 'Minggu ini', icon: 'clock' },
    { to: '/kalender', label: 'Kalender', icon: 'calendar' },
    { to: '/ruangan', label: 'Ruangan', icon: 'room' },
  ]
  if (account === 'admin') bottomItems.push({ to: '/admin', label: 'Admin', icon: 'settings' })
  else if (account !== 'public')
    bottomItems.push({ to: '/jadwalku', label: 'Jadwalku', icon: 'settings' })

  return (
    <>
      <a className="skip-link" href="#main">
        Langsung ke isi
      </a>
      <header className="site-header">
        <div className="header-inner">
          <NavLink
            className="wordmark"
            to="/minggu-ini"
            aria-label="Orka, minggu ini"
            onClick={(event) => {
              event.preventDefault()
              go('/minggu-ini')
            }}
          >
            orka<span className="wordmark-period">.</span>
          </NavLink>
          <nav className="main-nav" aria-label="Navigasi utama">
            <NavLink
              to="/minggu-ini"
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  <Icon name="clock" />
                  Minggu ini
                  {isActive && (
                    <motion.span
                      layoutId="main-nav-indicator"
                      className="nav-link-indicator"
                      aria-hidden="true"
                      transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                    />
                  )}
                </>
              )}
            </NavLink>
            <NavLink
              to="/kalender"
              className={() => `nav-link ${isProgramsActive ? 'nav-link--active' : ''}`}
              aria-current={isProgramsActive ? 'page' : undefined}
            >
              <>
                <Icon name="calendar" />
                Kalender proker
                {isProgramsActive && (
                  <motion.span
                    layoutId="main-nav-indicator"
                    className="nav-link-indicator"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                  />
                )}
              </>
            </NavLink>
            <NavLink
              to="/ruangan"
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  <Icon name="room" />
                  Pemakaian ruangan
                  {isActive && (
                    <motion.span
                      layoutId="main-nav-indicator"
                      className="nav-link-indicator"
                      aria-hidden="true"
                      transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                    />
                  )}
                </>
              )}
            </NavLink>
            {account !== 'public' && account !== 'admin' && (
              <NavLink
                to="/jadwalku"
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
              >
                {({ isActive }) => (
                  <>
                    <Icon name="settings" />
                    Jadwalku
                    {isActive && (
                      <motion.span
                        layoutId="main-nav-indicator"
                        className="nav-link-indicator"
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            )}
            {account === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
              >
                {({ isActive }) => (
                  <>
                    <Icon name="settings" />
                    Admin
                    {isActive && (
                      <motion.span
                        layoutId="main-nav-indicator"
                        className="nav-link-indicator"
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            )}
          </nav>
          <Button
            variant="primary"
            className="login-button"
            aria-label={account === 'public' ? 'Masuk sebagai pengurus' : undefined}
            onClick={() => {
              if (account === 'public') {
                go('/masuk')
              } else {
                setAccount('public')
                go('/minggu-ini')
              }
            }}
          >
            {account === 'public' ? (
              <>
                <span className="login-label-full">Masuk sebagai pengurus</span>
                <span className="login-label-short" aria-hidden="true">
                  Masuk pengurus
                </span>
              </>
            ) : (
              'Keluar'
            )}
          </Button>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="page-shell">
        <Outlet />
      </main>
      <nav className="bottom-nav" aria-label="Navigasi bawah">
        {bottomItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `bottom-nav-link ${isActive || (item.to === '/kalender' && isProgramsActive) ? 'bottom-nav-link--active' : ''}`
            }
          >
            <Icon name={item.icon} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
