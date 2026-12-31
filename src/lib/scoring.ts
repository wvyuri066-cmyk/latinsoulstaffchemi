import { ARCHETYPES, type SubBadge, type TypeCode } from '../data/archetypes'
import { BALANCE_QUESTIONS, Q13, Q14, Q15, Q16, Q18, type Axis } from '../data/questions'
import { CORE_TASKS, TRACK_IDS, type CoreTask, type TrackId } from '../data/tasks'
import { TASK_AXIS } from '../data/taskProfiles'

export type Choice = 'A' | 'B'

export interface Answers {
  balance: Choice[]
  q13: number[]
  q14: number[]
  q15: number
  q16: number
  /** [1순위, 2순위] */
  q17: [TrackId, TrackId]
  /** 0~2개 */
  q18: number[]
}

export interface TestResult {
  nickname: string
  answers: Answers
  /** unix 초 */
  createdAt: number
}

export type AxisScores = Record<Axis, number>

export interface Profile {
  axes: AxisScores
  code: TypeCode
  badge: SubBadge
  tracks: Record<TrackId, number>
  /** 업무 id → 강점 보너스 */
  focus: Map<string, number>
  mineTaskIds: Set<string>
  answers: Answers
}

export const WEIGHTS = {
  primaryTrack: 3,
  secondaryTrack: 2,
  rhythm: 2,
  hopeFirst: 6,
  hopeSecond: 3,
  focus: 2,
  archetype: 1,
  /** 축 만점(±6) × 업무 가중치 1일 때의 점수 */
  axis: 2,
  landmine: -6,
  experience: 3,
} as const

export function axisScores(balance: readonly Choice[]): AxisScores {
  const scores: AxisScores = { OD: 0, SF: 0, PT: 0, CL: 0 }
  BALANCE_QUESTIONS.forEach((q, i) => {
    scores[q.axis] += balance[i] === 'A' ? 2 : -2
  })
  return scores
}

export const typeCode = (s: AxisScores): TypeCode =>
  `${s.OD > 0 ? 'O' : 'D'}${s.SF > 0 ? 'S' : 'F'}${s.PT > 0 ? 'P' : 'T'}`

export const subBadge = (s: AxisScores): SubBadge => (s.CL > 0 ? '감각 디렉터형' : '운영 설계형')

/** 닉네임은 받지 않는다. 진단은 오직 응답으로만 계산된다. */
export function buildProfile(answers: Answers): Profile {
  const axes = axisScores(answers.balance)
  const tracks: Record<TrackId, number> = { T1: 0, T2: 0, T3: 0, T4: 0, T5: 0 }
  const focus = new Map<string, number>()

  const addRanked = (ids: readonly TrackId[]) =>
    ids.forEach((t, i) => (tracks[t] += i === 0 ? WEIGHTS.primaryTrack : WEIGHTS.secondaryTrack))

  const strengths = [...answers.q13.map((i) => Q13.options[i]!), ...answers.q14.map((i) => Q14.options[i]!)]
  for (const s of strengths) {
    addRanked(s.tracks)
    for (const id of s.focus) focus.set(id, (focus.get(id) ?? 0) + WEIGHTS.focus)
  }
  for (const t of Q15.options[answers.q15]!.tracks) tracks[t] += WEIGHTS.rhythm
  addRanked(Q16.options[answers.q16]!.tracks)
  tracks[answers.q17[0]] += WEIGHTS.hopeFirst
  tracks[answers.q17[1]] += WEIGHTS.hopeSecond

  return {
    axes,
    code: typeCode(axes),
    badge: subBadge(axes),
    tracks,
    focus,
    mineTaskIds: new Set(answers.q18.flatMap((i) => Q18.options[i]!.taskIds)),
    answers,
  }
}

/** 업무 적합도 = 트랙(강점·리듬·희망) + 업무별 강점 + 성향 축 + 유형 대표 업무 − 지뢰 */
export function taskFit(profile: Profile, task: CoreTask): number {
  const weights = TASK_AXIS[task.id]!
  let score = profile.tracks[task.track] + (profile.focus.get(task.id) ?? 0)
  for (const axis of Object.keys(weights) as Axis[]) {
    score += (profile.axes[axis] / 6) * weights[axis] * WEIGHTS.axis
  }
  if (ARCHETYPES[profile.code].taskIds.includes(task.id)) score += WEIGHTS.archetype
  if (profile.mineTaskIds.has(task.id)) score += WEIGHTS.landmine
  return score
}

const ranked = (profile: Profile) =>
  CORE_TASKS.map((task) => ({ task, fit: taskFit(profile, task) })).sort((a, b) => b.fit - a.fit)

/** 지뢰 업무를 뺀 추천 Top 4 */
export const topTasks = (profile: Profile): CoreTask[] =>
  ranked(profile)
    .filter(({ task }) => !profile.mineTaskIds.has(task.id))
    .slice(0, 4)
    .map(({ task }) => task)

/** 적합도가 가장 낮은 업무 3개 */
export const avoidTasks = (profile: Profile): CoreTask[] =>
  ranked(profile)
    .slice(-3)
    .reverse()
    .map(({ task }) => task)

const isIndexList = (v: unknown, size: number, min: number): v is number[] =>
  Array.isArray(v) &&
  v.length >= min &&
  v.length <= 2 &&
  new Set(v).size === v.length &&
  v.every((n) => Number.isInteger(n) && n >= 0 && n < size)

/** 외부에서 들어온 코드를 신뢰하지 않고 전 문항을 검사한다. */
export function isCompleteAnswers(a: Partial<Answers>): a is Answers {
  return (
    Array.isArray(a.balance) &&
    a.balance.length === BALANCE_QUESTIONS.length &&
    a.balance.every((c) => c === 'A' || c === 'B') &&
    isIndexList(a.q13, Q13.options.length, 1) &&
    isIndexList(a.q14, Q14.options.length, 1) &&
    isIndexList([a.q15], Q15.options.length, 1) &&
    isIndexList([a.q16], Q16.options.length, 1) &&
    Array.isArray(a.q17) &&
    a.q17.length === 2 &&
    a.q17[0] !== a.q17[1] &&
    a.q17.every((t) => TRACK_IDS.includes(t)) &&
    isIndexList(a.q18, Q18.options.length, 0)
  )
}
