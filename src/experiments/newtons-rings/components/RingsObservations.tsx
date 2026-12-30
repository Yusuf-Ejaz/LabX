import { Download, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { downloadCsvFile } from '../../../core/utils/csv'
import type { RingsAnalysisSummary } from '../physics/calculations'
import { MICROSCOPE_SPEC } from '../physics/opticsPresets'
import type { RingObservation } from '../physics/ringsModel'

interface EditableNumberCellProps {
  value: number
  label: string
  min?: number
  max?: number
  step?: number
  decimals?: number
  className: string
  onCommit: (next: number) => void
}

function EditableNumberCell({
  value,
  label,
  min,
  max,
  step = 0.01,
  decimals = 2,
  className,
  onCommit,
}: EditableNumberCellProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const displayValue = draft ?? value.toFixed(decimals)

  return (
    <input
      type="number"
      min={min}
      max={max}
      step={step}
      aria-label={label}
      value={displayValue}
      onFocus={() => setDraft(value.toFixed(decimals))}
      onChange={(e) => {
        const raw = e.target.value
        setDraft(raw)
        const parsed = parseFloat(raw)
        if (
          Number.isFinite(parsed) &&
          (min === undefined || parsed >= min) &&
          (max === undefined || parsed <= max)
        ) {
          onCommit(parsed)
        }
      }}
      onBlur={() => {
        const raw = draft ?? ''
        const parsed = parseFloat(raw)
        if (
          Number.isFinite(parsed) &&
          (min === undefined || parsed >= min) &&
          (max === undefined || parsed <= max)
        ) {
          onCommit(parsed)
        }
        setDraft(null)
      }}
      className={className}
    />
  )
}

interface RingsObservationsProps {
  observations: RingObservation[]
  analysis: RingsAnalysisSummary
  wavelengthNm: number
  nominalRadiusCm: number
  onUpdateRow: (id: string, patch: Partial<Pick<RingObservation, 'order' | 'leftScaleMm' | 'rightScaleMm' | 'wavelengthNm'>>) => void
  onAddBlankRow: () => void
  onDeleteRow: (id: string) => void
  onClearAll: () => void
  onExportSuccess?: () => void
}

export function RingsObservations({
  observations,
  analysis,
  wavelengthNm,
  nominalRadiusCm,
  onUpdateRow,
  onAddBlankRow,
  onDeleteRow,
  onClearAll,
  onExportSuccess,
}: RingsObservationsProps) {
  const rowById = new Map(analysis.rows.map((r) => [r.id, r]))
  const sorted = [...observations].sort((a, b) => a.order - b.order)

  const handleExportCsv = () => {
    downloadCsvFile<RingObservation>({
      filename: `manuu-newtons-rings-${Math.round(wavelengthNm)}nm-observations.csv`,
      metadataLines: [
        'MANUU Virtual Physics Lab — B.Tech CS Sem I (PHY-101)',
        "Experiment: Newton's Rings — Radius of Curvature of a Plano-Convex Lens",
        'Model: Reflected-light two-beam interference in air (mu = 1.000), paraxial D_n^2 = 4 n lambda R',
        `Active Wavelength: ${wavelengthNm.toFixed(1)} nm | Nominal Lens R: ${nominalRadiusCm.toFixed(1)} cm`,
        `Travelling Microscope Least Count: ${MICROSCOPE_SPEC.leastCountMm} mm (delta D = sqrt(2)*LC = ${(Math.SQRT2 * MICROSCOPE_SPEC.leastCountMm).toFixed(3)} mm)`,
        analysis.regression
          ? `OLS Result: R = ${analysis.regression.radiusCm.toFixed(2)} +/- ${analysis.regression.combinedUncertaintyCm.toFixed(2)} cm (R^2 = ${analysis.regression.rSquared.toFixed(5)})`
          : 'OLS Result: Insufficient readings',
      ],
      columns: [
        { header: 'S.No', accessor: (_r, idx) => idx + 1 },
        { header: 'Dark_Ring_Order_n', accessor: (r) => r.order },
        { header: 'Left_Scale_xL (mm)', accessor: (r) => r.leftScaleMm.toFixed(2) },
        { header: 'Right_Scale_xR (mm)', accessor: (r) => r.rightScaleMm.toFixed(2) },
        { header: 'Wavelength (nm)', accessor: (r) => r.wavelengthNm.toFixed(1) },
        {
          header: 'Diameter_Dn (mm)',
          accessor: (r) => rowById.get(r.id)?.diameterMm.toFixed(2) ?? '',
        },
        {
          header: 'Uncertainty_dDn (mm)',
          accessor: (r) => rowById.get(r.id)?.diameterUncertaintyMm.toFixed(3) ?? '',
        },
        {
          header: 'Diameter_Squared_Dn2 (mm2)',
          accessor: (r) => rowById.get(r.id)?.diameterSqMm2.toFixed(3) ?? '',
        },
        {
          header: 'Uncertainty_dDn2 (mm2)',
          accessor: (r) => rowById.get(r.id)?.diameterSqUncertaintyMm2.toFixed(3) ?? '',
        },
        {
          header: 'Single_Ring_R (cm)',
          accessor: (r) => rowById.get(r.id)?.singleRingRadiusCm?.toFixed(2) ?? '',
        },
      ],
      rows: sorted,
    })
    onExportSuccess?.()
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rule bg-panel px-4 py-3 shadow-xs">
        <div>
          <h2 className="text-sm font-bold text-ink">Editable Observation Table</h2>
          <p className="text-xs text-ink-muted">
            {sorted.length} dark ring reading{sorted.length === 1 ? '' : 's'} · Edit n, xL, xR, or λ inline to recalculate Dₙ², graph, and R live
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAddBlankRow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-lab-primary-border bg-lab-primary-soft px-3 py-1.5 text-xs font-semibold text-lab-primary transition hover:bg-lab-primary hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Row
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={sorted.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-lab-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-lab-primary-hover disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onClearAll}
            disabled={sorted.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-rule bg-panel-subtle px-2.5 py-1.5 text-xs font-semibold text-ink-muted transition hover:border-red-300 hover:bg-red-50 hover:text-status-danger disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {/* Editable Data Table */}
      <section className="rounded-xl border border-rule bg-panel shadow-xs">
        <div className="border-b border-rule px-4 py-2.5 text-[11px] text-ink-muted">
          Travelling microscope least count: <strong className="font-mono text-ink">0.01 mm</strong> (0.001 cm) · Propagated diameter uncertainty: <strong className="font-mono text-ink">±0.014 mm</strong>
        </div>

        <div className="overflow-x-auto">
          {sorted.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-ink-muted">
              No dark ring measurements recorded yet. Align the microscope crosswire on the Lab Workbench or click <strong>Add Row</strong> to enter manual lab readings.
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-panel-subtle font-mono text-[11px] font-semibold text-ink-muted">
                  <th className="px-3 py-2.5">#</th>
                  <th className="px-3 py-2.5">Ring n</th>
                  <th className="px-3 py-2.5">xL (mm)</th>
                  <th className="px-3 py-2.5">xR (mm)</th>
                  <th className="px-3 py-2.5">λ (nm)</th>
                  <th className="px-3 py-2.5">Dₙ (mm)</th>
                  <th className="px-3 py-2.5">Dₙ² (mm²)</th>
                  <th className="px-3 py-2.5">Rₙ (cm)</th>
                  <th className="px-3 py-2.5 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule font-mono tabular-nums">
                {sorted.map((obs, idx) => {
                  const calc = rowById.get(obs.id)
                  return (
                    <tr key={obs.id} className="hover:bg-panel-subtle/60">
                      <td className="px-3 py-2 text-ink-soft">{idx + 1}</td>
                      <td className="px-3 py-1.5">
                        <EditableNumberCell
                          value={obs.order}
                          min={1}
                          max={40}
                          step={1}
                          decimals={0}
                          label={`Ring order n for row ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { order: Math.round(val) })}
                          className="w-14 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-bold text-lab-primary focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableNumberCell
                          value={obs.leftScaleMm}
                          step={0.01}
                          decimals={2}
                          label={`Left scale reading xL for ring ${obs.order}`}
                          onCommit={(val) => onUpdateRow(obs.id, { leftScaleMm: val })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-semibold text-ink focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableNumberCell
                          value={obs.rightScaleMm}
                          step={0.01}
                          decimals={2}
                          label={`Right scale reading xR for ring ${obs.order}`}
                          onCommit={(val) => onUpdateRow(obs.id, { rightScaleMm: val })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-semibold text-ink focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableNumberCell
                          value={obs.wavelengthNm}
                          min={380}
                          max={780}
                          step={0.1}
                          decimals={1}
                          label={`Wavelength for ring ${obs.order}`}
                          onCommit={(val) => onUpdateRow(obs.id, { wavelengthNm: val })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs text-ink-muted focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 font-semibold text-ink">
                        {calc ? `${calc.diameterMm.toFixed(2)} ± ${calc.diameterUncertaintyMm.toFixed(2)}` : '—'}
                      </td>
                      <td className="px-3 py-2 font-semibold text-ink">
                        {calc ? `${calc.diameterSqMm2.toFixed(2)} ± ${calc.diameterSqUncertaintyMm2.toFixed(2)}` : '—'}
                      </td>
                      <td className="px-3 py-2 text-ink-muted">
                        {calc?.singleRingRadiusCm !== null && calc?.singleRingRadiusCm !== undefined
                          ? calc.singleRingRadiusCm.toFixed(2)
                          : '—'}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRow(obs.id)}
                          aria-label={`Delete ring ${obs.order} reading`}
                          className="rounded p-1 text-ink-soft transition hover:bg-red-50 hover:text-status-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  )
}
