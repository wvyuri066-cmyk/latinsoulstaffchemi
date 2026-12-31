import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Dancer } from '../components/Dancer'
import { BALANCE_QUESTIONS, Q13, Q14, Q15, Q16, Q17, Q18 } from '../data/questions'
import { TRACK_IDS, TRACK_NAMES, type TrackId } from '../data/tasks'
import { KEYS, loadDraft, save, saveMyResult, type Draft } from '../lib/persist'
import { navigate } from '../lib/router'
import { isCompleteAnswers, type Answers, type Choice, type TestResult } from '../lib/scoring'
import { useTeam } from '../lib/team'

/** 0~11: 밸런스 게임, 12: 응원 화면, 13~18: Q13~Q18 */
const BREAK = 12
const LAST = 18

export function Test() {
  const [draft] = useState(loadDraft)
  useEffect(() => {
    if (!draft) navigate('/', { replace: true })
  }, [draft])
  return draft && <Flow initial={draft} />
}

function Flow({ initial }: { initial: Draft }) {
  const { nickname } = initial
  const [step, setStep] = useState(Math.min(Math.max(initial.step, 0), LAST))
  const [answers, setAnswers] = useState<Partial<Answers>>(initial.answers)
  const team = useTeam()
  /** 연타로 문항을 건너뛰지 않게, 넘어가는 동안 입력을 막는다 */
  const moving = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    moving.current = false
    heading.current?.focus({ preventScroll: true })
    scrollTo(0, 0)
  }, [step])

  useEffect(() => void save(KEYS.draft, { nickname, step, answers } satisfies Draft), [nickname, step, answers])

  const update = (patch: Partial<Answers>) => setAnswers((prev) => ({ ...prev, ...patch }))

  const advance = () => {
    if (moving.current) return
    moving.current = true
    setTimeout(() => setStep((s) => Math.min(s + 1, LAST)), 200)
  }

  const answerBalance = (choice: Choice) => {
    if (moving.current) return
    const balance = [...(answers.balance ?? [])]
    balance[step] = choice
    update({ balance })
    advance()
  }

  const finish = () => {
    const complete = { ...answers, q18: answers.q18 ?? [] }
    if (!isCompleteAnswers(complete)) return
    const result: TestResult = { nickname, answers: complete, createdAt: Math.floor(Date.now() / 1000) }
    saveMyResult(result)
    save(KEYS.draft, null)
    if (team.shared) team.add([result])
    navigate('/result', { replace: true })
  }

  const back = () => (step === 0 ? navigate('/') : setStep(step - 1))
  const number = step < BREAK ? step + 1 : step

  const title = (text: string, hint?: string) => (
    <>
      <h1 ref={heading} tabIndex={-1} className="text-[26px] leading-snug font-extrabold tracking-tight outline-none">{text}</h1>
      {hint && <p className="mt-2 font-semibold text-navy-soft">{hint}</p>}
    </>
  )

  let body: ReactNode
  if (step < BREAK) {
    const q = BALANCE_QUESTIONS[step]!
    const picked = answers.balance?.[step]
    body = (
      <>
        {title(q.title)}
        <div className="mt-7 grid gap-3">
          {(['A', 'B'] as const).map((choice) => (
            <button
              key={choice}
              aria-pressed={picked === choice}
              onClick={() => answerBalance(choice)}
              className={`flex min-h-36 items-center gap-4 rounded-2xl border-[3px] p-5 text-left text-lg leading-relaxed font-bold transition-colors ${
                picked === choice
                  ? 'border-coral bg-coral-soft'
                  : 'border-line bg-white hover:border-coral/60 active:border-coral active:bg-coral-soft'
              }`}
            >
              <span className={`grid size-11 shrink-0 place-items-center rounded-full text-xl font-black text-white ${choice === 'A' ? 'bg-coral' : 'bg-teal'}`}>
                {choice}
              </span>
              {choice === 'A' ? q.a : q.b}
            </button>
          ))}
        </div>
      </>
    )
  } else if (step === BREAK) {
    body = (
      <div className="text-center">
        <Dancer code="OFP" className="mx-auto w-52" />
        <div className="mt-4">{title('첫 곡 끝! 스텝 좋은데요?', '이제 여섯 문항만 더. 잘하는 것, 하고 싶은 것, 절대 피하고 싶은 것을 알려주세요.')}</div>
        <button className="btn-main mt-8 w-full" onClick={advance}>두 번째 곡 시작</button>
      </div>
    )
  } else if (step === 13 || step === 14 || step === 18) {
    const key = step === 13 ? 'q13' : step === 14 ? 'q14' : 'q18'
    const q = step === 13 ? Q13 : step === 14 ? Q14 : Q18
    const picked = answers[key] ?? []
    const optional = key === 'q18'
    body = (
      <>
        {title(q.title, optional ? '최대 2개. 없으면 고르지 않아도 돼요.' : '최대 2개까지 골라요.')}
        <Options
          labels={q.options.map((o) => o.label)}
          picked={picked}
          full={picked.length === 2}
          onPick={(i) => update({ [key]: picked.includes(i) ? picked.filter((n) => n !== i) : [...picked, i] })}
        />
        {optional ? (
          <button className="btn-main mt-6 w-full" onClick={finish}>{picked.length ? '결과 보기' : '지뢰 없음, 결과 보기'}</button>
        ) : (
          <button className="btn-main mt-6 w-full" disabled={!picked.length} onClick={advance}>다음</button>
        )}
      </>
    )
  } else if (step === 15 || step === 16) {
    const key = step === 15 ? 'q15' : 'q16'
    const q = step === 15 ? Q15 : Q16
    const picked = answers[key]
    body = (
      <>
        {title(q.title, '하나만 골라요.')}
        <Options
          labels={q.options.map((o) => o.label)}
          picked={picked === undefined ? [] : [picked]}
          onPick={(i) => {
            if (moving.current) return
            update({ [key]: i })
            advance()
          }}
        />
      </>
    )
  } else {
    const picked: TrackId[] = answers.q17 ?? []
    body = (
      <>
        {title(Q17.title, '1순위를 먼저, 2순위를 다음으로 눌러요.')}
        <Options
          labels={TRACK_IDS.map((t) => TRACK_NAMES[t])}
          picked={picked.map((t) => TRACK_IDS.indexOf(t))}
          full={picked.length === 2}
          ranked
          onPick={(i) => {
            const t = TRACK_IDS[i]!
            // 1순위만 고른 중간 상태도 임시 저장한다. 완료 여부는 isCompleteAnswers가 검사한다.
            const next = picked.includes(t) ? picked.filter((x) => x !== t) : [...picked, t]
            update({ q17: next as Answers['q17'] })
          }}
        />
        <button className="btn-main mt-6 w-full" disabled={picked.length !== 2} onClick={advance}>다음</button>
      </>
    )
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 pb-10">
      <header className="sticky top-0 z-10 -mx-5 bg-paper px-5 pt-3 pb-3">
        <div className="flex items-center gap-2">
          <button className="-ml-2 grid size-11 place-items-center rounded-lg" onClick={back} aria-label={step === 0 ? '홈으로' : '이전 문항'}>
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <p className="min-w-0 flex-1 truncate font-bold">{nickname}님의 테스트</p>
          <p className="font-bold tabular-nums">{step === BREAK ? '12' : number}<span className="text-navy-soft"> / 18</span></p>
        </div>
        <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="진행률" aria-valuemin={0} aria-valuemax={18} aria-valuenow={number}>
          <div className="h-full rounded-full bg-coral transition-[width] duration-300" style={{ width: `${(number / 18) * 100}%` }} />
        </div>
      </header>
      <main key={step} className="rise pt-7">{body}</main>
    </div>
  )
}

interface OptionsProps {
  labels: string[]
  picked: number[]
  onPick: (index: number) => void
  full?: boolean
  ranked?: boolean
}

function Options({ labels, picked, onPick, full = false, ranked = false }: OptionsProps) {
  return (
    <div className="mt-6 grid gap-2.5">
      {labels.map((label, i) => {
        const order = picked.indexOf(i)
        const on = order >= 0
        return (
          <button
            key={label}
            aria-pressed={on}
            disabled={full && !on}
            onClick={() => onPick(i)}
            className={`flex min-h-16 items-center gap-3 rounded-xl border-[3px] px-4 py-3 text-left text-[17px] leading-snug font-bold transition-colors disabled:opacity-45 ${
              on ? 'border-coral bg-coral-soft' : 'border-line bg-white enabled:hover:border-coral/60'
            }`}
          >
            <span className="flex-1">{label}</span>
            {on && (
              <span className="shrink-0 rounded-md bg-navy px-2 py-1 text-sm text-white">{ranked ? `${order + 1}순위` : '선택'}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
