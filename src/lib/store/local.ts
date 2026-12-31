import { KEYS, load, save } from '../persist'
import type { ResultStore, StoredRow } from './types'

const read = () => load<StoredRow[]>(KEYS.team, [])
const write = (rows: StoredRow[]) => {
  if (!save(KEYS.team, rows)) throw new Error('이 브라우저에 저장할 수 없습니다.')
}

export const localStore: ResultStore = {
  shared: false,
  async list() {
    return read()
  },
  async put(rows) {
    const next = new Map(read().map((r) => [r.id, r]))
    for (const row of rows) next.set(row.id, row)
    write([...next.values()])
  },
  async remove(ids) {
    write(read().filter((r) => !ids.includes(r.id)))
  },
  subscribe(onChange) {
    const listener = (e: StorageEvent) => e.key === KEYS.team && onChange()
    addEventListener('storage', listener)
    return () => removeEventListener('storage', listener)
  },
}
