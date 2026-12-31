import { useMemo, useRef, useState } from 'react'
import { Dancer } from '../components/Dancer'
import { ExportCard } from '../components/ExportCard'
import { Modal } from '../components/Modal'
import { PairDetail, Score } from '../components/PairDetail'
import { TileBand } from '../components/TileBand'
import { toast } from '../components/Toast'
import { ARCHETYPES } from '../data/archetypes'
import { Q18 } from '../data/questions'
import { TRACK_NAMES } from '../data/tasks'
import { renderCard } from '../lib/cardImage'
import { copyText, downloadBlob } from '../lib/device'
import { rankPartners, withProfile } from '../lib/matching'
import { normalizeName } from '../lib/nickname'
import { KEYS, save } from '../lib/persist'
import { navigate } from '../lib/router'
import { avoidTasks, topTasks, type TestResult } from '../lib/scoring'
import { decodeResult, encodeResult, resultLink } from '../lib/share'
import { useTeam } from '../lib/team'

export function Result({ result, mine }: { result: TestResult; mine: boolean }) {
  const team = useTeam()
  const code = encodeResult(result)
  const me = useMemo(() => withProfile({ ...decodeResult(code)!, id: 'me' }), [code])
  const { profile } = me
  const type = ARCHETYPES[profile.code]
  const best = ARCHETYPES[type.bestMatch.code]
  const overlap = ARCHETYPES[type.overlap.code]

  const partners = useMemo(() => {
    const others = team.members.filter((m) => normalizeName(m.nickname) !== normalizeName(result.nickname))
    return rankPartners(me, others.map(withProfile)).slice(0, 2)
  }, [team.members, me, result.nickname])
  const inTeam = team.members.some((m) => encodeResult(m) === code)

  const card = useRef<HTMLDivElement>(null)
  const [image, setImage] = useState<string | null>(null)
  const [rendering, setRendering] = useState(false)
  const filename = `라틴소울_${result.nickname.replace(/[\\/:*?"<>|\s]/g, '')}_${type.name.replace(/\s/g, '')}.png`

  const savePng = async () => {
    setRendering(true)
    try {
      const url = await renderCard(card.current!)
      downloadBlob(await (await fetch(url)).blob(), filename)
      setImage(url)
    } catch (e) {
      console.error(e)
      toast('이미지를 만들지 못했어요. 크롬이나 사파리에서 열어 다시 시도해 주세요.')
    } finally {
      setRendering(false)
    }
  }

  const copy = async (text: string, done: string) =>
    toast((await copyText(text)) ? done : '복사가 막혀 있어요. 크롬이나 사파리에서 열어 주세요.')

  const shareLink = async () => {
    const url = resultLink(result)
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try {
        return await navigator.share({ title: `${result.nickname}님은 ${type.name}`, url })
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    await copy(url, '결과 링크를 복사했어요.')
  }

  const addToTeam = () => {
    team.add([result])
    navigate('/team')
  }

  const restart = () => {
    save(KEYS.nickname, null)
    save(KEYS.draft, null)
    navigate('/')
  }

  return (
    <div className="mx-auto max-w-lg px-4 pt-4 pb-14">
      <article className="overflow-hidden rounded-3xl border border-line bg-white">
        <TileBand className="block h-8 w-full" />
        <div className="p-6">
          <Dancer code={type.code} className="mx-auto w-48" />
          <p className="mt-3 text-center text-lg font-bold">{result.nickname}님은</p>
          <h1 className="mt-0.5 text-center text-[32px] leading-tight font-black tracking-tight">{type.name}</h1>
          <p className="mt-3 text-center">
            <span className="rounded-lg bg-navy px-3 py-1.5 text-[15px] font-bold text-white">{profile.badge}</span>
          </p>
          <p className="mt-3 text-center font-bold text-coral-ink">{type.tags.join(' ')}</p>
          <p className="mt-5 text-lg leading-relaxed font-bold">{type.oneLiner}</p>
          <ul className="mt-4 space-y-2 leading-relaxed">
            {type.strengths.map((s) => (
              <li key={s} className="flex gap-3"><span className="mt-2.5 size-2 shrink-0 rotate-45 bg-coral" />{s}</li>
            ))}
          </ul>
          <section className="mt-6 rounded-xl bg-teal-soft p-4">
            <h2 className="font-extrabold">나랑 일할 때 이렇게 대해주세요</h2>
            <p className="mt-1 leading-relaxed">{type.manual}</p>
          </section>
          <section className="mt-3 rounded-xl bg-coral-soft p-4">
            <h2 className="font-extrabold">번아웃·연락 두절 주의</h2>
            <p className="mt-1 leading-relaxed">{type.risk}</p>
          </section>
          <button className="btn-main mt-6 w-full" onClick={() => void savePng()} disabled={rendering}>
            {rendering ? '카드 만드는 중…' : '카드 PNG로 저장'}
          </button>
        </div>
      </article>

      <section className="panel mt-4">
        <h2 className="text-[22px] font-extrabold tracking-tight">나와 잘 맞는 짝</h2>
        {partners.length > 0 && (
          <ol className="mt-4 space-y-3">
            {partners.map((pair, i) => (
              <li key={pair.b.member.id} className="rounded-xl border-2 border-line p-4">
                <div className="flex items-center gap-3">
                  <Dancer code={pair.b.profile.code} className="w-14 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-extrabold">{i + 1}위 {pair.b.member.nickname}</p>
                    <p className="text-[15px]">{ARCHETYPES[pair.b.profile.code].name}</p>
                  </div>
                  <span className="text-2xl"><Score pair={pair} /></span>
                </div>
                <PairDetail pair={pair} />
              </li>
            ))}
          </ol>
        )}
        <dl className="mt-4 space-y-4 leading-relaxed">
          <div className="flex items-center gap-4">
            <Dancer code={best.code} className="w-20 shrink-0" />
            <div>
              <dt className="font-extrabold"><span className="text-coral-ink">찰떡 유형</span> {best.name}</dt>
              <dd className="text-[15px]">{type.bestMatch.why}</dd>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Dancer code={overlap.code} className="w-20 shrink-0" />
            <div>
              <dt className="font-extrabold"><span className="text-teal">겹침 주의</span> {overlap.name}</dt>
              <dd className="text-[15px]">{type.overlap.why}</dd>
            </div>
          </div>
        </dl>
        {partners.length === 0 && (
          <p className="mt-4 rounded-xl bg-paper p-4 text-[15px] leading-relaxed">팀 대시보드에 다른 운영진 결과가 모이면 실제 멤버와의 케미 순위가 여기에 나와요.</p>
        )}
      </section>

      <section className="panel mt-4">
        <h2 className="text-[22px] font-extrabold tracking-tight">나에게 잘 어울리는 업무 Top 4</h2>
        <ol className="mt-4 divide-y divide-line">
          {topTasks(profile).map((t, i) => (
            <li key={t.id} className="flex gap-4 py-3">
              <span className="w-5 text-2xl leading-tight font-black text-coral-ink">{i + 1}</span>
              <div>
                <p className="text-[17px] font-bold">{t.name}</p>
                <p className="text-sm text-navy-soft">{TRACK_NAMES[t.track]}{t.note && ` · ${t.note}`}</p>
              </div>
            </li>
          ))}
        </ol>
        <h3 className="mt-5 font-extrabold">피하면 좋을 업무</h3>
        <ul className="mt-2 space-y-1 text-[15px]">
          {avoidTasks(profile).map((t) => <li key={t.id}>{t.name}</li>)}
        </ul>
        {result.answers.q18.length > 0 && (
          <p className="mt-3 text-[15px] leading-relaxed text-navy-soft">직접 고른 지뢰: {result.answers.q18.map((i) => Q18.options[i]!.label).join(' / ')}</p>
        )}
      </section>

      <section className="mt-6 grid gap-3">
        {inTeam ? (
          <button className="btn-dark" onClick={() => navigate('/team')}>팀 대시보드 보기</button>
        ) : (
          <button className="btn-dark" disabled={!team.ready} onClick={addToTeam}>{mine ? '내 결과를' : `${result.nickname}님 결과를`} 팀 대시보드에 추가</button>
        )}
        <div className="grid grid-cols-2 gap-3">
          <button className="btn-line px-2" onClick={() => void copy(code, '결과 코드를 복사했어요. 단톡방에 붙여넣어 주세요.')}>{mine ? '내 결과 코드 복사' : '결과 코드 복사'}</button>
          <button className="btn-line px-2" onClick={() => void shareLink()}>링크 공유</button>
        </div>
        <button className="btn-line" onClick={mine ? restart : () => navigate('/')}>{mine ? '다른 닉네임으로 다시 하기' : '나도 테스트하기'}</button>
      </section>

      <ExportCard ref={card} nickname={result.nickname} profile={profile} />
      {image && <ImageDialog url={image} filename={filename} onClose={() => setImage(null)} />}
    </div>
  )
}

function ImageDialog({ url, filename, onClose }: { url: string; filename: string; onClose: () => void }) {
  const [canShare] = useState(
    () => navigator.canShare?.({ files: [new File([], 'card.png', { type: 'image/png' })] }) ?? false,
  )
  const share = async () => {
    try {
      const blob = await (await fetch(url)).blob()
      await navigator.share({ files: [new File([blob], filename, { type: 'image/png' })] })
    } catch (e) {
      if ((e as Error).name !== 'AbortError') toast('공유하지 못했어요. 이미지를 길게 눌러 저장해 주세요.')
    }
  }
  return (
    <Modal title="카드가 완성됐어요" onClose={onClose}>
      <p className="mt-1 text-[15px]">자동으로 저장되지 않았다면 이미지를 길게 눌러 저장하세요.</p>
      <img src={url} alt="내 캐릭터 카드" className="mx-auto mt-4 max-h-[56vh] rounded-lg border border-line" />
      <div className="mt-4 grid gap-2">
        {canShare && <button className="btn-dark" onClick={() => void share()}>이미지 공유하기</button>}
        <button className="btn-line" onClick={onClose}>닫기</button>
      </div>
    </Modal>
  )
}
