export type PersonRole =
  | 'Senior Developer'
  | 'Developer'
  | 'UI Designer'
  | 'Product Manager'
  | 'QA Engineer'
  | 'DevOps Engineer'
  | 'Content Strategist'

export type ProjectStatus = 'Active' | 'At risk' | 'Completed'

export type RiskLevel = 'high' | 'medium' | 'low' | 'none'

export type UtilizationStatus = 'overloaded' | 'optimal' | 'underutilized'

export type SuggestionType = 'overload' | 'reassignment' | 'risk' | 'info'

export type SuggestionPriority = 'high' | 'medium' | 'low'

export type SuggestionsStatus = 'idle' | 'loading' | 'success' | 'error'

export interface Person {
  id: string
  name: string
  role: PersonRole
  initials: string
  capacityHoursPerWeek: number
}

export interface Project {
  id: string
  name: string
  status: ProjectStatus
  deadline: string
  description: string
  estimatedHours?: number
}

export interface Allocation {
  personId: string
  projectId: string
  hoursPerWeek: number
}

export interface PersonUtilization {
  person: Person
  totalAllocatedHours: number
  utilizationPercent: number
  utilizationStatus: UtilizationStatus
  allocations: Array<{
    projectId: string
    projectName: string
    hoursPerWeek: number
  }>
}

export interface ProjectSummary {
  project: Project
  totalAllocatedHoursPerWeek: number
  teamSize: number
  riskLevel: RiskLevel
  effectiveStatus: ProjectStatus
}

export interface AISuggestion {
  type: SuggestionType
  message: string
  priority: SuggestionPriority
}

export interface SuggestionsState {
  status: SuggestionsStatus
  suggestions: AISuggestion[]
  errorMessage: string | null
  isRuleBased: boolean
}
