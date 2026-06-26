import type { ProjectStatus } from '../../types/index.ts'

interface StatusBadgeProps {
  status: ProjectStatus
}

const STATUS_CLASSES: Record<ProjectStatus, string> = {
  Active: 'bg-blue-100 text-blue-700',
  'At risk': 'bg-red-100 text-red-700',
  Completed: 'bg-emerald-100 text-emerald-700',
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_CLASSES[status]}`}>
      {status}
    </span>
  )
}
