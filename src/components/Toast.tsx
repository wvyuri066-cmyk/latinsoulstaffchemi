import { useSyncExternalStore } from 'react'

let message = ''
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

const set = (text: string) => {
  message = text
  listeners.forEach((notify) => notify())
}

export function toast(text: string) {
  clearTimeout(timer)
  set(text)
  timer = setTimeout(() => set(''), 3200)
}

export function Toaster() {
  const text = useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    () => message,
  )
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-5">
      {text && <p className="rise rounded-xl bg-navy px-5 py-3 text-center text-[15px] font-semibold text-white shadow-lg">{text}</p>}
    </div>
  )
}
