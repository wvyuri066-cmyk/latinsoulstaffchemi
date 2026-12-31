import type { Answers, Choice, TestResult } from '../lib/scoring'

/** 화면 확인용 샘플. 응답은 임의로 만든 것이며 실제 인물의 성향과 무관하다. */
const sample = (
  nickname: string,
  order: number,
  balance: string,
  picks: Omit<Answers, 'balance'>,
): TestResult => ({ nickname, createdAt: 1_798_700_000 + order, answers: { balance: [...balance] as Choice[], ...picks } })

export const DEMO_RESULTS: readonly TestResult[] = [
  sample('레오', 1, 'AABABBAABAAB', { q13: [2, 3], q14: [2, 3], q15: 2, q16: 0, q17: ['T4', 'T5'], q18: [1] }),
  sample('무기', 2, 'BBAAABBBABBB', { q13: [0], q14: [0, 4], q15: 0, q16: 1, q17: ['T2', 'T1'], q18: [3] }),
  sample('마루빛', 3, 'BBBBABBABAAA', { q13: [1], q14: [1], q15: 1, q16: 2, q17: ['T3', 'T5'], q18: [0, 5] }),
  sample('께오', 4, 'AABAAABABBBA', { q13: [3, 4], q14: [3], q15: 1, q16: 3, q17: ['T5', 'T1'], q18: [2] }),
  sample('썬태양', 5, 'BABAABAABABB', { q13: [2, 4], q14: [0, 2], q15: 0, q16: 0, q17: ['T4', 'T1'], q18: [1, 3] }),
  sample('불꽃', 6, 'ABABBAAABAAB', { q13: [1, 2], q14: [1, 3], q15: 2, q16: 3, q17: ['T3', 'T4'], q18: [0, 4] }),
]
