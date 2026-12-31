import { COMMON_TASKS, EXTERNAL_TASKS, HELPER_TASKS, TRACK_IDS, TRACK_NAMES, activeTasks, type Task } from '../data/tasks'
import type { Board, Member } from './matching'

const label = (t: Task) => (t.note ? `${t.name} (${t.note})` : t.name)

const OTHER_SECTIONS = [
  { title: '공통 (전원 O)', tasks: COMMON_TASKS, main: () => '', sub: () => '전원' },
  { title: '운영 도우미', tasks: HELPER_TASKS, main: () => '운영 도우미', sub: () => '' },
  { title: '외부·강사·보류', tasks: EXTERNAL_TASKS, main: (t: Task) => t.prevMain.join('·') || '보류', sub: () => '' },
]

interface Row { section: string; task: string; main: string; sub: string; handover: boolean }

function rows(board: Board, members: readonly Member[], include2025: boolean): Row[] {
  const nameOf = (id: string | null) => members.find((m) => m.id === id)?.nickname ?? ''
  const tasks = activeTasks(include2025)
  return [
    ...TRACK_IDS.flatMap((track) =>
      tasks
        .filter((t) => t.track === track)
        .map((t) => ({
          section: `${track} ${TRACK_NAMES[track]}`,
          task: label(t),
          main: nameOf(board[t.id]!.main),
          sub: nameOf(board[t.id]!.sub),
          handover: t.handoverRequired,
        })),
    ),
    ...OTHER_SECTIONS.flatMap((s) =>
      s.tasks.map((t) => ({ section: s.title, task: label(t), main: s.main(t), sub: s.sub(), handover: false })),
    ),
  ]
}

/** 카톡은 마크다운 표를 그리지 않으므로 목록 형태로 만든다. */
export function toMarkdown(board: Board, members: readonly Member[], include2025: boolean): string {
  const lines = ['# 라틴소울 2027 운영진 업무분장 초안', '● 주담당 / O 부담당 / ★ 인수인계 필요']
  let section = ''
  for (const r of rows(board, members, include2025)) {
    if (r.section !== section) {
      section = r.section
      lines.push('', `## ${section}`)
    }
    const people = [r.main && `● ${r.main}`, r.sub && `O ${r.sub}`].filter(Boolean).join(' / ')
    lines.push(`- ${r.task}${r.handover ? ' ★' : ''}: ${people}`)
  }
  return lines.join('\n')
}

/** 엑셀이 =, +, -, @ 로 시작하는 값을 수식으로 실행하지 않게 막고 따옴표를 이스케이프한다. */
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`

export function toCsv(board: Board, members: readonly Member[], include2025: boolean): string {
  return [
    ['구분', '업무', '주담당(●)', '부담당(O)', '인수인계'],
    ...rows(board, members, include2025).map((r) => [r.section, r.task, r.main, r.sub, r.handover ? '필요' : '']),
  ]
    .map((line) => line.map(cell).join(','))
    .join('\r\n')
}
