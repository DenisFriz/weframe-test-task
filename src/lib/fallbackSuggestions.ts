import type { AISuggestion, PersonUtilization, ProjectSummary } from '../types/index.ts'

export function generateFallbackSuggestions(
  personUtils: PersonUtilization[],
  projectSummaries: ProjectSummary[],
): AISuggestion[] {
  const suggestions: AISuggestion[] = []

  const overloadedPeople = personUtils.filter((p) => p.utilizationStatus === 'overloaded')
  const underutilizedPeople = personUtils.filter((p) => p.utilizationStatus === 'underutilized')
  const atRiskProjects = projectSummaries.filter((p) => p.riskLevel === 'high')

  for (const person of overloadedPeople) {
    const heaviestProject = person.allocations.reduce((prev, current) =>
      prev.hoursPerWeek > current.hoursPerWeek ? prev : current,
    )
    suggestions.push({
      type: 'overload',
      priority: 'high',
      message: `${person.person.name} is overloaded at ${person.utilizationPercent.toFixed(0)}%. Consider reducing ${heaviestProject.projectName}.`,
    })
  }

  for (const project of atRiskProjects) {
    suggestions.push({
      type: 'risk',
      priority: 'high',
      message: `${project.project.name} is at risk with deadline ${project.project.deadline}. Increase team or scope.`,
    })
  }

  for (const person of underutilizedPeople) {
    const available = person.person.capacityHoursPerWeek - person.totalAllocatedHours
    suggestions.push({
      type: 'reassignment',
      priority: 'medium',
      message: `${person.person.name} has ${available.toFixed(0)}h/week available. Can take on more work.`,
    })
  }

  if (overloadedPeople.length > 0 && underutilizedPeople.length > 0) {
    const mostOverloaded = overloadedPeople.reduce((prev, current) =>
      prev.utilizationPercent > current.utilizationPercent ? prev : current,
    )
    const mostUnderutilized = underutilizedPeople.reduce((prev, current) =>
      prev.utilizationPercent < current.utilizationPercent ? prev : current,
    )
    suggestions.push({
      type: 'reassignment',
      priority: 'medium',
      message: `Reassign work from ${mostOverloaded.person.name} to ${mostUnderutilized.person.name}.`,
    })
  }

  const today = new Date()
  const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)

  for (const projectSummary of projectSummaries) {
    if (projectSummary.project.status === 'Active') {
      const deadline = new Date(projectSummary.project.deadline)
      if (deadline <= thirtyDaysFromNow && deadline > today) {
        suggestions.push({
          type: 'risk',
          priority: 'medium',
          message: `${projectSummary.project.name} deadline approaching (${projectSummary.project.deadline}). Monitor progress.`,
        })
      }
    }
  }

  suggestions.sort((a, b) => {
    const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 }
    return (priorityOrder[a.priority] ?? 3) - (priorityOrder[b.priority] ?? 3)
  })

  return suggestions.slice(0, 8)
}
