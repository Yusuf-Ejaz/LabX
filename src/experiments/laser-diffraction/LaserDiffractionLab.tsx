import { useEffect, useMemo, useState } from 'react'
import { ExperimentShell } from '../../components/layout/ExperimentShell'
import { DigitalMeter } from '../../components/ui/DigitalMeter'
import { GuidedBanner } from '../../components/ui/GuidedBanner'
import type {
  ExperimentComponentProps,
  ExperimentTabId,
  LabMode,
} from '../../core/types/experiment'
import { GratingAnalysis } from './components/GratingAnalysis'
import { GratingBenchDiagram } from './components/GratingBenchDiagram'
import { GratingControls } from './components/GratingControls'
import { GratingObservations } from './components/GratingObservations'
import { GratingTheory } from './components/GratingTheory'
import { GratingViva } from './components/GratingViva'
import { ScreenPatternViewer } from './components/ScreenPatternViewer'
import { SinThetaGraph } from './components/SinThetaGraph'
import { GRATING_GUIDED_STEPS, GRATING_MODEL_ASSUMPTIONS } from './data/content'
import { computeGratingAnalysis } from './physics/calculations'
import {
  solveDiffractionGrating,
  type GratingObservation,
} from './physics/gratingModel'

const STORAGE_KEY = 'manuu-vpl-laser-diffraction-v1'

function loadStoredObservations(): GratingObservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function LaserDiffractionLab({ metadata }: ExperimentComponentProps) {
  const [mode, setMode] = useState<LabMode>('guided')
  const [activeTab, setActiveTab] = useState<ExperimentTabId>('workbench')
  const [guidedIndex, setGuidedIndex] = useState(0)

  const [laserOn, setLaserOn] = useState(true)
  const [wavelengthNm, setWavelengthNm] = useState(632.8)
  const [linesPerInch, setLinesPerInch] = useState(15000)
  const [screenDistanceCm, setScreenDistanceCm] = useState(50.0)
  const [selectedOrder, setSelectedOrder] = useState(1)

  const [observations, setObservations] = useState<GratingObservation[]>(() => loadStoredObservations())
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

  const solution = useMemo(
    () =>
      solveDiffractionGrating({
        laserOn,
        wavelengthNm,
        linesPerInch,
        screenDistanceCm,
        selectedOrder,
      }),
    [laserOn, wavelengthNm, linesPerInch, screenDistanceCm, selectedOrder],
  )

  const analysis = useMemo(
    () => computeGratingAnalysis(observations, wavelengthNm, linesPerInch),
    [observations, wavelengthNm, linesPerInch],
  )

  const selResult = solution.selectedOrderResult

  const handleRecordSelected = () => {
    if (!laserOn || !selResult.isPossible) return
    const newRow: GratingObservation = {
      id: `sim-g-${Date.now()}`,
      timestamp: Date.now(),
      source: 'simulated',
      order: selResult.order,
      screenDistanceCm,
      leftDisplacementCm: selResult.leftDisplacementCm,
      rightDisplacementCm: selResult.rightDisplacementCm,
      linesPerInch,
    }
    setObservations((prev) => [
      ...prev.filter(
        (r) =>
          !(
            r.source === 'simulated' &&
            r.order === newRow.order &&
            r.screenDistanceCm === newRow.screenDistanceCm &&
            r.linesPerInch === newRow.linesPerInch
          ),
      ),
      newRow,
    ])
    setStatusNotice(
      selResult.order === 0
        ? 'Recorded central maximum (n = 0, x = 0.0 cm). λ is undefined at n = 0.'
        : `Recorded [Simulated] order n=${selResult.order}: x = ±${selResult.meanDisplacementCm.toFixed(1)} cm, λ = ${selResult.wavelengthFromReadingNm?.toFixed(1)} nm.`,
    )
  }

  const handleRecordAllOrders = () => {
    if (!laserOn) return
    const now = Date.now()
    const generated: GratingObservation[] = solution.orders.map((ord, idx) => ({
      id: `sim-all-${ord.order}-${now}-${idx}`,
      timestamp: now + idx,
      source: 'simulated',
      order: ord.order,
      screenDistanceCm,
      leftDisplacementCm: ord.leftDisplacementCm,
      rightDisplacementCm: ord.rightDisplacementCm,
      linesPerInch,
    }))
    setObservations((prev) => [
      ...prev.filter((r) => r.source === 'user'),
      ...generated,
    ])
    setStatusNotice(
      `Recorded ${generated.length} [Simulated] orders (n = 0..${solution.maxOrder}) at D = ${screenDistanceCm.toFixed(1)} cm. User Entered rows preserved.`,
    )
  }

  const handleAddUserRow = () => {
    const nextOrder = Math.max(1, selectedOrder)
    const ord = solution.orders.find((o) => o.order === nextOrder) ?? solution.orders[1]
    const row: GratingObservation = {
      id: `user-g-${Date.now()}`,
      timestamp: Date.now(),
      source: 'user',
      order: ord ? ord.order : 1,
      screenDistanceCm,
      leftDisplacementCm: ord ? ord.leftDisplacementCm : 20.0,
      rightDisplacementCm: ord ? ord.rightDisplacementCm : 20.0,
      linesPerInch,
    }
    setObservations((prev) => [...prev, row])
    setStatusNotice('Added User Entered observation row. Edit D, xL, xR, or n inline.')
  }

  const completedStepIds = useMemo(() => {
    const done: string[] = []
    if (laserOn) done.push('laser-on')
    if (selectedOrder === 1 && solution.selectedOrderResult.isPossible) done.push('inspect-first-order')
    if (observations.some((r) => r.order === 1)) done.push('record-first-order')
    if (analysis.validRows.length >= 2) done.push('record-all')
    if (activeTab === 'analysis' && analysis.validRows.length >= 1) done.push('analyze-graph')
    return done
  }, [laserOn, selectedOrder, solution.selectedOrderResult.isPossible, observations, analysis.validRows.length, activeTab])

  const handleGuidedAction = (stepId: string) => {
    if (stepId === 'laser-on') {
      setLaserOn(true)
      setWavelengthNm(632.8)
      setLinesPerInch(15000)
      setScreenDistanceCm(50)
      setSelectedOrder(0)
      setActiveTab('workbench')
    } else if (stepId === 'inspect-first-order') {
      setLaserOn(true)
      setSelectedOrder(1)
      setActiveTab('workbench')
    } else if (stepId === 'record-first-order') {
      setLaserOn(true)
      setSelectedOrder(1)
      const o1 = solution.orders.find((o) => o.order === 1)
      if (o1 && o1.isPossible) {
        const row: GratingObservation = {
          id: `sim-guided-${Date.now()}`,
          timestamp: Date.now(),
          source: 'simulated',
          order: 1,
          screenDistanceCm,
          leftDisplacementCm: o1.leftDisplacementCm,
          rightDisplacementCm: o1.rightDisplacementCm,
          linesPerInch,
        }
        setObservations((prev) => [...prev.filter((r) => !(r.source === 'simulated' && r.order === 1)), row])
        setStatusNotice(`Recorded [Simulated] n=1 at D=${screenDistanceCm.toFixed(1)} cm, x=±${o1.meanDisplacementCm.toFixed(1)} cm.`)
      }
    } else if (stepId === 'record-all') {
      handleRecordAllOrders()
    } else if (stepId === 'analyze-graph') {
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
      assumptions={GRATING_MODEL_ASSUMPTIONS}
      guidedBanner={
        <GuidedBanner
          steps={GRATING_GUIDED_STEPS}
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
            <GratingControls
              laserOn={laserOn}
              wavelengthNm={wavelengthNm}
              linesPerInch={linesPerInch}
              screenDistanceCm={screenDistanceCm}
              selectedOrder={selectedOrder}
              maxOrder={solution.maxOrder}
              isFreeMode={mode === 'free'}
              onToggleLaser={() => setLaserOn((prev) => !prev)}
              onWavelengthChange={setWavelengthNm}
              onLinesPerInchChange={setLinesPerInch}
              onDistanceChange={setScreenDistanceCm}
              onOrderChange={setSelectedOrder}
              onRecordSelected={handleRecordSelected}
              onRecordAllOrders={handleRecordAllOrders}
              onResetDefaults={() => {
                setLaserOn(true)
                setWavelengthNm(632.8)
                setLinesPerInch(15000)
                setScreenDistanceCm(50)
                setSelectedOrder(1)
              }}
            />
          </div>

          <div className="order-1 space-y-4 lg:order-2 lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-2">
              <DigitalMeter
                id="diffraction-angle-readout"
                label={`Diffraction Angle (θ${selectedOrder})`}
                modelTag={laserOn ? (selResult.isPossible ? `ORDER ±${selectedOrder}` : 'IMPOSSIBLE') : 'LASER OFF'}
                value={laserOn && selResult.isPossible ? selResult.angleDeg : 0}
                unit="°"
                resolution={0.01}
                rangeLabel="0.00–90.00°"
                maxScale={90}
                tone="sage"
                warningText={
                  !laserOn
                    ? 'Laser is OFF — switch power ON to illuminate grating.'
                    : !selResult.isPossible
                      ? `Order n=${selectedOrder} requires sinθ = ${selResult.sinTheta.toFixed(2)} > 1.`
                      : null
                }
                polarityNote={
                  selResult.isPossible
                    ? `sinθ = ${selResult.sinTheta.toFixed(4)} · x = ±${selResult.meanDisplacementCm.toFixed(1)} cm`
                    : `Observable orders: 0..${solution.maxOrder}`
                }
              />
              <DigitalMeter
                id="wavelength-readout"
                label="Measured Wavelength (λ)"
                modelTag={selResult.isZeroOrder ? 'n=0' : 'DIFFRACTION'}
                value={
                  laserOn && selResult.wavelengthFromReadingNm !== null
                    ? selResult.wavelengthFromReadingNm
                    : analysis.meanWavelengthNm ?? 0
                }
                unit="nm"
                resolution={0.1}
                rangeLabel="380.0–780.0 nm"
                maxScale={780}
                tone="amber"
                polarityNote={
                  selResult.isZeroOrder
                    ? 'Central max (n=0): λ = g·sinθ/n undefined'
                    : `g = ${(solution.gratingElementCm * 1e4).toFixed(3)} µm · ${(solution.wavelengthM).toExponential(3)} m`
                }
              />
            </div>

            <GratingBenchDiagram
              solution={solution}
              selectedOrder={selectedOrder}
              onSelectOrder={setSelectedOrder}
              onToggleLaser={() => setLaserOn((prev) => !prev)}
            />

            <ScreenPatternViewer
              solution={solution}
              selectedOrder={selectedOrder}
              onSelectOrder={setSelectedOrder}
            />

            <SinThetaGraph analysis={analysis} solution={solution} compact />
          </div>
        </div>
      )}

      {activeTab === 'observations' && (
        <GratingObservations
          observations={observations}
          analysis={analysis}
          linesPerInch={linesPerInch}
          onUpdateRow={(id, patch) => {
            setObservations((prev) =>
              prev.map((row) =>
                row.id === id ? { ...row, ...patch, source: 'user' } : row,
              ),
            )
          }}
          onAddUserRow={handleAddUserRow}
          onDeleteRow={(id) => setObservations((prev) => prev.filter((r) => r.id !== id))}
          onClearAll={() => {
            setObservations([])
            setStatusNotice('Cleared all laser diffraction observations.')
          }}
          onExportSuccess={() => setStatusNotice('Exported diffraction grating observations to CSV.')}
        />
      )}

      {activeTab === 'analysis' && <GratingAnalysis analysis={analysis} solution={solution} />}

      {activeTab === 'theory' && (
        <GratingTheory
          solution={solution}
          analysis={analysis}
          selectedOrder={selectedOrder}
          onOpenObservations={() => setActiveTab('observations')}
          onOpenViva={() => setActiveTab('viva')}
        />
      )}

      {activeTab === 'viva' && <GratingViva />}
    </ExperimentShell>
  )
}
