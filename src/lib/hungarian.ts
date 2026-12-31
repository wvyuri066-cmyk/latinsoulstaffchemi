/**
 * 헝가리안 알고리즘 (행 ≤ 열). 각 행에 서로 다른 열을 하나씩 골라 비용 합을 최소로 만든다.
 * 돌려주는 값: 행 번호 → 열 번호
 */
export function solveAssignment(cost: readonly (readonly number[])[]): number[] {
  const n = cost.length
  const m = cost[0]?.length ?? 0
  if (n > m) throw new Error('자리 수가 업무 수보다 적습니다.')
  const u = new Array<number>(n + 1).fill(0)
  const v = new Array<number>(m + 1).fill(0)
  const rowOf = new Array<number>(m + 1).fill(0)
  const prev = new Array<number>(m + 1).fill(0)

  for (let i = 1; i <= n; i++) {
    rowOf[0] = i
    let col = 0
    const min = new Array<number>(m + 1).fill(Infinity)
    const used = new Array<boolean>(m + 1).fill(false)
    do {
      used[col] = true
      const row = rowOf[col]!
      let delta = Infinity
      let next = 0
      for (let j = 1; j <= m; j++) {
        if (used[j]) continue
        const reduced = cost[row - 1]![j - 1]! - u[row]! - v[j]!
        if (reduced < min[j]!) {
          min[j] = reduced
          prev[j] = col
        }
        if (min[j]! < delta) {
          delta = min[j]!
          next = j
        }
      }
      for (let j = 0; j <= m; j++) {
        if (used[j]) {
          u[rowOf[j]!] = u[rowOf[j]!]! + delta
          v[j] = v[j]! - delta
        } else {
          min[j] = min[j]! - delta
        }
      }
      col = next
    } while (rowOf[col] !== 0)
    while (col !== 0) {
      rowOf[col] = rowOf[prev[col]!]!
      col = prev[col]!
    }
  }

  const result = new Array<number>(n)
  for (let j = 1; j <= m; j++) if (rowOf[j]) result[rowOf[j]! - 1] = j - 1
  return result
}
