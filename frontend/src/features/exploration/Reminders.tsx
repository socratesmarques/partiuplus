import { useState } from 'react'
import { Bell } from 'lucide-react'
import { useNotebook } from './useNotebook'

export function Reminders() {
  const [frequency, saveFrequency] = useNotebook('frequencia')
  const [token, saveToken] = useNotebook('chave-avisos')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const available =
    'Notification' in window &&
    'serviceWorker' in navigator &&
    'PushManager' in window
  async function change(days: string) {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      if (
        days &&
        Notification.permission !== 'granted' &&
        (await Notification.requestPermission()) !== 'granted'
      )
        throw Error('Permissão não concedida. Você pode continuar jogando.')
      const auth = token || crypto.randomUUID()
      const headers = {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + auth,
      }
      if (days === '') {
        const res = await fetch('/api/reminders', { method: 'DELETE', headers })
        if (!res.ok)
          throw Error('Confira a conexão e tente concluir a desativação.')
        saveFrequency('')
        saveToken('')
        if (available) {
          const registration = await navigator.serviceWorker.getRegistration()
          const subscription = await registration?.pushManager.getSubscription()
          await subscription?.unsubscribe()
        }
        setMessage('Lembretes desativados.')
      } else {
        if (!saveToken(auth))
          throw Error(
            'Permita o armazenamento local para gerenciar os lembretes neste navegador.',
          )
        const registration = await navigator.serviceWorker.getRegistration()
        if (!registration?.active)
          throw Error('Reabra o aplicativo depois que a instalação terminar.')
        let subscription = await registration.pushManager.getSubscription()
        if (!subscription) {
          const res = await fetch('/api/reminders/key')
          if (!res.ok) throw Error('Não foi possível carregar os avisos.')
          const { key } = await res.json()
          const bytes = Uint8Array.from(
            atob(key.replace(/-/g, '+').replace(/_/g, '/')),
            (c) => c.charCodeAt(0),
          )
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: bytes,
          })
        }
        const res = await fetch('/api/reminders', {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            endpoint: subscription.endpoint,
            frequency: Number(days),
          }),
        })
        if (!res.ok)
          throw Error('Não foi possível salvar a frequência. Tente novamente.')
        saveFrequency(days)
        setMessage('Preferência salva.')
      }
    } catch (error) {
      setMessage(
        error instanceof Error && error.name === 'Error'
          ? error.message
          : 'Confira a conexão e a permissão de notificações do navegador.',
      )
    } finally {
      setBusy(false)
    }
  }
  const active =
    available && Notification.permission === 'granted' && !!frequency
  return (
    <details className="notebook">
      <summary>
        <Bell size={18} /> Lembretes de missão
      </summary>
      <p>
        Receba um aviso do desafio no seu dispositivo, mesmo com o aplicativo
        fechado. Escolha a frequência ou desligue quando quiser.
      </p>
      <p>
        <strong>
          {active
            ? frequency === '7'
              ? 'Ativos · semanalmente'
              : 'Ativos · diariamente'
            : 'Desativados'}
        </strong>
      </p>
      {available ? (
        <div className="guide-actions">
          <button
            className="choice"
            disabled={busy}
            onClick={() => void change('1')}
          >
            Quero aviso diário
          </button>
          <button
            className="choice"
            disabled={busy}
            onClick={() => void change('7')}
          >
            Quero aviso semanal
          </button>
          {(frequency || token) && (
            <button
              className="guide-link"
              disabled={busy}
              onClick={() => void change('')}
            >
              Desativar lembretes
            </button>
          )}
        </div>
      ) : (
        <p>Este navegador não oferece notificações push neste modo.</p>
      )}
      <p role="status">{message}</p>
    </details>
  )
}
