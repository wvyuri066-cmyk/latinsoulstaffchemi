import { COMMON_TASKS, EXTERNAL_TASKS, HELPER_TASKS, TRACK_IDS, TRACK_NAMES, activeTasks, type Task } from '../data/tasks'
import { copyText, downloadText } from '../lib/device'
import { toCsv, toMarkdown } from '../lib/exportBoard'
import { loads, overloadThreshold, reassign, type Board, type Member, type Slot } from '../lib/matching'
import { toast } from './Toast'

interface Props {
  board: Board
  members: readonly Member[]
  include2025: boolean
  changedCount: number
  onChange: (taskId: string, slot: Slot) => void
  onReset: () => void
}

export function TaskBoard({ board, members, include2025, changedCount, onChange, onReset }: Props) {
  const load = loads(board, members.map((m) => m.id))
  const tasks = activeTasks(include2025)
  const limit = overloadThreshold(tasks.length, members.length)

  const copy = async (text: string, done: string) =>
    toast((await copyText(text)) ? done : '복사가 막혀 있어요. 다운로드 버튼을 써 주세요.')
  const markdown = () => toMarkdown(board, members, include2025)
  const csv = () => toCsv(board, members, include2025)

  const picker = (task: Task, slot: Slot, role: 'main' | 'sub') => (
    <label className="flex min-w-0 flex-1 items-center gap-1.5">
      <span className="w-4 shrink-0 text-center font-black" aria-hidden="true">{role === 'main' ? '●' : 'O'}</span>
      <select
        aria-label={`${task.name} ${role === 'main' ? '주담당' : '부담당'}`}
        className={`min-h-11 w-full min-w-0 rounded-lg border-2 px-2 text-base ${role === 'main' ? 'border-navy/40 bg-white font-bold' : 'border-line bg-white'}`}
        value={slot[role] ?? ''}
        onChange={(e) => onChange(task.id, reassign(slot, role, e.target.value || null))}
      >
        {role === 'sub' && <option value="">없음</option>}
        {members.map((m) => <option key={m.id} value={m.id}>{m.nickname}</option>)}
      </select>
    </label>
  )

  const fixed = (title: string, list: readonly Task[], who: (t: Task) => string) => (
    <section className="mt-7">
      <h3 className="border-b-2 border-navy pb-2 text-lg font-extrabold">{title}</h3>
      <ul className="divide-y divide-line">
        {list.map((t) => (
          <li key={t.id} className="flex justify-between gap-4 py-3"><span>{t.name}</span><b className="shrink-0">{who(t)}</b></li>
        ))}
      </ul>
    </section>
  )

  return (
    <>
      <p>주담당(●)과 부담당(O)을 직접 바꿀 수 있어요. 주업무가 {limit}개 이상이면 과부하로 표시해요.</p>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {members.map((m) => {
          const l = load.get(m.id)!
          return (
            <li key={m.id} className={`rounded-xl p-3 ${l.overloaded ? 'bg-coral-soft ring-2 ring-coral' : 'bg-paper'}`}>
              <p className="truncate font-extrabold">{m.nickname}</p>
              <p className="tabular-nums">● {l.main} <span className="ml-1.5">O {l.sub}</span></p>
              {l.overloaded && <p className="mt-1 text-[13px] font-extrabold text-coral-ink">⚠ 과부하</p>}
            </li>
          )
        })}
      </ul>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <button className="btn-dark px-2 text-[15px]" onClick={() => void copy(markdown(), '업무분장표를 복사했어요. 카톡방에 붙여넣으세요.')}>카톡용 복사</button>
        <button className="btn-line px-2 text-[15px]" onClick={() => void copy(csv(), 'CSV를 복사했어요.')}>CSV 복사</button>
        <button className="btn-line px-2 text-[15px]" onClick={() => downloadText(markdown(), '라틴소울_2027_업무분장.md', 'text/markdown')}>마크다운 다운로드</button>
        <button className="btn-line px-2 text-[15px]" onClick={() => downloadText(csv(), '라틴소울_2027_업무분장.csv', 'text/csv')}>CSV 다운로드</button>
      </div>
      {changedCount > 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-x-3 rounded-xl bg-sun-soft px-4 py-1.5 text-[15px]">
          직접 바꾼 업무 {changedCount}개
          <button className="min-h-11 font-bold underline underline-offset-4" onClick={onReset}>자동 배정으로 되돌리기</button>
        </p>
      )}

      {TRACK_IDS.map((track) => (
        <section key={track} className="mt-7">
          <h3 className="border-b-2 border-navy pb-2 text-lg font-extrabold">{track} {TRACK_NAMES[track]}</h3>
          <ul className="divide-y divide-line">
            {tasks.filter((t) => t.track === track).map((t) => {
              const slot = board[t.id]!
              return (
                <li key={t.id} className="py-3 md:flex md:items-center md:gap-5">
                  <div className="md:w-1/2">
                    <p className="font-bold">
                      {t.name}
                      {t.handoverRequired && <span className="chip ml-2 bg-teal-soft">인수인계</span>}
                    </p>
                    <p className="text-sm text-navy-soft">
                      {[t.note, t.prevMain.length > 0 && `2026 담당 ${t.prevMain.join('·')}`].filter(Boolean).join(' / ')}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center gap-1 md:mt-0 md:flex-1">
                    {picker(t, slot, 'main')}
                    <button
                      className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-paper disabled:opacity-30"
                      aria-label={`${t.name} 주담당과 부담당 맞바꾸기`}
                      title="주·부 맞바꾸기"
                      disabled={!slot.sub}
                      onClick={() => onChange(t.id, reassign(slot, 'main', slot.sub))}
                    >
                      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9h15l-4-4M20 15H5l4 4" /></svg>
                    </button>
                    {picker(t, slot, 'sub')}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      {fixed('공통', COMMON_TASKS, () => 'O 전원')}
      {fixed('운영 도우미', HELPER_TASKS, () => '● 운영 도우미')}
      {fixed('외부·강사·보류', EXTERNAL_TASKS, (t) => t.note ?? '')}
    </>
  )
}
