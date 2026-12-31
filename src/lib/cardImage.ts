export const CARD_WIDTH = 1080
export const CARD_HEIGHT = 1350

const toDataUrl = async (url: string): Promise<string> => {
  const blob = await (await fetch(url)).blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

const inRange = (code: number, unicodeRange: string) =>
  unicodeRange.split(',').some((part) => {
    const [start, end] = part.trim().replace(/^U\+/i, '').split('-')
    return code >= parseInt(start!, 16) && code <= parseInt(end ?? start!, 16)
  })

/** 100개 가까운 Pretendard 조각 중 카드에 실제로 쓰인 글자의 조각만 이미지에 넣는다. */
async function fontCss(text: string): Promise<string> {
  const codes = [...new Set(text)].map((c) => c.codePointAt(0)!)
  const jobs: Promise<string>[] = []
  for (const sheet of document.styleSheets) {
    let rules: CSSRuleList
    try {
      rules = sheet.cssRules
    } catch {
      continue // 브라우저 확장이 넣은 외부 스타일시트
    }
    for (const rule of rules) {
      if (!(rule instanceof CSSFontFaceRule)) continue
      const range = rule.style.getPropertyValue('unicode-range')
      if (range && !codes.some((c) => inRange(c, range))) continue
      const css = rule.cssText
      const src = /url\(["']?([^"')]+)["']?\)/.exec(css)?.[1]
      if (!src) continue
      const url = new URL(src, sheet.href ?? location.href).href
      jobs.push(toDataUrl(url).then((data) => css.replace(src, data)))
    }
  }
  return (await Promise.all(jobs)).join('\n')
}

export async function renderCard(node: HTMLElement): Promise<string> {
  const { toPng } = await import('html-to-image')
  await document.fonts.ready
  const options = {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    pixelRatio: 1,
    backgroundColor: '#FAF7F2',
    fontEmbedCSS: await fontCss(node.textContent ?? ''),
  }
  // iOS Safari는 첫 렌더에서 내장 폰트를 빠뜨릴 때가 있어 한 번 예열한다
  await toPng(node, options)
  return toPng(node, options)
}
