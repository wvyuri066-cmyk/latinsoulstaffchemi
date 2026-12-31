import { createClient } from '@supabase/supabase-js'
import { normalizeName } from '../nickname'
import { decodeResult } from '../share'
import type { ResultStore } from './types'

const TABLE = 'ls_results'

export function createSupabaseStore(url: string, anonKey: string): ResultStore {
  const db = createClient(url, anonKey, { auth: { persistSession: false } })
  const check = ({ error }: { error: { message: string } | null }) => {
    if (error) throw new Error(error.message)
  }
  return {
    shared: true,
    async list() {
      const { data, error } = await db.from(TABLE).select('id, code').order('created_at').order('id')
      check({ error })
      return data ?? []
    },
    async put(rows) {
      check(
        await db.from(TABLE).upsert(
          rows.map(({ id, code }) => {
            const { nickname } = decodeResult(code)!
            return { id, code, nickname, normalized_name: normalizeName(nickname) }
          }),
        ),
      )
    },
    async remove(ids) {
      check(await db.from(TABLE).delete().in('id', ids))
    },
    subscribe(onChange) {
      const channel = db
        .channel('ls_results_changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, onChange)
        .subscribe()
      return () => void db.removeChannel(channel)
    },
  }
}
