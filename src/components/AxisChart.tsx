import { AXES, AXIS_INFO } from '../data/questions'
import type { MemberProfile } from '../lib/matching'

const VERDICT: Record<string, string> = {
  O: '온라인 정리 담당을 따로 정해두세요.',
  D: '토요일 현장을 지킬 사람을 먼저 정하세요.',
  S: '돌발 상황에 대비해 플랜B 담당을 정하세요.',
  F: '마감일과 체크리스트를 챙길 사람이 필요해요.',
  P: '숫자와 마감을 단호하게 챙길 사람이 필요해요.',
  T: '회원 마음을 살필 사람을 정해두세요.',
  C: '날짜·가격·규정을 검수할 사람이 필요해요.',
  L: '홍보물에 재미를 더할 사람이 필요해요.',
}

/** 가운데에서 좌우로 뻗는 막대 = 팀 평균, 점 = 멤버 각자 */
export function AxisChart({ people }: { people: readonly MemberProfile[] }) {
  return (
    <div className="space-y-6">
      {AXES.map((axis) => {
        const info = AXIS_INFO[axis]
        const mean = people.reduce((sum, p) => sum + p.profile.axes[axis], 0) / people.length
        const plusCount = people.filter((p) => p.profile.axes[axis] > 0).length
        const side = mean > 0 ? info.plus : info.minus
        const width = (Math.abs(mean) / 6) * 50
        const groups = [-6, -2, 2, 6].map((value) => ({
          value,
          names: people.filter((p) => p.profile.axes[axis] === value).map((p) => p.member.nickname),
        }))
        return (
          <figure key={axis}>
            <div className="flex justify-between gap-3 text-[15px] font-bold">
              <span>{info.minusLabel} <span className="font-medium">{people.length - plusCount}명</span></span>
              <span className="text-right">{info.plusLabel} <span className="font-medium">{plusCount}명</span></span>
            </div>
            <div
              className="relative mt-2 h-8"
              role="img"
              aria-label={`팀 평균 ${mean.toFixed(1)} (−6 ${info.minusLabel}, +6 ${info.plusLabel}). ${groups.filter((g) => g.names.length).map((g) => `${g.value}점 ${g.names.join(', ')}`).join('; ')}`}
            >
              <div className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 rounded bg-[#F1ECE3]" />
              <div
                className={`absolute top-1/2 h-4 -translate-y-1/2 ${mean > 0 ? 'rounded-r bg-coral' : 'rounded-l bg-teal'}`}
                style={mean > 0 ? { left: '50%', width: `${width}%` } : { right: '50%', width: `${width}%` }}
              />
              <div className="absolute top-0 left-1/2 h-full w-0.5 -translate-x-1/2 bg-navy" />
            </div>
            <div className="grid grid-cols-4 gap-2 text-[13px] leading-snug">
              {groups.map((g) => (
                <div key={g.value} className={g.value < 0 ? '' : 'text-right'}>
                  <span className="block text-navy-soft">{Math.abs(g.value) === 6 ? '뚜렷' : '약간'}</span>
                  {g.names.join(', ') || '-'}
                </div>
              ))}
            </div>
            <figcaption className="mt-2 text-[15px]">
              팀 평균 <b className="tabular-nums">{Math.abs(mean).toFixed(1)}</b>
              {Math.abs(mean) < 1 ? ', 양쪽이 고르게 섞여 있어요.' : ` ${mean > 0 ? info.plusLabel : info.minusLabel} 쪽. ${VERDICT[side]}`}
            </figcaption>
          </figure>
        )
      })}
    </div>
  )
}
