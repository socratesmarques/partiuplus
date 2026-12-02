import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/dm-sans'
import { App } from './app/App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)

if (import.meta.env.PROD) {
  registerSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return
      function checkForUpdate() {
        if (document.visibilityState === 'visible' && navigator.onLine) {
          // Uma falha de rede pode aguardar a próxima verificação.
          void registration?.update().catch(() => {})
        }
      }
      document.addEventListener('visibilitychange', checkForUpdate)
      window.addEventListener('online', checkForUpdate)
      window.setInterval(checkForUpdate, 5 * 60_000)
    },
  })
}
