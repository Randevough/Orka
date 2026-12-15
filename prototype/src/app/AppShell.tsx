import { NavLink, Outlet, useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { Button, Icon } from '../components/ui'
import { useAccess } from './access-context'
import { withViewTransition } from '../lib/motion'

export function AppShell() {
  const { account, setAccount } = useAccess()
  const navigate = useNavigate()

  const go = (to: string) => {
    withViewTransition(() => navigate(to))
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Langsung ke isi
      </a>
      <header className="site-header">
        <div className="header-inner">
          <NavLink
            className="wordmark"
            to="/kalender"
            aria-label="Orka, kalender proker"
            onClick={(event) => {
              event.preventDefault()
              go('/kalender')
            }}
          >
            orka<span className="wordmark-period">.</span>
          </NavLink>
          <nav className="main-nav" aria-label="Navigasi utama">
            <NavLink
              to="/kalender"
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  <Icon name="calendar" />
                  Kalender proker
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
            {account !== 'public' && account !== 'bem' && (
              <NavLink
                to="/kelola"
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
              >
                {({ isActive }) => (
                  <>
                    <Icon name="settings" />
                    Jadwal Ormawaku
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
            {account === 'bem' && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
              >
                {({ isActive }) => (
                  <>
                    <Icon name="settings" />
                    Kelola platform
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
            onClick={() => {
              if (account === 'public') {
                go('/masuk')
              } else {
                setAccount('public')
                go('/kalender')
              }
            }}
          >
            {account === 'public' ? 'Masuk' : 'Keluar'}
            <Icon name="arrow" />
          </Button>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="page-shell">
        <Outlet />
      </main>
    </>
  )
}
