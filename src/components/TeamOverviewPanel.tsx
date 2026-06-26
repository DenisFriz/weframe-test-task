import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { Person, PersonRole, PersonUtilization } from '../types/index.ts'
import { Panel } from './ui/Panel.tsx'
import { UtilizationBar } from './ui/UtilizationBar.tsx'

interface TeamOverviewPanelProps {
  utilizations: PersonUtilization[]
  onAdd: () => void
  onEdit: (person: Person) => void
  onDelete: (personId: string) => void
}

const ROLE_COLORS: Record<PersonRole, string> = {
  'Senior Developer': 'bg-indigo-500 text-indigo-50',
  Developer: 'bg-indigo-400 text-indigo-50',
  'UI Designer': 'bg-purple-500 text-purple-50',
  'Product Manager': 'bg-sky-500 text-sky-50',
  'QA Engineer': 'bg-rose-500 text-rose-50',
  'DevOps Engineer': 'bg-orange-500 text-orange-50',
  'Content Strategist': 'bg-teal-500 text-teal-50',
}

export function TeamOverviewPanel({ utilizations, onAdd, onEdit, onDelete }: TeamOverviewPanelProps) {
  return (
    <Panel
      title="Team"
      headerRight={
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-500">{utilizations.length} people</span>
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-medium hover:bg-slate-800 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Member
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {utilizations.map((util) => (
          <div key={util.person.id} className="border border-slate-100 rounded-lg p-4 hover:border-slate-200 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold ${ROLE_COLORS[util.person.role]}`}>
                {util.person.initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-900">{util.person.name}</p>
                <p className="text-xs text-slate-500">{util.person.role}</p>
              </div>
              <div className="flex items-center gap-1">
                <div className="text-xs font-mono font-semibold text-slate-900">
                  {util.utilizationPercent.toFixed(0)}%
                </div>
                <button
                  onClick={() => onEdit(util.person)}
                  className="p-1 rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                  aria-label={`Edit ${util.person.name}`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDelete(util.person.id)}
                  className="p-1 rounded text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                  aria-label={`Delete ${util.person.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="mb-2">
              <UtilizationBar percent={util.utilizationPercent} status={util.utilizationStatus} />
            </div>

            <p className="text-xs text-slate-500">
              {util.totalAllocatedHours.toFixed(0)}h / {util.person.capacityHoursPerWeek}h
            </p>
          </div>
        ))}
      </div>
    </Panel>
  )
}
