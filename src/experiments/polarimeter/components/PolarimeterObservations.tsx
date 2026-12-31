import { AlertCircle, Download, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { downloadCsvFile } from '../../../core/utils/csv'
import type { PolarimeterAnalysisSummary } from '../physics/calculations'
import type { PolarimeterObservation } from '../physics/polarimeterModel'

interface EditableCellProps {
  value: number
  label: string
  step?: number
  decimals?: number
  className: string
  onCommit: (next: number) => void
}

function EditableCell({
  value,
  label,
  step = 0.1,
  decimals = 1,
  className,
  onCommit,
}: EditableCellProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const display = draft ?? (Number.isFinite(value) ? value.toFixed(decimals) : '')

  return (
    <input
      type="number"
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

interface PolarimeterObservationsProps {
  observations: PolarimeterObservation[]
  analysis: PolarimeterAnalysisSummary
  solutionLabel: string
  referenceS: number
  onUpdateRow: (
    id: string,
    patch: Partial<
      Pick<
        PolarimeterObservation,
        'concentrationGPerCm3' | 'tubeLengthCm' | 'waterZeroDeg' | 'solutionReadingDeg'
      >
    >,
  ) => void
  onAddUserRow: () => void
  onDeleteRow: (id: string) => void
  onResetAll: () => void
  onExportSuccess?: () => void
}

export function PolarimeterObservations({
  observations,
  analysis,
  solutionLabel,
  referenceS,
  onUpdateRow,
  onAddUserRow,
  onDeleteRow,
  onResetAll,
  onExportSuccess,
}: PolarimeterObservationsProps) {
  const rowById = new Map(analysis.rows.map((r) => [r.id, r]))
  const sorted = [...observations].sort((a, b) => a.concentrationGPerCm3 - b.concentrationGPerCm3)

  const handleExportCsv = () => {
    downloadCsvFile<PolarimeterObservation>({
      filename: 'manuu-polarimeter-specific-rotation.csv',
      metadataLines: [
        'LabX — MANUU Virtual Physics Lab (PHY-106)',
        `Experiment: Specific Rotation using Laurent Half-Shade Polarimeter (${solutionLabel})`,
        `Formula: S = theta / (l * c) [deg * dm^-1 * (g/cm^3)^-1]`,
        `Reference model S = ${referenceS.toFixed(1)} deg dm^-1 (g/cm^3)^-1`,
        analysis.regression
          ? `OLS Result: S = ${analysis.regression.specificRotation.toFixed(2)} +/- ${analysis.regression.uncertainty.toFixed(2)} (R^2 = ${analysis.regression.rSquared.toFixed(5)})`
          : 'OLS Result: Record >= 2 distinct concentrations',
      ],
      columns: [
        { header: 'Trial', accessor: (_r, i) => i + 1 },
        { header: 'Data_Source', accessor: (r) => (r.source === 'user' ? 'User Entered' : 'Simulated') },
        { header: 'Conc_g_per_cm3', accessor: (r) => r.concentrationGPerCm3.toFixed(3) },
        { header: 'Tube_dm', accessor: (r) => (r.tubeLengthCm / 10).toFixed(2) },
        { header: 'Water_Zero_deg', accessor: (r) => r.waterZeroDeg.toFixed(1) },
        { header: 'Solution_Reading_deg', accessor: (r) => r.solutionReadingDeg.toFixed(1) },
        { header: 'Rotation_deg', accessor: (r) => (r.solutionReadingDeg - r.waterZeroDeg).toFixed(1) },
        {
          header: 'Specific_Rotation',
          accessor: (r) => {
            const s = rowById.get(r.id)?.specificRotation
            return s !== null && s !== undefined ? s.toFixed(2) : '—'
          },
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
            {sorted.length} total · {analysis.simulatedCount} simulated · {analysis.userCount} user-entered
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
            onClick={onResetAll}
            disabled={observations.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-rule bg-panel-subtle px-2.5 py-1.5 text-xs font-semibold text-ink-muted transition hover:border-red-300 hover:bg-red-50 hover:text-status-danger disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <section className="rounded-xl border border-rule bg-panel shadow-xs">
        <div className="overflow-x-auto">
          {sorted.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-ink-muted">
              No polarimeter readings recorded yet. Align the half-shade eyepiece or run the 6-point sweep on the Lab Workbench.
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-panel-subtle font-mono text-[11px] font-semibold text-ink-muted">
                  <th className="px-3 py-2.5">Trial</th>
                  <th className="px-3 py-2.5">Source</th>
                  <th className="px-3 py-2.5">c (g/cm³)</th>
                  <th className="px-3 py-2.5">l (dm)</th>
                  <th className="px-3 py-2.5">Water θ₀ (°)</th>
                  <th className="px-3 py-2.5">Soln θ_s (°)</th>
                  <th className="px-3 py-2.5">Rot. θ (°)</th>
                  <th className="px-3 py-2.5">S (°·dm⁻¹·cm³/g)</th>
                  <th className="px-3 py-2.5 text-right">Del</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule font-mono tabular-nums">
                {sorted.map((obs, idx) => {
                  const calc = rowById.get(obs.id)
                  const isUser = obs.source === 'user'
                  const isInvalid = calc?.status === 'invalid'
                  return (
                    <tr key={obs.id} className={`hover:bg-panel-subtle/60 ${isInvalid ? 'bg-red-50/40' : ''}`}>
                      <td className="px-3 py-2 text-ink-soft">{idx + 1}</td>
                      <td className="px-3 py-2 font-sans">
                        <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${isUser ? 'bg-amber-100 text-amber-800' : 'bg-lab-primary-soft text-lab-primary'}`}>
                          {isUser ? 'User Entered' : 'Simulated'}
                        </span>
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableCell
                          value={obs.concentrationGPerCm3}
                          step={0.01}
                          decimals={2}
                          label={`Concentration for trial ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { concentrationGPerCm3: val })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-semibold text-ink focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-ink-muted">{(obs.tubeLengthCm / 10).toFixed(2)}</td>
                      <td className="px-3 py-1.5">
                        <EditableCell
                          value={obs.waterZeroDeg}
                          step={0.1}
                          decimals={1}
                          label={`Water zero reading for trial ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { waterZeroDeg: val })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs text-ink focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableCell
                          value={obs.solutionReadingDeg}
                          step={0.1}
                          decimals={1}
                          label={`Solution reading for trial ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { solutionReadingDeg: val })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-bold text-lab-primary focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-ink">{calc ? calc.rotationDeg.toFixed(1) : '—'}</td>
                      <td className="px-3 py-2">
                        {isInvalid ? (
                          <span className="inline-flex items-center gap-1 font-sans text-[11px] font-semibold text-status-danger">
                            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Invalid
                          </span>
                        ) : calc?.specificRotation !== null && calc?.specificRotation !== undefined ? (
                          <span className="font-semibold text-lab-primary">{calc.specificRotation.toFixed(2)}</span>
                        ) : (
                          <span className="text-ink-soft">Zero ref</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right">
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
    </div>
  )
}
