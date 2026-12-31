import { useEffect, useState } from 'react'
import { decodeResult, encodeResult } from './share'
import type { Answers, TestResult } from './scoring'

export const KEYS = {
  nickname: 'ls:nickname',
  draft: 'ls:draft',
  result: 'ls:result',
  team: 'ls:team',
  options: 'ls:team-options',
  overrides: 'ls:team-overrides',
} as const

/** 사생활 보호 모드 등에서 저장소가 막혀 있어도 앱은 계속 동작해야 한다. */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function save(key: string, value: unknown): boolean {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function usePersisted<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => load(key, fallback))
  useEffect(() => void save(key, value), [key, value])
  return [value, setValue] as const
}

export interface Draft {
  nickname: string
  step: number
  answers: Partial<Answers>
}

export const loadDraft = () => load<Draft | null>(KEYS.draft, null)
export const loadMyResult = (): TestResult | null => decodeResult(load(KEYS.result, ''))
export const saveMyResult = (result: TestResult) => save(KEYS.result, encodeResult(result))
