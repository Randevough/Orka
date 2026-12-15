import { useNavigate } from 'react-router'
import { LoginPreview } from '../LoginPreview'
import { useAccess } from '../../app/access-context'
import { withViewTransition } from '../../lib/motion'

export default function LoginPage() {
  const { setAccount } = useAccess()
  const navigate = useNavigate()

  return (
    <section className="calendar-panel" style={{ maxWidth: 520, margin: '32px auto', padding: 28 }}>
      <h1 style={{ fontSize: 24, marginBottom: 12 }}>Masuk ke Orka</h1>
      <LoginPreview
        onContinue={(access) => {
          setAccount(access)
          withViewTransition(() => {
            if (access === 'bem') navigate('/admin')
            else navigate('/kelola')
          })
        }}
      />
    </section>
  )
}
