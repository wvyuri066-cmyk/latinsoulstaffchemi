import type { TrackId } from './tasks'

export type Axis = 'OD' | 'SF' | 'PT' | 'CL'
export const AXES: readonly Axis[] = ['OD', 'SF', 'PT', 'CL']

export const AXIS_INFO: Record<Axis, { plus: string; minus: string; plusLabel: string; minusLabel: string }> = {
  OD: { plus: 'O', minus: 'D', plusLabel: '현장·오프라인', minusLabel: '온라인·시스템' },
  SF: { plus: 'S', minus: 'F', plusLabel: '구조·루틴', minusLabel: '유연·임기응변' },
  PT: { plus: 'P', minus: 'T', plusLabel: '사람·케어', minusLabel: '결과·완성도' },
  CL: { plus: 'C', minus: 'L', plusLabel: '감각·크리에이티브', minusLabel: '논리·조율' },
}

export interface BalanceQuestion {
  axis: Axis
  title: string
  /** +2점 */
  a: string
  /** -2점 */
  b: string
}

export const BALANCE_QUESTIONS: readonly BalanceQuestion[] = [
  { axis: 'OD', title: '토요일 정모에 딱 하나만 기여한다면?', a: '일찍 가서 왕초 명찰 채워주고 현장 분위기 띄우기', b: '집에서 단톡방·소모임·구글폼·출석부 완벽 세팅해 두기' },
  { axis: 'OD', title: '지치고 바쁜 평일 저녁, 더 편한 운영 업무는?', a: '차라리 주말에 오프라인 만나서 얼굴 보고 한 번에 정리하기', b: '만날 필요 없이 평일 밤에 카톡·엑셀·카페로 조용히 처리하기' },
  { axis: 'OD', title: '동호회 홍보 효과가 더 좋을 것 같은 내 스타일은?', a: '빠에서 직접 신입한테 말 걸고 다음 주 정모 데려오기', b: '당근·소모임·인스타에 찰진 후기랑 릴스 올려서 유입 만들기' },
  { axis: 'SF', title: '종강파티를 3주 앞두고 있다면?', a: 'D-21부터 타임테이블·예약·체크리스트·예산표 딱딱 확정', b: '대관 장소랑 큰 틀만 잡아두고, 분위기 보면서 당일 센스껏 진행' },
  { axis: 'SF', title: '정모 30분 전, 강사님이 급하게 펑크 났다! 내 첫 반응은?', a: '매뉴얼대로 대직 리스트·연습실·공지 수정안 순서부터 정리', b: '일단 주변에 아는 쌤/고수한테 즉흥 콜 돌리고 플랜B 즉석 실행' },
  { axis: 'SF', title: '운영진 공지방 알림이 20개 밀렸다. 나의 처리 방식은?', a: '매주 정해진 요일/시간에 몰아서 확인하고 꼬박꼬박 체크 완료', b: '급한 건 바로 반응하고, 덜 급한 건 아이디어 떠오를 때 훅 해결' },
  { axis: 'PT', title: '신규 멤버가 첫날 어색해서 구석에 혼자 서 있다.', a: '일단 다가가서 이름 묻고 말 걸어주며 짝 연결해 주기 (마음이 먼저)', b: '출석부·명찰·다음 수업 안내가 빠졌는지 먼저 확인해서 동선 정리 (시스템이 먼저)' },
  { axis: 'PT', title: '수강신청 마감 직전, 입금 안 된 지인이 있다.', a: '"바빴지? 괜찮아~" 하면서 기분 안 상하게 살살 챙겨주기', b: '마감 기준은 모두 같으니 정해진 룰·기한대로 깔끔하게 안내' },
  { axis: 'PT', title: '한 기수가 끝났을 때 더 뿌듯한 순간은?', a: '"운영진분들 덕분에 여기서 좋은 사람들 만났어요!" 후기 들을 때', b: '정원 마감, 출석률 상승, 회계 오차 0원 등 숫자가 깔끔히 떨어질 때' },
  { axis: 'CL', title: '새 기수 모집 홍보물을 만든다면?', a: '시선 끄는 문구, 컬러, 릴스 컷편집·BGM 감성에 시간 쓰기', b: '일정·가격·장소·신청 링크 한눈에 안 헷갈리게 정보 구조 잡기' },
  { axis: 'CL', title: '동호회 공지글을 쓸 때 더 중요하게 보는 것은?', a: '딱딱해 보이지 않게 재치 있는 톤과 이모지, 친근한 무드', b: '누가 읽어도 오해 없게 핵심 조건·날짜·취소 규정 명확히 정리' },
  { axis: 'CL', title: '회의에서 의견이 팽팽하게 갈렸을 때 내 역할은?', a: '"아예 이런 콘셉트로 뒤집어보면 어때요?" 새 아이디어 던지기', b: '장단점·예산·일정 제약 조건 정리해서 합의점 도출하기' },
]

export interface StrengthOption {
  label: string
  /** 결과 문구용 짧은 이름 */
  short: string
  /** 첫 번째가 대표 트랙 */
  tracks: TrackId[]
  /** 특히 잘 맞는 개별 업무 */
  focus: string[]
  /** 이 강점이 대신 맡아줄 수 있는 지뢰(Q18 보기 번호) */
  covers: number[]
}

export const Q13 = {
  title: '내가 남들보다 빠르고 안 귀찮은 작업은?',
  options: [
    { label: '엑셀·구글폼·입금 대조·명단 정리', short: '엑셀·명단 정리', tracks: ['T2', 'T1'], focus: ['T1-1', 'T1-3', 'T2-1', 'T2-2', 'T2-3', 'T2-6'], covers: [0, 5] },
    { label: '미리캔버스·포스터·카드뉴스·릴스 편집', short: '디자인·영상 편집', tracks: ['T3'], focus: ['T3-2', 'T3-3', 'T3-5', 'T3-6'], covers: [1] },
    { label: '처음 보는 사람한테 먼저 말 걸기·단톡방 텐션 올리기', short: '말 걸기·텐션 올리기', tracks: ['T4'], focus: ['T4-3', 'T4-6'], covers: [2] },
    { label: '식당·대관 섭외·인원 취합·현장 진행', short: '섭외·현장 진행', tracks: ['T5'], focus: ['T5-1', 'T5-3', 'T5E-1', 'T5E-2', 'T5E-4'], covers: [3] },
    { label: '강사·타 단체랑 정중하게 일정·조건 조율하기', short: '대외 일정 조율', tracks: ['T1'], focus: ['T1-4', 'T1-5', 'T1-6', 'T2-5'], covers: [4] },
  ] satisfies StrengthOption[] as readonly StrengthOption[],
}

export const Q14 = {
  title: '운영진으로 일할 때 내 숨은 무기는?',
  options: [
    { label: '마감 기한·일정을 절대 안 까먹는 꾸준함', short: '꾸준함', tracks: ['T2', 'T1'], focus: ['T1-6', 'T2-5', 'T2-6', 'T5-2'], covers: [5] },
    { label: '글맛·센스·비주얼로 사람들을 끌어당기는 감각', short: '글맛·비주얼 감각', tracks: ['T3'], focus: ['T3-1', 'T3-4', 'T3-6', 'T5E-5'], covers: [1] },
    { label: '갈등이나 어색한 공기를 부드럽게 푸는 공감력', short: '공감력', tracks: ['T4'], focus: ['T4-2', 'T4-3', 'T1-5'], covers: [2] },
    { label: '당일 돌발 상황에도 멘탈 안 흔들리는 침착함', short: '침착함', tracks: ['T5', 'T1'], focus: ['T5-1', 'T1-4', 'T5E-3'], covers: [3] },
    { label: '반복 귀찮은 일을 자동화·템플릿으로 정리하는 효율력', short: '자동화·효율력', tracks: ['T2'], focus: ['T2-1', 'T2-3', 'T2-4'], covers: [0, 5] },
  ] satisfies StrengthOption[] as readonly StrengthOption[],
}

export interface TrackOption {
  label: string
  /** 첫 번째가 대표 트랙 */
  tracks: TrackId[]
}

export const Q15 = {
  title: '내가 가장 잘 일하는 리듬은?',
  options: [
    { label: '평일 낮~저녁 온라인으로 조금씩 꾸준히', tracks: ['T2', 'T3', 'T4'] },
    { label: '마감 직전 주말에 몰입해서 한 방에 끝내기', tracks: ['T3', 'T5'] },
    { label: '토요일 보니따 현장 출석 시간이 제일 편함', tracks: ['T4', 'T5'] },
  ] satisfies TrackOption[] as readonly TrackOption[],
}

export const Q16 = {
  title: '더 오래 버틸 수 있는 스트레스는?',
  options: [
    { label: '사람 응대·문의 답변·중재하기', tracks: ['T4', 'T1'] },
    { label: '숫자·명단·출석부·정산 꼼꼼히 맞추기', tracks: ['T2', 'T1'] },
    { label: '매주 끊임없이 콘텐츠/포스터 찍어내기', tracks: ['T3'] },
    { label: '파티·생일빵 당일 인원 통솔·뒤풀이 챙기기', tracks: ['T5'] },
  ] satisfies TrackOption[] as readonly TrackOption[],
}

export const Q17 = { title: '2027년에 맡아보고 싶은 트랙은?' }

export interface LandmineOption {
  label: string
  /** 감점(-6)되는 업무 */
  taskIds: string[]
  /** 상대의 희망 트랙이 이 지뢰를 커버하는지 볼 때 쓰는 트랙 */
  tracks: TrackId[]
}

export const Q18 = {
  title: '"이것만은 제발 맡기기 싫다"',
  options: [
    { label: '회비·입금 대조·엑셀 정리', taskIds: ['T1-1', 'T1-2', 'T1-3', 'T2-2', 'T2-3'], tracks: ['T1', 'T2'] },
    { label: '포스터·영상 제작 및 인스타/유튜브 업로드', taskIds: ['T3-1', 'T3-2', 'T3-3', 'T3-4', 'T3-5', 'T3-6'], tracks: ['T3'] },
    { label: '단톡방 공지·신규 문의 잦은 응대·제재 케어', taskIds: ['T4-1', 'T4-2', 'T4-3', 'T4-4', 'T4-5', 'T4-6'], tracks: ['T4'] },
    { label: '종강파티·생일빵 대관/현장 MC/뒤풀이 총괄', taskIds: ['T5-1', 'T5-2', 'T5-3', 'T5E-1', 'T5E-2', 'T5E-3', 'T5E-4'], tracks: ['T5'] },
    { label: '강사·외부 단체 일정 조율·연습실 예약', taskIds: ['T1-4', 'T1-5', 'T1-6', 'T2-5'], tracks: ['T1'] },
    { label: '매주 출석부 체크·오픈채팅 봇/구글폼 세팅', taskIds: ['T2-1', 'T2-4', 'T2-6'], tracks: ['T2'] },
  ] satisfies LandmineOption[] as readonly LandmineOption[],
}
