import { useSyncExternalStore } from 'react'

const CHANGED = 'ls:navigate'

export function navigate(to: string, { replace = false } = {}) {
  history[replace ? 'replaceState' : 'pushState'](null, '', to)
  dispatchEvent(new Event(CHANGED))
  scrollTo(0, 0)
}

const subscribe = (notify: () => void) => {
  addEventListener('popstate', notify)
  addEventListener(CHANGED, notify)
  return () => {
    removeEventListener('popstate', notify)
    removeEventListener(CHANGED, notify)
  }
}

export function useLocation() {
  const url = useSyncExternalStore(subscribe, () => location.pathname + location.search)
  const { pathname, searchParams } = new URL(url, location.origin)
  return { path: pathname.replace(/\/+$/, '') || '/', shared: searchParams.get('r') }
}
