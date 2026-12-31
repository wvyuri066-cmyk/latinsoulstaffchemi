import type { Ref } from 'react'
import { ARCHETYPES } from '../data/archetypes'
import { CARD_HEIGHT, CARD_WIDTH } from '../lib/cardImage'
import { topTasks, type Profile } from '../lib/scoring'
import { Dancer } from './Dancer'
import { TileBand } from './TileBand'

/** PNG로 저장되는 1080×1350 고정 크기 카드 */
export function ExportCard({ nickname, profile, ref }: { nickname: string; profile: Profile; ref: Ref<HTMLDivElement> }) {
  const type = ARCHETYPES[profile.code]
  const block = (title: string, text: string, color: string) => (
    <div className={`flex-1 rounded-[24px] px-7 py-5 ${color}`}>
      <p className="text-[31px] font-extrabold">{title}</p>
      <p className="mt-2 text-[30px] leading-[1.4] font-medium">{text}</p>
    </div>
  )
  return (
    <div aria-hidden="true" className="fixed top-0 -left-[9999px]">
      <div ref={ref} style={{ width: CARD_WIDTH, height: CARD_HEIGHT }} className="flex flex-col overflow-hidden bg-paper text-navy">
        <TileBand count={18} className="block h-[60px] w-full shrink-0" />
        <div className="flex flex-1 flex-col px-[60px] pt-[36px] pb-[36px]">
          <div className="flex items-center gap-10">
            <div className="flex-1">
              <p className="text-[38px] font-bold">{nickname}님은</p>
              <p className="mt-1 text-[68px] leading-[1.14] font-black tracking-tight">{type.name}</p>
              <p className="mt-5 inline-block rounded-[12px] bg-navy px-5 py-2 text-[31px] font-bold text-white">{profile.badge}</p>
              <p className="mt-4 text-[32px] font-bold text-coral-ink">{type.tags.join(' ')}</p>
            </div>
            <Dancer code={type.code} className="size-[330px] shrink-0" />
          </div>
          <p className="mt-6 text-[37px] leading-[1.4] font-bold">{type.oneLiner}</p>
          <ul className="mt-5 space-y-1.5 text-[31px] leading-[1.4] font-medium">
            {type.strengths.map((s) => (
              <li key={s} className="flex gap-4"><span className="mt-[12px] size-[14px] shrink-0 rotate-45 bg-coral" />{s}</li>
            ))}
          </ul>
          <div className="mt-6 flex gap-5">
            {block('이렇게 대해주세요', type.manual, 'bg-teal-soft')}
            {block('번아웃 주의', type.risk, 'bg-coral-soft')}
          </div>
          <div className="mt-6 flex flex-1 items-start gap-10">
            <div className="flex-[1.5]">
              <p className="text-[31px] font-extrabold">어울리는 업무 Top 4</p>
              <ol className="mt-2 space-y-1 text-[30px] leading-[1.38] font-medium">
                {topTasks(profile).map((t, i) => (
                  <li key={t.id} className="flex gap-3"><b className="text-coral-ink">{i + 1}</b>{t.name}</li>
                ))}
              </ol>
            </div>
            <div className="flex-1">
              <p className="text-[31px] font-extrabold">찰떡 짝꿍</p>
              <p className="mt-2 text-[30px] font-medium">{ARCHETYPES[type.bestMatch.code].name}</p>
              <p className="mt-3 text-[31px] font-extrabold">겹침 주의</p>
              <p className="mt-2 text-[30px] font-medium">{ARCHETYPES[type.overlap.code].name}</p>
            </div>
          </div>
          <p className="text-[26px] font-bold text-navy-soft">라틴소울 2027 운영진 팀빌딩 테스트</p>
        </div>
      </div>
    </div>
  )
}
