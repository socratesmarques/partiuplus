import { useSyncExternalStore } from 'react'

const prefix = 'partiuplus:caderno:v1:'
const temporary = new Map<string, string>()
const changed = 'partiu-caderno'

function read(key: string) {
  if (temporary.has(key)) return temporary.get(key)!
  try {
    return localStorage.getItem(prefix + key) ?? ''
  } catch {
    return ''
  }
}
function subscribe(listener: () => void) {
  window.addEventListener('storage', listener)
  window.addEventListener(changed, listener)
  return () => {
    window.removeEventListener('storage', listener)
    window.removeEventListener(changed, listener)
  }
}
export function useNotebook(key: string) {
  const value = useSyncExternalStore(subscribe, () => read(key))
  function save(next: string) {
    let persisted = true
    try {
      localStorage.setItem(prefix + key, next)
      temporary.delete(key)
    } catch {
      persisted = false
      temporary.set(key, next)
    }
    window.dispatchEvent(new Event(changed))
    return persisted
  }
  return [value, save] as const
}
