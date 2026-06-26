import type { RiskLevel } from '../../types/index.ts'

interface RiskIndicatorProps {
  level: RiskLevel
}

const RISK_COLORS: Record<RiskLevel, string> = {
  high: 'bg-red-500',
  medium: 'bg-amber-400',
  low: 'bg-emerald-400',
  none: 'hidden',
}

export function RiskIndicator({ level }: RiskIndicatorProps) {
  if (level === 'none') {
    return null
  }

  return (
    <div className="relative inline-flex">
      {level === 'high' && <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75" />}
      <div className={`relative w-2 h-2 rounded-full ${RISK_COLORS[level]}`} />
    </div>
  )
}
