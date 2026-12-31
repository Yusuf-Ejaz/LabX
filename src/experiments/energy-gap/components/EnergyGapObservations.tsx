import { AlertCircle, Download, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { downloadCsvFile } from '../../../core/utils/csv'
import type { EnergyGapAnalysisSummary } from '../physics/calculations'
import type { EnergyGapObservation } from '../physics/energyGapModel'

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

interface EnergyGapObservationsProps {
  observations: EnergyGapObservation[]
  analysis: EnergyGapAnalysisSummary
  materialLabel: string
  referenceEgEv: number
  onUpdateRow: (
    id: string,
    patch: Partial<Pick<EnergyGapObservation, 'temperatureC' | 'resistanceOhm'>>,
  ) => void
  onAddUserRow: () => void
  onDeleteRow: (id: string) => void
  onResetAll: () => void
  onExportSuccess?: () => void
}

export function EnergyGapObservations({
  observations,
  analysis,
  materialLabel,
  referenceEgEv,
  onUpdateRow,
  onAddUserRow,
  onDeleteRow,
  onResetAll,
  onExportSuccess,
}: EnergyGapObservationsProps) {
  const rowById = new Map(analysis.rows.map((r) => [r.id, r]))
  const sorted = [...observations].sort((a, b) => a.temperatureC - b.temperatureC)

  const handleExportCsv = () => {
    downloadCsvFile<EnergyGapObservation>({
      filename: 'manuu-semiconductor-energy-gap-observations.csv',
      metadataLines: [
        'MANUU Virtual Physics Lab — B.Tech CS Sem I (PHY-107)',
        `Experiment: Determination of Energy Gap of a Semiconductor (${materialLabel})`,
        `Model Parameter Reference: Eg = ${referenceEgEv.toFixed(2)} eV (idealized intrinsic model)`,
        'Equation: R(T) = R0 * exp[Eg / (2 kB T)] => ln(R) = ln(R0) + (Eg / 2kB)(1/T)',
        'Constants: kB = 1.380649e-23 J/K, 1 eV = 1.602176634e-19 J',
        analysis.regression
          ? `OLS Result: Eg = ${analysis.regression.energyGapEv.toFixed(3)} +/- ${analysis.regression.energyGapUncertaintyEv.toFixed(3)} eV (${analysis.regression.energyGapJ.toExponential(3)} J), R^2 = ${analysis.regression.rSquared.toFixed(5)}`
          : 'OLS Result: Record >= 2 distinct temperatures',
      ],
      columns: [
        { header: 'Trial', accessor: (_r, i) => i + 1 },
        { header: 'Data_Source', accessor: (r) => (r.source === 'user' ? 'User Entered' : 'Simulated') },
        { header: 'Temp_C', accessor: (r) => r.temperatureC.toFixed(1) },
        { header: 'Temp_K', accessor: (r) => (r.temperatureC + 273.15).toFixed(2) },
        { header: 'Resistance_Ohm', accessor: (r) => r.resistanceOhm.toFixed(1) },
        { header: 'Inv_T_per_K', accessor: (r) => rowById.get(r.id)?.invTempK.toExponential(4) ?? 'Invalid' },
        { header: 'ln_R', accessor: (r) => rowById.get(r.id)?.lnR?.toFixed(4) ?? 'Invalid' },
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
            {analysis.invalidCount > 0 ? ` · ${analysis.invalidCount} invalid` : ''}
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
              No semiconductor readings recorded yet. Heat the oil-bath chamber on the Lab Workbench or click{' '}
              <strong>Add Observation</strong> to enter readings manually.
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-panel-subtle font-mono text-[11px] font-semibold text-ink-muted">
                  <th className="px-3 py-2.5">Trial</th>
                  <th className="px-3 py-2.5">Source</th>
                  <th className="px-3 py-2.5">Temp (°C)</th>
                  <th className="px-3 py-2.5">Temp (K)</th>
                  <th className="px-3 py-2.5">Resistance (Ω)</th>
                  <th className="px-3 py-2.5">1/T (K⁻¹)</th>
                  <th className="px-3 py-2.5">ln(R)</th>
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
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isUser ? 'bg-amber-100 text-amber-800' : 'bg-lab-primary-soft text-lab-primary'
                          }`}
                        >
                          {isUser ? 'User Entered' : 'Simulated'}
                        </span>
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableCell
                          value={obs.temperatureC}
                          step={0.5}
                          decimals={1}
                          label={`Temperature in Celsius for trial ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { temperatureC: val })}
                          className="w-20 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-semibold text-ink focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-ink-muted">
                        {calc && Number.isFinite(calc.temperatureK) ? calc.temperatureK.toFixed(2) : '—'}
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableCell
                          value={obs.resistanceOhm}
                          step={1}
                          decimals={1}
                          label={`Resistance in Ohms for trial ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { resistanceOhm: val })}
                          className="w-24 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-bold text-lab-primary focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-ink-muted">
                        {calc && Number.isFinite(calc.invTempK) ? calc.invTempK.toExponential(3) : '—'}
                      </td>
                      <td className="px-3 py-2">
                        {isInvalid ? (
                          <span
                            className="inline-flex items-center gap-1 font-sans text-[11px] font-semibold text-status-danger"
                            title={calc?.validationMessage ?? ''}
                          >
                            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Invalid
                          </span>
                        ) : (
                          <span className="font-semibold text-ink">{calc?.lnR?.toFixed(4)}</span>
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
