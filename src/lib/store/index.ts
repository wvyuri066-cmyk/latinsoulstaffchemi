import { localStore } from './local'
import type { ResultStore } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** 환경변수가 둘 다 있을 때만 Supabase 코드를 내려받는다. */
export const openStore = async (): Promise<ResultStore> =>
  url && key ? (await import('./supabase')).createSupabaseStore(url, key) : localStore

export type { ResultStore, StoredRow } from './types'
