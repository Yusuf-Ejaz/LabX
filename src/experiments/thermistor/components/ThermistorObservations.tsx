import { AlertCircle, Download, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { downloadCsvFile } from '../../../core/utils/csv'
import type { ThermistorAnalysisSummary } from '../physics/calculations'
import type { ThermalPhase, ThermistorObservation } from '../physics/thermistorModel'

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

interface ThermistorObservationsProps {
  observations: ThermistorObservation[]
  analysis: ThermistorAnalysisSummary
  r0Ohm: number
  betaKelvin: number
  onUpdateRow: (
    id: string,
    patch: Partial<Pick<ThermistorObservation, 'temperatureC' | 'resistanceOhm' | 'phase'>>,
  ) => void
  onAddUserRow: () => void
  onDeleteRow: (id: string) => void
  onResetAll: () => void
  onExportSuccess?: () => void
}

export function ThermistorObservations({
  observations,
  analysis,
  r0Ohm,
  betaKelvin,
  onUpdateRow,
  onAddUserRow,
  onDeleteRow,
  onResetAll,
  onExportSuccess,
}: ThermistorObservationsProps) {
  const [phaseFilter, setPhaseFilter] = useState<'all' | ThermalPhase>('all')
  const rowById = new Map(analysis.rows.map((r) => [r.id, r]))

  const sorted = [...observations]
    .filter((o) => phaseFilter === 'all' || o.phase === phaseFilter)
    .sort((a, b) => a.temperatureC - b.temperatureC)

  const handleExportCsv = () => {
    downloadCsvFile<ThermistorObservation>({
      filename: 'manuu-thermistor-characteristics-observations.csv',
      metadataLines: [
        'MANUU Virtual Physics Lab — B.Tech CS Sem I (PHY-105)',
        'Experiment: NTC Thermistor Characteristics',
        `Model Parameters: R0=${r0Ohm} Ohm at 25.0 C (298.15 K), nominal beta=${betaKelvin} K`,
        'Equation: R(T) = R0 * exp[beta * (1/T - 1/T0)] (T in Kelvin)',
        analysis.regression
          ? `OLS Result: beta = ${analysis.regression.betaKelvin.toFixed(1)} +/- ${analysis.regression.combinedBetaUncertaintyK.toFixed(1)} K (R^2 = ${analysis.regression.rSquared.toFixed(5)})`
          : 'OLS Result: Record >= 2 distinct temperatures',
      ],
      columns: [
        { header: 'Trial', accessor: (_r, i) => i + 1 },
        { header: 'Data_Source', accessor: (r) => (r.source === 'user' ? 'User Entered' : 'Simulated') },
        { header: 'Phase', accessor: (r) => r.phase },
        { header: 'Temp_C', accessor: (r) => r.temperatureC.toFixed(1) },
        { header: 'Temp_K', accessor: (r) => (r.temperatureC + 273.15).toFixed(2) },
        { header: 'Resistance_Ohm', accessor: (r) => r.resistanceOhm.toFixed(0) },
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
            {analysis.heatingCount} heating · {analysis.coolingCount} cooling · {analysis.simulatedCount} simulated · {analysis.userCount} user-entered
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

      {/* Phase Filter */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter observations by heating or cooling">
        {(['all', 'heating', 'cooling'] as const).map((key) => {
          const active = phaseFilter === key
          const label =
            key === 'all'
              ? `All (${observations.length})`
              : key === 'heating'
                ? `Heating (${analysis.heatingCount})`
                : `Cooling (${analysis.coolingCount})`
          return (
            <button
              key={key}
              type="button"
              onClick={() => setPhaseFilter(key)}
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
              No thermistor readings recorded yet. Use the Lab Workbench to heat/cool the water bath or click <strong>Add Observation</strong> to enter readings manually.
            </p>
          ) : (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-panel-subtle font-mono text-[11px] font-semibold text-ink-muted">
                  <th className="px-3 py-2.5">Trial</th>
                  <th className="px-3 py-2.5">Source</th>
                  <th className="px-3 py-2.5">Phase</th>
                  <th className="px-3 py-2.5">Temp (°C)</th>
                  <th className="px-3 py-2.5">Temp (K)</th>
                  <th className="px-3 py-2.5">Resistance (Ω)</th>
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
                        <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${isUser ? 'bg-amber-100 text-amber-800' : 'bg-lab-primary-soft text-lab-primary'}`}>
                          {isUser ? 'User Entered' : 'Simulated'}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-sans">
                        <button
                          type="button"
                          onClick={() => onUpdateRow(obs.id, { phase: obs.phase === 'heating' ? 'cooling' : 'heating' })}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${obs.phase === 'heating' ? 'bg-orange-100 text-orange-800' : 'bg-sky-100 text-sky-800'}`}
                        >
                          {obs.phase === 'heating' ? 'Heating' : 'Cooling'}
                        </button>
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
                        {calc ? calc.temperatureK.toFixed(2) : '—'}
                      </td>
                      <td className="px-3 py-1.5">
                        <EditableCell
                          value={obs.resistanceOhm}
                          step={1}
                          decimals={0}
                          label={`Resistance in Ohms for trial ${idx + 1}`}
                          onCommit={(val) => onUpdateRow(obs.id, { resistanceOhm: val })}
                          className="w-24 rounded border border-rule bg-panel px-1.5 py-1 text-xs font-bold text-lab-primary focus:border-lab-primary focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        {isInvalid ? (
                          <span className="inline-flex items-center gap-1 font-sans text-[11px] font-semibold text-status-danger" title={calc?.validationMessage ?? ''}>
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
