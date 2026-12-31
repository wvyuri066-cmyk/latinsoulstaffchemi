/** 카톡 인앱 브라우저처럼 Clipboard API가 막힌 곳에서도 복사되도록 한다. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.readOnly = true
    area.style.cssText = 'position:fixed;top:0;opacity:0'
    // 열려 있는 dialog 밖의 요소는 선택할 수 없다
    ;(document.querySelector('dialog[open]') ?? document.body).append(area)
    area.select()
    try {
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      area.remove()
    }
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** BOM이 있어야 엑셀이 한글 CSV를 UTF-8로 연다 */
export const downloadText = (text: string, filename: string, type: string) =>
  downloadBlob(new Blob(['\uFEFF', text], { type: `${type};charset=utf-8` }), filename)
