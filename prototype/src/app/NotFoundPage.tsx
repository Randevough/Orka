import { Link, useLocation } from 'react-router'
import { Button, Icon } from '../components/ui'

export function NotFoundPage() {
  const location = useLocation()
  return (
    <section className="not-found-page" aria-labelledby="not-found-title">
      <span className="state-icon">
        <Icon name="warning" />
      </span>
      <h1 id="not-found-title">Halaman tidak ditemukan</h1>
      <p>
        Alamat <code>{location.pathname}</code> tidak cocok dengan halaman atau bulan yang tersedia
        di Orka.
      </p>
      <Link to="/kalender">
        <Button variant="primary">
          Kembali ke kalender proker
          <Icon name="arrow" />
        </Button>
      </Link>
    </section>
  )
}
