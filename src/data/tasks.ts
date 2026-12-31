/** 2026년 ver.2 (26.07.20) 업무분장표 36개 항목 + 2025년 기준 확장 옵션 5개 */

export type TrackId = 'T1' | 'T2' | 'T3' | 'T4' | 'T5'
export type TaskGroup = TrackId | 'COMMON' | 'HELPER' | 'EXTERNAL'

export interface Task {
  id: string
  name: string
  track: TaskGroup
  /** 2026년 주담당. 기본 모드에서는 어떤 계산에도 쓰이지 않는다. */
  prevMain: string[]
  prevSub: string[]
  handoverRequired: boolean
  note?: string
  /** 2025년 기준 참고 항목 (기본 OFF 토글) */
  optional2025?: boolean
}

export type CoreTask = Task & { track: TrackId }

export const TRACK_IDS: readonly TrackId[] = ['T1', 'T2', 'T3', 'T4', 'T5']

export const TRACK_NAMES: Record<TrackId, string> = {
  T1: '대표·총무·재정',
  T2: '시스템·DB·정산',
  T3: '콘텐츠·디자인·홍보',
  T4: '커뮤니티·회원케어',
  T5: '행사·현장·생일',
}

type Extra = Partial<Pick<Task, 'prevSub' | 'handoverRequired' | 'note' | 'optional2025'>>

const task = <T extends TaskGroup>(id: string, track: T, name: string, prevMain: string[], extra: Extra = {}) => ({
  id,
  name,
  track,
  prevMain,
  prevSub: [] as string[],
  handoverRequired: false,
  ...extra,
})

const H = { handoverRequired: true }

/** T1~T5 주업무 27개 */
export const CORE_TASKS: readonly CoreTask[] = [
  task('T1-1', 'T1', '회계운영정리', ['레오'], { prevSub: ['리호'] }),
  task('T1-2', 'T1', '홍보시스템 결제', ['레오'], { note: '소모임·미리캔버스' }),
  task('T1-3', 'T1', '수강신청 입금 정리(카카오모임통장)', ['레오']),
  task('T1-4', 'T1', '대외 협력 및 조율', ['리호'], H),
  task('T1-5', 'T1', '강사관리 및 소통', ['리호'], H),
  task('T1-6', 'T1', '수업 스케쥴관리 및 조율', ['리호'], H),

  task('T2-1', 'T2', '수강신청 인원 정리(구글폼)', ['레오']),
  task('T2-2', 'T2', '수강신청 할인 인원 정리(카페)', ['께오']),
  task('T2-3', 'T2', '회원DB관리', ['무기']),
  task('T2-4', 'T2', '공지방 오픈채팅 봇 업데이트', ['근철'], H),
  task('T2-5', 'T2', '연습실 예약 및 일정관리', ['리호'], H),
  task('T2-6', 'T2', '회원 출석부 정리 및 마감', ['리호'], { ...H, prevSub: ['운영 도우미'] }),

  task('T3-1', 'T3', '소모임, 당근', ['께오'], { prevSub: ['마루빛'] }),
  task('T3-2', 'T3', '포스터제작(행사,이벤트,수업공지 등)', ['께오'], { note: '인쇄 및 교체 포함' }),
  task('T3-3', 'T3', '포스터제작(행사이벤트)', ['께오']),
  task('T3-4', 'T3', '이벤트 행사 카페 업데이트', ['께오']),
  task('T3-5', 'T3', '유투브 영상 제작 및 업로드', ['리호'], { ...H, prevSub: ['마루빛', '운영 도우미'] }),
  task('T3-6', 'T3', '인스타 영상 제작 및 업로드', ['마루빛'], {
    prevSub: ['레오', '운영 도우미'],
    note: '최소 하루 한번 스토리 업로드',
  }),

  task('T4-1', 'T4', '강습/정모 관련 주요 공지', ['근철'], H),
  task('T4-2', 'T4', '회원관리', ['근철', '레오'], { ...H, note: '회원제재 등' }),
  task('T4-3', 'T4', '신규회원 문의 및 대응', ['리호', '레오'], H),
  task('T4-4', 'T4', '신규기수 카톡방 생성 및 초대', ['근철'], { ...H, prevSub: ['레오'] }),
  task('T4-5', 'T4', '강습 카톡방 생성 및 초대', ['근철'], { ...H, prevSub: ['레오'] }),
  task('T4-6', 'T4', '단톡방 수업홍보 및 독려', ['근철', '레오'], H),

  task('T5-1', 'T5', '종강파티 장소 예약 및 파티 운영', ['무기'], { prevSub: ['근철'] }),
  task('T5-2', 'T5', '생일공지 및 리스트 업데이트', ['무기'], { prevSub: ['께오'] }),
  task('T5-3', 'T5', '생일빵 행사 및 진행', ['무기']),
]

const E25 = { optional2025: true, note: '2025년 기준' }

/** T5 확장 옵션 (2025년 기준 참고, 기본 OFF) */
export const EXTRA_TASKS: readonly CoreTask[] = [
  task('T5E-1', 'T5', '왕초보 뒤풀이 공지 및 장소 예약', [], E25),
  task('T5E-2', 'T5', '전체(전기수) 까리베 뒤풀이', [], E25),
  task('T5E-3', 'T5', '창립파티 총괄', [], E25),
  task('T5E-4', 'T5', '봄·가을 MT(배차·장보기·선발대)', [], E25),
  task('T5E-5', 'T5', '행사 후기 작성', [], E25),
]

/** 전원이 부(O)로 함께하는 공통 업무 */
export const COMMON_TASKS: readonly Task[] = [
  task('C-1', 'COMMON', '신입안내 + 신입 방 파기', []),
  task('C-2', 'COMMON', '왕초응대(명찰)', []),
  task('C-3', 'COMMON', '전체 일정관리(행사, 수업 등)', []),
]

/** 운영 도우미가 주담당(●)인 업무 */
export const HELPER_TASKS: readonly Task[] = [
  task('H-1', 'HELPER', '동호회 테이블 조명 세팅(8시 수업 종료 후)', ['운영 도우미']),
  task('H-2', 'HELPER', '20차수 8시~9시 왕초케어 및 빠케어', ['운영 도우미']),
]

/** 외부·강사 담당 또는 보류 업무 */
export const EXTERNAL_TASKS: readonly Task[] = [
  task('X-1', 'EXTERNAL', '회계감사', ['캔디쌤'], { note: '캔디쌤' }),
  task('X-2', 'EXTERNAL', '네이버·인스타 광고', [], { note: '당분간 보류' }),
  task('X-3', 'EXTERNAL', '종강파티 2차 세뇨홀 일정 확인', [], { note: '당분간 보류' }),
  task('X-4', 'EXTERNAL', '왕초 및 각 수업 도우미 조율', ['각 강습 강사'], { note: '각 강습 강사' }),
]

/** 2026년 ver.2 전체 36개 */
export const ALL_2026_TASKS: readonly Task[] = [...CORE_TASKS, ...COMMON_TASKS, ...HELPER_TASKS, ...EXTERNAL_TASKS]

export const activeTasks = (include2025: boolean): readonly CoreTask[] =>
  include2025 ? [...CORE_TASKS, ...EXTRA_TASKS] : CORE_TASKS

const byId = new Map<string, CoreTask>([...CORE_TASKS, ...EXTRA_TASKS].map((t) => [t.id, t]))

export function getTask(id: string): CoreTask {
  const found = byId.get(id)
  if (!found) throw new Error(`알 수 없는 업무 id: ${id}`)
  return found
}
