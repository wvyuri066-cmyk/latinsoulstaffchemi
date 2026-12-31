import { useState } from 'react'
import { Dancer } from '../components/Dancer'
import { TileBand } from '../components/TileBand'
import { cleanNickname, nicknameError, normalizeName } from '../lib/nickname'
import { KEYS, load, loadDraft, loadMyResult, save, type Draft } from '../lib/persist'
import { navigate } from '../lib/router'

export function Home({ notice }: { notice?: string }) {
  const [name, setName] = useState(() => load(KEYS.nickname, ''))
  const [error, setError] = useState<string | null>(null)
  const [draft] = useState(loadDraft)
  const [mine] = useState(loadMyResult)
  const resumable = draft !== null && draft.step > 0 && normalizeName(draft.nickname) === normalizeName(name)

  const start = (fresh: boolean) => {
    const problem = nicknameError(name)
    if (problem) return setError(problem)
    const nickname = cleanNickname(name)
    save(KEYS.nickname, nickname)
    const next: Draft = resumable && !fresh ? { ...draft, nickname } : { nickname, step: 0, answers: {} }
    save(KEYS.draft, next)
    navigate('/test')
  }

  return (
    <div className="mx-auto max-w-lg pb-12">
      <TileBand className="block h-9 w-full sm:mt-6 sm:rounded-xl" />
      <main className="px-5 pt-8">
        <p className="text-[15px] font-bold text-coral-ink">라틴소울 2027 · 4대 운영진 팀빌딩</p>
        <h1 className="mt-2 text-[34px] leading-[1.22] font-black tracking-tight">
          나는 어떤 운영진이고,
          <br />
          누구랑 추면 잘 맞을까?
        </h1>
        <div className="mt-5 flex justify-center -space-x-5">
          <Dancer code="DST" className="w-32" />
          <Dancer code="OFP" className="relative z-10 w-40" />
          <Dancer code="DFT" className="w-32" />
        </div>
        <p className="mt-5 text-[17px] leading-relaxed">
          18문항에 답하면 내 캐릭터 카드, 찰떡 짝꿍, 어울리는 실제 업무 4개가 나와요. 3~4분이면 끝나요.
        </p>

        {notice && <p role="alert" className="mt-5 rounded-xl bg-sun-soft px-4 py-3 font-semibold">{notice}</p>}

        <form
          noValidate
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault()
            start(false)
          }}
        >
          <label htmlFor="nickname" className="font-bold">내 닉네임</label>
          <input
            id="nickname"
            className="field mt-2 min-h-14 text-lg font-bold placeholder:font-medium placeholder:text-navy-soft"
            placeholder="동호회에서 쓰는 닉네임 (1~12자)"
            value={name}
            autoComplete="off"
            enterKeyHint="go"
            aria-invalid={error !== null}
            aria-describedby="nickname-error"
            onChange={(e) => {
              setName(e.target.value)
              setError(null)
            }}
          />
          <p id="nickname-error" role="alert" className="mt-2 min-h-6 text-[15px] font-semibold text-coral-ink">{error}</p>
          <button className="btn-main w-full">{resumable ? '이어서 테스트하기' : '내 테스트 시작'}</button>
          {resumable && (
            <button type="button" className="btn-line mt-3 w-full" onClick={() => start(true)}>처음부터 다시 하기</button>
          )}
        </form>
        <button className="btn-line mt-3 w-full" onClick={() => navigate('/team')}>팀 대시보드 보기</button>
        {mine && (
          <button className="mt-3 min-h-11 w-full font-semibold underline underline-offset-4" onClick={() => navigate('/result')}>
            {mine.nickname}님의 지난 결과 보기
          </button>
        )}
      </main>
    </div>
  )
}
