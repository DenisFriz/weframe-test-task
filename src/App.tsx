import { useMemo, useState } from 'react'
import type { Allocation, Person, Project, SuggestionsState } from './types/index.ts'
import {
  people as initialPeople,
  projects as initialProjects,
  allocations as initialAllocations,
} from './data/mockData.ts'
import { computePersonUtilization, computeProjectSummaries } from './lib/computations.ts'
import { getAISuggestions } from './lib/openai.ts'
import { generateFallbackSuggestions } from './lib/fallbackSuggestions.ts'
import { DashboardHeader } from './components/DashboardHeader.tsx'
import { ProjectOverviewPanel } from './components/ProjectOverviewPanel.tsx'
import { TeamOverviewPanel } from './components/TeamOverviewPanel.tsx'
import { AllocationMatrix } from './components/AllocationMatrix.tsx'
import { AISuggestionsPanel } from './components/AISuggestionsPanel.tsx'
import { AddProjectForm } from './components/AddProjectForm.tsx'
import { AddDeveloperForm } from './components/AddDeveloperForm.tsx'
import { AddAllocationForm } from './components/AddAllocationForm.tsx'
import { EditAllocationsForm } from './components/EditAllocationsForm.tsx'

type ModalState =
  | { kind: 'none' }
  | { kind: 'add-project' }
  | { kind: 'edit-project'; project: Project }
  | { kind: 'add-developer' }
  | { kind: 'edit-developer'; person: Person }
  | { kind: 'add-allocation' }
  | { kind: 'edit-allocations'; personId: string }

function App() {
  const [people, setPeople] = useState<Person[]>(initialPeople)
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [allocations, setAllocations] = useState<Allocation[]>(initialAllocations)
  const [modal, setModal] = useState<ModalState>({ kind: 'none' })

  const [suggestionsState, setSuggestionsState] = useState<SuggestionsState>({
    status: 'idle',
    suggestions: [],
    errorMessage: null,
    isRuleBased: false,
  })

  const personUtils = useMemo(
    () => computePersonUtilization(people, projects, allocations),
    [people, projects, allocations],
  )

  const projectSummaries = useMemo(
    () => computeProjectSummaries(projects, allocations),
    [projects, allocations],
  )

  const handleAnalyze = async () => {
    setSuggestionsState({ status: 'loading', suggestions: [], errorMessage: null, isRuleBased: false })

    try {
      const apiKey = import.meta.env.VITE_OPENAI_API_KEY

      if (apiKey) {
        const suggestions = await getAISuggestions(personUtils, projectSummaries)
        setSuggestionsState({ status: 'success', suggestions, errorMessage: null, isRuleBased: false })
      } else {
        const suggestions = generateFallbackSuggestions(personUtils, projectSummaries)
        setSuggestionsState({ status: 'success', suggestions, errorMessage: null, isRuleBased: true })
      }
    } catch (error) {
      setSuggestionsState({
        status: 'error',
        suggestions: [],
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        isRuleBased: false,
      })
    }
  }

  const handleUpdateProject = (project: Project) =>
    setProjects((prev) => prev.map((p) => (p.id === project.id ? project : p)))

  const handleUpdatePerson = (person: Person) =>
    setPeople((prev) => prev.map((p) => (p.id === person.id ? person : p)))

  const handleUpdateAllocation = (allocation: Allocation) =>
    setAllocations((prev) =>
      prev.map((a) =>
        a.personId === allocation.personId && a.projectId === allocation.projectId ? allocation : a,
      ),
    )

  const handleDeleteAllocation = (personId: string, projectId: string) =>
    setAllocations((prev) =>
      prev.filter((a) => !(a.personId === personId && a.projectId === projectId)),
    )

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id))
    setAllocations((prev) => prev.filter((a) => a.projectId !== id))
  }

  const handleDeletePerson = (id: string) => {
    setPeople((prev) => prev.filter((p) => p.id !== id))
    setAllocations((prev) => prev.filter((a) => a.personId !== id))
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <DashboardHeader onAnalyze={handleAnalyze} isLoading={suggestionsState.status === 'loading'} />

      <main className="max-w-[1440px] mx-auto px-4 py-4 sm:px-6 sm:py-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-6">
          <ProjectOverviewPanel
            summaries={projectSummaries}
            onAdd={() => setModal({ kind: 'add-project' })}
            onEdit={(project) => setModal({ kind: 'edit-project', project })}
            onDelete={handleDeleteProject}
          />
          <TeamOverviewPanel
            utilizations={personUtils}
            onAdd={() => setModal({ kind: 'add-developer' })}
            onEdit={(person) => setModal({ kind: 'edit-developer', person })}
            onDelete={handleDeletePerson}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-6">
          <AllocationMatrix
            personUtils={personUtils}
            onAddAllocation={() => setModal({ kind: 'add-allocation' })}
            onEditAllocations={(personId) => setModal({ kind: 'edit-allocations', personId })}
          />
          <AISuggestionsPanel state={suggestionsState} onAnalyze={handleAnalyze} />
        </div>
      </main>

      {modal.kind === 'add-project' && (
        <AddProjectForm
          onClose={() => setModal({ kind: 'none' })}
          onAdd={(project) => setProjects((prev) => [...prev, project])}
        />
      )}

      {modal.kind === 'edit-project' && (
        <AddProjectForm
          initialValues={modal.project}
          onClose={() => setModal({ kind: 'none' })}
          onAdd={(project) => {
            handleUpdateProject(project)
            setModal({ kind: 'none' })
          }}
        />
      )}

      {modal.kind === 'add-developer' && (
        <AddDeveloperForm
          onClose={() => setModal({ kind: 'none' })}
          onAdd={(person) => setPeople((prev) => [...prev, person])}
        />
      )}

      {modal.kind === 'edit-developer' && (
        <AddDeveloperForm
          initialValues={modal.person}
          onClose={() => setModal({ kind: 'none' })}
          onAdd={(person) => {
            handleUpdatePerson(person)
            setModal({ kind: 'none' })
          }}
        />
      )}

      {modal.kind === 'add-allocation' && (
        <AddAllocationForm
          people={people}
          projects={projects}
          existingAllocations={allocations}
          onClose={() => setModal({ kind: 'none' })}
          onAdd={(allocation) => setAllocations((prev) => [...prev, allocation])}
        />
      )}

      {modal.kind === 'edit-allocations' && (() => {
        const person = people.find((p) => p.id === modal.personId)!
        const personAllocations = allocations.filter((a) => a.personId === modal.personId)
        return (
          <EditAllocationsForm
            person={person}
            projects={projects}
            allocations={personAllocations}
            onClose={() => setModal({ kind: 'none' })}
            onUpdate={handleUpdateAllocation}
            onDelete={(projectId) => handleDeleteAllocation(modal.personId, projectId)}
          />
        )
      })()}
    </div>
  )
}

export default App
