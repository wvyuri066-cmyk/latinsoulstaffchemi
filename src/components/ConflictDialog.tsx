import { useState } from 'react'
import { NICKNAME_MAX, cleanNickname, nicknameError } from '../lib/nickname'
import type { TestResult } from '../lib/scoring'
import { Modal } from './Modal'

interface Props {
  incoming: TestResult
  taken: (name: string) => boolean
  onOverwrite: () => void
  onRename: (nickname: string) => void
  onSkip: () => void
}

/** 닉네임2, 닉네임3… 중 비어 있는 이름. 12자를 넘지 않게 앞부분을 줄인다. */
function suggest(nickname: string, taken: (name: string) => boolean): string {
  for (let n = 2; ; n++) {
    const suffix = String(n)
    const name = [...nickname].slice(0, NICKNAME_MAX - suffix.length).join('') + suffix
    if (!taken(name)) return name
  }
}

export function ConflictDialog({ incoming, taken, onOverwrite, onRename, onSkip }: Props) {
  const [name, setName] = useState(() => suggest(incoming.nickname, taken))
  const [error, setError] = useState<string | null>(null)

  return (
    <Modal title="같은 닉네임이 이미 있어요" onClose={onSkip}>
      <p className="mt-2 leading-relaxed">
        기존 <b>{incoming.nickname}</b> 결과를 덮어쓸까요, 아니면 새 이름으로 추가할까요?
      </p>
      <button className="btn-dark mt-5 w-full" onClick={onOverwrite}>
        기존 결과 덮어쓰기
      </button>
      <form
        className="mt-5 border-t border-line pt-5"
        onSubmit={(e) => {
          e.preventDefault()
          const problem = nicknameError(name) ?? (taken(name) ? '이 닉네임도 이미 등록되어 있어요.' : null)
          if (problem) setError(problem)
          else onRename(cleanNickname(name))
        }}
      >
        <label htmlFor="new-name" className="text-sm font-bold">새 이름</label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="new-name"
            className="field min-w-0"
            value={name}
            aria-invalid={error !== null}
            aria-describedby="new-name-error"
            onChange={(e) => {
              setName(e.target.value)
              setError(null)
            }}
          />
          <button className="btn-line shrink-0">새 이름으로 추가</button>
        </div>
        <p id="new-name-error" role="alert" className="mt-1.5 text-sm font-semibold text-coral-ink">{error}</p>
      </form>
      <button className="mt-3 min-h-11 w-full text-[15px] font-semibold text-navy-soft underline underline-offset-4" onClick={onSkip}>
        이 결과는 추가하지 않기
      </button>
    </Modal>
  )
}
