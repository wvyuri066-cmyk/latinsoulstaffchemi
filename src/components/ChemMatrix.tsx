import { useState } from 'react'
import { recommendBackup, type MemberProfile, type Pair } from '../lib/matching'
import { PairDetail, Score } from './PairDetail'

const LOW = [231, 241, 243]
const HIGH = [18, 92, 108]

const shade = (score: number) => {
  const t = (score - 5) / 5
  return {
    background: `rgb(${LOW.map((c, i) => Math.round(c + (HIGH[i]! - c) * t)).join(' ')})`,
    color: t > 0.55 ? '#fff' : '#1F3B4D',
  }
}

const keyOf = (a: string, b: string) => [a, b].sort().join('|')

interface Props {
  people: readonly MemberProfile[]
  pairs: readonly Pair[]
  pinnedId: string | null
}

export function ChemMatrix({ people, pairs, pinnedId }: Props) {
  const [selected, setSelected] = useState<string | null>(null)
  const byKey = new Map(pairs.map((p) => [keyOf(p.a.member.id, p.b.member.id), p]))
  const top = pairs.slice(0, 3)
  const topKeys = new Set(top.map((p) => keyOf(p.a.member.id, p.b.member.id)))
  const shown = selected ? byKey.get(selected) : undefined

  const pinned = people.find((p) => p.member.id === pinnedId)
  const backup = pinned && recommendBackup(pinned, people.filter((p) => p !== pinned))

  return (
    <>
      <h3 className="font-extrabold">추천 짝꿍 조합</h3>
      <ol className="mt-3 grid gap-3 lg:grid-cols-3">
        {top.map((pair, i) => (
          <li key={keyOf(pair.a.member.id, pair.b.member.id)} className="rounded-xl border-2 border-coral p-4">
            <div className="flex items-baseline justify-between gap-3 text-lg">
              <b>{i + 1}위 {pair.a.member.nickname} × {pair.b.member.nickname}</b>
              <Score pair={pair} />
            </div>
            <PairDetail pair={pair} />
          </li>
        ))}
      </ol>
      {backup && (
        <div className="mt-3 rounded-xl bg-sun-soft p-4">
          <p className="flex items-baseline justify-between gap-3 text-lg">
            <b>T1/T2 백업 추천: {backup.a.member.nickname} × {backup.b.member.nickname}</b>
            <Score pair={backup} />
          </p>
          <PairDetail pair={backup} />
        </div>
      )}

      <h3 className="mt-6 font-extrabold">전체 케미표</h3>
      <p className="mt-1 text-[15px]">10점 만점, 진할수록 높아요. 테두리는 추천 조합, ＋는 상호 구원, ＝는 같은 유형이에요. 칸을 누르면 이유가 나와요.</p>
      <div className="mt-3 overflow-x-auto pb-1">
        <table className="border-separate border-spacing-1 text-center text-[15px]">
          <thead>
            <tr>
              <td className="sticky left-0 z-10 bg-white" />
              {people.map((p) => <th key={p.member.id} scope="col" className="max-w-20 min-w-13 px-1 pb-1 align-bottom text-[13px] font-bold">{p.member.nickname}</th>)}
            </tr>
          </thead>
          <tbody>
            {people.map((row) => (
              <tr key={row.member.id}>
                <th scope="row" className="sticky left-0 z-10 max-w-24 min-w-14 bg-white pr-2 text-left text-[13px] font-bold">{row.member.nickname}</th>
                {people.map((col) => {
                  if (row === col) return <td key={col.member.id} className="rounded-md bg-[#F1ECE3]" />
                  const key = keyOf(row.member.id, col.member.id)
                  const { chem } = byKey.get(key)!
                  return (
                    <td key={col.member.id} className="p-0">
                      <button
                        aria-pressed={selected === key}
                        aria-label={`${row.member.nickname}, ${col.member.nickname} 케미 ${chem.score.toFixed(1)}점`}
                        onClick={() => setSelected(selected === key ? null : key)}
                        style={shade(chem.score)}
                        className={`h-12 w-full min-w-13 rounded-md font-bold tabular-nums ${topKeys.has(key) ? 'ring-3 ring-coral ring-inset' : ''} ${selected === key ? 'outline-3 outline-navy' : ''}`}
                      >
                        {chem.score.toFixed(1)}
                        <span className="block h-3 text-xs leading-none">{chem.rescues.length > 0 && '＋'}{chem.twin && '＝'}</span>
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {shown && (
        <div className="mt-3 rounded-xl border-2 border-navy p-4" aria-live="polite">
          <p className="flex items-baseline justify-between gap-3 text-lg">
            <b>{shown.a.member.nickname} × {shown.b.member.nickname}</b>
            <Score pair={shown} />
          </p>
          <PairDetail pair={shown} />
        </div>
      )}
    </>
  )
}
