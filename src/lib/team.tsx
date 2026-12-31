import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { toast } from '../components/Toast'
import { ConflictDialog } from '../components/ConflictDialog'
import type { Member } from './matching'
import { normalizeName } from './nickname'
import type { TestResult } from './scoring'
import { decodeResult, encodeResult } from './share'
import { openStore, type ResultStore, type StoredRow } from './store'

export interface AddSummary {
  added: number
  same: number
  conflicts: number
}

interface TeamValue {
  members: Member[]
  ready: boolean
  /** Supabase로 여러 기기가 함께 쓰는 중인지 */
  shared: boolean
  add(results: readonly TestResult[]): AddSummary
  remove(ids: string[]): void
}

const TeamContext = createContext<TeamValue | null>(null)

export function useTeam(): TeamValue {
  const value = use(TeamContext)
  if (!value) throw new Error('TeamProvider가 필요합니다.')
  return value
}

const toMembers = (rows: readonly StoredRow[]): Member[] =>
  rows.flatMap(({ id, code }) => {
    const result = decodeResult(code)
    return result ? [{ ...result, id }] : []
  })

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('')

const sameName = (members: readonly Member[], name: string) =>
  members.find((m) => normalizeName(m.nickname) === normalizeName(name))

export function TeamProvider({ children }: { children: ReactNode }) {
  const [members, setMembers] = useState<Member[]>([])
  const [store, setStore] = useState<ResultStore | null>(null)
  const [ready, setReady] = useState(false)
  const [conflicts, setConflicts] = useState<TestResult[]>([])
  /** 같은 이벤트 안에서 연달아 추가해도 최신 목록으로 중복을 검사하기 위한 사본 */
  const latest = useRef<Member[]>([])

  const show = useCallback((next: Member[]) => {
    latest.current = next
    setMembers(next)
  }, [])

  useEffect(() => {
    let alive = true
    let unsubscribe = () => {}
    const fail = (e: unknown) => {
      console.error(e)
      toast('팀 결과를 불러오지 못했어요. 네트워크를 확인하고 새로고침해 주세요.')
    }
    void (async () => {
      const opened = await openStore()
      const refresh = async () => {
        const rows = await opened.list()
        if (alive) show(toMembers(rows))
      }
      if (!alive) return
      unsubscribe = opened.subscribe(() => void refresh().catch(fail))
      await refresh()
      if (!alive) return
      setStore(opened)
      setReady(true)
    })().catch(fail)
    return () => {
      alive = false
      unsubscribe()
    }
  }, [show])

  /** 화면에 먼저 반영하고, 저장에 실패하면 저장소의 실제 상태로 되돌린다. */
  const commit = useCallback(
    (next: Member[], write: (s: ResultStore) => Promise<void>) => {
      if (!store) return
      show(next)
      write(store).catch(async (e: unknown) => {
        console.error(e)
        toast('저장하지 못했어요. 잠시 후 다시 시도해 주세요.')
        show(toMembers(await store.list().catch(() => [])))
      })
    },
    [show, store],
  )

  const put = useCallback(
    (changed: Member[]) => {
      const next = new Map(latest.current.map((m) => [m.id, m]))
      for (const m of changed) next.set(m.id, m)
      commit([...next.values()], (s) => s.put(changed.map((m) => ({ id: m.id, code: encodeResult(m) }))))
    },
    [commit],
  )

  const add = useCallback(
    (results: readonly TestResult[]): AddSummary => {
      const accepted: Member[] = []
      const clashing: TestResult[] = []
      let same = 0
      for (const result of results) {
        const known = [...latest.current, ...accepted]
        if (known.some((m) => encodeResult(m) === encodeResult(result))) same++
        else if (sameName(known, result.nickname)) clashing.push(result)
        else accepted.push({ ...result, id: newId() })
      }
      if (accepted.length) put(accepted)
      if (clashing.length) {
        setConflicts((queue) => {
          const queued = new Set(queue.map(encodeResult))
          return [...queue, ...clashing.filter((c) => !queued.has(encodeResult(c)))]
        })
      }
      return { added: accepted.length, same, conflicts: clashing.length }
    },
    [put],
  )

  const remove = useCallback(
    (ids: string[]) => commit(latest.current.filter((m) => !ids.includes(m.id)), (s) => s.remove(ids)),
    [commit],
  )

  const value = useMemo(
    () => ({ members, ready, shared: store?.shared ?? false, add, remove }),
    [members, ready, store, add, remove],
  )

  const incoming = conflicts[0]
  const next = () => setConflicts((queue) => queue.slice(1))

  return (
    <TeamContext value={value}>
      {children}
      {incoming && (
        <ConflictDialog
          key={encodeResult(incoming)}
          incoming={incoming}
          taken={(name) => sameName(latest.current, name) !== undefined}
          onOverwrite={() => {
            // id를 이어받아 T1 고정·수동 배정이 그대로 유지된다
            put([{ ...incoming, id: sameName(latest.current, incoming.nickname)?.id ?? newId() }])
            next()
          }}
          onRename={(nickname) => {
            put([{ ...incoming, nickname, id: newId() }])
            next()
          }}
          onSkip={next}
        />
      )}
    </TeamContext>
  )
}
