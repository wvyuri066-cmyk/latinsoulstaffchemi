export const NICKNAME_MAX = 12

/** 화면 표시용 닉네임. NFC로 맞춰 자모 분리 입력도 같은 글자 수로 센다. */
export const cleanNickname = (raw: string): string => raw.normalize('NFC').trim()

/** 중복 검사·경력 참조용 매칭 키 */
export const normalizeName = (raw: string): string => cleanNickname(raw).replace(/\s+/g, '').toLowerCase()

/** 문제가 있으면 안내 메시지를, 없으면 null을 돌려준다. */
export function nicknameError(raw: string): string | null {
  const name = cleanNickname(raw)
  if (raw.length === 0) return '닉네임을 입력해 주세요.'
  if (name.length === 0) return '공백만으로는 시작할 수 없어요. 닉네임을 입력해 주세요.'
  const length = [...name].length
  if (length > NICKNAME_MAX) return `닉네임은 ${NICKNAME_MAX}자까지 쓸 수 있어요. (지금 ${length}자)`
  return null
}
