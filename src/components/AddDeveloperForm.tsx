import { useState } from 'react'
import type { Person, PersonRole } from '../types/index.ts'
import { Modal } from './ui/Modal.tsx'

interface AddDeveloperFormProps {
  onClose: () => void
  onAdd: (person: Person) => void
  initialValues?: Person
}

const ROLES: PersonRole[] = [
  'Senior Developer',
  'Developer',
  'UI Designer',
  'Product Manager',
  'QA Engineer',
  'DevOps Engineer',
  'Content Strategist',
]

function toInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

export function AddDeveloperForm({ onClose, onAdd, initialValues }: AddDeveloperFormProps) {
  const isEdit = !!initialValues
  const [name, setName] = useState(initialValues?.name ?? '')
  const [role, setRole] = useState<PersonRole>(initialValues?.role ?? 'Developer')
  const [capacity, setCapacity] = useState(initialValues?.capacityHoursPerWeek ?? 40)
  const [error, setError] = useState('')

  const initials = toInitials(name)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setError('Name is required.'); return }
    if (!initials) { setError('Please enter a valid full name.'); return }

    onAdd({
      id: initialValues?.id ?? `p-${Date.now()}`,
      name: name.trim(),
      role,
      initials,
      capacityHoursPerWeek: capacity,
    })
    onClose()
  }

  return (
    <Modal title={isEdit ? 'Edit Team Member' : 'Add Team Member'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Full name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError('') }}
            placeholder="e.g. Jane Smith"
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          {initials && (
            <p className="text-xs text-slate-500 mt-1">Initials: <span className="font-medium text-slate-700">{initials}</span></p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as PersonRole)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Weekly capacity <span className="text-slate-400 font-normal">(hours)</span>
          </label>
          <input
            type="number"
            value={capacity}
            onChange={(e) => setCapacity(Math.max(1, Number(e.target.value)))}
            min={1}
            max={80}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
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
            {isEdit ? 'Save Changes' : 'Add Member'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
