import { useEffect, useMemo, useState } from 'react'
import { ExperimentShell } from '../../components/layout/ExperimentShell'
import { DigitalMeter } from '../../components/ui/DigitalMeter'
import { GuidedBanner } from '../../components/ui/GuidedBanner'
import type {
  ExperimentComponentProps,
  ExperimentTabId,
  LabMode,
} from '../../core/types/experiment'
import { quantizeToResolution } from '../../core/utils/format'
import { DiameterSquaredGraph } from './components/DiameterSquaredGraph'
import { NewtonsRingsViewer } from './components/NewtonsRingsViewer'
import { OpticalSetupDiagram } from './components/OpticalSetupDiagram'
import { RingsAnalysis } from './components/RingsAnalysis'
import { RingsControls } from './components/RingsControls'
import { RingsObservations } from './components/RingsObservations'
import { RingsTheory } from './components/RingsTheory'
import { RingsViva } from './components/RingsViva'
import { RINGS_GUIDED_STEPS, RINGS_MODEL_ASSUMPTIONS } from './data/content'
import { computeNewtonsRingsAnalysis } from './physics/calculations'
import { MICROSCOPE_SPEC } from './physics/opticsPresets'
import {
  computeAirFilmThicknessNm,
  computeDarkRingGeometry,
  computeMaxVisibleRingOrder,
  type NewtonsRingsParams,
  type RingObservation,
  type RingSide,
} from './physics/ringsModel'

const STORAGE_KEY = 'manuu-vpl-newtons-rings-v1'
const STANDARD_RING_ORDERS = [2, 4, 6, 8, 10, 12, 14, 16]

function loadStoredObservations(): RingObservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function NewtonsRingsLab({ metadata }: ExperimentComponentProps) {
  const [mode, setMode] = useState<LabMode>('guided')
  const [activeTab, setActiveTab] = useState<ExperimentTabId>('workbench')
  const [guidedIndex, setGuidedIndex] = useState(0)

  const [wavelengthNm, setWavelengthNm] = useState<number>(589.3)
  const [radiusOfCurvatureCm, setRadiusOfCurvatureCm] = useState<number>(100)
  const [centerScaleMm, setCenterScaleMm] = useState<number>(MICROSCOPE_SPEC.defaultCenterScaleMm)
  const [microscopeOffsetMm, setMicroscopeOffsetMm] = useState<number>(0)
  const [selectedOrder, setSelectedOrder] = useState<number>(6)
  const [selectedSide, setSelectedSide] = useState<RingSide>('left')
  const [showRingGuide, setShowRingGuide] = useState<boolean>(true)

  const [capturedLeftMm, setCapturedLeftMm] = useState<number | null>(null)
  const [capturedRightMm, setCapturedRightMm] = useState<number | null>(null)

  const [observations, setObservations] = useState<RingObservation[]>(() => loadStoredObservations())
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

  const params: NewtonsRingsParams = useMemo(
    () => ({ wavelengthNm, radiusOfCurvatureCm, centerScaleMm }),
    [wavelengthNm, radiusOfCurvatureCm, centerScaleMm],
  )

  const maxVisibleOrder = useMemo(
    () => computeMaxVisibleRingOrder(wavelengthNm, radiusOfCurvatureCm),
    [wavelengthNm, radiusOfCurvatureCm],
  )

  const analysis = useMemo(
    () => computeNewtonsRingsAnalysis(observations, wavelengthNm, radiusOfCurvatureCm),
    [observations, wavelengthNm, radiusOfCurvatureCm],
  )

  const currentScaleMm = quantizeToResolution(
    centerScaleMm + microscopeOffsetMm,
    MICROSCOPE_SPEC.leastCountMm,
  )
  const airFilmThicknessNm = computeAirFilmThicknessNm(microscopeOffsetMm, radiusOfCurvatureCm)
  const selectedRing = useMemo(
    () => computeDarkRingGeometry(Math.min(selectedOrder, Math.max(1, maxVisibleOrder)), params),
    [selectedOrder, maxVisibleOrder, params],
  )

  const snapToEdge = (order: number, side: RingSide) => {
    const geom = computeDarkRingGeometry(order, params)
    const offset = side === 'left' ? geom.leftOffsetExactMm : geom.rightOffsetExactMm
    setMicroscopeOffsetMm(
      quantizeToResolution(
        Math.max(-MICROSCOPE_SPEC.travelHalfRangeMm, Math.min(MICROSCOPE_SPEC.travelHalfRangeMm, offset)),
        MICROSCOPE_SPEC.leastCountMm,
      ),
    )
  }

  const handleCaptureLeft = () => {
    setCapturedLeftMm(currentScaleMm)
    setStatusNotice(`Captured left reading xL = ${currentScaleMm.toFixed(2)} mm for ring n=${selectedOrder}.`)
  }

  const handleCaptureRight = () => {
    setCapturedRightMm(currentScaleMm)
    setStatusNotice(`Captured right reading xR = ${currentScaleMm.toFixed(2)} mm for ring n=${selectedOrder}.`)
  }

  const handleRecordRing = () => {
    if (capturedLeftMm === null || capturedRightMm === null) return
    const diameter = Math.abs(capturedRightMm - capturedLeftMm)
    const newRow: RingObservation = {
      id: `nr-${selectedOrder}-${Date.now()}`,
      timestamp: Date.now(),
      order: selectedOrder,
      leftScaleMm: capturedLeftMm,
      rightScaleMm: capturedRightMm,
      wavelengthNm,
      nominalRadiusCm: radiusOfCurvatureCm,
    }
    setObservations((prev) => [...prev.filter((r) => r.order !== selectedOrder), newRow])
    setCapturedLeftMm(null)
    setCapturedRightMm(null)
    setStatusNotice(
      `Recorded dark ring n=${selectedOrder}: D = ${diameter.toFixed(2)} mm (D² = ${(diameter * diameter).toFixed(2)} mm²).`,
    )
  }

  const handleRunSweep = () => {
    const validOrders = STANDARD_RING_ORDERS.filter((n) => n <= Math.max(1, maxVisibleOrder))
    const now = Date.now()
    const generated: RingObservation[] = validOrders.map((n, idx) => {
      const geom = computeDarkRingGeometry(n, params)
      return {
        id: `sweep-nr-${n}-${now}-${idx}`,
        timestamp: now + idx,
        order: n,
        leftScaleMm: geom.leftScaleMm,
        rightScaleMm: geom.rightScaleMm,
        wavelengthNm,
        nominalRadiusCm: radiusOfCurvatureCm,
      }
    })
    setObservations(generated)
    setCapturedLeftMm(null)
    setCapturedRightMm(null)
    if (validOrders.length > 0) {
      const last = validOrders[validOrders.length - 1]
      setSelectedOrder(last)
      setSelectedSide('right')
      snapToEdge(last, 'right')
    }
    setStatusNotice(
      `Measured ${generated.length} standard dark rings (n = ${validOrders.join(', ')}) from the exact interference model.`,
    )
  }

  const handleAddBlankRow = () => {
    const nextOrder =
      observations.length > 0 ? Math.max(...observations.map((o) => o.order)) + 2 : 4
    const geom = computeDarkRingGeometry(Math.min(nextOrder, 20), params)
    const row: RingObservation = {
      id: `manual-${Date.now()}`,
      timestamp: Date.now(),
      order: nextOrder,
      leftScaleMm: geom.leftScaleMm,
      rightScaleMm: geom.rightScaleMm,
      wavelengthNm,
      nominalRadiusCm: radiusOfCurvatureCm,
    }
    setObservations((prev) => [...prev, row])
  }

  const completedStepIds = useMemo(() => {
    const done: string[] = []
    if (Math.abs(wavelengthNm - 589.3) < 0.2 && Math.abs(radiusOfCurvatureCm - 100) < 0.1) {
      done.push('select-source')
    }
    if (capturedLeftMm !== null && capturedRightMm !== null) {
      done.push('align-left-right')
    } else if (observations.length > 0) {
      done.push('align-left-right')
    }
    if (observations.length >= 1) {
      done.push('record-first-ring')
    }
    if (observations.length >= 5) {
      done.push('measure-multiple')
    }
    if (activeTab === 'analysis' && observations.length >= 2) {
      done.push('analyze-result')
    }
    return done
  }, [wavelengthNm, radiusOfCurvatureCm, capturedLeftMm, capturedRightMm, observations, activeTab])

  const handleGuidedAction = (stepId: string) => {
    if (stepId === 'select-source') {
      setWavelengthNm(589.3)
      setRadiusOfCurvatureCm(100)
      setCenterScaleMm(MICROSCOPE_SPEC.defaultCenterScaleMm)
      setActiveTab('workbench')
    } else if (stepId === 'align-left-right') {
      setSelectedOrder(6)
      setSelectedSide('left')
      snapToEdge(6, 'left')
      setActiveTab('workbench')
    } else if (stepId === 'record-first-ring') {
      const geom = computeDarkRingGeometry(6, params)
      const row: RingObservation = {
        id: `guided-6-${Date.now()}`,
        timestamp: Date.now(),
        order: 6,
        leftScaleMm: geom.leftScaleMm,
        rightScaleMm: geom.rightScaleMm,
        wavelengthNm,
        nominalRadiusCm: radiusOfCurvatureCm,
      }
      setObservations((prev) => [...prev.filter((r) => r.order !== 6), row])
      setSelectedOrder(6)
      setSelectedSide('right')
      snapToEdge(6, 'right')
      setStatusNotice(`Captured xL=${geom.leftScaleMm.toFixed(2)} mm, xR=${geom.rightScaleMm.toFixed(2)} mm and recorded ring n=6.`)
    } else if (stepId === 'measure-multiple') {
      handleRunSweep()
    } else if (stepId === 'analyze-result') {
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
          setCenterScaleMm(MICROSCOPE_SPEC.defaultCenterScaleMm)
        }
      }}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      observationCount={observations.length}
      assumptions={RINGS_MODEL_ASSUMPTIONS}
      guidedBanner={
        <GuidedBanner
          steps={RINGS_GUIDED_STEPS}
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

      {/* WORKBENCH */}
      {activeTab === 'workbench' && (
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
          {/* Controls Column */}
          <div className="order-2 lg:order-1 lg:col-span-4">
            <RingsControls
              wavelengthNm={wavelengthNm}
              radiusOfCurvatureCm={radiusOfCurvatureCm}
              microscopeOffsetMm={microscopeOffsetMm}
              centerScaleMm={centerScaleMm}
              selectedOrder={selectedOrder}
              maxVisibleOrder={maxVisibleOrder}
              selectedSide={selectedSide}
              capturedLeftMm={capturedLeftMm}
              capturedRightMm={capturedRightMm}
              isFreeMode={mode === 'free'}
              onWavelengthChange={(nm) => {
                setWavelengthNm(nm)
                setCapturedLeftMm(null)
                setCapturedRightMm(null)
              }}
              onRadiusChange={(cm) => {
                setRadiusOfCurvatureCm(cm)
                setCapturedLeftMm(null)
                setCapturedRightMm(null)
              }}
              onMicroscopeOffsetChange={setMicroscopeOffsetMm}
              onCenterScaleChange={setCenterScaleMm}
              onOrderChange={(n) => {
                setSelectedOrder(n)
                setCapturedLeftMm(null)
                setCapturedRightMm(null)
              }}
              onSideChange={setSelectedSide}
              onSnapToSelectedEdge={(side) => snapToEdge(selectedOrder, side)}
              onCaptureLeft={handleCaptureLeft}
              onCaptureRight={handleCaptureRight}
              onRecordRing={handleRecordRing}
              onRunSweep={handleRunSweep}
              onResetCrosswire={() => setMicroscopeOffsetMm(0)}
            />
          </div>

          {/* Instruments + Hybrid Optical Viewers + Live Graph */}
          <div className="order-1 space-y-4 lg:order-2 lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-2">
              <DigitalMeter
                id="microscope-scale-readout"
                label="Travelling Microscope"
                modelTag="VERNIER"
                value={currentScaleMm}
                unit="mm"
                resolution={MICROSCOPE_SPEC.leastCountMm}
                rangeLabel={`0.00–${(centerScaleMm + MICROSCOPE_SPEC.travelHalfRangeMm).toFixed(1)} mm`}
                maxScale={centerScaleMm + MICROSCOPE_SPEC.travelHalfRangeMm}
                tone="sage"
                polarityNote={`Ring n=${selectedOrder} theory: D = ${selectedRing.diameterExactMm.toFixed(3)} mm`}
              />
              <DigitalMeter
                id="estimated-radius-readout"
                label="Estimated Lens Radius (R)"
                modelTag={analysis.regression ? 'OLS FIT' : 'PENDING'}
                value={analysis.regression ? analysis.regression.radiusCm : 0}
                unit="cm"
                resolution={0.01}
                rangeLabel="40.00–200.00 cm"
                maxScale={200}
                tone="amber"
                polarityNote={
                  analysis.regression
                    ? `±${analysis.regression.combinedUncertaintyCm.toFixed(2)} cm · R² = ${analysis.regression.rSquared.toFixed(4)} · t=${airFilmThicknessNm.toFixed(0)} nm`
                    : `Air film at Δx: ${airFilmThicknessNm.toFixed(0)} nm · Record ≥ 2 rings`
                }
              />
            </div>

            <NewtonsRingsViewer
              params={params}
              microscopeOffsetMm={microscopeOffsetMm}
              selectedOrder={selectedOrder}
              selectedSide={selectedSide}
              showRingGuide={showRingGuide}
              onMicroscopeMove={setMicroscopeOffsetMm}
              onToggleRingGuide={setShowRingGuide}
            />

            <OpticalSetupDiagram
              wavelengthNm={wavelengthNm}
              radiusOfCurvatureCm={radiusOfCurvatureCm}
              microscopeOffsetMm={microscopeOffsetMm}
              airFilmThicknessNm={airFilmThicknessNm}
            />

            <DiameterSquaredGraph
              analysis={analysis}
              wavelengthNm={wavelengthNm}
              nominalRadiusCm={radiusOfCurvatureCm}
              compact
            />
          </div>
        </div>
      )}

      {/* OBSERVATION TABLE */}
      {activeTab === 'observations' && (
        <RingsObservations
          observations={observations}
          analysis={analysis}
          wavelengthNm={wavelengthNm}
          nominalRadiusCm={radiusOfCurvatureCm}
          onUpdateRow={(id, patch) => {
            setObservations((prev) =>
              prev.map((row) => (row.id === id ? { ...row, ...patch } : row)),
            )
          }}
          onAddBlankRow={handleAddBlankRow}
          onDeleteRow={(id) => setObservations((prev) => prev.filter((row) => row.id !== id))}
          onClearAll={() => {
            setObservations([])
            setStatusNotice('Cleared all Newton’s rings observations.')
          }}
          onExportSuccess={() => setStatusNotice('Exported Newton’s rings observation table to CSV.')}
        />
      )}

      {/* GRAPH & ANALYSIS */}
      {activeTab === 'analysis' && (
        <RingsAnalysis
          analysis={analysis}
          wavelengthNm={wavelengthNm}
          nominalRadiusCm={radiusOfCurvatureCm}
        />
      )}

      {/* THEORY & PROCEDURE */}
      {activeTab === 'theory' && (
        <RingsTheory
          wavelengthNm={wavelengthNm}
          nominalRadiusCm={radiusOfCurvatureCm}
          analysis={analysis}
        />
      )}

      {/* VIVA QUESTIONS */}
      {activeTab === 'viva' && <RingsViva />}
    </ExperimentShell>
  )
}
