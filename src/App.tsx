import { useEffect, useState } from 'react'
import { LabDashboard } from './components/dashboard/LabDashboard'
import { LabHeader } from './components/layout/LabHeader'
import {
  getExperimentModule,
  getImplementedCount,
  SYLLABUS_EXPERIMENTS,
} from './core/registry/experiments'
import type { ExperimentId } from './core/types/experiment'

function parseExperimentFromHash(): ExperimentId | null {
  const hash = window.location.hash.replace(/^#\/?/, '')
  const match = hash.match(/^experiments\/([a-z0-9-]+)$/)
  if (!match) return null
  const candidate = match[1] as ExperimentId
  const mod = getExperimentModule(candidate)
  return mod?.Component ? candidate : null
}

function setExperimentHash(id: ExperimentId | null): void {
  const nextHash = id ? `#/experiments/${id}` : '#/'
  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash
  }
}

export function App() {
  const [activeId, setActiveId] = useState<ExperimentId | null>(() => parseExperimentFromHash())

  useEffect(() => {
    const handleHashChange = () => {
      setActiveId(parseExperimentFromHash())
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigateTo = (id: ExperimentId | null) => {
    if (id) {
      const mod = getExperimentModule(id)
      if (!mod?.Component) return
    }
    setActiveId(id)
    setExperimentHash(id)
  }

  const activeModule = activeId ? getExperimentModule(activeId) : undefined
  const ActiveComponent = activeModule?.Component

  return (
    <div className="flex min-h-svh flex-col bg-bench text-ink">
      <LabHeader
        activeExperiment={activeModule?.metadata ?? null}
        onHome={() => navigateTo(null)}
        implementedCount={getImplementedCount()}
        totalCount={SYLLABUS_EXPERIMENTS.length}
      />

      {activeModule && ActiveComponent ? (
        <ActiveComponent
          metadata={activeModule.metadata}
          onBack={() => navigateTo(null)}
        />
      ) : (
        <LabDashboard
          experiments={SYLLABUS_EXPERIMENTS}
          onSelectExperiment={(id) => navigateTo(id)}
        />
      )}

      <footer className="mt-auto border-t border-rule bg-panel/80 px-4 py-4 text-center text-xs text-ink-soft sm:px-6">
        <p>
          MANUU Virtual Physics Lab · Department of Physics / B.Tech CS Semester I ·
          Deterministic scientific simulations with explicit model assumptions and zero fabricated data.
        </p>
      </footer>
    </div>
  )
}

export default App
