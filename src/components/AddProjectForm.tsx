import { useState } from 'react'
import type { Project, ProjectStatus } from '../types/index.ts'
import { Modal } from './ui/Modal.tsx'

interface AddProjectFormProps {
  onClose: () => void
  onAdd: (project: Project) => void
  initialValues?: Project
}

const STATUSES: ProjectStatus[] = ['Active', 'At risk', 'Completed']

export function AddProjectForm({ onClose, onAdd, initialValues }: AddProjectFormProps) {
  const isEdit = !!initialValues
  const [name, setName] = useState(initialValues?.name ?? '')
  const [status, setStatus] = useState<ProjectStatus>(initialValues?.status ?? 'Active')
  const [deadline, setDeadline] = useState(initialValues?.deadline ?? '')
  const [description, setDescription] = useState(initialValues?.description ?? '')
  const [estimatedHours, setEstimatedHours] = useState(initialValues?.estimatedHours ?? 0)
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setError('Project name is required.'); return }
    if (!deadline) { setError('Deadline is required.'); return }

    onAdd({
      id: initialValues?.id ?? `pr-${Date.now()}`,
      name: name.trim(),
      status,
      deadline,
      description: description.trim(),
      estimatedHours: estimatedHours || undefined,
    })
    onClose()
  }

  return (
    <Modal title={isEdit ? 'Edit Project' : 'Add Project'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Project name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError('') }}
            placeholder="e.g. Brand Refresh"
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Deadline</label>
          <input
            type="date"
            value={deadline}
            onChange={(e) => { setDeadline(e.target.value); setError('') }}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Estimated hours <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            type="number"
            value={estimatedHours}
            onChange={(e) => setEstimatedHours(Math.max(0, Number(e.target.value)))}
            min={1}
            placeholder="e.g. 200"
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Description <span className="text-slate-400 font-normal">(optional)</span></label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of the project"
            rows={2}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
          />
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
            {isEdit ? 'Save Changes' : 'Add Project'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
