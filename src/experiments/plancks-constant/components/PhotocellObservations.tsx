import { AlertCircle, Download, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { downloadCsvFile } from '../../../core/utils/csv'
import type { PhotoelectricAnalysisSummary } from '../physics/calculations'
import { ACCEPTED_PLANCK_JS, ELEMENTARY_CHARGE_C } from '../physics/photoelectricPresets'
import type { PhotoelectricObservation, ObservationSource } from '../physics/photoelectricModel'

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
  step = 0.01,
  decimals = 2,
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

interface PhotocellObservationsProps {
  observations: PhotoelectricObservation[]
  analysis: PhotoelectricAnalysisSummary
  onUpdateRow: (
    id: string,
    patch: Partial<Pick<PhotoelectricObservation, 'frequencyHz' | 'appliedVoltageV' | 'stoppingPotentialV'>>,
  ) => void
  onAddUserRow: () => void
  onDeleteRow: (id: string) => void
  onResetAll: () => void
  onExportSuccess?: () => void
}

export function PhotocellObservations({
  observations,
  analysis,
  onUpdateRow,
  onAddUserRow,
  onDeleteRow,
  onResetAll,
  onExportSuccess,
}: PhotocellObservationsProps) {
  const [filter, setFilter] = useState<'all' | ObservationSource>('all')
  const rowById = new Map(analysis.rows.map((r) => [r.id, r]))

  const sorted = [...observations]
    .filter((o) => filter === 'all' || o.source === filter)
    .sort((a, b) => b.frequencyHz - a.frequencyHz)

  const handleExportCsv = () => {
    downloadCsvFile<PhotoelectricObservation>({
      filename: 'manuu-plancks-constant-photocell-observations.csv',
      metadataLines: [
        "MANUU Virtual Physics Lab — B.Tech CS Sem I (PHY-104)",
        "Experiment: Determination of Planck's Constant using a Photocell",
        `Constants: e = ${ELEMENTARY_CHARGE_C} C, Reference h = ${ACCEPTED_PLANCK_JS} J*s`,
        analysis.regression
          ? `OLS Result: h = ${analysis.regression.planckHJs.toExponential(4)} J*s (Error: ${analysis.regression.percentErrorPct.toFixed(2)}%, phi = ${analysis.regression.extractedWorkFunctionEv.toFixed(3)} eV)`
          : 'OLS Result: Record >= 2 frequencies to compute slope h = e * slope',
      ],
      columns: [
        { header: 'S.No', accessor: (_r, i) => i + 1 },
        { header: 'Data_Source', accessor: (r) => (r.source === 'user' ? 'User Entered' : 'Simulated') },
        { header: 'Colour', accessor: (r) => r.colourLabel },
        { header: 'Frequency_Hz', accessor: (r) => r.frequencyHz.toExponential(4) },
        { header: 'Applied_Voltage_V', accessor: (r) => r.appliedVoltageV.toFixed(2) },
        { header: 'Stopping_Potential_Vs_V', accessor: (r) => r.stoppingPotentialV.toFixed(2) },
        {
          header: 'Calculated_h_SinglePoint_Js',
          accessor: (r) => rowById.get(r.id)?.calculatedHJs?.toExponential(4) ?? 'Invalid',
        },
        { header: 'Assumed_Cathode_phi_eV', accessor: (r) => r.workFunctionEv.toFixed(2) },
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
            {analysis.simulatedCount} simulated · {analysis.userCount} user-entered · Single-point h uses cathode φ; primary result uses OLS slope h = e × slope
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
                active ? 'border-lab-primary bg-lab-primary text-white' : 'border-rule bg-panel text-ink-muted hover:text-ink'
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
              No photocell readings recorded yet. Use the Lab Workbench or click <strong>Add Observation</strong> to enter readings manually.
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-panel-subtle font-mono text-[11px] font-semibold text-ink-muted">
                  <th className="px-3 py-2.5">Source</th>
                  <th className="px-3 py-2.5">Colour</th>
                  <th className="px-3 py-2.5">Frequency (×10¹⁴ Hz)</th>
                  <th className="px-3 py-2.5">Applied Voltage (V)</th>
                  <th className="px-3 py-2.5">Stopping Potential Vs (V)</th>
                  <th className="px-3 py-2.5">Calculated h (J·s)</th>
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
                      <td className="px-3 py-2 font-sans">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isUser ? 'bg-amber-100 text-amber-800' : 'bg-lab-primary-soft text-lab-primary'
                          }`}
                        >
                          {isUser ? 'User Entered' : 'Simulated'}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-sans font-bold text-ink">{obs.colourLabel}</td>
                      <td className="px-3 py-1.5">
                        <EditableCell
                          value={obs.frequencyHz / 1e14}
                          step={0.01}
                          decimals={3}
                          label={`Frequency for ${obs.colourLabel} row ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { frequencyHz: val * 1e14 })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-semibold text-ink focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableCell
                          value={obs.appliedVoltageV}
                          step={0.01}
                          decimals={2}
                          label={`Applied voltage for ${obs.colourLabel} row ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { appliedVoltageV: val })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs text-ink-muted focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableCell
                          value={obs.stoppingPotentialV}
                          step={0.01}
                          decimals={2}
                          label={`Stopping potential Vs for ${obs.colourLabel} row ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { stoppingPotentialV: val })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-bold text-lab-primary focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        {isInvalid ? (
                          <span className="inline-flex items-center gap-1 font-sans text-[11px] font-semibold text-status-danger" title={calc?.validationMessage ?? ''}>
                            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Invalid
                          </span>
                        ) : (
                          <span className="font-bold text-ink">
                            {calc?.calculatedHJs?.toExponential(3)}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRow(obs.id)}
                          aria-label={`Delete ${obs.colourLabel} observation`}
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
