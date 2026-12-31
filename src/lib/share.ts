import { TRACK_IDS } from '../data/tasks'
import { cleanNickname, nicknameError } from './nickname'
import { isCompleteAnswers, type Answers, type Choice, type TestResult } from './scoring'

/**
 * 공유 코드 = JSON 배열 → UTF-8 → URL-safe Base64.
 * [버전, 닉네임, "ABAB…"(Q1~12), "강점-무기-리듬-스트레스-희망-지뢰", 생성시각(초)]
 */
type Payload = [version: 1, nickname: string, balance: string, picks: string, createdAt: number]

export function encodeResult({ nickname, answers: a, createdAt }: TestResult): string {
  const picks = [
    a.q13.join(''),
    a.q14.join(''),
    a.q15,
    a.q16,
    a.q17.map((t) => TRACK_IDS.indexOf(t)).join(''),
    a.q18.join(''),
  ].join('-')
  const payload: Payload = [1, nickname, a.balance.join(''), picks, createdAt]
  const bytes = new TextEncoder().encode(JSON.stringify(payload))
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const digits = (s: string | undefined): number[] => [...(s ?? '')].map(Number)

export function decodeResult(code: string): TestResult | null {
  try {
    const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'))
    const json = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)))
    const data: unknown = JSON.parse(json)
    if (!Array.isArray(data) || data.length !== 5) return null
    const [version, nickname, balance, picks, createdAt] = data as unknown[]
    if (version !== 1 || typeof nickname !== 'string' || typeof balance !== 'string' || typeof picks !== 'string') return null
    if (!Number.isSafeInteger(createdAt) || (createdAt as number) < 0 || nicknameError(nickname)) return null
    const parts = picks.split('-')
    if (parts.length !== 6 || parts[2]!.length !== 1 || parts[3]!.length !== 1) return null
    const answers: Partial<Answers> = {
      balance: [...balance] as Choice[],
      q13: digits(parts[0]),
      q14: digits(parts[1]),
      q15: Number(parts[2]),
      q16: Number(parts[3]),
      q17: digits(parts[4]).map((i) => TRACK_IDS[i]) as Answers['q17'],
      q18: digits(parts[5]),
    }
    if (!isCompleteAnswers(answers)) return null
    return { nickname: cleanNickname(nickname), answers, createdAt: createdAt as number }
  } catch {
    return null
  }
}

/** 모든 코드는 `[1,"` 로 시작하는 JSON이라 Base64로는 항상 WzEsI 로 시작한다. */
const CODE_PATTERN = /WzEsI[A-Za-z0-9_-]+/g

/** 카톡 대화를 통째로 붙여넣어도 그 안의 코드·링크를 모두 찾아낸다. */
export function parseShared(text: string): { results: TestResult[]; invalid: number } {
  const codes = [...new Set(text.match(CODE_PATTERN) ?? [])]
  const results = codes.map(decodeResult).filter((r) => r !== null)
  return { results, invalid: codes.length - results.length }
}

export const resultLink = (result: TestResult): string => `${location.origin}/?r=${encodeResult(result)}`

export const teamLink = (results: readonly TestResult[]): string =>
  `${location.origin}/team?r=${results.map(encodeResult).join(',')}`
