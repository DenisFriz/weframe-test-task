import type {
  Allocation,
  Person,
  PersonUtilization,
  Project,
  ProjectStatus,
  ProjectSummary,
  RiskLevel,
  UtilizationStatus,
} from '../types/index.ts'

export function computePersonUtilization(
  people: Person[],
  projects: Project[],
  allocations: Allocation[],
): PersonUtilization[] {
  return people.map((person) => {
    const personAllocations = allocations.filter((a) => a.personId === person.id)
    const totalAllocatedHours = personAllocations.reduce(
      (sum, a) => sum + a.hoursPerWeek,
      0,
    )
    const utilizationPercent = (totalAllocatedHours / person.capacityHoursPerWeek) * 100

    let utilizationStatus: UtilizationStatus
    if (utilizationPercent > 100) {
      utilizationStatus = 'overloaded'
    } else if (utilizationPercent < 60) {
      utilizationStatus = 'underutilized'
    } else {
      utilizationStatus = 'optimal'
    }

    const personAllocationsWithNames = personAllocations.map((a) => {
      const project = projects.find((p) => p.id === a.projectId)
      return {
        projectId: a.projectId,
        projectName: project?.name ?? 'Unknown Project',
        hoursPerWeek: a.hoursPerWeek,
      }
    })

    return {
      person,
      totalAllocatedHours,
      utilizationPercent,
      utilizationStatus,
      allocations: personAllocationsWithNames,
    }
  })
}

export function computeProjectSummaries(
  projects: Project[],
  allocations: Allocation[],
): ProjectSummary[] {
  const today = new Date()

  return projects.map((project) => {
    const projectAllocations = allocations.filter((a) => a.projectId === project.id)
    const totalAllocatedHoursPerWeek = projectAllocations.reduce(
      (sum, a) => sum + a.hoursPerWeek,
      0,
    )
    const teamSize = new Set(projectAllocations.map((a) => a.personId)).size

    const daysUntilDeadline = Math.max(
      0,
      (new Date(project.deadline).getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
    )
    const scope = project.estimatedHours ?? totalAllocatedHoursPerWeek
    const maxDailyRate = Math.max(1, teamSize) * 8
    const minimumDaysAtFullPace = scope / maxDailyRate
    const autoAtRisk =
      project.status === 'Active' &&
      scope > 0 &&
      minimumDaysAtFullPace > daysUntilDeadline
    const effectiveStatus: ProjectStatus = autoAtRisk ? 'At risk' : project.status

    let riskLevel: RiskLevel
    if (effectiveStatus === 'At risk') {
      riskLevel = 'high'
    } else if (effectiveStatus === 'Completed') {
      riskLevel = 'none'
    } else {
      if (daysUntilDeadline <= 21) {
        riskLevel = 'medium'
      } else {
        riskLevel = 'low'
      }
    }

    return {
      project,
      totalAllocatedHoursPerWeek,
      teamSize,
      riskLevel,
      effectiveStatus,
    }
  })
}
