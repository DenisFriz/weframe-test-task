import { Calendar, Pencil, Plus, Trash2, Users } from 'lucide-react'
import type { Project, ProjectSummary } from '../types/index.ts'
import { Panel } from './ui/Panel.tsx'
import { StatusBadge } from './ui/StatusBadge.tsx'
import { RiskIndicator } from './ui/RiskIndicator.tsx'

interface ProjectOverviewPanelProps {
  summaries: ProjectSummary[]
  onAdd: () => void
  onEdit: (project: Project) => void
  onDelete: (projectId: string) => void
}

export function ProjectOverviewPanel({ summaries, onAdd, onEdit, onDelete }: ProjectOverviewPanelProps) {
  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <Panel
      title="Projects"
      headerRight={
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-500">{summaries.length} total</span>
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-medium hover:bg-slate-800 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Project
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {summaries.map((summary) => (
          <div key={summary.project.id} className="border border-slate-100 rounded-lg p-4 hover:border-slate-200 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-medium text-sm text-slate-900 flex-1">{summary.project.name}</h3>
              <div className="flex items-center gap-1">
                <RiskIndicator level={summary.riskLevel} />
                <button
                  onClick={() => onEdit(summary.project)}
                  className="p-1 rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                  aria-label={`Edit ${summary.project.name}`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDelete(summary.project.id)}
                  className="p-1 rounded text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                  aria-label={`Delete ${summary.project.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="mb-3 flex items-center gap-2">
              <StatusBadge status={summary.effectiveStatus} />
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {dateFormatter.format(new Date(summary.project.deadline))}
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                {summary.teamSize} people · {summary.totalAllocatedHoursPerWeek}h/week
              </div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  )
}
