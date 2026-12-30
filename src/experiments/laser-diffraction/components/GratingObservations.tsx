import { AlertCircle, Download, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { downloadCsvFile } from '../../../core/utils/csv'
import type { GratingAnalysisSummary } from '../physics/calculations'
import { SCALE_SPEC } from '../physics/gratingPresets'
import type { GratingObservation, ObservationSource } from '../physics/gratingModel'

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
  step = 0.1,
  decimals = 1,
  className,
  onCommit,
}: EditableNumberCellProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const display = draft ?? (Number.isFinite(value) ? value.toFixed(decimals) : '')

  return (
    <input
      type="number"
      min={min}
      max={max}
      step={step}
      aria-label={label}
      value={display}
      onFocus={() => setDraft(Number.isFinite(value) ? value.toFixed(decimals) : '')}
      onChange={(e) => {
        const raw = e.target.value
        setDraft(raw)
        const parsed = parseFloat(raw)
        if (Number.isFinite(parsed)) {
          onCommit(parsed)
        }
      }}
      onBlur={() => {
        const parsed = parseFloat(draft ?? '')
        if (Number.isFinite(parsed)) {
          onCommit(parsed)
        }
        setDraft(null)
      }}
      className={className}
    />
  )
}

interface GratingObservationsProps {
  observations: GratingObservation[]
  analysis: GratingAnalysisSummary
  linesPerInch: number
  onUpdateRow: (
    id: string,
    patch: Partial<Pick<GratingObservation, 'order' | 'screenDistanceCm' | 'leftDisplacementCm' | 'rightDisplacementCm'>>,
  ) => void
  onAddUserRow: () => void
  onDeleteRow: (id: string) => void
  onClearAll: () => void
  onExportSuccess?: () => void
}

export function GratingObservations({
  observations,
  analysis,
  linesPerInch,
  onUpdateRow,
  onAddUserRow,
  onDeleteRow,
  onClearAll,
  onExportSuccess,
}: GratingObservationsProps) {
  const [filter, setFilter] = useState<'all' | ObservationSource>('all')
  const rowById = new Map(analysis.rows.map((r) => [r.id, r]))

  const sorted = [...observations]
    .filter((o) => filter === 'all' || o.source === filter)
    .sort((a, b) => a.order - b.order || a.screenDistanceCm - b.screenDistanceCm)

  const handleExportCsv = () => {
    downloadCsvFile<GratingObservation>({
      filename: 'manuu-laser-diffraction-observations.csv',
      metadataLines: [
        'MANUU Virtual Physics Lab — B.Tech CS Sem I (PHY-108)',
        'Experiment: Determination of Laser Wavelength using Diffraction Grating',
        'Formula: n*lambda = g*sin(theta), g = 2.54/N cm, sin(theta) = x/sqrt(x^2 + D^2)',
        `Active Grating: N=${linesPerInch} lines/inch, g=${(2.54 / linesPerInch).toExponential(5)} cm`,
        `Metre Scale Least Count: D ±${SCALE_SPEC.distanceLeastCountCm} cm, x ±${SCALE_SPEC.displacementLeastCountCm} cm`,
        analysis.meanWavelengthNm !== null
          ? `Mean Wavelength (valid n>=1): ${analysis.meanWavelengthNm.toFixed(2)} nm (${analysis.meanWavelengthM?.toExponential(4)} m)`
          : 'Mean Wavelength: Insufficient valid readings',
      ],
      columns: [
        { header: 'Trial', accessor: (_r, i) => i + 1 },
        { header: 'Data_Source', accessor: (r) => (r.source === 'user' ? 'User Entered' : 'Simulated') },
        { header: 'Order_n', accessor: (r) => r.order },
        { header: 'Grating_N (LPI)', accessor: (r) => r.linesPerInch },
        { header: 'Screen_Distance_D (cm)', accessor: (r) => r.screenDistanceCm.toFixed(1) },
        { header: 'Left_xL (cm)', accessor: (r) => r.leftDisplacementCm.toFixed(1) },
        { header: 'Right_xR (cm)', accessor: (r) => r.rightDisplacementCm.toFixed(1) },
        {
          header: 'Mean_x (cm)',
          accessor: (r) => rowById.get(r.id)?.meanDisplacementCm.toFixed(2) ?? '',
        },
        {
          header: 'sin_theta',
          accessor: (r) => rowById.get(r.id)?.sinTheta.toFixed(5) ?? '',
        },
        {
          header: 'Wavelength_nm',
          accessor: (r) => rowById.get(r.id)?.wavelengthNm?.toFixed(2) ?? 'N/A',
        },
        {
          header: 'Wavelength_cm',
          accessor: (r) => rowById.get(r.id)?.wavelengthCm?.toExponential(5) ?? 'N/A',
        },
        {
          header: 'Status',
          accessor: (r) => rowById.get(r.id)?.status ?? '',
        },
      ],
      rows: sorted,
    })
    onExportSuccess?.()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rule bg-panel px-4 py-3 shadow-xs">
        <div>
          <h2 className="text-sm font-bold text-ink">Editable Observation Table</h2>
          <p className="text-xs text-ink-muted">
            {analysis.simulatedCount} simulated · {analysis.userCount} user-entered · Editing any cell tags it as <strong>User Entered</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAddUserRow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-600 hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Observation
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
            disabled={observations.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-rule bg-panel-subtle px-2.5 py-1.5 text-xs font-semibold text-ink-muted transition hover:border-red-300 hover:bg-red-50 hover:text-status-danger disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter observations by source">
        {(['all', 'simulated', 'user'] as const).map((key) => {
          const active = filter === key
          const label =
            key === 'all'
              ? `All (${observations.length})`
              : key === 'simulated'
                ? `Simulated (${analysis.simulatedCount})`
                : `User Entered (${analysis.userCount})`
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={active}
              className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                active
                  ? 'border-lab-primary bg-lab-primary text-white'
                  : 'border-rule bg-panel text-ink-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      <section className="rounded-xl border border-rule bg-panel shadow-xs">
        <div className="overflow-x-auto">
          {sorted.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-ink-muted">
              No diffraction observations recorded yet. Record readings from the workbench or click{' '}
              <strong>Add Observation</strong> to enter manual lab readings.
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-panel-subtle font-mono text-[11px] font-semibold text-ink-muted">
                  <th className="px-2.5 py-2.5">Trial</th>
                  <th className="px-2.5 py-2.5">Source</th>
                  <th className="px-2.5 py-2.5">Order (n)</th>
                  <th className="px-2.5 py-2.5">D (cm)</th>
                  <th className="px-2.5 py-2.5">xL (cm)</th>
                  <th className="px-2.5 py-2.5">xR (cm)</th>
                  <th className="px-2.5 py-2.5">Mean x (cm)</th>
                  <th className="px-2.5 py-2.5">sinθ</th>
                  <th className="px-2.5 py-2.5">Wavelength (nm)</th>
                  <th className="px-2.5 py-2.5 text-right">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule font-mono tabular-nums">
                {sorted.map((obs, idx) => {
                  const calc = rowById.get(obs.id)
                  const isUser = obs.source === 'user'
                  const isZero = calc?.status === 'zero-order'
                  const isInvalid = calc?.status === 'invalid'
                  return (
                    <tr key={obs.id} className={`hover:bg-panel-subtle/60 ${isInvalid ? 'bg-red-50/40' : ''}`}>
                      <td className="px-2.5 py-2 text-ink-soft">{idx + 1}</td>
                      <td className="px-2.5 py-2 font-sans">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isUser
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-lab-primary-soft text-lab-primary'
                          }`}
                        >
                          {isUser ? 'User Entered' : 'Simulated'}
                        </span>
                      </td>
                      <td className="px-2.5 py-1.5">
                        <EditableNumberCell
                          value={obs.order}
                          step={1}
                          decimals={0}
                          label={`Diffraction order n for trial ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { order: Math.round(val) })}
                          className="w-14 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-bold text-lab-primary focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-2.5 py-1.5">
                        <EditableNumberCell
                          value={obs.screenDistanceCm}
                          step={0.1}
                          decimals={1}
                          label={`Screen distance D for trial ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { screenDistanceCm: val })}
                          className="w-16 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-semibold text-ink focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-2.5 py-1.5">
                        <EditableNumberCell
                          value={obs.leftDisplacementCm}
                          step={0.1}
                          decimals={1}
                          label={`Left displacement xL for trial ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { leftDisplacementCm: val })}
                          className="w-16 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-semibold text-ink focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-2.5 py-1.5">
                        <EditableNumberCell
                          value={obs.rightDisplacementCm}
                          step={0.1}
                          decimals={1}
                          label={`Right displacement xR for trial ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { rightDisplacementCm: val })}
                          className="w-16 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-semibold text-ink focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-2.5 py-2 text-ink">
                        {calc ? calc.meanDisplacementCm.toFixed(2) : '—'}
                      </td>
                      <td className="px-2.5 py-2 text-ink-muted">
                        {calc ? calc.sinTheta.toFixed(4) : '—'}
                      </td>
                      <td className="px-2.5 py-2">
                        {isZero ? (
                          <span className="font-sans text-[11px] font-medium text-ink-soft" title={calc?.validationMessage ?? ''}>
                            n=0 (undefined)
                          </span>
                        ) : isInvalid ? (
                          <span
                            className="inline-flex items-center gap-1 font-sans text-[11px] font-semibold text-status-danger"
                            title={calc?.validationMessage ?? 'Invalid input'}
                          >
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            Invalid
                          </span>
                        ) : (
                          <span className="font-bold text-lab-primary">
                            {calc?.wavelengthNm?.toFixed(1)} nm
                          </span>
                        )}
                      </td>
                      <td className="px-2.5 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRow(obs.id)}
                          aria-label={`Delete trial ${idx + 1}`}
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

      {analysis.invalidCount > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-status-danger"
        >
          <strong>Validation notice:</strong> {analysis.invalidCount} observation row{analysis.invalidCount === 1 ? ' is' : 's are'} flagged invalid and excluded from mean λ calculations. Check that D &gt; 0, xL/xR ≥ 0, n ≥ 1 (x &gt; 0), and λ lies in the optical range (200–1200 nm).
        </div>
      )}
    </div>
  )
}
