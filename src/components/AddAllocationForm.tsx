import { useState } from 'react'
import type { Allocation, Person, Project } from '../types/index.ts'
import { Modal } from './ui/Modal.tsx'

interface AddAllocationFormProps {
  people: Person[]
  projects: Project[]
  existingAllocations: Allocation[]
  onClose: () => void
  onAdd: (allocation: Allocation) => void
}

export function AddAllocationForm({
  people,
  projects,
  existingAllocations,
  onClose,
  onAdd,
}: AddAllocationFormProps) {
  const activeProjects = projects.filter((p) => p.status !== 'Completed')

  const [personId, setPersonId] = useState(people[0]?.id ?? '')
  const [projectId, setProjectId] = useState(activeProjects[0]?.id ?? '')
  const [hours, setHours] = useState(8)
  const [error, setError] = useState('')

  const selectedPerson = people.find((p) => p.id === personId)
  const selectedProject = activeProjects.find((p) => p.id === projectId)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!personId || !projectId) {
      setError('Please select a developer and a project.')
      return
    }
    if (hours < 1 || hours > 80) {
      setError('Hours must be between 1 and 80.')
      return
    }

    const existing = existingAllocations.find(
      (a) => a.personId === personId && a.projectId === projectId,
    )
    if (existing) {
      setError(
        `${selectedPerson?.name ?? 'This person'} is already assigned to ${selectedProject?.name ?? 'that project'}. Edit the existing allocation instead.`,
      )
      return
    }

    onAdd({ personId, projectId, hoursPerWeek: hours })
    onClose()
  }

  return (
    <Modal title="Assign Workload" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Team member</label>
          <select
            value={personId}
            onChange={(e) => { setPersonId(e.target.value); setError('') }}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {p.role}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Project</label>
          <select
            value={projectId}
            onChange={(e) => { setProjectId(e.target.value); setError('') }}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            {activeProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.status})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Hours per week
          </label>
          <input
            type="number"
            value={hours}
            onChange={(e) => { setHours(Number(e.target.value)); setError('') }}
            min={1}
            max={80}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          {selectedPerson && (
            <p className="text-xs text-slate-500 mt-1">
              {selectedPerson.name} has {selectedPerson.capacityHoursPerWeek}h/week total capacity.
            </p>
          )}
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            Assign
          </button>
        </div>
      </form>
    </Modal>
  )
}
