import { Pencil, Plus } from 'lucide-react'
import type { PersonUtilization, UtilizationStatus } from '../types/index.ts'
import { Panel } from './ui/Panel.tsx'

interface AllocationMatrixProps {
  personUtils: PersonUtilization[]
  onAddAllocation: () => void
  onEditAllocations: (personId: string) => void
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const

const DAILY_CAPACITY = 8

const ROW_STYLES: Record<UtilizationStatus, string> = {
  overloaded: 'bg-red-50 border-l-red-400',
  optimal: 'bg-white border-l-emerald-400',
  underutilized: 'bg-amber-50 border-l-amber-400',
}

function getDailyCellClass(dailyHours: number): string {
  if (dailyHours > DAILY_CAPACITY) return 'bg-red-100 text-red-800'
  if (dailyHours < DAILY_CAPACITY * 0.6) return 'bg-amber-50 text-amber-800'
  return 'bg-emerald-50 text-emerald-800'
}

export function AllocationMatrix({ personUtils, onAddAllocation, onEditAllocations }: AllocationMatrixProps) {
  const headerRight = (
    <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
      <div className="hidden sm:flex items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="text-slate-600">Overloaded</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span className="text-slate-600">Optimal</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="text-slate-600">Underutilized</span>
        </div>
      </div>
      <button
        onClick={onAddAllocation}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-medium hover:bg-slate-800 transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        Assign Workload
      </button>
    </div>
  )

  return (
    <Panel
      title="Weekly Workload"
      subtitle="Daily hours based on weekly allocation (8h/day capacity)"
      headerRight={headerRight}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="sticky left-0 z-[2] bg-white text-left font-semibold text-slate-900 py-3 px-4 w-40">
                Team Member
              </th>
              {DAYS.map((day) => (
                <th key={day} className="text-center font-semibold text-slate-900 py-3 px-4 w-20">
                  {day}
                </th>
              ))}
              <th className="text-left font-semibold text-slate-900 py-3 px-4 w-20">Total/wk</th>
              <th className="text-left font-semibold text-slate-900 py-3 px-4 w-16">Load</th>
              <th className="text-center font-semibold text-slate-900 py-3 px-4 w-10" aria-label="Actions">
                Edit
              </th>
            </tr>
          </thead>
          <tbody>
            {personUtils.map((person) => {
              const rowStyle = ROW_STYLES[person.utilizationStatus]
              const dailyHours = person.totalAllocatedHours / 5

              return (
                <tr key={person.person.id} className={`border-b border-slate-100 border-l-4 ${rowStyle}`}>
                  <td className={`sticky left-0 z-[1] text-left py-3 px-4 ${rowStyle}`}>
                    <p className="font-medium text-slate-900">{person.person.name}</p>
                    <p className="text-slate-500 text-[11px]">{person.person.role}</p>
                  </td>
                  {DAYS.map((day) => (
                    <td key={day} className="text-center py-3 px-4">
                      {dailyHours > 0 ? (
                        <span className={`inline-block px-2 py-0.5 rounded font-medium ${getDailyCellClass(dailyHours)}`}>
                          {dailyHours % 1 === 0 ? dailyHours : dailyHours.toFixed(1)}h
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  ))}
                  <td className="text-left font-semibold text-slate-900 py-3 px-4">
                    {person.totalAllocatedHours}h
                  </td>
                  <td className={`text-left font-semibold py-3 px-4 ${
                    person.utilizationStatus === 'overloaded'
                      ? 'text-red-600'
                      : person.utilizationStatus === 'underutilized'
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                  }`}>
                    {person.utilizationPercent.toFixed(0)}%
                  </td>
                  <td className="text-center py-3 px-4">
                    <button
                      onClick={() => onEditAllocations(person.person.id)}
                      className="p-1 rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                      aria-label={`Edit ${person.person.name} workload`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}
