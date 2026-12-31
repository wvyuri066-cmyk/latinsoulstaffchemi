import type { ReactNode } from 'react'
import type { TypeCode } from '../data/archetypes'

type Point = [number, number]
interface Look {
  shirt: string
  bg: string
  /** 팔꿈치, 손 */
  left: [Point, Point]
  right: [Point, Point]
  hair: ReactNode
  prop: ReactNode
}

const INK = '#1F3B4D'
const CORAL = '#E86A33'
const TEAL = '#0F7F92'
const SUN = '#F2B544'
const PAPER = '#FFFFFF'

const bob = <path d="M72 62Q70 30 100 30Q130 30 128 62L122 66Q122 48 104 46Q86 48 78 52L78 66Z" fill={INK} />
const short = <path d="M76 54Q74 32 100 31Q127 31 124 54Q114 44 100 45Q86 44 76 54Z" fill={INK} />
const bun = <><circle cx="100" cy="25" r="10" fill={INK} />{short}</>
const cap = <><path d="M75 51Q75 31 100 31Q125 31 125 51Z" fill={CORAL} /><path d="M120 46h20q3 5-3 6h-22Z" fill={CORAL} /></>
const beret = <><path d="M70 47Q74 26 104 27Q136 30 130 48Q100 40 70 47Z" fill={TEAL} /><path d="M102 28l3-7" stroke={TEAL} strokeWidth="4" strokeLinecap="round" /></>

const LOOKS: Record<TypeCode, Look> = {
  OSP: {
    shirt: CORAL, bg: '#FCE8DD', hair: bob,
    left: [[64, 104], [50, 80]], right: [[136, 112], [150, 126]],
    prop: <g transform="rotate(-6 158 128)"><rect x="140" y="112" width="42" height="32" rx="5" fill={PAPER} stroke={INK} strokeWidth="4" /><path d="M140 117q0-5 5-5h32q5 0 5 5v4h-42Z" fill={TEAL} /><path d="M150 134h22" stroke={INK} strokeWidth="4" strokeLinecap="round" /></g>,
  },
  OST: {
    shirt: TEAL, bg: '#DCECEE', hair: short,
    left: [[62, 100], [44, 88]], right: [[134, 114], [140, 128]],
    prop: <g transform="rotate(8 156 130)"><rect x="138" y="106" width="36" height="46" rx="4" fill={SUN} stroke={INK} strokeWidth="4" /><rect x="149" y="101" width="14" height="9" rx="2" fill={INK} /><path d="M146 121l3 3 5-6M146 136l3 3 5-6M159 122h8M159 137h8" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" /></g>,
  },
  OFP: {
    shirt: SUN, bg: '#FCE8DD', hair: bun,
    left: [[62, 88], [46, 58]], right: [[136, 100], [130, 78]],
    prop: <><g transform="rotate(-24 130 72)"><rect x="126" y="72" width="9" height="24" rx="3" fill={INK} /><circle cx="130.5" cy="67" r="9" fill={CORAL} stroke={INK} strokeWidth="4" /></g><path d="M34 44l-8-6M44 36l-2-10M28 58H18M160 52l8-6M166 66h10" stroke={CORAL} strokeWidth="4" strokeLinecap="round" /></>,
  },
  OFT: {
    shirt: CORAL, bg: '#FDF1D6', hair: cap,
    left: [[66, 112], [78, 126]], right: [[138, 104], [154, 100]],
    prop: <><g transform="rotate(14 160 112)"><rect x="150" y="94" width="20" height="42" rx="7" fill={CORAL} stroke={INK} strokeWidth="4" /><rect x="154" y="84" width="12" height="9" rx="2" fill={INK} /><path d="M166 87q12 0 12 14" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" /></g><path d="M186 84l7-5M189 96h8" stroke={TEAL} strokeWidth="4" strokeLinecap="round" /></>,
  },
  DSP: {
    shirt: TEAL, bg: '#FCE8DD', hair: bob,
    left: [[66, 112], [82, 118]], right: [[134, 112], [120, 118]],
    prop: <><rect x="89" y="104" width="24" height="36" rx="5" fill={INK} /><rect x="93" y="109" width="16" height="24" rx="1" fill={PAPER} /><path d="M142 44h36q6 0 6 6v18q0 6-6 6h-22l-10 9v-9h-4q-6 0-6-6V50q0-6 6-6Z" fill={PAPER} stroke={INK} strokeWidth="4" strokeLinejoin="round" /><path d="M160 68q-10-6-10-11a5 5 0 0 1 10-2 5 5 0 0 1 10 2q0 5-10 11Z" fill={CORAL} /></>,
  },
  DST: {
    shirt: INK, bg: '#DCECEE', hair: short,
    left: [[64, 108], [72, 126]], right: [[136, 108], [128, 126]],
    prop: <><rect x="68" y="112" width="64" height="40" rx="5" fill={PAPER} stroke={INK} strokeWidth="4" /><path d="M58 154h84" stroke={INK} strokeWidth="7" strokeLinecap="round" /><path d="M78 122h44M78 131h44M78 140h44M94 119v24M108 119v24" stroke={TEAL} strokeWidth="2.5" /><circle cx="90" cy="60" r="8" fill="none" stroke={INK} strokeWidth="3" /><circle cx="111" cy="60" r="8" fill="none" stroke={INK} strokeWidth="3" /><path d="M98 60h5" stroke={INK} strokeWidth="3" /></>,
  },
  DFP: {
    shirt: SUN, bg: '#DCECEE', hair: bun,
    left: [[64, 110], [70, 128]], right: [[138, 102], [146, 84]],
    prop: <><path d="M44 118q14-6 27 2q13-8 27-2v28q-14-5-27 2q-13-7-27-2Z" fill={PAPER} stroke={INK} strokeWidth="4" strokeLinejoin="round" /><path d="M71 121v26M52 128q6-2 12 0M52 136q6-2 12 0" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" /><g transform="rotate(28 150 76)"><path d="M145 54h10v30l-5 10-5-10Z" fill={CORAL} stroke={INK} strokeWidth="4" strokeLinejoin="round" /></g></>,
  },
  DFT: {
    shirt: CORAL, bg: '#FDF1D6', hair: beret,
    left: [[66, 112], [84, 116]], right: [[138, 104], [130, 116]],
    prop: <><rect x="78" y="104" width="54" height="36" rx="6" fill={INK} /><path d="M92 104l4-7h14l4 7Z" fill={INK} /><circle cx="105" cy="122" r="12" fill={PAPER} /><circle cx="105" cy="122" r="6.5" fill={TEAL} /><circle cx="125" cy="111" r="2.5" fill={SUN} /><path d="M158 60l3 9 9 3-9 3-3 9-3-9-9-3 9-3ZM44 70l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill={CORAL} /></>,
  },
}

const limb = (from: Point, [elbow, hand]: [Point, Point]) => `M${from.join(' ')}Q${elbow.join(' ')} ${hand.join(' ')}`

/** 유형별 소품과 포즈를 가진 캐릭터 */
export function Dancer({ code, className = '' }: { code: TypeCode; className?: string }) {
  const look = LOOKS[code]
  const skin = '#F6C9A4'
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <circle cx="100" cy="102" r="94" fill={look.bg} />
      <ellipse cx="102" cy="187" rx="44" ry="5" fill={INK} opacity=".15" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M92 146L84 180M108 146Q124 160 118 180" stroke={INK} strokeWidth="13" />
        <path d="M84 182h-9M118 182h10" stroke={CORAL} strokeWidth="9" />
      </g>
      <path d="M78 98Q80 88 100 88Q120 88 122 98L118 150Q100 156 82 150Z" fill={look.shirt} />
      <rect x="93" y="78" width="14" height="14" rx="5" fill={skin} />
      <circle cx="100" cy="58" r="26" fill={skin} />
      <g fill={INK}><circle cx="91" cy="60" r="2.8" /><circle cx="110" cy="60" r="2.8" /></g>
      <path d="M93 70q7 7 15 0" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      <g fill={CORAL} opacity=".45"><circle cx="83" cy="68" r="4" /><circle cx="118" cy="68" r="4" /></g>
      {look.hair}
      {look.prop}
      <g fill="none" strokeLinecap="round">
        <path d={limb([82, 100], look.left)} stroke={look.shirt} strokeWidth="11" />
        <path d={limb([118, 100], look.right)} stroke={look.shirt} strokeWidth="11" />
      </g>
      <circle cx={look.left[1][0]} cy={look.left[1][1]} r="7" fill={skin} />
      <circle cx={look.right[1][0]} cy={look.right[1][1]} r="7" fill={skin} />
    </svg>
  )
}
