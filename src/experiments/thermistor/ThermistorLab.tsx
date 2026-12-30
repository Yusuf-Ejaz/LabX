import { useEffect, useMemo, useState } from 'react'
import { ExperimentShell } from '../../components/layout/ExperimentShell'
import { DigitalMeter } from '../../components/ui/DigitalMeter'
import { GuidedBanner } from '../../components/ui/GuidedBanner'
import type {
  ExperimentComponentProps,
  ExperimentTabId,
  LabMode,
} from '../../core/types/experiment'
import { ThermistorAnalysis } from './components/ThermistorAnalysis'
import { ThermistorControls } from './components/ThermistorControls'
import { ThermistorGraphs } from './components/ThermistorGraphs'
import { ThermistorObservations } from './components/ThermistorObservations'
import { ThermistorTheory } from './components/ThermistorTheory'
import { ThermistorViva } from './components/ThermistorViva'
import { WaterBathDiagram, type ThermalAction } from './components/WaterBathDiagram'
import { THERMISTOR_GUIDED_STEPS, THERMISTOR_MODEL_ASSUMPTIONS } from './data/content'
import { computeThermistorAnalysis } from './physics/calculations'
import {
  solveThermistor,
  type ThermalPhase,
  type ThermistorObservation,
} from './physics/thermistorModel'
import { THERMISTOR_PRESETS, WATER_BATH_SPEC } from './physics/thermistorPresets'

const STORAGE_KEY = 'manuu-vpl-thermistor-v1'
const SWEEP_TEMPS_C = [25, 35, 45, 55, 65, 75, 85]

function loadStoredObservations(): ThermistorObservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function ThermistorLab({ metadata }: ExperimentComponentProps) {
  const [mode, setMode] = useState<LabMode>('guided')
  const [activeTab, setActiveTab] = useState<ExperimentTabId>('workbench')
  const [guidedIndex, setGuidedIndex] = useState(0)

  const defaultPreset = THERMISTOR_PRESETS[0]
  const [temperatureC, setTemperatureC] = useState<number>(WATER_BATH_SPEC.minTempC)
  const [r0Ohm, setR0Ohm] = useState<number>(defaultPreset.r0Ohm)
  const [betaKelvin, setBetaKelvin] = useState<number>(defaultPreset.betaKelvin)
  const [thermalAction, setThermalAction] = useState<ThermalAction>('idle')
  const [activePhase, setActivePhase] = useState<ThermalPhase>('heating')

  const [observations, setObservations] = useState<ThermistorObservation[]>(() =>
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

  // Real-time water-bath heating / cooling simulation loop
  useEffect(() => {
    if (thermalAction === 'idle') return
    const id = window.setInterval(() => {
      setTemperatureC((prev) => {
        if (thermalAction === 'heating') {
          const next = Number((prev + 0.5).toFixed(1))
          if (next >= WATER_BATH_SPEC.maxTempC) {
            setThermalAction('idle')
            return WATER_BATH_SPEC.maxTempC
          }
          return next
        }
        const next = Number((prev - 0.5).toFixed(1))
        if (next <= WATER_BATH_SPEC.minTempC) {
          setThermalAction('idle')
          return WATER_BATH_SPEC.minTempC
        }
        return next
      })
    }, 180)
    return () => window.clearInterval(id)
  }, [thermalAction])

  const solution = useMemo(
    () => solveThermistor({ temperatureC, r0Ohm, betaKelvin }),
    [temperatureC, r0Ohm, betaKelvin],
  )

  const analysis = useMemo(
    () => computeThermistorAnalysis(observations, betaKelvin),
    [observations, betaKelvin],
  )

  const handleRecordReading = () => {
    const newRow: ThermistorObservation = {
      id: `sim-th-${activePhase}-${temperatureC}-${Date.now()}`,
      timestamp: Date.now(),
      source: 'simulated',
      phase: activePhase,
      temperatureC: solution.temperatureC,
      resistanceOhm: solution.resistanceReadingOhm,
      r0Ohm,
      betaKelvin,
    }
    setObservations((prev) => [
      ...prev.filter(
        (r) =>
          !(
            r.source === 'simulated' &&
            r.phase === activePhase &&
            r.temperatureC === newRow.temperatureC
          ),
      ),
      newRow,
    ])
    setStatusNotice(
      `Recorded [${activePhase}] reading: ${newRow.temperatureC.toFixed(1)} °C (${solution.temperatureK.toFixed(2)} K) → ${newRow.resistanceOhm.toLocaleString()} Ω`,
    )
  }

  const runSweep = (phase: ThermalPhase) => {
    const list = phase === 'heating' ? SWEEP_TEMPS_C : [...SWEEP_TEMPS_C].reverse()
    const now = Date.now()
    const generated: ThermistorObservation[] = list.map((t, idx) => {
      const sol = solveThermistor({ temperatureC: t, r0Ohm, betaKelvin })
      return {
        id: `sim-th-sweep-${phase}-${t}-${now}-${idx}`,
        timestamp: now + idx,
        source: 'simulated',
        phase,
        temperatureC: sol.temperatureC,
        resistanceOhm: sol.resistanceReadingOhm,
        r0Ohm,
        betaKelvin,
      }
    })
    setObservations((prev) => [
      ...prev.filter((r) => !(r.source === 'simulated' && r.phase === phase)),
      ...generated,
    ])
    setThermalAction('idle')
    setActivePhase(phase)
    setTemperatureC(list[list.length - 1])
    setStatusNotice(
      `Recorded ${generated.length} [Simulated] ${phase} readings (${list[0]}→${list[list.length - 1]} °C).`,
    )
  }

  const handleAddUserRow = () => {
    const row: ThermistorObservation = {
      id: `user-th-${Date.now()}`,
      timestamp: Date.now(),
      source: 'user',
      phase: activePhase,
      temperatureC: solution.temperatureC,
      resistanceOhm: solution.resistanceReadingOhm,
      r0Ohm,
      betaKelvin,
    }
    setObservations((prev) => [...prev, row])
    setStatusNotice('Added User Entered observation row. Edit T (°C) or R (Ω) inline.')
  }

  const completedStepIds = useMemo(() => {
    const done: string[] = []
    if (observations.some((r) => r.temperatureC <= 26)) done.push('baseline-25')
    if (analysis.heatingCount >= 4) done.push('heat-bath')
    if (analysis.coolingCount >= 3) done.push('cool-bath')
    if (activeTab === 'analysis' && analysis.regression !== null) done.push('check-graphs')
    return done
  }, [observations, analysis.heatingCount, analysis.coolingCount, analysis.regression, activeTab])

  const handleGuidedAction = (stepId: string) => {
    if (stepId === 'baseline-25') {
      setThermalAction('idle')
      setTemperatureC(25)
      setActivePhase('heating')
      const sol = solveThermistor({ temperatureC: 25, r0Ohm, betaKelvin })
      const row: ThermistorObservation = {
        id: `sim-base-${Date.now()}`,
        timestamp: Date.now(),
        source: 'simulated',
        phase: 'heating',
        temperatureC: 25,
        resistanceOhm: sol.resistanceReadingOhm,
        r0Ohm,
        betaKelvin,
      }
      setObservations((prev) => [...prev.filter((r) => !(r.source === 'simulated' && r.phase === 'heating' && r.temperatureC === 25)), row])
      setStatusNotice(`Recorded baseline: 25.0 °C (298.15 K) → ${sol.resistanceReadingOhm.toLocaleString()} Ω.`)
    } else if (stepId === 'heat-bath') {
      runSweep('heating')
    } else if (stepId === 'cool-bath') {
      runSweep('cooling')
    } else if (stepId === 'check-graphs') {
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
      assumptions={THERMISTOR_MODEL_ASSUMPTIONS}
      guidedBanner={
        <GuidedBanner
          steps={THERMISTOR_GUIDED_STEPS}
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
            <ThermistorControls
              temperatureC={temperatureC}
              r0Ohm={r0Ohm}
              betaKelvin={betaKelvin}
              thermalAction={thermalAction}
              activePhase={activePhase}
              isFreeMode={mode === 'free'}
              onTemperatureChange={(t) => {
                setThermalAction('idle')
                setTemperatureC(t)
              }}
              onSelectPreset={(r0, beta) => {
                setR0Ohm(r0)
                setBetaKelvin(beta)
              }}
              onR0Change={setR0Ohm}
              onBetaChange={setBetaKelvin}
              onStartHeating={() => {
                setActivePhase('heating')
                setThermalAction('heating')
              }}
              onStartCooling={() => {
                setActivePhase('cooling')
                setThermalAction('cooling')
              }}
              onStopThermal={() => setThermalAction('idle')}
              onPhaseChange={setActivePhase}
              onRecordReading={handleRecordReading}
              onRunHeatingSweep={() => runSweep('heating')}
              onRunCoolingSweep={() => runSweep('cooling')}
              onReset={() => {
                setThermalAction('idle')
                setTemperatureC(WATER_BATH_SPEC.minTempC)
                setR0Ohm(defaultPreset.r0Ohm)
                setBetaKelvin(defaultPreset.betaKelvin)
                setActivePhase('heating')
              }}
            />
          </div>

          <div className="order-1 space-y-4 lg:order-2 lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-2">
              <DigitalMeter
                id="thermometer-readout"
                label="Thermometer (T)"
                modelTag="TEMP"
                value={solution.temperatureC}
                unit="°C"
                resolution={WATER_BATH_SPEC.thermometerResolutionC}
                rangeLabel="25.0–85.0 °C"
                maxScale={85}
                tone="sage"
                polarityNote={`Absolute T = ${solution.temperatureK.toFixed(2)} K · 1/T = ${(solution.invTempK * 1000).toFixed(3)}×10⁻³ K⁻¹`}
              />
              <DigitalMeter
                id="ohmmeter-readout"
                label="Thermistor Resistance (R)"
                modelTag="DMM-Ω"
                value={solution.resistanceReadingOhm}
                unit="Ω"
                resolution={WATER_BATH_SPEC.ohmmeterResolutionOhm}
                rangeLabel={`0–${Math.max(20000, r0Ohm).toLocaleString()} Ω`}
                maxScale={Math.max(12000, r0Ohm)}
                tone="amber"
                polarityNote={`ln(R) = ${solution.lnResistance.toFixed(3)} · α = ${solution.alphaPctPerC.toFixed(2)} %/°C`}
              />
            </div>

            <WaterBathDiagram solution={solution} thermalAction={thermalAction} />

            <ThermistorGraphs analysis={analysis} solution={solution} compact />
          </div>
        </div>
      )}

      {activeTab === 'observations' && (
        <ThermistorObservations
          observations={observations}
          analysis={analysis}
          r0Ohm={r0Ohm}
          betaKelvin={betaKelvin}
          onUpdateRow={(id, patch) => {
            setObservations((prev) =>
              prev.map((row) =>
                row.id === id
                  ? { ...row, ...patch, source: 'user' }
                  : row,
              ),
            )
          }}
          onAddUserRow={handleAddUserRow}
          onDeleteRow={(id) => setObservations((prev) => prev.filter((r) => r.id !== id))}
          onResetAll={() => {
            setObservations([])
            setStatusNotice('Reset all thermistor observations.')
          }}
          onExportSuccess={() => setStatusNotice('Exported thermistor observations to CSV.')}
        />
      )}

      {activeTab === 'analysis' && <ThermistorAnalysis analysis={analysis} solution={solution} />}

      {activeTab === 'theory' && (
        <ThermistorTheory
          solution={solution}
          analysis={analysis}
          thermalAction={thermalAction}
          onOpenObservations={() => setActiveTab('observations')}
          onOpenViva={() => setActiveTab('viva')}
        />
      )}

      {activeTab === 'viva' && <ThermistorViva />}
    </ExperimentShell>
  )
}
