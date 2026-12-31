import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ARCHETYPES, TYPE_CODES } from '../src/data/archetypes'
import { DEMO_RESULTS } from '../src/data/demo'
import { BALANCE_QUESTIONS, Q18 } from '../src/data/questions'
import { ALL_2026_TASKS, CORE_TASKS, EXTRA_TASKS, activeTasks, getTask } from '../src/data/tasks'
import { TASK_AXIS } from '../src/data/taskProfiles'
import { toCsv, toMarkdown } from '../src/lib/exportBoard'
import {
  DEFAULT_OPTIONS, applyOverrides, assignTasks, chemistry, loads, overloadThreshold, rankPairs, reassign,
  recommendBackup, withProfile, type AssignOptions, type Board, type Member,
} from '../src/lib/matching'
import { cleanNickname, nicknameError, normalizeName } from '../src/lib/nickname'
import { avoidTasks, buildProfile, topTasks, type Answers, type Choice, type TestResult } from '../src/lib/scoring'
import { decodeResult, encodeResult, parseShared } from '../src/lib/share'

const toPeople = (results: readonly TestResult[]) => results.map((r, i) => withProfile({ ...r, id: `m${i}` } as Member))
const demo = toPeople(DEMO_RESULTS)
const names = new Map(demo.map((p) => [p.member.id, p.member.nickname]))

/** 재현 가능한 난수로 임의 응답을 만든다. */
function randomResults(count: number, seed: number): TestResult[] {
  const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 2 ** 32)
  const int = (n: number) => Math.floor(rnd() * n)
  const some = (n: number, min: number) => [...new Set(Array.from({ length: min + int(3 - min) }, () => int(n)))]
  return Array.from({ length: count }, (_, i) => {
    const h1 = int(5)
    const h2 = (h1 + 1 + int(4)) % 5
    const T = ['T1', 'T2', 'T3', 'T4', 'T5'] as const
    const answers: Answers = {
      balance: Array.from({ length: 12 }, (): Choice => (rnd() < 0.5 ? 'A' : 'B')),
      q13: some(5, 1), q14: some(5, 1), q15: int(3), q16: int(4), q17: [T[h1]!, T[h2]!], q18: some(6, 0),
    }
    return { nickname: `멤버${i}`, answers, createdAt: 1000 + i }
  })
}

/** 누락·중복·유령 담당자·주=부 충돌이 없는지 확인하고 1인당 주업무 수를 돌려준다. */
function audit(board: Board, people: typeof demo, options: AssignOptions) {
  const ids = people.map((p) => p.member.id)
  expect(Object.keys(board).sort()).toEqual(activeTasks(options.include2025).map((t) => t.id).sort())
  for (const { main, sub } of Object.values(board)) {
    expect(ids).toContain(main)
    if (people.length > 1) expect(ids).toContain(sub)
    expect(sub).not.toBe(main)
  }
  const load = loads(board, ids)
  return { main: ids.map((id) => load.get(id)!.main), sub: ids.map((id) => load.get(id)!.sub) }
}
const gap = (n: number[]) => Math.max(...n) - Math.min(...n)
const show = (title: string, people: typeof demo, r: { main: number[]; sub: number[] }) =>
  console.log(`${title}\n  ` + people.map((p, i) => `${p.member.nickname} ●${r.main[i]} O${r.sub[i]}`).join(' | ') +
    `\n  주업무 합계 ${r.main.reduce((a, b) => a + b)}개, 편차 ${gap(r.main)}`)

describe('1. 닉네임 입력 검증', () => {
  it('빈 값 차단', () => expect(nicknameError('')).toBeTruthy())
  it('공백만 입력 차단', () => expect(nicknameError('  \t　 ')).toContain('공백'))
  it('12자 통과, 13자 차단', () => {
    expect(nicknameError('가'.repeat(12))).toBeNull()
    expect(nicknameError('가'.repeat(13))).toContain('12자')
    expect(nicknameError(` ${'가'.repeat(12)} `)).toBeNull()
  })
  it('" 레오 " → 표시 "레오", 매칭 키 "레오"', () => {
    expect(cleanNickname(' 레오 ')).toBe('레오')
    expect(normalizeName(' 레오 ')).toBe('레오')
    expect(normalizeName(' Latin  Soul ')).toBe('latinsoul')
    expect(normalizeName('레오'.normalize('NFD'))).toBe('레오')
  })
})

describe('2. 전원 동등 원칙 & 6인 기본 배정', () => {
  it('업무·샘플 데이터 밖의 코드에 특정 닉네임이나 닉네임 비교 분기가 없다', () => {
    const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(tsx?|css)$/.test(f))
    const dataFiles = new Set([join('data', 'tasks.ts'), join('data', 'demo.ts')])
    // '무기'는 "숨은 무기"처럼 일반 단어로도 쓰이므로 단독 문자열일 때만 닉네임으로 본다.
    const named = /레오|마루빛|께오|썬태양|불꽃|리호|근철|(['"`>])무기['"`<]/
    // 닉네임을 고정 문자열과 비교하는 분기
    const branch = /(nickname|normalizedName|normalizeName\([^)]*\))\s*[!=]==?\s*['"`](?!string['"])|case\s+['"`][가-힣]/i
    const hits = files.filter((f) => {
      const code = readFileSync(join('src', f), 'utf8')
      return branch.test(code) || (!dataFiles.has(f) && named.test(code))
    })
    console.log(`검사한 소스 ${files.length}개, 특정 닉네임 분기가 있는 파일: ${hits.length ? hits.join(', ') : '없음'}`)
    expect(files.length).toBeGreaterThan(20)
    expect(hits).toEqual([])
  })
  it('27개 주업무가 누락·중복 없이 1인당 4~5개', () => {
    const r = audit(assignTasks(demo), demo, DEFAULT_OPTIONS)
    show('[6인 기본 모드]', demo, r)
    expect([...r.main].sort()).toEqual([4, 4, 4, 5, 5, 5])
    expect(gap(r.sub)).toBeLessThanOrEqual(1)
  })
  it('닉네임을 서로 바꾸거나 전부 바꿔도 배정 결과가 같다', () => {
    const base = assignTasks(demo)
    const reversed = demo.map((p, i) => ({ ...p, member: { ...p.member, nickname: demo[5 - i]!.member.nickname } }))
    const anonymous = demo.map((p, i) => ({ ...p, member: { ...p.member, nickname: `익명${i}` } }))
    expect(assignTasks(reversed)).toEqual(base)
    expect(assignTasks(anonymous)).toEqual(base)
  })
  it('등록 순서를 바꿔도 배정 결과가 같다', () => {
    expect(assignTasks([...demo].reverse())).toEqual(assignTasks(demo))
  })
})

describe('3. 5인 / T1 수동 고정 / 경력 가산점', () => {
  it('5인 기본 모드: 1인당 5~6개', () => {
    const five = demo.slice(0, 5)
    const r = audit(assignTasks(five), five, DEFAULT_OPTIONS)
    show('[5인 기본 모드]', five, r)
    expect([...r.main].sort()).toEqual([5, 5, 5, 6, 6])
  })
  it('T1 수동 고정: 누구를 골라도 T1 6개만 맡고 나머지 21개는 N-1명이 균등 분배', () => {
    for (const people of [demo, demo.slice(0, 5)]) for (const p of people) {
      const options = { ...DEFAULT_OPTIONS, pinnedId: p.member.id }
      const board = assignTasks(people, options)
      const r = audit(board, people, options)
      const mine = Object.entries(board).filter(([, s]) => s.main === p.member.id).map(([id]) => id)
      expect(mine).toEqual(CORE_TASKS.filter((t) => t.track === 'T1').map((t) => t.id))
      const rest = r.main.filter((_, i) => people[i] !== p)
      expect(rest.reduce((a, b) => a + b)).toBe(21)
      expect(gap(rest)).toBeLessThanOrEqual(1)
      const backup = recommendBackup(p, people.filter((o) => o !== p))!
      expect(board['T1-1']!.sub).toBe(backup.b.member.id)
      if (people === demo && p === demo[1]) show(`[6인 + T1 고정: ${names.get(p.member.id)}] 백업 추천: ${backup.b.member.nickname}`, demo, r)
    }
  })
  it('경력 가산점: 켠 상태도 균등하고, 가산점은 켰을 때만 배정에 영향을 준다', () => {
    const options = { ...DEFAULT_OPTIONS, experience: true }
    const kept = (b: Board) => Object.entries(b).filter(([id, s]) => getTask(id).prevMain.includes(names.get(s.main)!)).length
    for (const people of [demo, demo.slice(0, 5)]) expect(gap(audit(assignTasks(people, options), people, options).main)).toBeLessThanOrEqual(1)
    const [off, on] = [assignTasks(demo), assignTasks(demo, options)]
    show(`[6인 + 경력 가산점] 전임자 유지 업무 ${kept(off)}개 → ${kept(on)}개`, demo, audit(on, demo, options))
    expect(kept(on)).toBeGreaterThan(kept(off))
  })
  it('두 옵션 + 2025 확장(32개)을 모두 켜도 정상', () => {
    const options = { experience: true, pinnedId: 'm3', include2025: true }
    const r = audit(assignTasks(demo, options), demo, options)
    show('[6인 + 모든 옵션 ON]', demo, r)
    expect(r.main[3]).toBe(6)
    expect(gap(r.main.filter((_, i) => i !== 3))).toBeLessThanOrEqual(1)
  })
  it('1~15명 임의 응답 300팀: 누락·중복 없음, 주업무 편차 ≤ 1', () => {
    for (let i = 0; i < 300; i++) {
      const people = toPeople(randomResults(1 + (i % 15), i + 1))
      const options = { ...DEFAULT_OPTIONS, include2025: i % 2 === 0, experience: i % 3 === 0 }
      const r = audit(assignTasks(people, options), people, options)
      expect(gap(r.main)).toBeLessThanOrEqual(1)
      if (people.length > 2) expect(gap(r.sub)).toBeLessThanOrEqual(1)
      audit(assignTasks(people, { ...options, pinnedId: 'm0' }), people, options)
    }
  }, 60_000)
})

describe('4. 데이터·채점·케미', () => {
  it('업무 36개(27+3+2+4)와 확장 5개, id 중복 없음', () => {
    expect(ALL_2026_TASKS).toHaveLength(36)
    expect(CORE_TASKS).toHaveLength(27)
    expect(EXTRA_TASKS).toHaveLength(5)
    const all = [...ALL_2026_TASKS, ...EXTRA_TASKS].map((t) => t.id)
    expect(new Set(all).size).toBe(41)
    const core = [...CORE_TASKS, ...EXTRA_TASKS].map((t) => t.id)
    expect(Object.keys(TASK_AXIS).sort()).toEqual(core.sort())
    const mined = new Set(Q18.options.flatMap((o) => o.taskIds))
    for (const t of CORE_TASKS) expect(mined.has(t.id)).toBe(true)
  })
  it('4096가지 밸런스 응답 모두 동점(0점) 없음, 8개 유형이 고르게 나온다', () => {
    expect(BALANCE_QUESTIONS).toHaveLength(12)
    const count = new Map<string, number>()
    for (let n = 0; n < 4096; n++) {
      const balance = Array.from({ length: 12 }, (_, i): Choice => ((n >> i) & 1 ? 'A' : 'B'))
      const p = buildProfile({ ...DEMO_RESULTS[0]!.answers, balance })
      for (const v of Object.values(p.axes)) expect([2, 6]).toContain(Math.abs(v))
      count.set(p.code, (count.get(p.code) ?? 0) + 1)
    }
    expect([...count.values()]).toEqual(Array(8).fill(512))
  })
  it('케미는 5.0~10.0, 대칭이고 구원 보너스는 1.0', () => {
    const people = toPeople(randomResults(60, 7))
    const scores = new Set<number>()
    for (const a of people) for (const b of people) {
      const [x, y] = [chemistry(a.profile, b.profile), chemistry(b.profile, a.profile)]
      expect(x.score).toBe(y.score)
      expect(x.total).toBe(y.total)
      expect(x.total - x.score).toBe(x.rescues.length ? 1 : 0)
      scores.add(x.score)
    }
    expect(Math.min(...scores)).toBe(5)
    expect(Math.max(...scores)).toBe(10)
    const pairs = rankPairs(demo)
    expect(pairs).toHaveLength(15)
    console.log('짝꿍 상위 3: ' + pairs.slice(0, 3).map((p) => `${p.a.member.nickname}×${p.b.member.nickname} ${p.chem.score.toFixed(1)}${p.chem.rescues.length ? '(+1.0)' : ''}`).join(', '))
  })
  it('유형 카드의 찰떡은 3축 반대, 겹침은 OD·SF가 같은 유형', () => {
    for (const code of TYPE_CODES) {
      const t = ARCHETYPES[code]
      expect([...t.bestMatch.code].every((c, i) => c !== code[i])).toBe(true)
      expect(t.overlap.code.slice(0, 2)).toBe(code.slice(0, 2))
      expect(t.overlap.code).not.toBe(code)
      t.taskIds.forEach(getTask)
    }
  })
  it('추천 Top 4에는 지뢰 업무가 없고 피할 업무와 겹치지 않는다', () => {
    for (const r of randomResults(300, 99)) {
      const p = buildProfile(r.answers)
      const top = topTasks(p)
      expect(top).toHaveLength(4)
      for (const t of top) expect(p.mineTaskIds.has(t.id)).toBe(false)
      expect(avoidTasks(p).some((t) => top.includes(t))).toBe(false)
    }
  })
})

describe('5. 공유 코드·내보내기·수동 조정', () => {
  it('코드 왕복 변환, URL-safe', () => {
    for (const r of [...DEMO_RESULTS, ...randomResults(200, 3), { ...DEMO_RESULTS[0]!, nickname: '"쏘,울"💃' }]) {
      const code = encodeResult(r)
      expect(code).toMatch(/^WzEsI[\w-]+$/)
      expect(decodeResult(code)).toEqual(r)
    }
    console.log(`공유 코드 길이: ${encodeResult(DEMO_RESULTS[0]!).length}자`)
  })
  it('카톡 대화째 붙여넣기: 여러 코드·링크 추출, 깨진 코드는 따로 집계', () => {
    const [a, b, c] = DEMO_RESULTS.map(encodeResult)
    const text = `[오후 9:01] 결과요! https://x.app/?r=${a}\n${b}, 그리고 /team?r=${c},${a}\n${b!.slice(0, 30)}`
    const { results, invalid } = parseShared(text)
    expect(results.map((r) => r.nickname)).toEqual(DEMO_RESULTS.slice(0, 3).map((r) => r.nickname))
    expect(invalid).toBe(1)
    expect(parseShared('안녕하세요').results).toEqual([])
  })
  it('수동 변경: 자리 맞바꿈, 삭제된 멤버는 자동값 복귀, 과부하 기준', () => {
    expect(reassign({ main: 'a', sub: 'b' }, 'main', 'b')).toEqual({ main: 'b', sub: 'a' })
    expect(reassign({ main: 'a', sub: 'b' }, 'sub', 'a')).toEqual({ main: 'b', sub: 'a' })
    expect(reassign({ main: 'a', sub: 'b' }, 'sub', null)).toEqual({ main: 'a', sub: null })
    const auto = { x: { main: 'a', sub: 'b' } }
    expect(applyOverrides(auto, { x: { main: 'gone', sub: 'a' } }, new Set(['a', 'b']))).toEqual({ x: { main: 'a', sub: 'b' } })
    expect(overloadThreshold(27, 6)).toBe(6)
    expect(overloadThreshold(27, 5)).toBe(7)
  })
  it('마크다운·CSV에 36개 업무가 모두 들어가고 수식 주입을 막는다', () => {
    const members = demo.map((p, i) => (i ? p.member : { ...p.member, nickname: '=1+1' }))
    const board = assignTasks(demo)
    expect(toMarkdown(board, members, false).split('\n').filter((l) => l.startsWith('- '))).toHaveLength(36)
    const csv = toCsv(board, members, false)
    expect(csv.split('\r\n')).toHaveLength(37)
    expect(csv).toContain(`"'=1+1"`)
    expect(csv).not.toContain('"=1+1"')
  })
})
