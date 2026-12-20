import { useNavigate, useSearchParams } from 'react-router'
import { LoginPreview } from '../LoginPreview'
import { useAccess } from '../../app/access-context'
import { withViewTransition } from '../../lib/motion'

export default function LoginPage() {
  const { setAccount } = useAccess()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const devMode = searchParams.get('dev') === '1'

  return (
    <section className="login-page-card" aria-labelledby="login-page-title">
      <h1 id="login-page-title" className="login-page-title">
        Masuk sebagai pengurus
      </h1>
      <p className="login-page-helper">
        Khusus pengurus ormawa yang sudah diverifikasi. Jadwal bisa dilihat tanpa masuk.
      </p>
      <LoginPreview
        devMode={devMode}
        onContinue={(access) => {
          setAccount(access)
          withViewTransition(() => {
            if (access === 'admin') navigate('/admin')
            else navigate('/jadwalku')
          })
        }}
      />
    </section>
  )
}
