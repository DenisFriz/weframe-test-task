import OpenAI from 'openai'
import { generateFallbackSuggestions } from './fallbackSuggestions.ts'
import type { AISuggestion, PersonUtilization, ProjectSummary } from '../types/index.ts'

const SYSTEM_PROMPT = `You are a senior resource planning analyst for a digital agency. Analyze the allocation data provided and return a JSON object with a "suggestions" array. Each suggestion object must have exactly three fields:
- "type": one of "overload", "reassignment", "risk", "info"
- "priority": one of "high", "medium", "low"
- "message": a concise, actionable sentence (max 120 characters) naming specific people and projects

Return 5 to 8 suggestions, ordered by priority (high first). Focus on concrete, actionable recommendations. Do not repeat the data back — only give recommendations.`

function buildAllocationContext(
  personUtils: PersonUtilization[],
  projectSummaries: ProjectSummary[],
): string {
  const teamCapacity = personUtils
    .map((pu) => {
      const status =
        pu.utilizationStatus === 'overloaded'
          ? '(OVERLOADED)'
          : pu.utilizationStatus === 'underutilized'
            ? '(UNDERUTILIZED)'
            : ''
      return `- ${pu.person.name} (${pu.person.role}): ${pu.totalAllocatedHours}h/${pu.person.capacityHoursPerWeek}h — ${pu.utilizationPercent.toFixed(0)}% utilization ${status}`
    })
    .join('\n')

  const projectList = projectSummaries
    .map((ps) => {
      const status = ps.project.status === 'At risk' ? '[AT RISK]' : `[${ps.project.status.toUpperCase()}]`
      return `- ${ps.project.name} ${status}, deadline: ${ps.project.deadline}): ${ps.teamSize} people, ${ps.totalAllocatedHoursPerWeek}h/week allocated`
    })
    .join('\n')

  const matrix = buildAllocationMatrix(personUtils, projectSummaries)

  return `## Team Capacity
${teamCapacity}

## Projects
${projectList}

## Allocation Matrix (hours/week)
${matrix}`
}

function buildAllocationMatrix(
  personUtils: PersonUtilization[],
  projectSummaries: ProjectSummary[],
): string {
  const activeProjects = projectSummaries.filter((ps) => ps.project.status !== 'Completed')

  const header =
    '| Team Member | ' +
    activeProjects.map((ps) => ps.project.name.substring(0, 12)).join(' | ') +
    ' |'
  const separator = '|' + Array(activeProjects.length + 2).fill('----').join('|') + '|'

  const rows = personUtils
    .map((pu) => {
      const cells = activeProjects.map((ps) => {
        const alloc = pu.allocations.find((a) => a.projectId === ps.project.id)
        return alloc ? `${alloc.hoursPerWeek}` : '—'
      })
      return `| ${pu.person.name} | ${cells.join(' | ')} |`
    })
    .join('\n')

  return `${header}\n${separator}\n${rows}`
}

export async function getAISuggestions(
  personUtils: PersonUtilization[],
  projectSummaries: ProjectSummary[],
): Promise<AISuggestion[]> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY
  if (!apiKey) {
    return generateFallbackSuggestions(personUtils, projectSummaries)
  }

  const client = new OpenAI({
    apiKey,
    dangerouslyAllowBrowser: true,
  })

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: buildAllocationContext(personUtils, projectSummaries),
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
    max_tokens: 800,
  })

  const content = response.choices[0]?.message.content ?? '{}'

  try {
    const parsed = JSON.parse(content) as { suggestions?: AISuggestion[] }
    return parsed.suggestions ?? []
  } catch {
    return []
  }
}
