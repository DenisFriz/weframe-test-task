import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import type { Allocation, Person, Project } from '../types/index.ts'
import { Modal } from './ui/Modal.tsx'

interface EditAllocationsFormProps {
  person: Person
  projects: Project[]
  allocations: Allocation[]
  onClose: () => void
  onUpdate: (allocation: Allocation) => void
  onDelete: (projectId: string) => void
}

export function EditAllocationsForm({
  person,
  projects,
  allocations,
  onClose,
  onUpdate,
  onDelete,
}: EditAllocationsFormProps) {
  const [edited, setEdited] = useState<Record<string, number>>(
    Object.fromEntries(allocations.map((a) => [a.projectId, a.hoursPerWeek])),
  )

  const handleSave = () => {
    for (const allocation of allocations) {
      const newHours = edited[allocation.projectId]
      if (newHours !== allocation.hoursPerWeek) {
        onUpdate({ ...allocation, hoursPerWeek: newHours })
      }
    }
    onClose()
  }

  return (
    <Modal title={`Workload — ${person.name}`} onClose={onClose}>
      <div className="space-y-4">
        {allocations.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-slate-600 mb-3">No workload assignments yet.</p>
            <p className="text-xs text-slate-500">
              Use "Assign Workload" to add projects to {person.name}.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {allocations.map((allocation) => {
              const project = projects.find((p) => p.id === allocation.projectId)!
              return (
                <div key={allocation.projectId} className="flex items-center gap-3 p-3 border border-slate-100 rounded-lg hover:border-slate-200 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900">{project.name}</p>
                    <p className="text-xs text-slate-500">{project.status}</p>
                  </div>

                  <input
                    type="number"
                    min={1}
                    max={80}
                    value={edited[allocation.projectId]}
                    onChange={(e) =>
                      setEdited((prev) => ({
                        ...prev,
                        [allocation.projectId]: Number(e.target.value),
                      }))
                    }
                    className="w-16 border border-slate-200 rounded px-2 py-1 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />

                  <span className="text-xs text-slate-500 w-6">h/wk</span>

                  <button
                    type="button"
                    onClick={() => onDelete(allocation.projectId)}
                    className="p-1 rounded text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                    aria-label={`Remove ${project.name} from ${person.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )
            })}
          </div>
        )}

        <div className="flex gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={allocations.length === 0}
            className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
          >
            Save Changes
          </button>
        </div>
      </div>
    </Modal>
  )
}
