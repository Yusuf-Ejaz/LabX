import { useEffect, useMemo, useState } from 'react'
import { ExperimentShell } from '../../components/layout/ExperimentShell'
import { DigitalMeter } from '../../components/ui/DigitalMeter'
import { GuidedBanner } from '../../components/ui/GuidedBanner'
import type {
  ExperimentComponentProps,
  ExperimentTabId,
  LabMode,
} from '../../core/types/experiment'
import { DiodeAnalysis } from './components/DiodeAnalysis'
import { DiodeControls } from './components/DiodeControls'
import { DiodeObservations } from './components/DiodeObservations'
import { DiodeTheory } from './components/DiodeTheory'
import { DiodeViva } from './components/DiodeViva'
import { InteractiveCircuit } from './components/InteractiveCircuit'
import { VICharacteristicsGraph } from './components/VICharacteristicsGraph'
import { PN_GUIDED_STEPS, PN_MODEL_ASSUMPTIONS } from './data/content'
import { computeAnalysisSummary } from './physics/calculations'
import { solveDiodeCircuit, type ObservationPoint } from './physics/diodeModel'
import {
  DIODE_PRESETS,
  METER_SPECS,
  type BiasMode,
  type DiodeMaterialId,
} from './physics/diodePresets'

const STORAGE_KEY = 'manuu-vpl-pn-junction-v1'

const FORWARD_SWEEP_VOLTAGES = [0, 0.2, 0.4, 0.5, 0.6, 0.7, 0.8, 1.0, 1.5, 2.0, 3.0, 4.0, 5.0]
const REVERSE_SWEEP_VOLTAGES = [0, 2, 5, 10, 15, 20, 25]

function loadStoredObservations(): ObservationPoint[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function PNJunctionLab({ metadata }: ExperimentComponentProps) {
  const [mode, setMode] = useState<LabMode>('guided')
  const [activeTab, setActiveTab] = useState<ExperimentTabId>('workbench')
  const [guidedIndex, setGuidedIndex] = useState(0)

  const [diodeId, setDiodeId] = useState<DiodeMaterialId>('silicon')
  const [bias, setBias] = useState<BiasMode>('forward')
  const [supplyMagnitudeV, setSupplyMagnitudeV] = useState<number>(1.2)
  const [seriesResistanceOhm, setSeriesResistanceOhm] = useState<number>(330)
  const [temperatureC, setTemperatureC] = useState<number>(25)

  const [observations, setObservations] = useState<ObservationPoint[]>(() => loadStoredObservations())
  const [statusNotice, setStatusNotice] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(observations))
    } catch {
      // Ignore storage quota errors safely
    }
  }, [observations])

  // Clear temporary toast notice
  useEffect(() => {
    if (!statusNotice) return
    const timer = window.setTimeout(() => setStatusNotice(null), 3200)
    return () => window.clearTimeout(timer)
  }, [statusNotice])

  const diode = DIODE_PRESETS[diodeId]
  const meterSpec = METER_SPECS[bias]

  const solution = useMemo(
    () =>
      solveDiodeCircuit({
        diode,
        bias,
        supplyMagnitudeV,
        seriesResistanceOhm,
        temperatureC,
      }),
    [diode, bias, supplyMagnitudeV, seriesResistanceOhm, temperatureC],
  )

  const analysis = useMemo(
    () => computeAnalysisSummary(observations, diode),
    [observations, diode],
  )

  const pointKey = (b: BiasMode, d: DiodeMaterialId, vs: number, rs: number, t: number) =>
    `${b}|${d}|${vs.toFixed(2)}|${rs}|${t.toFixed(1)}`

  const currentPointKey = pointKey(bias, diodeId, supplyMagnitudeV, seriesResistanceOhm, temperatureC)
  const alreadyRecordedCurrentPoint = observations.some(
    (p) => pointKey(p.bias, p.diodeId, p.supplyMagnitudeV, p.seriesResistanceOhm, p.temperatureC) === currentPointKey,
  )

  const handleBiasChange = (nextBias: BiasMode) => {
    if (nextBias === bias) return
    setBias(nextBias)
    // Safe bench practice: clamp voltage to sensible default starting point for new polarity
    setSupplyMagnitudeV(nextBias === 'forward' ? 0.6 : 5.0)
  }

  const handleRecordReading = () => {
    const newPoint: ObservationPoint = {
      id: `${currentPointKey}-${Date.now()}`,
      timestamp: Date.now(),
      bias,
      diodeId,
      diodeSymbol: diode.symbol,
      supplyMagnitudeV,
      seriesResistanceOhm,
      temperatureC,
      diodeVoltageV: solution.voltmeterReadingV,
      currentDisplay: solution.ammeterReadingDisplay,
      currentUnit: solution.ammeterUnit,
      diodeVoltageExactV: solution.diodeVoltageExactV,
      currentExactA: solution.currentExactA,
    }

    setObservations((prev) => {
      const filtered = prev.filter(
        (p) =>
          pointKey(p.bias, p.diodeId, p.supplyMagnitudeV, p.seriesResistanceOhm, p.temperatureC) !==
          currentPointKey,
      )
      return [...filtered, newPoint]
    })

    setStatusNotice(
      `Recorded ${diode.symbol} ${bias}: Vd = ${solution.voltmeterReadingV.toFixed(
        bias === 'forward' ? 2 : 1,
      )} V, I = ${solution.ammeterReadingDisplay.toFixed(bias === 'forward' ? 2 : 1)} ${solution.ammeterUnit}`,
    )
  }

  const handleRunSweep = () => {
    const sweepVoltages = bias === 'forward' ? FORWARD_SWEEP_VOLTAGES : REVERSE_SWEEP_VOLTAGES
    const now = Date.now()
    const generated: ObservationPoint[] = sweepVoltages.map((vs, idx) => {
      const sol = solveDiodeCircuit({
        diode,
        bias,
        supplyMagnitudeV: vs,
        seriesResistanceOhm,
        temperatureC,
      })
      return {
        id: `sweep-${bias}-${diodeId}-${vs}-${now}-${idx}`,
        timestamp: now + idx,
        bias,
        diodeId,
        diodeSymbol: diode.symbol,
        supplyMagnitudeV: vs,
        seriesResistanceOhm,
        temperatureC,
        diodeVoltageV: sol.voltmeterReadingV,
        currentDisplay: sol.ammeterReadingDisplay,
        currentUnit: sol.ammeterUnit,
        diodeVoltageExactV: sol.diodeVoltageExactV,
        currentExactA: sol.currentExactA,
      }
    })

    setObservations((prev) => {
      const sweepKeys = new Set(
        generated.map((p) =>
          pointKey(p.bias, p.diodeId, p.supplyMagnitudeV, p.seriesResistanceOhm, p.temperatureC),
        ),
      )
      const kept = prev.filter(
        (p) => !sweepKeys.has(pointKey(p.bias, p.diodeId, p.supplyMagnitudeV, p.seriesResistanceOhm, p.temperatureC)),
      )
      return [...kept, ...generated]
    })

    setSupplyMagnitudeV(sweepVoltages[sweepVoltages.length - 1])
    setStatusNotice(
      `Completed deterministic ${bias} sweep (${generated.length} exact Shockley solver readings recorded).`,
    )
  }

  // Compute completed guided steps dynamically from real lab state
  const completedStepIds = useMemo(() => {
    const done: string[] = []
    if (bias === 'forward' && diodeId === 'silicon' && seriesResistanceOhm === 330) {
      done.push('select-forward')
    }
    const siFwd = observations.filter((o) => o.bias === 'forward' && o.diodeId === 'silicon')
    if (siFwd.some((o) => o.supplyMagnitudeV > 0 && o.supplyMagnitudeV <= 0.55)) {
      done.push('record-subknee')
    }
    if (siFwd.length >= 6) {
      done.push('sweep-forward')
    }
    if (observations.filter((o) => o.bias === 'reverse').length >= 3) {
      done.push('reverse-bias')
    }
    if (activeTab === 'analysis' && siFwd.length >= 2) {
      done.push('analyze-graph')
    }
    return done
  }, [bias, diodeId, seriesResistanceOhm, observations, activeTab])

  const handleGuidedQuickAction = (stepId: string) => {
    if (stepId === 'select-forward') {
      setDiodeId('silicon')
      setBias('forward')
      setSeriesResistanceOhm(330)
      setTemperatureC(25)
      setActiveTab('workbench')
    } else if (stepId === 'record-subknee') {
      setDiodeId('silicon')
      setBias('forward')
      setSupplyMagnitudeV(0.4)
      setActiveTab('workbench')
    } else if (stepId === 'sweep-forward') {
      setDiodeId('silicon')
      setBias('forward')
      setActiveTab('workbench')
      handleRunSweep()
    } else if (stepId === 'reverse-bias') {
      setBias('reverse')
      setSupplyMagnitudeV(15)
      setActiveTab('workbench')
    } else if (stepId === 'analyze-graph') {
      setActiveTab('analysis')
    }
  }

  return (
    <ExperimentShell
      metadata={metadata}
      mode={mode}
      onModeChange={(nextMode) => {
        setMode(nextMode)
        if (nextMode === 'guided') {
          setTemperatureC(25)
        }
      }}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      observationCount={observations.length}
      assumptions={PN_MODEL_ASSUMPTIONS}
      guidedBanner={
        <GuidedBanner
          steps={PN_GUIDED_STEPS}
          completedStepIds={completedStepIds}
          currentIndex={guidedIndex}
          onSelectIndex={setGuidedIndex}
          onQuickAction={handleGuidedQuickAction}
        />
      }
    >
      {/* Live status feedback toast */}
      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-lg border border-lab-primary-border bg-lab-primary-soft px-4 py-2 text-xs font-semibold text-lab-primary shadow-xs"
        >
          {statusNotice}
        </div>
      )}

      {/* TAB 1: WORKBENCH */}
      {activeTab === 'workbench' && (
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
          {/* Left: Benchtop Controls */}
          <div className="order-2 lg:order-1 lg:col-span-4">
            <DiodeControls
              bias={bias}
              diodeId={diodeId}
              supplyMagnitudeV={supplyMagnitudeV}
              seriesResistanceOhm={seriesResistanceOhm}
              temperatureC={temperatureC}
              isFreeMode={mode === 'free'}
              alreadyRecordedCurrentPoint={alreadyRecordedCurrentPoint}
              onBiasChange={handleBiasChange}
              onDiodeChange={setDiodeId}
              onSupplyChange={setSupplyMagnitudeV}
              onResistorChange={setSeriesResistanceOhm}
              onTemperatureChange={setTemperatureC}
              onRecordReading={handleRecordReading}
              onRunSweep={handleRunSweep}
              onResetSupply={() => setSupplyMagnitudeV(0)}
            />
          </div>

          {/* Right: Live Instruments, Interactive Circuit & Compact V-I Graph */}
          <div className="order-1 space-y-4 lg:order-2 lg:col-span-8">
            {/* Benchtop Digital Meters Row */}
            <div className="grid gap-3 sm:grid-cols-2">
              <DigitalMeter
                id="voltmeter-readout"
                label="Voltmeter (Vd)"
                modelTag="DMM-V"
                value={solution.voltmeterReadingV}
                unit="V"
                resolution={meterSpec.voltmeterResolutionV}
                rangeLabel={meterSpec.voltmeterRangeLabel}
                maxScale={meterSpec.voltmeterMaxV}
                tone="sage"
                polarityNote={
                  bias === 'forward'
                    ? 'Anode (+) relative to Cathode (−)'
                    : 'Reverse polarity across junction'
                }
              />
              <DigitalMeter
                id="ammeter-readout"
                label={`${meterSpec.ammeterLabel} (Id)`}
                modelTag={bias === 'forward' ? 'DMM-mA' : 'DMM-µA'}
                value={solution.ammeterReadingDisplay}
                unit={solution.ammeterUnit}
                resolution={solution.ammeterAutoRanged ? 0.1 : meterSpec.ammeterResolutionDisplay}
                rangeLabel={solution.ammeterAutoRanged ? '0–200.0 mA (Auto)' : meterSpec.ammeterRangeLabel}
                maxScale={solution.ammeterAutoRanged ? 200 : meterSpec.ammeterMaxDisplay}
                tone={bias === 'forward' ? 'sage' : 'amber'}
                warningText={
                  solution.powerWarning
                    ? `Power warning: ${(solution.powerExactW * 1000).toFixed(0)} mW exceeds ${diode.maxPowerMw} mW continuous rating!`
                    : null
                }
                polarityNote={
                  solution.ammeterAutoRanged
                    ? 'Auto-ranged from 20 mA to 200 mA'
                    : `Power Pd = ${(solution.powerExactW * 1000).toFixed(2)} mW`
                }
              />
            </div>

            {/* Interactive SVG Circuit */}
            <InteractiveCircuit
              solution={solution}
              diode={diode}
              bias={bias}
              onToggleBias={() => handleBiasChange(bias === 'forward' ? 'reverse' : 'forward')}
            />

            {/* Live Compact V-I Graph */}
            <VICharacteristicsGraph
              key={`${diodeId}-${bias}`}
              diode={diode}
              solution={solution}
              observations={observations}
              analysis={analysis}
              activeBias={bias}
              compact
              defaultMode={bias}
            />
          </div>
        </div>
      )}

      {/* TAB 2: OBSERVATION TABLE */}
      {activeTab === 'observations' && (
        <DiodeObservations
          observations={observations}
          diode={diode}
          onDelete={(id) => setObservations((prev) => prev.filter((item) => item.id !== id))}
          onClearBias={(targetBias) => {
            setObservations((prev) => prev.filter((item) => item.bias !== targetBias))
            setStatusNotice(`Cleared all ${targetBias} bias observations.`)
          }}
          onExportSuccess={() => setStatusNotice('Exported observation table to CSV.')}
        />
      )}

      {/* TAB 3: GRAPH & ANALYSIS */}
      {activeTab === 'analysis' && (
        <DiodeAnalysis
          diode={diode}
          solution={solution}
          observations={observations}
          analysis={analysis}
        />
      )}

      {/* TAB 4: THEORY & PROCEDURE */}
      {activeTab === 'theory' && <DiodeTheory />}

      {/* TAB 5: VIVA QUESTIONS */}
      {activeTab === 'viva' && <DiodeViva />}
    </ExperimentShell>
  )
}
