import { Download, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { downloadCsvFile } from '../../../core/utils/csv'
import type { FibreAnalysisSummary } from '../physics/calculations'
import { RULER_SPEC } from '../physics/fibrePresets'
import type { FibreObservation, ObservationSource } from '../physics/fibreModel'

interface EditableCellProps {
  value: number
  label: string
  min?: number
  max?: number
  step?: number
  decimals?: number
  className: string
  onCommit: (next: number) => void
}

function EditableCell({
  value,
  label,
  min,
  max,
  step = 0.5,
  decimals = 1,
  className,
  onCommit,
}: EditableCellProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const display = draft ?? value.toFixed(decimals)

  return (
    <input
      type="number"
      min={min}
      max={max}
      step={step}
      aria-label={label}
      value={display}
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
        const parsed = parseFloat(draft ?? '')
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

interface FibreObservationsProps {
  observations: FibreObservation[]
  analysis: FibreAnalysisSummary
  coreIndex: number
  claddingIndex: number
  onUpdateRow: (id: string, patch: Partial<Pick<FibreObservation, 'distanceMm' | 'spotDiameterMm'>>) => void
  onAddUserRow: () => void
  onDeleteRow: (id: string) => void
  onClearAll: () => void
  onExportSuccess?: () => void
}

export function FibreObservations({
  observations,
  analysis,
  coreIndex,
  claddingIndex,
  onUpdateRow,
  onAddUserRow,
  onDeleteRow,
  onClearAll,
  onExportSuccess,
}: FibreObservationsProps) {
  const [filter, setFilter] = useState<'all' | ObservationSource>('all')
  const rowById = new Map(analysis.rows.map((r) => [r.id, r]))

  const sorted = [...observations]
    .filter((o) => filter === 'all' || o.source === filter)
    .sort((a, b) => a.distanceMm - b.distanceMm)

  const handleExportCsv = () => {
    downloadCsvFile<FibreObservation>({
      filename: `manuu-optical-fibre-na-observations.csv`,
      metadataLines: [
        'MANUU Virtual Physics Lab — B.Tech CS Sem I (PHY-102)',
        'Experiment: Optical Fibre Numerical Aperture',
        `Fibre Parameters: n1=${coreIndex.toFixed(3)}, n2=${claddingIndex.toFixed(3)}, Theoretical NA=sqrt(n1^2-n2^2)=${Math.sqrt(Math.max(0, coreIndex ** 2 - claddingIndex ** 2)).toFixed(4)}`,
        `Ruler Least Count: L ±${RULER_SPEC.distanceLeastCountMm} mm, D ±${RULER_SPEC.diameterLeastCountMm} mm`,
        'Data_Source distinguishes Simulated model outputs from User Entered / Edited experimental observations.',
      ],
      columns: [
        { header: 'S.No', accessor: (_r, i) => i + 1 },
        { header: 'Data_Source', accessor: (r) => (r.source === 'user' ? 'User Entered' : 'Simulated') },
        { header: 'Distance_L (mm)', accessor: (r) => r.distanceMm.toFixed(1) },
        { header: 'Spot_Diameter_D (mm)', accessor: (r) => r.spotDiameterMm.toFixed(1) },
        { header: 'NA_Measured', accessor: (r) => rowById.get(r.id)?.na.toFixed(4) ?? '' },
        { header: 'NA_Uncertainty', accessor: (r) => rowById.get(r.id)?.naUncertainty.toFixed(4) ?? '' },
        { header: 'Acceptance_Angle_deg', accessor: (r) => rowById.get(r.id)?.acceptanceAngleDeg.toFixed(2) ?? '' },
        { header: 'n1', accessor: (r) => r.coreIndex.toFixed(3) },
        { header: 'n2', accessor: (r) => r.claddingIndex.toFixed(3) },
      ],
      rows: sorted,
    })
    onExportSuccess?.()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rule bg-panel px-4 py-3 shadow-xs">
        <div>
          <h2 className="text-sm font-bold text-ink">Observation Table (Simulated vs User Entered)</h2>
          <p className="text-xs text-ink-muted">
            {analysis.simulatedCount} simulated · {analysis.userCount} user-entered · Editing any cell marks that row as <strong>User Entered</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAddUserRow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-600 hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add User Measurement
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
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter observations by data source">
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
              No measurements match the selected filter. Record readings from the bench or click{' '}
              <strong>Add User Measurement</strong> to enter real lab data.
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-panel-subtle font-mono text-[11px] font-semibold text-ink-muted">
                  <th className="px-3 py-2.5">#</th>
                  <th className="px-3 py-2.5">Source</th>
                  <th className="px-3 py-2.5">L (mm)</th>
                  <th className="px-3 py-2.5">D (mm)</th>
                  <th className="px-3 py-2.5">D / (2L)</th>
                  <th className="px-3 py-2.5">θₐ (°)</th>
                  <th className="px-3 py-2.5">NA = sin θₐ</th>
                  <th className="px-3 py-2.5 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule font-mono tabular-nums">
                {sorted.map((obs, idx) => {
                  const calc = rowById.get(obs.id)
                  const isUser = obs.source === 'user'
                  return (
                    <tr key={obs.id} className="hover:bg-panel-subtle/60">
                      <td className="px-3 py-2 text-ink-soft">{idx + 1}</td>
                      <td className="px-3 py-2 font-sans">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isUser
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-lab-primary-soft text-lab-primary'
                          }`}
                        >
                          {isUser ? 'User Entered' : 'Simulated'}
                        </span>
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableCell
                          value={obs.distanceMm}
                          min={1}
                          max={200}
                          step={0.5}
                          decimals={1}
                          label={`Screen distance L for row ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { distanceMm: val })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-semibold text-ink focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableCell
                          value={obs.spotDiameterMm}
                          min={0.5}
                          max={250}
                          step={0.5}
                          decimals={1}
                          label={`Spot diameter D for row ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { spotDiameterMm: val })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-semibold text-ink focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-ink-muted">
                        {calc ? calc.ratioDover2L.toFixed(4) : '—'}
                      </td>
                      <td className="px-3 py-2 font-semibold text-ink">
                        {calc ? `${calc.acceptanceAngleDeg.toFixed(2)}° ± ${calc.angleUncertaintyDeg.toFixed(2)}°` : '—'}
                      </td>
                      <td className="px-3 py-2 font-bold text-lab-primary">
                        {calc ? `${calc.na.toFixed(3)} ± ${calc.naUncertainty.toFixed(3)}` : '—'}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRow(obs.id)}
                          aria-label={`Delete row ${idx + 1}`}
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
