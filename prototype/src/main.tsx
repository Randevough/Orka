import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import './tokens.css'
import './styles.css'
import './revision.css'
import './timeline.css'
import './rooms.css'
import './manage.css'
import './motion.css'
import './week.css'
import './board.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
