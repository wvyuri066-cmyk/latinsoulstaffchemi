import { useEffect, useMemo, useState } from 'react'
import { AxisChart } from '../components/AxisChart'
import { ChemMatrix } from '../components/ChemMatrix'
import { Dancer } from '../components/Dancer'
import { TaskBoard } from '../components/TaskBoard'
import { TileBand } from '../components/TileBand'
import { toast } from '../components/Toast'
import { ARCHETYPES, TYPE_CODES } from '../data/archetypes'
import { DEMO_RESULTS } from '../data/demo'
import { ICEBREAKERS } from '../data/icebreakers'
import { copyText } from '../lib/device'
import {
  DEFAULT_OPTIONS, applyOverrides, assignTasks, rankPairs, withProfile, type AssignOptions, type Board,
} from '../lib/matching'
import { normalizeName } from '../lib/nickname'
import { KEYS, usePersisted } from '../lib/persist'
import { navigate } from '../lib/router'
import type { TestResult } from '../lib/scoring'
import { parseShared, teamLink } from '../lib/share'
import { useTeam } from '../lib/team'

export function Team({ shared }: { shared: string | null }) {
  const team = useTeam()
  const { members, ready, add } = team
  const [text, setText] = useState('')
  const [message, setMessage] = useState('')
  const [options, setOptions] = usePersisted<AssignOptions>(KEYS.options, DEFAULT_OPTIONS)
  const [overrides, setOverrides] = usePersisted<Partial<Board>>(KEYS.overrides, {})

  const people = useMemo(() => members.map(withProfile), [members])
  const pairs = useMemo(() => rankPairs(people), [people])
  // 삭제된 멤버가 고정돼 있으면 '지정 안 함'으로 본다
  const pinnedId = members.some((m) => m.id === options.pinnedId) ? options.pinnedId : null
  const { experience, include2025 } = options
  const auto = useMemo(() => assignTasks(people, { experience, include2025, pinnedId }), [people, experience, include2025, pinnedId])
  const board = useMemo(() => applyOverrides(auto, overrides, new Set(members.map((m) => m.id))), [auto, overrides, members])
  const changedCount = Object.keys(board).filter((id) => board[id]!.main !== auto[id]!.main || board[id]!.sub !== auto[id]!.sub).length

  const register = (results: readonly TestResult[], invalid: number) => {
    const { added, same, conflicts } = add(results)
    setMessage(
      [
        added && `${added}명을 추가했어요.`,
        same && `${same}명은 이미 같은 결과가 있어요.`,
        conflicts && `${conflicts}명은 닉네임이 겹쳐 확인이 필요해요.`,
        invalid && `${invalid}개 코드는 잘렸거나 깨져서 읽지 못했어요. 다시 받아 주세요.`,
      ].filter(Boolean).join(' ') || '공유 코드나 링크를 찾지 못했어요. 결과 화면에서 복사한 내용을 그대로 붙여넣어 주세요.',
    )
  }

  useEffect(() => {
    if (!ready || shared === null) return
    const { results, invalid } = parseShared(shared)
    register(results, invalid)
    navigate('/team', { replace: true })
  }, [ready, shared]) // register는 매 렌더마다 새로 만들어지지만 링크는 한 번만 처리하면 된다

  const fillDemo = () => {
    if (team.shared && !confirm('샘플 6명이 모두가 보는 공용 저장소에 추가됩니다. 계속할까요?')) return
    const taken = new Set(members.map((m) => normalizeName(m.nickname)))
    const fresh = DEMO_RESULTS.filter((r) => !taken.has(normalizeName(r.nickname)))
    add(fresh)
    setMessage(fresh.length ? `샘플 ${fresh.length}명을 채웠어요. 임의로 만든 응답이라 실제 성향과는 무관해요.` : '샘플 6명과 같은 닉네임이 이미 모두 있어요.')
  }

  const set = (patch: Partial<AssignOptions>) => setOptions((prev) => ({ ...prev, ...patch }))

  const pinT1 = (id: string | null) => {
    set({ pinnedId: id })
    // 방금 고른 고정 설정이 예전 T1 수동 변경에 가려지지 않게 한다
    setOverrides((prev) => Object.fromEntries(Object.entries(prev).filter(([taskId]) => !taskId.startsWith('T1-'))))
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16">
      <header className="pt-4">
        <TileBand count={28} className="block h-7 w-full rounded-lg" />
        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[15px] font-bold text-coral-ink">라틴소울 2027 운영진</p>
            <h1 className="text-[32px] leading-tight font-black tracking-tight">팀 대시보드</h1>
          </div>
          <button className="btn-line" onClick={() => navigate('/')}>테스트하러 가기</button>
        </div>
      </header>

      <section className="panel mt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[22px] font-extrabold tracking-tight">결과 모으기</h2>
          <p className="text-lg font-extrabold">등록 완료 <span className="text-coral-ink tabular-nums">{members.length}명</span></p>
        </div>
        <form
          className="mt-3"
          onSubmit={(e) => {
            e.preventDefault()
            const { results, invalid } = parseShared(text)
            register(results, invalid)
            if (results.length) setText('')
          }}
        >
          <label htmlFor="codes" className="text-[15px]">공유 코드나 링크를 붙여넣으세요. 카톡 대화를 통째로 붙여도 여러 명을 한 번에 찾아요.</label>
          <textarea id="codes" rows={3} className="field mt-2 py-3" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="mt-2 flex flex-wrap gap-2">
            <button className="btn-main flex-1" disabled={!ready || !text.trim()}>팀에 추가</button>
            <button type="button" className="btn-line min-h-14" disabled={!ready} onClick={fillDemo}>데모용 더미 6인 채우기</button>
          </div>
        </form>
        <p role="status" className="mt-3 text-[15px] font-semibold">{message}</p>
        {team.shared && <p className="mt-1 text-[15px] text-teal">실시간 저장소에 연결됨. 테스트를 마친 사람이 자동으로 나타나요.</p>}

        {members.length > 0 && (
          <>
            <ul className="mt-3 flex flex-wrap gap-2">
              {people.map(({ member, profile }) => (
                <li key={member.id} className="flex items-center rounded-xl bg-paper pl-3">
                  <span className="font-bold">{member.nickname}</span>
                  <span className="ml-2 hidden text-sm sm:inline">{ARCHETYPES[profile.code].name}</span>
                  <button
                    className="grid size-11 place-items-center"
                    aria-label={`${member.nickname} 삭제`}
                    onClick={() => confirm(`${member.nickname}님의 결과를 삭제할까요?`) && team.remove([member.id])}
                  >
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-x-5 text-[15px] font-semibold">
              <button
                className="min-h-11 underline underline-offset-4"
                onClick={async () => toast((await copyText(teamLink(members))) ? '팀 전체 링크를 복사했어요. 열면 같은 명단이 등록돼요.' : '복사가 막혀 있어요.')}
              >
                팀 전체 링크 복사
              </button>
              <button
                className="min-h-11 text-coral-ink underline underline-offset-4"
                onClick={() => confirm(`등록된 ${members.length}명을 모두 삭제할까요?`) && team.remove(members.map((m) => m.id))}
              >
                모두 비우기
              </button>
            </div>
          </>
        )}
      </section>

      {members.length === 0 ? (
        <section className="mt-10 text-center">
          <Dancer code="DSP" className="mx-auto w-40" />
          <p className="mt-3 text-lg font-bold">{ready ? '아직 등록된 결과가 없어요.' : '불러오는 중…'}</p>
          {ready && <p className="mt-1">각자 테스트를 마치고 받은 코드를 위 칸에 붙여넣으면 케미와 업무분장이 바로 나와요.</p>}
        </section>
      ) : (
        <>
          <section className="panel mt-4 grid gap-5 md:grid-cols-3" aria-label="배정 옵션">
            <fieldset>
              <legend className="font-bold">배정 기준</legend>
              <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-paper p-1">
                {[false, true].map((on) => (
                  <button
                    key={String(on)}
                    aria-pressed={experience === on}
                    onClick={() => set({ experience: on })}
                    className={`min-h-11 rounded-lg px-2 text-[15px] font-bold ${experience === on ? 'bg-navy text-white' : ''}`}
                  >
                    {on ? '경력 가산점' : '제로베이스'}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-sm text-navy-soft">{experience ? '2026년에 맡았던 업무에 +3점' : '2026년 담당 이력을 반영하지 않음'}</p>
            </fieldset>
            <div>
              <label htmlFor="pin" className="font-bold">T1 수동 고정</label>
              <select id="pin" className="field mt-2" value={pinnedId ?? ''} onChange={(e) => pinT1(e.target.value || null)}>
                <option value="">지정 안 함</option>
                {members.map((m) => <option key={m.id} value={m.id}>{m.nickname}</option>)}
              </select>
              <p className="mt-1.5 text-sm text-navy-soft">대표·총무·재정 6개를 한 사람에게 고정</p>
            </div>
            <div>
              <p id="ext-label" className="font-bold">2025년 MT·뒤풀이 확장</p>
              <button
                role="switch"
                aria-checked={include2025}
                aria-labelledby="ext-label"
                onClick={() => set({ include2025: !include2025 })}
                className="mt-2 flex min-h-12 items-center gap-3 font-bold"
              >
                <span className={`flex h-8 w-14 rounded-full p-1 transition-colors ${include2025 ? 'justify-end bg-teal' : 'bg-[#8A98A3]'}`}><span className="size-6 rounded-full bg-white" /></span>
                {include2025 ? '켜짐' : '꺼짐'}
              </button>
              <p className="mt-1.5 text-sm text-navy-soft">행사 업무 5개를 배정에 추가</p>
            </div>
          </section>

          <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
            <section className="panel">
              <h2 className="text-[22px] font-extrabold tracking-tight">{members.length}명의 캐릭터 분포</h2>
              <ul className="mt-3 divide-y divide-line">
                {TYPE_CODES.map((code) => ({ code, who: people.filter((p) => p.profile.code === code) }))
                  .sort((a, b) => b.who.length - a.who.length)
                  .map(({ code, who }) => (
                    <li key={code} className={`flex items-center gap-3 py-2 ${who.length ? '' : 'text-navy-soft'}`}>
                      <Dancer code={code} className={`w-11 shrink-0 ${who.length ? '' : 'opacity-40 grayscale'}`} />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold">{ARCHETYPES[code].name}</p>
                        {who.length > 0 && <p className="text-[15px]">{who.map((p) => p.member.nickname).join(', ')}</p>}
                      </div>
                      <b className="tabular-nums">{who.length}명</b>
                    </li>
                  ))}
              </ul>
            </section>
            <section className="panel">
              <h2 className="text-[22px] font-extrabold tracking-tight">4축 팀 밸런스</h2>
              <p className="mt-1 mb-5 text-[15px]">막대는 팀 평균이 가운데(0)에서 얼마나 쏠렸는지 보여줘요. 최대 6점이에요.</p>
              <AxisChart people={people} />
            </section>
          </div>

          <section className="panel mt-4">
            <h2 className="mb-4 text-[22px] font-extrabold tracking-tight">케미 매트릭스</h2>
            {members.length > 1 ? <ChemMatrix people={people} pairs={pairs} pinnedId={pinnedId} /> : <p>두 명부터 케미가 나와요. 결과를 한 명 더 추가해 주세요.</p>}
          </section>

          <section className="panel mt-4">
            <h2 className="mb-1 text-[22px] font-extrabold tracking-tight">업무분장표 초안</h2>
            <TaskBoard
              board={board}
              members={members}
              include2025={include2025}
              changedCount={changedCount}
              onChange={(taskId, slot) => setOverrides((prev) => ({ ...prev, [taskId]: slot }))}
              onReset={() => setOverrides({})}
            />
          </section>
        </>
      )}

      <section className="mt-10">
        <h2 className="text-[22px] font-extrabold tracking-tight">만나서 뽑는 질문 카드 6장</h2>
        <p className="mt-1">돌아가며 한 장씩 답하고, 정한 내용은 우리 팀 그라운드 룰로 적어두세요.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ICEBREAKERS.map((card) => (
            <li key={card.topic} className="overflow-hidden rounded-2xl border border-line bg-white">
              <TileBand count={12} className="block h-5 w-full" />
              <div className="p-5">
                <p className="text-[15px] font-bold text-coral-ink">{card.topic}</p>
                <p className="mt-1.5 text-lg leading-snug font-extrabold">{card.question}</p>
                <p className="mt-3 text-[15px] leading-relaxed">{card.followUp}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
