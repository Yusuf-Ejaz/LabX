import { useEffect, useMemo, useState } from 'react'
import { ExperimentShell } from '../../components/layout/ExperimentShell'
import { DigitalMeter } from '../../components/ui/DigitalMeter'
import { GuidedBanner } from '../../components/ui/GuidedBanner'
import type {
  ExperimentComponentProps,
  ExperimentTabId,
  LabMode,
} from '../../core/types/experiment'
import { FibreAnalysis } from './components/FibreAnalysis'
import { FibreBenchDiagram } from './components/FibreBenchDiagram'
import { FibreControls } from './components/FibreControls'
import { FibreGraphs } from './components/FibreGraphs'
import { FibreObservations } from './components/FibreObservations'
import { FibreTheory } from './components/FibreTheory'
import { FibreViva } from './components/FibreViva'
import { FIBRE_GUIDED_STEPS, FIBRE_MODEL_ASSUMPTIONS } from './data/content'
import { computeFibreAnalysis } from './physics/calculations'
import { FIBRE_PRESETS } from './physics/fibrePresets'
import { solveOpticalFibre, type FibreObservation } from './physics/fibreModel'

const STORAGE_KEY = 'manuu-vpl-optical-fibre-v1'
const SWEEP_DISTANCES = [15, 20, 25, 30, 35, 40, 45, 50]

function loadStoredObservations(): FibreObservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function OpticalFibreLab({ metadata }: ExperimentComponentProps) {
  const [mode, setMode] = useState<LabMode>('guided')
  const [activeTab, setActiveTab] = useState<ExperimentTabId>('workbench')
  const [guidedIndex, setGuidedIndex] = useState(0)

  const defaultFibre = FIBRE_PRESETS[0]
  const [coreIndex, setCoreIndex] = useState(defaultFibre.coreIndex)
  const [claddingIndex, setCladdingIndex] = useState(defaultFibre.claddingIndex)
  const [launchAngleDeg, setLaunchAngleDeg] = useState(16)
  const [screenDistanceMm, setScreenDistanceMm] = useState(30)
  const [wavelengthNm, setWavelengthNm] = useState(650)

  const [observations, setObservations] = useState<FibreObservation[]>(() => loadStoredObservations())
  const [statusNotice, setStatusNotice] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(observations))
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [observations])

  useEffect(() => {
    if (!statusNotice) return
    const timer = window.setTimeout(() => setStatusNotice(null), 3500)
    return () => window.clearTimeout(timer)
  }, [statusNotice])

  const params = useMemo(
    () => ({
      coreIndex,
      claddingIndex,
      launchAngleDeg,
      screenDistanceMm,
      wavelengthNm,
    }),
    [coreIndex, claddingIndex, launchAngleDeg, screenDistanceMm, wavelengthNm],
  )

  const solution = useMemo(() => solveOpticalFibre(params), [params])
  const analysis = useMemo(
    () => computeFibreAnalysis(observations, solution.numericalAperture),
    [observations, solution.numericalAperture],
  )

  const handleRecordSimulated = () => {
    const newRow: FibreObservation = {
      id: `sim-${Date.now()}`,
      timestamp: Date.now(),
      source: 'simulated',
      distanceMm: solution.screenDistanceReadingMm,
      spotDiameterMm: solution.spotDiameterReadingMm,
      coreIndex,
      claddingIndex,
    }
    setObservations((prev) => [
      ...prev.filter((r) => !(r.source === 'simulated' && r.distanceMm === newRow.distanceMm)),
      newRow,
    ])
    setStatusNotice(
      `Recorded [Simulated] reading: L = ${newRow.distanceMm.toFixed(1)} mm, D = ${newRow.spotDiameterMm.toFixed(1)} mm (NA = ${solution.naFromReading.toFixed(3)})`,
    )
  }

  const handleRunSweep = () => {
    const now = Date.now()
    const generated: FibreObservation[] = SWEEP_DISTANCES.map((L, idx) => {
      const sol = solveOpticalFibre({
        ...params,
        screenDistanceMm: L,
      })
      return {
        id: `sim-sweep-${L}-${now}-${idx}`,
        timestamp: now + idx,
        source: 'simulated',
        distanceMm: sol.screenDistanceReadingMm,
        spotDiameterMm: sol.spotDiameterReadingMm,
        coreIndex,
        claddingIndex,
      }
    })
    setObservations((prev) => [
      // Preserve any User Entered rows when running simulated sweep!
      ...prev.filter((r) => r.source === 'user'),
      ...generated,
    ])
    setScreenDistanceMm(50)
    setStatusNotice(
      `Recorded ${generated.length} [Simulated] sweep readings (L = 15..50 mm). Existing User Entered rows were preserved.`,
    )
  }

  const handleAddUserRow = () => {
    const nextL =
      observations.length > 0 ? Math.max(...observations.map((o) => o.distanceMm)) + 5 : 25
    const row: FibreObservation = {
      id: `user-${Date.now()}`,
      timestamp: Date.now(),
      source: 'user',
      distanceMm: Math.min(60, nextL),
      spotDiameterMm: solution.spotDiameterReadingMm,
      coreIndex,
      claddingIndex,
    }
    setObservations((prev) => [...prev, row])
    setStatusNotice('Added blank User Entered measurement row. Edit L and D inline.')
  }

  const completedStepIds = useMemo(() => {
    const done: string[] = []
    if (Math.abs(coreIndex - 1.492) < 0.001 && Math.abs(claddingIndex - 1.402) < 0.001) {
      done.push('select-pmma')
    }
    if (launchAngleDeg > solution.acceptanceAngleDeg) {
      done.push('test-tir')
    }
    if (observations.length >= 1) {
      done.push('record-distance')
    }
    if (observations.length >= 4) {
      done.push('sweep-distances')
    }
    if (activeTab === 'analysis' && observations.length >= 2) {
      done.push('verify-na')
    }
    return done
  }, [coreIndex, claddingIndex, launchAngleDeg, solution.acceptanceAngleDeg, observations, activeTab])

  const handleGuidedAction = (stepId: string) => {
    if (stepId === 'select-pmma') {
      setCoreIndex(1.492)
      setCladdingIndex(1.402)
      setWavelengthNm(650)
      setLaunchAngleDeg(16)
      setActiveTab('workbench')
    } else if (stepId === 'test-tir') {
      setLaunchAngleDeg(36)
      setActiveTab('workbench')
    } else if (stepId === 'record-distance') {
      setScreenDistanceMm(25)
      const sol = solveOpticalFibre({ ...params, screenDistanceMm: 25 })
      const row: FibreObservation = {
        id: `sim-guided-${Date.now()}`,
        timestamp: Date.now(),
        source: 'simulated',
        distanceMm: sol.screenDistanceReadingMm,
        spotDiameterMm: sol.spotDiameterReadingMm,
        coreIndex,
        claddingIndex,
      }
      setObservations((prev) => [...prev.filter((r) => r.distanceMm !== 25), row])
      setActiveTab('workbench')
      setStatusNotice(`Recorded [Simulated] reading at L = 25.0 mm (D = ${sol.spotDiameterReadingMm.toFixed(1)} mm).`)
    } else if (stepId === 'sweep-distances') {
      handleRunSweep()
    } else if (stepId === 'verify-na') {
      setActiveTab('analysis')
    }
  }

  return (
    <ExperimentShell
      metadata={metadata}
      mode={mode}
      onModeChange={setMode}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      observationCount={observations.length}
      assumptions={FIBRE_MODEL_ASSUMPTIONS}
      guidedBanner={
        <GuidedBanner
          steps={FIBRE_GUIDED_STEPS}
          completedStepIds={completedStepIds}
          currentIndex={guidedIndex}
          onSelectIndex={setGuidedIndex}
          onQuickAction={handleGuidedAction}
        />
      }
    >
      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-lg border border-lab-primary-border bg-lab-primary-soft px-4 py-2 text-xs font-semibold text-lab-primary shadow-xs"
        >
          {statusNotice}
        </div>
      )}

      {activeTab === 'workbench' && (
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
          <div className="order-2 lg:order-1 lg:col-span-4">
            <FibreControls
              coreIndex={coreIndex}
              claddingIndex={claddingIndex}
              launchAngleDeg={launchAngleDeg}
              screenDistanceMm={screenDistanceMm}
              wavelengthNm={wavelengthNm}
              isFreeMode={mode === 'free'}
              acceptanceAngleDeg={solution.acceptanceAngleDeg}
              onSelectPreset={(n1, n2) => {
                setCoreIndex(n1)
                setCladdingIndex(n2)
              }}
              onCoreIndexChange={setCoreIndex}
              onCladdingIndexChange={setCladdingIndex}
              onLaunchAngleChange={setLaunchAngleDeg}
              onDistanceChange={setScreenDistanceMm}
              onLaserChange={setWavelengthNm}
              onRecordSimulated={handleRecordSimulated}
              onRunSweep={handleRunSweep}
              onResetDefaults={() => {
                setCoreIndex(defaultFibre.coreIndex)
                setCladdingIndex(defaultFibre.claddingIndex)
                setLaunchAngleDeg(16)
                setScreenDistanceMm(30)
                setWavelengthNm(650)
              }}
            />
          </div>

          <div className="order-1 space-y-4 lg:order-2 lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-2">
              <DigitalMeter
                id="na-readout"
                label="Numerical Aperture (NA)"
                modelTag="THEORY"
                value={solution.numericalAperture}
                unit=""
                resolution={0.001}
                rangeLabel="0.000–1.000"
                maxScale={1}
                tone="sage"
                polarityNote={`From screen reading: ${solution.naFromReading.toFixed(3)} · √(n₁²−n₂²) = ${solution.numericalAperture.toFixed(3)}`}
              />
              <DigitalMeter
                id="acceptance-angle-readout"
                label="Acceptance Angle (θₐ)"
                modelTag={solution.isTotalInternalReflection ? 'GUIDED' : 'LEAKY'}
                value={solution.acceptanceAngleDeg}
                unit="°"
                resolution={0.1}
                rangeLabel="0.0–90.0°"
                maxScale={60}
                tone="amber"
                warningText={
                  !solution.isTotalInternalReflection
                    ? `Launch θ_in (${launchAngleDeg.toFixed(1)}°) exceeds θₐ (${solution.acceptanceAngleDeg.toFixed(1)}°) — ray leaks!`
                    : null
                }
                polarityNote={`Full cone 2θₐ = ${solution.fullConeAngleDeg.toFixed(1)}° · Critical θc = ${solution.criticalAngleDeg.toFixed(1)}°`}
              />
            </div>

            <FibreBenchDiagram params={params} solution={solution} />

            <FibreGraphs analysis={analysis} solution={solution} compact />
          </div>
        </div>
      )}

      {activeTab === 'observations' && (
        <FibreObservations
          observations={observations}
          analysis={analysis}
          coreIndex={coreIndex}
          claddingIndex={claddingIndex}
          onUpdateRow={(id, patch) => {
            setObservations((prev) =>
              prev.map((row) =>
                row.id === id
                  ? { ...row, ...patch, source: 'user' } // Editing explicitly marks row as User Entered
                  : row,
              ),
            )
          }}
          onAddUserRow={handleAddUserRow}
          onDeleteRow={(id) => setObservations((prev) => prev.filter((r) => r.id !== id))}
          onClearAll={() => {
            setObservations([])
            setStatusNotice('Cleared all optical fibre observations.')
          }}
          onExportSuccess={() => setStatusNotice('Exported optical fibre observations to CSV.')}
        />
      )}

      {activeTab === 'analysis' && <FibreAnalysis analysis={analysis} solution={solution} />}

      {activeTab === 'theory' && <FibreTheory solution={solution} analysis={analysis} />}

      {activeTab === 'viva' && <FibreViva />}
    </ExperimentShell>
  )
}
