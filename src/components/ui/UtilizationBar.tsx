import type { UtilizationStatus } from '../../types/index.ts'

interface UtilizationBarProps {
  percent: number
  status: UtilizationStatus
}

const STATUS_COLORS: Record<UtilizationStatus, string> = {
  overloaded: 'bg-red-500',
  optimal: 'bg-emerald-500',
  underutilized: 'bg-amber-400',
}

export function UtilizationBar({ percent, status }: UtilizationBarProps) {
  const capped = Math.min(percent, 100)

  return (
    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
      <div
        className={`h-full transition-all ${STATUS_COLORS[status]}`}
        style={{ width: `${capped}%` }}
      />
    </div>
  )
}
