import { AXES, AXIS_INFO, Q13, Q14, Q18, type Axis } from '../data/questions'
import { activeTasks, TRACK_NAMES, type CoreTask } from '../data/tasks'
import { solveAssignment } from './hungarian'
import { normalizeName } from './nickname'
import { buildProfile, taskFit, WEIGHTS, type Profile, type TestResult } from './scoring'

/* ───────────── 케미 ───────────── */

export const CHEM_WEIGHTS: Record<Axis, number> = { OD: 3, SF: 3, PT: 2, CL: 2 }
export const RESCUE_BONUS = 1

export interface Member extends TestResult {
  id: string
}

export interface MemberProfile {
  member: Member
  profile: Profile
}

export const withProfile = (member: Member): MemberProfile => ({ member, profile: buildProfile(member.answers) })

export interface Rescue {
  mineLabel: string
  /** true면 b가 a의 지뢰를, false면 a가 b의 지뢰를 맡아준다 */
  byB: boolean
  /** 상대가 가진 근거 (강점 또는 희망 트랙) */
  reason: string
}

export interface Chemistry {
  /** 5.0~10.0 */
  score: number
  rescues: Rescue[]
  /** 랭킹용: 점수 + 상호 구원 1.0 */
  total: number
  twin: boolean
}

/** 상대가 이 지뢰를 강점이나 1순위 희망 트랙으로 커버하면 그 근거를, 아니면 null */
function coverReason(by: Profile, mine: number): string | null {
  if (by.answers.q18.includes(mine)) return null
  const strength = [
    ...by.answers.q13.map((i) => Q13.options[i]!),
    ...by.answers.q14.map((i) => Q14.options[i]!),
  ].find((s) => s.covers.includes(mine))
  if (strength) return `강점 '${strength.short}'`
  const hope = by.answers.q17[0]
  return Q18.options[mine]!.tracks.includes(hope) ? `1순위 희망 '${TRACK_NAMES[hope]}'` : null
}

export function chemistry(a: Profile, b: Profile): Chemistry {
  let score = 0
  for (const axis of AXES) {
    const opposite = a.axes[axis] > 0 !== b.axes[axis] > 0
    score += CHEM_WEIGHTS[axis] * (opposite ? 1 : 0.5)
  }
  const rescues: Rescue[] = []
  const collect = (owner: Profile, helper: Profile, byB: boolean) => {
    for (const mine of owner.answers.q18) {
      const reason = coverReason(helper, mine)
      if (reason) rescues.push({ mineLabel: Q18.options[mine]!.label, byB, reason })
    }
  }
  collect(a, b, true)
  collect(b, a, false)
  return { score, rescues, total: score + (rescues.length ? RESCUE_BONUS : 0), twin: a.code === b.code }
}

/** 반대 축을 "누가 무엇을 맡으면 되는지" 문장으로 푼다. */
export function complementPoints(a: MemberProfile, b: MemberProfile): string[] {
  return AXES.filter((axis) => a.profile.axes[axis] > 0 !== b.profile.axes[axis] > 0).map((axis) => {
    const [plus, minus] = a.profile.axes[axis] > 0 ? [a, b] : [b, a]
    const info = AXIS_INFO[axis]
    return `${info.plusLabel}: ${plus.member.nickname}님 / ${info.minusLabel}: ${minus.member.nickname}님`
  })
}

/** 점수가 같을 때 쓰는 보완 폭: 축 점수 차이의 가중합 */
const spread = (a: Profile, b: Profile) =>
  AXES.reduce((sum, axis) => sum + CHEM_WEIGHTS[axis] * Math.abs(a.axes[axis] - b.axes[axis]), 0)

export interface Pair {
  a: MemberProfile
  b: MemberProfile
  chem: Chemistry
}

const comparePairs = (x: Pair, y: Pair) =>
  y.chem.total - x.chem.total ||
  y.chem.score - x.chem.score ||
  spread(y.a.profile, y.b.profile) - spread(x.a.profile, x.b.profile)

/** 기준 인물 없이 모든 2인 조합을 케미 순으로 정렬한다. */
export function rankPairs(people: readonly MemberProfile[]): Pair[] {
  const pairs: Pair[] = []
  people.forEach((a, i) => {
    for (const b of people.slice(i + 1)) pairs.push({ a, b, chem: chemistry(a.profile, b.profile) })
  })
  return pairs.sort(comparePairs)
}

/** 한 사람 기준의 짝꿍 순위 */
export const rankPartners = (me: MemberProfile, others: readonly MemberProfile[]): Pair[] =>
  others.map((b) => ({ a: me, b, chem: chemistry(me.profile, b.profile) })).sort(comparePairs)

/* ───────────── 업무 배정 ───────────── */

export interface AssignOptions {
  /** 기존 경력 가산점 모드 */
  experience: boolean
  /** T1을 고정할 멤버 id. null = 지정 안 함 */
  pinnedId: string | null
  include2025: boolean
}

export const DEFAULT_OPTIONS: AssignOptions = { experience: false, pinnedId: null, include2025: false }

export interface Slot {
  main: string
  /** 한 명뿐이면 null */
  sub: string | null
}

export type Board = Record<string, Slot>

/** 한 사람이 업무를 하나 더 맡을 때마다 커지는 비용. 적합도 총합보다 훨씬 커서 균등 배분이 항상 우선한다. */
const LOAD_COST = 1e4
const FORBIDDEN = 1e8

/** 완전한 동점을 등록 순서가 아니라 응답 내용으로 가르는 아주 작은 값. 닉네임은 쓰지 않는다. */
function tieBreak(member: Member, taskId: string): number {
  const seed = `${JSON.stringify(member.answers)}|${member.createdAt}|${taskId}`
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return ((h >>> 0) / 2 ** 32) * 1e-3
}

function memberFit({ member, profile }: MemberProfile, task: CoreTask, experience: boolean): number {
  let fit = taskFit(profile, task) + tieBreak(member, task.id)
  if (experience) {
    const key = normalizeName(member.nickname)
    if (task.prevMain.some((name) => normalizeName(name) === key)) fit += WEIGHTS.experience
  }
  return fit
}

/**
 * 업무를 사람들에게 최대한 균등하게(편차 ≤ 1) 나누면서 적합도 총합이 최대가 되게 한다.
 * initialLoad: 이미 맡은 개수, blocked: 맡길 수 없는 조합(주담당 = 부담당 방지)
 */
function distribute(
  tasks: readonly CoreTask[],
  people: readonly MemberProfile[],
  experience: boolean,
  initialLoad: ReadonlyMap<string, number> = new Map(),
  blocked: (taskId: string, memberId: string) => boolean = () => false,
): Map<string, string> {
  if (!tasks.length || !people.length) return new Map()
  const seats = people.flatMap((person) =>
    tasks.map((_, k) => ({ person, load: (initialLoad.get(person.member.id) ?? 0) + k })),
  )
  const cost = tasks.map((task) => {
    const byPerson = new Map(
      people.map((p) => [
        p.member.id,
        (blocked(task.id, p.member.id) ? FORBIDDEN : 0) - memberFit(p, task, experience),
      ]),
    )
    return seats.map((seat) => byPerson.get(seat.person.member.id)! + seat.load * LOAD_COST)
  })
  const picked = solveAssignment(cost)
  return new Map(tasks.map((task, i) => [task.id, seats[picked[i]!]!.person.member.id]))
}

/** T1 고정 인원의 백업 추천: 케미 1위, 동점이면 T1·T2 적합도가 높은 사람 */
export function recommendBackup(pinned: MemberProfile, others: readonly MemberProfile[]): Pair | null {
  const adminFit = ({ profile }: MemberProfile) => profile.tracks.T1 + profile.tracks.T2
  return (
    rankPartners(pinned, others).sort(
      (x, y) => y.chem.total - x.chem.total || adminFit(y.b) - adminFit(x.b) || comparePairs(x, y),
    )[0] ?? null
  )
}

export function assignTasks(people: readonly MemberProfile[], options: AssignOptions = DEFAULT_OPTIONS): Board {
  const tasks = activeTasks(options.include2025)
  if (!people.length) return {}

  const pinned = people.find((p) => p.member.id === options.pinnedId)
  const others = people.filter((p) => p !== pinned)
  const pinnedTasks = pinned ? tasks.filter((t) => t.track === 'T1') : []
  const openTasks = pinned ? tasks.filter((t) => t.track !== 'T1') : tasks

  const mains = distribute(openTasks, pinned && others.length ? others : people, options.experience)
  if (pinned) for (const t of pinnedTasks) mains.set(t.id, pinned.member.id)

  const subs = new Map<string, string>()
  if (people.length > 1) {
    const load = new Map<string, number>()
    const backup = pinned && recommendBackup(pinned, others)
    if (backup) {
      for (const t of pinnedTasks) subs.set(t.id, backup.b.member.id)
      load.set(backup.b.member.id, pinnedTasks.length)
    }
    const rest = tasks.filter((t) => !subs.has(t.id))
    const picked = distribute(rest, people, options.experience, load, (taskId, id) => mains.get(taskId) === id)
    for (const [taskId, id] of picked) subs.set(taskId, id)
  }

  return Object.fromEntries(tasks.map((t) => [t.id, { main: mains.get(t.id)!, sub: subs.get(t.id) ?? null }]))
}

/** 자동 배정 위에 수동 변경을 얹는다. 삭제된 멤버가 들어 있는 부분은 자동값으로 돌아간다. */
export function applyOverrides(auto: Board, overrides: Partial<Board>, memberIds: ReadonlySet<string>): Board {
  return Object.fromEntries(
    Object.entries(auto).map(([taskId, slot]) => {
      const o = overrides[taskId]
      if (!o) return [taskId, slot]
      const main = memberIds.has(o.main) ? o.main : slot.main
      const candidates = [o.sub, slot.sub, slot.main]
      const sub =
        o.sub === null && memberIds.has(o.main)
          ? null
          : (candidates.find((id) => id !== null && id !== main && memberIds.has(id)) ?? null)
      return [taskId, { main, sub }]
    }),
  )
}

/** 담당자 변경. 새 담당자가 이미 같은 업무의 다른 자리에 있으면 두 자리를 맞바꾼다. */
export function reassign(slot: Slot, role: 'main' | 'sub', id: string | null): Slot {
  if (role === 'main') {
    if (id === null) return slot
    return { main: id, sub: slot.sub === id ? slot.main : slot.sub }
  }
  if (id === slot.main) return slot.sub ? { main: slot.sub, sub: id } : slot
  return { ...slot, sub: id }
}

export interface Load {
  main: number
  sub: number
  overloaded: boolean
}

/** 과부하 기준: 주업무 ≥ ceil(활성 주업무 수 / N) + 1 */
export const overloadThreshold = (taskCount: number, memberCount: number) => Math.ceil(taskCount / memberCount) + 1

export function loads(board: Board, memberIds: readonly string[]): Map<string, Load> {
  const slots = Object.values(board)
  const limit = overloadThreshold(slots.length, memberIds.length)
  return new Map(
    memberIds.map((id) => {
      const main = slots.filter((s) => s.main === id).length
      return [id, { main, sub: slots.filter((s) => s.sub === id).length, overloaded: main >= limit }]
    }),
  )
}
