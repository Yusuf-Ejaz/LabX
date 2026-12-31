import { useEffect, useMemo, useState } from 'react'
import { ExperimentShell } from '../../components/layout/ExperimentShell'
import { DigitalMeter } from '../../components/ui/DigitalMeter'
import { GuidedBanner } from '../../components/ui/GuidedBanner'
import type {
  ExperimentComponentProps,
  ExperimentTabId,
  LabMode,
} from '../../core/types/experiment'
import { EnergyBandDiagram } from './components/EnergyBandDiagram'
import { EnergyGapAnalysis } from './components/EnergyGapAnalysis'
import { EnergyGapApparatus } from './components/EnergyGapApparatus'
import { EnergyGapControls } from './components/EnergyGapControls'
import { EnergyGapGraphs } from './components/EnergyGapGraphs'
import { EnergyGapObservations } from './components/EnergyGapObservations'
import { EnergyGapTheory } from './components/EnergyGapTheory'
import { EnergyGapViva } from './components/EnergyGapViva'
import { ENERGY_GAP_GUIDED_STEPS, ENERGY_GAP_MODEL_ASSUMPTIONS } from './data/content'
import { computeEnergyGapAnalysis } from './physics/calculations'
import {
  solveEnergyGap,
  type EnergyGapObservation,
  type ThermalAction,
} from './physics/energyGapModel'
import { CHAMBER_SPEC, SEMICONDUCTOR_PRESETS } from './physics/energyGapPresets'

const STORAGE_KEY = 'manuu-vpl-energy-gap-v1'
const SWEEP_TEMPS_C = [30, 40, 50, 60, 70, 80, 90, 100, 110, 120]

function loadStoredObservations(): EnergyGapObservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function EnergyGapLab({ metadata }: ExperimentComponentProps) {
  const [mode, setMode] = useState<LabMode>('guided')
  const [activeTab, setActiveTab] = useState<ExperimentTabId>('workbench')
  const [guidedIndex, setGuidedIndex] = useState(0)

  const defaultPreset = SEMICONDUCTOR_PRESETS[0]
  const [materialId, setMaterialId] = useState<'ge' | 'si' | 'custom'>(defaultPreset.id)
  const [energyGapEv, setEnergyGapEv] = useState<number>(defaultPreset.energyGapEv)
  const [rRefOhm, setRRefOhm] = useState<number>(defaultPreset.rRefOhm)
  const [biasVoltageV, setBiasVoltageV] = useState<number>(CHAMBER_SPEC.defaultBiasV)
  const [temperatureC, setTemperatureC] = useState<number>(CHAMBER_SPEC.minTempC)
  const [thermalAction, setThermalAction] = useState<ThermalAction>('idle')

  const [observations, setObservations] = useState<EnergyGapObservation[]>(() =>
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

  // Real-time heating / cooling chamber timer
  useEffect(() => {
    if (thermalAction === 'idle') return
    const id = window.setInterval(() => {
      setTemperatureC((prev) => {
        if (thermalAction === 'heating') {
          const next = Number((prev + 1.0).toFixed(1))
          if (next >= CHAMBER_SPEC.maxTempC) {
            setThermalAction('idle')
            return CHAMBER_SPEC.maxTempC
          }
          return next
        }
        const next = Number((prev - 1.0).toFixed(1))
        if (next <= CHAMBER_SPEC.minTempC) {
          setThermalAction('idle')
          return CHAMBER_SPEC.minTempC
        }
        return next
      })
    }, 180)
    return () => window.clearInterval(id)
  }, [thermalAction])

  const materialLabel =
    materialId === 'ge' ? 'Ge' : materialId === 'si' ? 'Si' : 'Custom'

  const solution = useMemo(
    () =>
      solveEnergyGap({
        temperatureC,
        rRefOhm,
        energyGapEv,
        biasVoltageV,
      }),
    [temperatureC, rRefOhm, energyGapEv, biasVoltageV],
  )

  const analysis = useMemo(
    () => computeEnergyGapAnalysis(observations, energyGapEv),
    [observations, energyGapEv],
  )

  const handleSelectPreset = (presetId: 'ge' | 'si') => {
    const preset = SEMICONDUCTOR_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    setMaterialId(preset.id)
    setEnergyGapEv(preset.energyGapEv)
    setRRefOhm(preset.rRefOhm)
    setThermalAction('idle')
    setStatusNotice(`Switched sample to ${preset.name} (Eg = ${preset.energyGapEv.toFixed(2)} eV).`)
  }

  const handleRecordReading = () => {
    const newRow: EnergyGapObservation = {
      id: `sim-eg-${temperatureC}-${Date.now()}`,
      timestamp: Date.now(),
      source: 'simulated',
      temperatureC: solution.temperatureC,
      resistanceOhm: solution.resistanceMeasuredOhm,
      voltageV: solution.voltmeterReadingV,
      currentMA: solution.ammeterReadingMA,
      modelEgEv: energyGapEv,
    }
    setObservations((prev) => [
      ...prev.filter(
        (r) => !(r.source === 'simulated' && r.temperatureC === newRow.temperatureC),
      ),
      newRow,
    ])
    setStatusNotice(
      `Recorded [${materialLabel}] ${newRow.temperatureC.toFixed(1)} °C (${solution.temperatureK.toFixed(2)} K) → R = ${newRow.resistanceOhm.toFixed(1)} Ω`,
    )
  }

  const runSweep = () => {
    const now = Date.now()
    const generated: EnergyGapObservation[] = SWEEP_TEMPS_C.map((t, idx) => {
      const sol = solveEnergyGap({
        temperatureC: t,
        rRefOhm,
        energyGapEv,
        biasVoltageV,
      })
      return {
        id: `sim-eg-sweep-${t}-${now}-${idx}`,
        timestamp: now + idx,
        source: 'simulated',
        temperatureC: sol.temperatureC,
        resistanceOhm: sol.resistanceMeasuredOhm,
        voltageV: sol.voltmeterReadingV,
        currentMA: sol.ammeterReadingMA,
        modelEgEv: energyGapEv,
      }
    })
    setObservations((prev) => [
      ...prev.filter((r) => r.source !== 'simulated'),
      ...generated,
    ])
    setThermalAction('idle')
    setTemperatureC(SWEEP_TEMPS_C[SWEEP_TEMPS_C.length - 1])
    setStatusNotice(
      `Recorded ${generated.length} [Simulated] ${materialLabel} readings (30→120 °C).`,
    )
  }

  const handleAddUserRow = () => {
    const row: EnergyGapObservation = {
      id: `user-eg-${Date.now()}`,
      timestamp: Date.now(),
      source: 'user',
      temperatureC: solution.temperatureC,
      resistanceOhm: solution.resistanceMeasuredOhm,
      voltageV: solution.voltmeterReadingV,
      currentMA: solution.ammeterReadingMA,
      modelEgEv: energyGapEv,
    }
    setObservations((prev) => [...prev, row])
    setStatusNotice('Added User Entered observation row. Edit T (°C) or R (Ω) inline.')
  }

  const completedStepIds = useMemo(() => {
    const done: string[] = []
    if (observations.some((r) => r.temperatureC <= 32)) done.push('baseline-30')
    if (analysis.rows.length >= 6) done.push('heat-sweep')
    if (activeTab === 'analysis' && analysis.regression !== null) done.push('check-analysis')
    if (materialId === 'si' || mode === 'free') done.push('compare-si')
    return done
  }, [observations, analysis.rows.length, analysis.regression, activeTab, materialId, mode])

  const handleGuidedAction = (stepId: string) => {
    if (stepId === 'baseline-30') {
      setThermalAction('idle')
      setTemperatureC(30)
      const sol = solveEnergyGap({ temperatureC: 30, rRefOhm, energyGapEv, biasVoltageV })
      const row: EnergyGapObservation = {
        id: `sim-eg-base-${Date.now()}`,
        timestamp: Date.now(),
        source: 'simulated',
        temperatureC: 30,
        resistanceOhm: sol.resistanceMeasuredOhm,
        voltageV: sol.voltmeterReadingV,
        currentMA: sol.ammeterReadingMA,
        modelEgEv: energyGapEv,
      }
      setObservations((prev) => [
        ...prev.filter((r) => !(r.source === 'simulated' && r.temperatureC === 30)),
        row,
      ])
      setStatusNotice(`Recorded baseline: 30.0 °C (303.15 K) → R = ${sol.resistanceMeasuredOhm.toFixed(1)} Ω.`)
    } else if (stepId === 'heat-sweep') {
      runSweep()
    } else if (stepId === 'check-analysis') {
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
      assumptions={ENERGY_GAP_MODEL_ASSUMPTIONS}
      guidedBanner={
        <GuidedBanner
          steps={ENERGY_GAP_GUIDED_STEPS}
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
            <EnergyGapControls
              temperatureC={temperatureC}
              materialId={materialId}
              energyGapEv={energyGapEv}
              rRefOhm={rRefOhm}
              biasVoltageV={biasVoltageV}
              thermalAction={thermalAction}
              isFreeMode={mode === 'free'}
              onTemperatureChange={(t) => {
                setThermalAction('idle')
                setTemperatureC(t)
              }}
              onSelectPreset={handleSelectPreset}
              onEnergyGapChange={(eg) => {
                setMaterialId('custom')
                setEnergyGapEv(eg)
              }}
              onRRefChange={(r) => {
                setMaterialId('custom')
                setRRefOhm(r)
              }}
              onBiasVoltageChange={setBiasVoltageV}
              onStartHeating={() => setThermalAction('heating')}
              onStartCooling={() => setThermalAction('cooling')}
              onStopThermal={() => setThermalAction('idle')}
              onRecordReading={handleRecordReading}
              onRunSweep={runSweep}
              onReset={() => {
                setThermalAction('idle')
                setMaterialId(defaultPreset.id)
                setEnergyGapEv(defaultPreset.energyGapEv)
                setRRefOhm(defaultPreset.rRefOhm)
                setBiasVoltageV(CHAMBER_SPEC.defaultBiasV)
                setTemperatureC(CHAMBER_SPEC.minTempC)
              }}
            />
          </div>

          <div className="order-1 space-y-4 lg:order-2 lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <DigitalMeter
                id="eg-temp-readout"
                label="Temperature (T)"
                modelTag="OIL"
                value={solution.temperatureC}
                unit="°C"
                resolution={CHAMBER_SPEC.thermometerResolutionC}
                rangeLabel="30–120 °C"
                maxScale={120}
                tone="sage"
                polarityNote={`${solution.temperatureK.toFixed(2)} K`}
              />
              <DigitalMeter
                id="eg-voltage-readout"
                label="Voltmeter (V)"
                modelTag="DMM-V"
                value={solution.voltmeterReadingV}
                unit="V"
                resolution={CHAMBER_SPEC.voltmeterResolutionV}
                rangeLabel="0.5–5.0 V"
                maxScale={5}
                tone="amber"
                polarityNote="Parallel across sample"
              />
              <DigitalMeter
                id="eg-current-readout"
                label="Ammeter (I)"
                modelTag="DMM-I"
                value={solution.ammeterReadingMA}
                unit="mA"
                resolution={CHAMBER_SPEC.ammeterResolutionMA}
                rangeLabel="LC 1 µA"
                maxScale={Math.max(10, solution.ammeterReadingMA * 1.4)}
                tone="sage"
                polarityNote="Series through sample"
              />
              <DigitalMeter
                id="eg-resistance-readout"
                label="Resistance (R=V/I)"
                modelTag="OHM"
                value={solution.resistanceMeasuredOhm}
                unit="Ω"
                resolution={1}
                rangeLabel="R = V / I"
                maxScale={Math.max(1200, rRefOhm)}
                tone="amber"
                polarityNote={`ln(R) = ${solution.lnResistance.toFixed(3)}`}
              />
            </div>

            <EnergyGapApparatus
              solution={solution}
              materialLabel={materialLabel}
              thermalAction={thermalAction}
            />

            <EnergyBandDiagram solution={solution} materialLabel={materialLabel} />

            <EnergyGapGraphs analysis={analysis} solution={solution} compact />
          </div>
        </div>
      )}

      {activeTab === 'observations' && (
        <EnergyGapObservations
          observations={observations}
          analysis={analysis}
          materialLabel={materialLabel}
          referenceEgEv={energyGapEv}
          onUpdateRow={(id, patch) => {
            setObservations((prev) =>
              prev.map((row) => (row.id === id ? { ...row, ...patch, source: 'user' } : row)),
            )
          }}
          onAddUserRow={handleAddUserRow}
          onDeleteRow={(id) => setObservations((prev) => prev.filter((r) => r.id !== id))}
          onResetAll={() => {
            setObservations([])
            setStatusNotice('Reset all semiconductor observations.')
          }}
          onExportSuccess={() => setStatusNotice('Exported energy-gap observations to CSV.')}
        />
      )}

      {activeTab === 'analysis' && (
        <EnergyGapAnalysis
          analysis={analysis}
          solution={solution}
          materialLabel={materialLabel}
          referenceEgEv={energyGapEv}
        />
      )}

      {activeTab === 'theory' && (
        <EnergyGapTheory
          solution={solution}
          analysis={analysis}
          materialLabel={materialLabel}
          referenceEgEv={energyGapEv}
          thermalAction={thermalAction}
          onOpenObservations={() => setActiveTab('observations')}
          onOpenViva={() => setActiveTab('viva')}
        />
      )}

      {activeTab === 'viva' && <EnergyGapViva />}
    </ExperimentShell>
  )
}
