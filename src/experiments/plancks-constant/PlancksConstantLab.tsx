import { useEffect, useMemo, useState } from 'react'
import { ExperimentShell } from '../../components/layout/ExperimentShell'
import { DigitalMeter } from '../../components/ui/DigitalMeter'
import { GuidedBanner } from '../../components/ui/GuidedBanner'
import type {
  ExperimentComponentProps,
  ExperimentTabId,
  LabMode,
} from '../../core/types/experiment'
import { PhotocellAnalysis } from './components/PhotocellAnalysis'
import { PhotocellControls } from './components/PhotocellControls'
import { PhotocellDiagram } from './components/PhotocellDiagram'
import { PhotocellObservations } from './components/PhotocellObservations'
import { PhotocellTheory } from './components/PhotocellTheory'
import { PhotocellViva } from './components/PhotocellViva'
import { StoppingPotentialGraph } from './components/StoppingPotentialGraph'
import { PHOTO_GUIDED_STEPS, PHOTO_MODEL_ASSUMPTIONS } from './data/content'
import { computePhotoelectricAnalysis } from './physics/calculations'
import {
  solvePhotoelectricCell,
  type PhotoelectricObservation,
} from './physics/photoelectricModel'
import {
  LIGHT_SOURCES,
  PHOTOCATHODE_PRESETS,
  PHOTOCELL_METER_SPEC,
  type LightColourId,
} from './physics/photoelectricPresets'

const STORAGE_KEY = 'manuu-vpl-plancks-constant-v1'

function loadStoredObservations(): PhotoelectricObservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function PlancksConstantLab({ metadata }: ExperimentComponentProps) {
  const [mode, setMode] = useState<LabMode>('guided')
  const [activeTab, setActiveTab] = useState<ExperimentTabId>('workbench')
  const [guidedIndex, setGuidedIndex] = useState(0)

  const [colourId, setColourId] = useState<LightColourId>('blue')
  const [workFunctionEv, setWorkFunctionEv] = useState<number>(PHOTOCATHODE_PRESETS[0].workFunctionEv)
  const [appliedVoltageV, setAppliedVoltageV] = useState<number>(0.5)
  const [intensityPct, setIntensityPct] = useState<number>(100)

  const [observations, setObservations] = useState<PhotoelectricObservation[]>(() =>
    loadStoredObservations(),
  )
  const [statusNotice, setStatusNotice] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(observations))
    } catch {
      // Ignore storage quota errors safely
    }
  }, [observations])

  useEffect(() => {
    if (!statusNotice) return
    const timer = window.setTimeout(() => setStatusNotice(null), 3500)
    return () => window.clearTimeout(timer)
  }, [statusNotice])

  const activeSource = LIGHT_SOURCES.find((l) => l.id === colourId) ?? LIGHT_SOURCES[0]

  const solution = useMemo(
    () =>
      solvePhotoelectricCell({
        colourId,
        frequencyHz: activeSource.frequencyHz,
        workFunctionEv,
        appliedVoltageV,
        intensityPct,
      }),
    [colourId, activeSource.frequencyHz, workFunctionEv, appliedVoltageV, intensityPct],
  )

  const analysis = useMemo(() => computePhotoelectricAnalysis(observations), [observations])

  const handleRecordCurrent = () => {
    if (!solution.isAboveThreshold) return
    const newRow: PhotoelectricObservation = {
      id: `sim-pc-${colourId}-${Date.now()}`,
      timestamp: Date.now(),
      source: 'simulated',
      colourId,
      colourLabel: activeSource.label,
      frequencyHz: activeSource.frequencyHz,
      appliedVoltageV: -solution.stoppingPotentialReadingV,
      stoppingPotentialV: solution.stoppingPotentialReadingV,
      workFunctionEv,
    }
    setObservations((prev) => [
      ...prev.filter((r) => !(r.source === 'simulated' && r.colourId === colourId)),
      newRow,
    ])
    setStatusNotice(
      `Recorded [Simulated] ${activeSource.label}: ν = ${(activeSource.frequencyHz / 1e14).toFixed(3)}×10¹⁴ Hz, Vs = ${newRow.stoppingPotentialV.toFixed(2)} V.`,
    )
  }

  const handleRunAllFour = () => {
    const now = Date.now()
    const generated: PhotoelectricObservation[] = []
    LIGHT_SOURCES.forEach((src, idx) => {
      const sol = solvePhotoelectricCell({
        colourId: src.id,
        frequencyHz: src.frequencyHz,
        workFunctionEv,
        appliedVoltageV: 0,
        intensityPct,
      })
      if (!sol.isAboveThreshold) return
      generated.push({
        id: `sim-all-${src.id}-${now}-${idx}`,
        timestamp: now + idx,
        source: 'simulated',
        colourId: src.id,
        colourLabel: src.label,
        frequencyHz: src.frequencyHz,
        appliedVoltageV: -sol.stoppingPotentialReadingV,
        stoppingPotentialV: sol.stoppingPotentialReadingV,
        workFunctionEv,
      })
    })
    setObservations((prev) => [
      ...prev.filter((r) => r.source === 'user'),
      ...generated,
    ])
    setStatusNotice(
      `Recorded ${generated.length} [Simulated] colour reading${generated.length === 1 ? '' : 's'} above threshold (φ = ${workFunctionEv.toFixed(2)} eV). User Entered rows preserved.`,
    )
  }

  const handleAddUserRow = () => {
    const row: PhotoelectricObservation = {
      id: `user-pc-${Date.now()}`,
      timestamp: Date.now(),
      source: 'user',
      colourId: 'custom',
      colourLabel: activeSource.label,
      frequencyHz: activeSource.frequencyHz,
      appliedVoltageV: -solution.stoppingPotentialReadingV,
      stoppingPotentialV: solution.stoppingPotentialReadingV,
      workFunctionEv,
    }
    setObservations((prev) => [...prev, row])
    setStatusNotice('Added User Entered observation row. Edit frequency, voltage, or Vs inline.')
  }

  const completedStepIds = useMemo(() => {
    const done: string[] = []
    if (colourId === 'blue') done.push('explore-blue')
    if (solution.isStopped && solution.isAboveThreshold) done.push('find-stopping')
    if (observations.length >= 1) done.push('record-one')
    if (analysis.validRows.length >= 4) done.push('record-all-four')
    if (activeTab === 'analysis' && analysis.regression !== null) done.push('verify-h')
    return done
  }, [colourId, solution.isStopped, solution.isAboveThreshold, observations.length, analysis.validRows.length, analysis.regression, activeTab])

  const handleGuidedAction = (stepId: string) => {
    if (stepId === 'explore-blue') {
      setColourId('blue')
      setWorkFunctionEv(PHOTOCATHODE_PRESETS[0].workFunctionEv)
      setAppliedVoltageV(0.5)
      setActiveTab('workbench')
    } else if (stepId === 'find-stopping') {
      if (solution.isAboveThreshold) {
        const stopStepV = Math.ceil((solution.stoppingPotentialExactV - 1e-9) * 100) / 100
        setAppliedVoltageV(-stopStepV)
      }
      setActiveTab('workbench')
    } else if (stepId === 'record-one') {
      handleRecordCurrent()
    } else if (stepId === 'record-all-four') {
      handleRunAllFour()
    } else if (stepId === 'verify-h') {
      setActiveTab('analysis')
    }
  }

  return (
    <ExperimentShell
      metadata={metadata}
      mode={mode}
      onModeChange={(next) => {
        setMode(next)
        if (next === 'guided') {
          setWorkFunctionEv(PHOTOCATHODE_PRESETS[0].workFunctionEv)
        }
      }}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      observationCount={observations.length}
      assumptions={PHOTO_MODEL_ASSUMPTIONS}
      guidedBanner={
        <GuidedBanner
          steps={PHOTO_GUIDED_STEPS}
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
            <PhotocellControls
              colourId={colourId}
              workFunctionEv={workFunctionEv}
              appliedVoltageV={appliedVoltageV}
              intensityPct={intensityPct}
              stoppingPotentialV={solution.stoppingPotentialReadingV}
              isAboveThreshold={solution.isAboveThreshold}
              isFreeMode={mode === 'free'}
              onSelectColour={setColourId}
              onWorkFunctionChange={setWorkFunctionEv}
              onVoltageChange={setAppliedVoltageV}
              onIntensityChange={setIntensityPct}
              onFindStoppingPotential={() => {
                const stopStepV = Math.ceil((solution.stoppingPotentialExactV - 1e-9) * 100) / 100
                setAppliedVoltageV(-stopStepV)
              }}
              onRecordCurrent={handleRecordCurrent}
              onRunAllFour={handleRunAllFour}
              onResetDefaults={() => {
                setColourId('blue')
                setWorkFunctionEv(PHOTOCATHODE_PRESETS[0].workFunctionEv)
                setAppliedVoltageV(0.5)
                setIntensityPct(100)
              }}
            />
          </div>

          <div className="order-1 space-y-4 lg:order-2 lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-2">
              <DigitalMeter
                id="photocell-voltmeter-readout"
                label="Collector Voltage (V)"
                modelTag="DMM-V"
                value={solution.appliedVoltageV}
                unit="V"
                resolution={PHOTOCELL_METER_SPEC.voltmeterResolutionV}
                rangeLabel="−2.00 to +2.00 V"
                maxScale={2}
                tone="sage"
                polarityNote={
                  solution.isAboveThreshold
                    ? `Stopping potential Vs = ${solution.stoppingPotentialReadingV.toFixed(2)} V · Kmax = ${solution.kMaxEv.toFixed(2)} eV`
                    : `Photon E = ${solution.photonEnergyEv.toFixed(2)} eV < φ = ${workFunctionEv.toFixed(2)} eV`
                }
              />
              <DigitalMeter
                id="photocell-microammeter-readout"
                label="Photocurrent (I)"
                modelTag={solution.isStopped ? 'STOPPED' : 'DMM-µA'}
                value={solution.photocurrentReadingUa}
                unit="µA"
                resolution={PHOTOCELL_METER_SPEC.microammeterResolutionUa}
                rangeLabel="0.00–15.00 µA"
                maxScale={PHOTOCELL_METER_SPEC.microammeterMaxUa}
                tone="amber"
                warningText={
                  !solution.isAboveThreshold
                    ? `Below threshold ν₀ = ${(solution.thresholdFrequencyHz / 1e14).toFixed(2)}×10¹⁴ Hz — no emission!`
                    : null
                }
                polarityNote={
                  solution.isStopped && solution.isAboveThreshold
                    ? 'Current reached 0.00 µA — stopping potential achieved'
                    : `ν = ${(solution.frequencyHz / 1e14).toFixed(3)}×10¹⁴ Hz · Intensity = ${intensityPct}%`
                }
              />
            </div>

            <PhotocellDiagram solution={solution} />

            <StoppingPotentialGraph analysis={analysis} solution={solution} compact defaultMode="iv-curve" />
          </div>
        </div>
      )}

      {activeTab === 'observations' && (
        <PhotocellObservations
          observations={observations}
          analysis={analysis}
          onUpdateRow={(id, patch) => {
            setObservations((prev) =>
              prev.map((row) =>
                row.id === id ? { ...row, ...patch, source: 'user' } : row,
              ),
            )
          }}
          onAddUserRow={handleAddUserRow}
          onDeleteRow={(id) => setObservations((prev) => prev.filter((r) => r.id !== id))}
          onResetAll={() => {
            setObservations([])
            setStatusNotice('Reset all photocell observations.')
          }}
          onExportSuccess={() => setStatusNotice('Exported photocell observations to CSV.')}
        />
      )}

      {activeTab === 'analysis' && <PhotocellAnalysis analysis={analysis} solution={solution} />}

      {activeTab === 'theory' && (
        <PhotocellTheory
          solution={solution}
          analysis={analysis}
          onOpenObservations={() => setActiveTab('observations')}
          onOpenViva={() => setActiveTab('viva')}
        />
      )}

      {activeTab === 'viva' && <PhotocellViva />}
    </ExperimentShell>
  )
}
