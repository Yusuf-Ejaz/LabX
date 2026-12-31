import { useEffect, useMemo, useState } from 'react'
import { ExperimentShell } from '../../components/layout/ExperimentShell'
import { DigitalMeter } from '../../components/ui/DigitalMeter'
import { GuidedBanner } from '../../components/ui/GuidedBanner'
import type {
  ExperimentComponentProps,
  ExperimentTabId,
  LabMode,
} from '../../core/types/experiment'
import { PolarimeterAnalysis } from './components/PolarimeterAnalysis'
import { PolarimeterControls } from './components/PolarimeterControls'
import { PolarimeterDiagram } from './components/PolarimeterDiagram'
import { PolarimeterGraphs } from './components/PolarimeterGraphs'
import { PolarimeterObservations } from './components/PolarimeterObservations'
import { PolarimeterTheory } from './components/PolarimeterTheory'
import { PolarimeterViva } from './components/PolarimeterViva'
import { POLARIMETER_GUIDED_STEPS, POLARIMETER_MODEL_ASSUMPTIONS } from './data/content'
import { computePolarimeterAnalysis } from './physics/calculations'
import {
  solvePolarimeter,
  type PolarimeterObservation,
} from './physics/polarimeterModel'
import { OPTICAL_SOLUTION_PRESETS, POLARIMETER_SPEC } from './physics/polarimeterPresets'

const STORAGE_KEY = 'manuu-vpl-polarimeter-v1'
const SWEEP_CONCS = [0.0, 0.05, 0.1, 0.15, 0.2, 0.25]

function loadStoredObservations(): PolarimeterObservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function PolarimeterLab({ metadata }: ExperimentComponentProps) {
  const [mode, setMode] = useState<LabMode>('guided')
  const [activeTab, setActiveTab] = useState<ExperimentTabId>('workbench')
  const [guidedIndex, setGuidedIndex] = useState(0)

  const defaultPreset = OPTICAL_SOLUTION_PRESETS[0]
  const [solutionId, setSolutionId] = useState<'sucrose' | 'glucose' | 'fructose' | 'custom'>(defaultPreset.id)
  const [specificRotation, setSpecificRotation] = useState<number>(defaultPreset.specificRotation)
  const [concentrationGPerCm3, setConcentrationGPerCm3] = useState<number>(0.1)
  const [tubeLengthCm, setTubeLengthCm] = useState<number>(POLARIMETER_SPEC.defaultTubeLengthCm)
  const [waterZeroDeg, setWaterZeroDeg] = useState<number>(0.0)
  const [analyzerAngleDeg, setAnalyzerAngleDeg] = useState<number>(13.3)

  const [observations, setObservations] = useState<PolarimeterObservation[]>(() =>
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

  const solutionLabel =
    solutionId === 'sucrose'
      ? 'Sucrose'
      : solutionId === 'glucose'
        ? 'D-Glucose'
        : solutionId === 'fructose'
          ? 'D-Fructose'
          : 'Custom'

  const solution = useMemo(
    () =>
      solvePolarimeter({
        concentrationGPerCm3,
        tubeLengthCm,
        waterZeroDeg,
        analyzerAngleDeg,
        specificRotation,
      }),
    [concentrationGPerCm3, tubeLengthCm, waterZeroDeg, analyzerAngleDeg, specificRotation],
  )

  const analysis = useMemo(
    () => computePolarimeterAnalysis(observations, specificRotation),
    [observations, specificRotation],
  )

  const handleSelectPreset = (id: 'sucrose' | 'glucose' | 'fructose') => {
    const p = OPTICAL_SOLUTION_PRESETS.find((x) => x.id === id)
    if (!p) return
    setSolutionId(p.id)
    setSpecificRotation(p.specificRotation)
    setStatusNotice(`Switched to ${p.name} (S = ${p.specificRotation >= 0 ? '+' : ''}${p.specificRotation.toFixed(1)}°).`)
  }

  const handleRecordReading = () => {
    const newRow: PolarimeterObservation = {
      id: `sim-pol-${concentrationGPerCm3}-${Date.now()}`,
      timestamp: Date.now(),
      source: 'simulated',
      concentrationGPerCm3,
      tubeLengthCm,
      waterZeroDeg,
      solutionReadingDeg: solution.expectedMatchAngleDeg,
      modelSpecificRotation: specificRotation,
    }
    setObservations((prev) => [
      ...prev.filter(
        (r) => !(r.source === 'simulated' && Math.abs(r.concentrationGPerCm3 - concentrationGPerCm3) < 0.001),
      ),
      newRow,
    ])
    setStatusNotice(
      `Recorded [${solutionLabel}] c=${concentrationGPerCm3.toFixed(2)} g/cm³ → θ_s=${solution.expectedMatchAngleDeg.toFixed(1)}°`,
    )
  }

  const runSweep = () => {
    const now = Date.now()
    const generated: PolarimeterObservation[] = SWEEP_CONCS.map((c, idx) => {
      const sol = solvePolarimeter({
        concentrationGPerCm3: c,
        tubeLengthCm,
        waterZeroDeg,
        analyzerAngleDeg: waterZeroDeg,
        specificRotation,
      })
      return {
        id: `sim-pol-sweep-${c}-${now}-${idx}`,
        timestamp: now + idx,
        source: 'simulated',
        concentrationGPerCm3: c,
        tubeLengthCm,
        waterZeroDeg,
        solutionReadingDeg: sol.expectedMatchAngleDeg,
        modelSpecificRotation: specificRotation,
      }
    })
    setObservations((prev) => [...prev.filter((r) => r.source !== 'simulated'), ...generated])
    setConcentrationGPerCm3(0.25)
    setAnalyzerAngleDeg(generated[generated.length - 1].solutionReadingDeg)
    setStatusNotice(`Recorded 6 [Simulated] ${solutionLabel} readings (0.00→0.25 g/cm³).`)
  }

  const handleAddUserRow = () => {
    const row: PolarimeterObservation = {
      id: `user-pol-${Date.now()}`,
      timestamp: Date.now(),
      source: 'user',
      concentrationGPerCm3,
      tubeLengthCm,
      waterZeroDeg,
      solutionReadingDeg: solution.analyzerAngleDeg,
      modelSpecificRotation: specificRotation,
    }
    setObservations((prev) => [...prev, row])
    setStatusNotice('Added User Entered observation row. Edit values inline.')
  }

  const completedStepIds = useMemo(() => {
    const done: string[] = []
    if (observations.some((r) => r.concentrationGPerCm3 === 0)) done.push('water-zero')
    if (observations.length >= 4) done.push('sweep-conc')
    if (activeTab === 'analysis' && analysis.regression !== null) done.push('analyze-slope')
    if (solutionId === 'fructose' || mode === 'free') done.push('try-fructose')
    return done
  }, [observations, activeTab, analysis.regression, solutionId, mode])

  const handleGuidedAction = (stepId: string) => {
    if (stepId === 'water-zero') {
      setConcentrationGPerCm3(0)
      setAnalyzerAngleDeg(waterZeroDeg)
      const row: PolarimeterObservation = {
        id: `sim-pol-zero-${Date.now()}`,
        timestamp: Date.now(),
        source: 'simulated',
        concentrationGPerCm3: 0,
        tubeLengthCm,
        waterZeroDeg,
        solutionReadingDeg: waterZeroDeg,
        modelSpecificRotation: specificRotation,
      }
      setObservations((prev) => [
        ...prev.filter((r) => !(r.source === 'simulated' && r.concentrationGPerCm3 === 0)),
        row,
      ])
      setStatusNotice(`Recorded distilled water zero reading θ₀ = ${waterZeroDeg.toFixed(1)}°.`)
    } else if (stepId === 'sweep-conc') {
      runSweep()
    } else if (stepId === 'analyze-slope') {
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
      assumptions={POLARIMETER_MODEL_ASSUMPTIONS}
      guidedBanner={
        <GuidedBanner
          steps={POLARIMETER_GUIDED_STEPS}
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
            <PolarimeterControls
              solutionId={solutionId}
              concentrationGPerCm3={concentrationGPerCm3}
              tubeLengthCm={tubeLengthCm}
              waterZeroDeg={waterZeroDeg}
              analyzerAngleDeg={analyzerAngleDeg}
              specificRotation={specificRotation}
              expectedMatchDeg={solution.expectedMatchAngleDeg}
              isMatched={solution.isMatched}
              isFreeMode={mode === 'free'}
              onSelectPreset={handleSelectPreset}
              onConcentrationChange={setConcentrationGPerCm3}
              onAnalyzerChange={setAnalyzerAngleDeg}
              onSnapToMatch={() => setAnalyzerAngleDeg(solution.expectedMatchAngleDeg)}
              onTubeLengthChange={setTubeLengthCm}
              onWaterZeroChange={setWaterZeroDeg}
              onSpecificRotationChange={(s) => {
                setSolutionId('custom')
                setSpecificRotation(s)
              }}
              onRecordReading={handleRecordReading}
              onRunSweep={runSweep}
              onReset={() => {
                setSolutionId(defaultPreset.id)
                setSpecificRotation(defaultPreset.specificRotation)
                setConcentrationGPerCm3(0.1)
                setTubeLengthCm(POLARIMETER_SPEC.defaultTubeLengthCm)
                setWaterZeroDeg(0.0)
                setAnalyzerAngleDeg(13.3)
              }}
            />
          </div>

          <div className="order-1 space-y-4 lg:order-2 lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-3">
              <DigitalMeter
                id="polarimeter-angle-readout"
                label="Analyzer Angle (φ)"
                modelTag="VERN"
                value={solution.analyzerAngleDeg}
                unit="°"
                resolution={POLARIMETER_SPEC.scaleResolutionDeg}
                rangeLabel="−35° to +65°"
                maxScale={65}
                tone="sage"
                polarityNote={`Zero θ₀ = ${waterZeroDeg.toFixed(1)}°`}
              />
              <DigitalMeter
                id="polarimeter-rotation-readout"
                label="Net Rotation (θ)"
                modelTag="ROT"
                value={solution.deltaFromZeroDeg}
                unit="°"
                resolution={POLARIMETER_SPEC.scaleResolutionDeg}
                rangeLabel={`True: ${solution.rotationExactDeg >= 0 ? '+' : ''}${solution.rotationExactDeg.toFixed(1)}°`}
                maxScale={45}
                tone="amber"
                polarityNote={solution.specificRotation >= 0 ? 'Dextro (+)' : 'Levo (−)'}
              />
              <DigitalMeter
                id="polarimeter-s-readout"
                label="Model Specific Rot."
                modelTag="BIOT"
                value={solution.specificRotation}
                unit="°"
                resolution={0.1}
                rangeLabel="deg·dm⁻¹·cm³/g"
                maxScale={120}
                tone="sage"
                polarityNote={`l = ${solution.tubeLengthDm.toFixed(2)} dm · c = ${concentrationGPerCm3.toFixed(2)}`}
              />
            </div>

            <PolarimeterDiagram solution={solution} solutionLabel={solutionLabel} />
            <PolarimeterGraphs analysis={analysis} solution={solution} compact />
          </div>
        </div>
      )}

      {activeTab === 'observations' && (
        <PolarimeterObservations
          observations={observations}
          analysis={analysis}
          solutionLabel={solutionLabel}
          referenceS={specificRotation}
          onUpdateRow={(id, patch) => {
            setObservations((prev) =>
              prev.map((row) => (row.id === id ? { ...row, ...patch, source: 'user' } : row)),
            )
          }}
          onAddUserRow={handleAddUserRow}
          onDeleteRow={(id) => setObservations((prev) => prev.filter((r) => r.id !== id))}
          onResetAll={() => {
            setObservations([])
            setStatusNotice('Reset all polarimeter observations.')
          }}
          onExportSuccess={() => setStatusNotice('Exported polarimeter observations to CSV.')}
        />
      )}

      {activeTab === 'analysis' && (
        <PolarimeterAnalysis
          analysis={analysis}
          solution={solution}
          solutionLabel={solutionLabel}
          referenceS={specificRotation}
        />
      )}

      {activeTab === 'theory' && (
        <PolarimeterTheory
          solution={solution}
          analysis={analysis}
          solutionLabel={solutionLabel}
          referenceS={specificRotation}
          onOpenObservations={() => setActiveTab('observations')}
          onOpenViva={() => setActiveTab('viva')}
        />
      )}

      {activeTab === 'viva' && <PolarimeterViva />}
    </ExperimentShell>
  )
}
