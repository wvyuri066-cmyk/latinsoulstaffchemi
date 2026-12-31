const COLORS = [
  ['#E86A33', '#F2B544'],
  ['#0F7F92', '#FCE8DD'],
  ['#F2B544', '#1F3B4D'],
  ['#1F3B4D', '#E86A33'],
] as const

/** 쿠바식 시멘트 타일 띠. 앱의 라틴 무드를 담당하는 장식이다. */
export function TileBand({ count = 12, className = '' }: { count?: number; className?: string }) {
  return (
    <svg viewBox={`0 0 ${count * 40} 40`} className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      {Array.from({ length: count }, (_, i) => {
        const [base, accent] = COLORS[i % COLORS.length]!
        return (
          <g key={i} transform={`translate(${i * 40} 0)`}>
            <rect width="40.5" height="40" fill={base} />
            <path d="M0 0h13A13 13 0 0 1 0 13ZM40 0v13A13 13 0 0 1 27 0ZM40 40H27A13 13 0 0 1 40 27ZM0 40V27A13 13 0 0 1 13 40Z" fill="#FAF7F2" />
            <path d="M20 5Q23 17 35 20Q23 23 20 35Q17 23 5 20Q17 17 20 5Z" fill={accent} />
            <circle cx="20" cy="20" r="3.2" fill={base} />
          </g>
        )
      })}
    </svg>
  )
}
