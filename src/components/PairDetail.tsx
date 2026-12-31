import { complementPoints, type Pair } from '../lib/matching'

/** 두 사람의 보완 포인트, 상호 구원, 쌍둥이 안내 */
export function PairDetail({ pair: { a, b, chem } }: { pair: Pair }) {
  const points = complementPoints(a, b)
  return (
    <ul className="mt-2 space-y-1.5 text-[15px] leading-relaxed">
      {points.length > 0 ? points.map((p) => <li key={p}>{p}</li>) : <li>네 축의 방향이 모두 같아요. 말은 잘 통하지만 서로 채워줄 부분은 적어요.</li>}
      {chem.rescues.map((r) => {
        const [owner, helper] = r.byB ? [a, b] : [b, a]
        return (
          <li key={r.mineLabel + r.byB}>
            <span className="chip mr-1.5 bg-teal-soft">상호 구원 짝꿍</span>
            {owner.member.nickname}님의 지뢰 ‘{r.mineLabel}’, {helper.member.nickname}님이 {r.reason} 보유
          </li>
        )
      })}
      {chem.twin && (
        <li>
          <span className="chip mr-1.5 bg-sun-soft">복붙 쌍둥이</span>호흡 100%, 사각지대 주의
        </li>
      )}
    </ul>
  )
}

export const Score = ({ pair: { chem } }: { pair: Pair }) => (
  <span className="shrink-0 font-black tabular-nums">
    {chem.score.toFixed(1)}
    {chem.rescues.length > 0 && <span className="ml-1 text-sm font-extrabold text-teal">+1.0</span>}
  </span>
)
