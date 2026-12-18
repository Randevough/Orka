import { useState } from 'react'
import { Button, Icon } from '../components/ui'
import { Select } from '../components/Select'
import type { AccountPreview } from '../manage-fixtures'

const choices = [
  { value: 'admin', label: 'Admin utama' },
  { value: 'active', label: 'Akun ormawa aktif' },
  { value: 'unverified', label: 'Belum diverifikasi' },
  { value: 'revoked', label: 'Akses dicabut' },
  { value: 'failed', label: 'Login gagal' },
  { value: 'cancelled', label: 'Login dibatalkan' },
]
const messages: Record<string, { title: string; text: string }> = {
  admin: {
    title: 'Admin utama',
    text: 'Akun dengan hak Admin utama, terpisah dari akun pengurus ormawa.',
  },
  active: {
    title: 'Hima A',
    text: 'Akun resmi ormawa telah diverifikasi Admin utama. Buka ruang pengelolaan untuk melihat rencana milik ormawa.',
  },
  unverified: {
    title: 'Menunggu verifikasi Admin utama',
    text: 'Akun belum memiliki akses pengelolaan. Hubungi Admin utama untuk memverifikasi akun Google resmi ormawa.',
  },
  revoked: {
    title: 'Akses pengelolaan dicabut',
    text: 'Hubungi Admin utama untuk memeriksa status akun resmi. Kalender dan pemakaian publik tetap dapat dilihat.',
  },
  failed: {
    title: 'Belum berhasil masuk',
    text: 'Tidak ada akses yang diberikan. Coba masuk kembali.',
  },
  cancelled: {
    title: 'Proses masuk dibatalkan',
    text: 'Kamu tetap dapat melihat kalender tanpa masuk, atau mencoba masuk kembali.',
  },
}
export function LoginPreview({
  onContinue,
  devMode,
}: {
  onContinue: (access: AccountPreview) => void
  devMode?: boolean
}) {
  const [choice, setChoice] = useState('active')
  const [attempted, setAttempted] = useState(false)
  const [tools, setTools] = useState(false)
  const devEnabled =
    devMode ?? (typeof window !== 'undefined' && window.location.search.includes('dev=1'))

  return (
    <div className="login-preview">
      <span className="login-art">
        <Icon name="calendar" />
      </span>
      <p>
        Gunakan akun Google resmi ormawa.
        <br />
        Akses pengelolaan diverifikasi oleh Admin utama.
      </p>
      <Button
        variant="primary"
        onClick={() => (devEnabled ? setAttempted(true) : onContinue('active'))}
      >
        {attempted && (choice === 'failed' || choice === 'cancelled')
          ? 'Coba masuk lagi'
          : 'Masuk dengan Google'}
      </Button>
      {devEnabled && attempted && (
        <div className="feedback-panel" role="status">
          <Icon name="info" />
          <span>
            <strong>{messages[choice].title}</strong>
            {messages[choice].text}
          </span>
        </div>
      )}
      {devEnabled && attempted && choice !== 'failed' && choice !== 'cancelled' && (
        <Button onClick={() => onContinue(choice as AccountPreview)}>
          {choice === 'admin'
            ? 'Buka halaman Admin'
            : choice === 'active'
              ? 'Buka kelola ormawa'
              : 'Lihat status akses'}
        </Button>
      )}
      <p className="field-help">Melihat kalender tetap bisa tanpa masuk.</p>
      {devEnabled && (
        <div className="manage-login-review">
          <button
            type="button"
            className="tools-toggle"
            aria-expanded={tools}
            aria-controls="login-review"
            onClick={() => setTools(!tools)}
          >
            <span>
              <Icon name="settings" />
              Ruang uji akses
            </span>
            <Icon name="down" />
          </button>
          {tools && (
            <div id="login-review" className="field">
              <label htmlFor="access-choice">Skenario masuk</label>
              <Select
                id="access-choice"
                label="Skenario masuk"
                value={choice}
                onChange={(value) => {
                  setChoice(value)
                  setAttempted(false)
                }}
                options={choices}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
