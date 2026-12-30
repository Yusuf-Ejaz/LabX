import { Download, Trash2 } from 'lucide-react'
import { downloadCsvFile } from '../../../core/utils/csv'
import type { ObservationPoint } from '../physics/diodeModel'
import type { BiasMode, DiodeParameters } from '../physics/diodePresets'

interface DiodeObservationsProps {
  observations: ObservationPoint[]
  diode: DiodeParameters
  onDelete: (id: string) => void
  onClearBias: (bias: BiasMode) => void
  onExportSuccess?: () => void
}

export function DiodeObservations({
  observations,
  diode,
  onDelete,
  onClearBias,
  onExportSuccess,
}: DiodeObservationsProps) {
  const fwd = observations
    .filter((o) => o.bias === 'forward')
    .sort((a, b) => a.diodeSymbol.localeCompare(b.diodeSymbol) || a.supplyMagnitudeV - b.supplyMagnitudeV)
  const rev = observations
    .filter((o) => o.bias === 'reverse')
    .sort((a, b) => a.diodeSymbol.localeCompare(b.diodeSymbol) || a.supplyMagnitudeV - b.supplyMagnitudeV)

  const handleExportCsv = () => {
    downloadCsvFile<ObservationPoint>({
      filename: `manuu-pn-junction-${diode.id}-observations.csv`,
      metadataLines: [
        'MANUU Virtual Physics Lab — B.Tech CS Sem I (PHY-103)',
        'Experiment: PN Junction Diode V-I Characteristics',
        'Model: Shockley equation + bulk resistance rb + surface leakage R_leak (deterministic, zero random noise)',
        `Active Diode Preset: ${diode.name} (${diode.partExample}), Is0=${diode.is0Amps.toExponential(2)} A, eta=${diode.idealityFactor}, Eg=${diode.bandgapEv} eV`,
        'Meter Resolution: Forward (0.01 V, 0.01 mA) | Reverse (0.1 V, 0.1 uA)',
      ],
      columns: [
        { header: 'S.No', accessor: (_r, idx) => idx + 1 },
        { header: 'Bias', accessor: (r) => r.bias },
        { header: 'Diode', accessor: (r) => r.diodeSymbol },
        { header: 'Supply_Vs (V)', accessor: (r) => (r.bias === 'forward' ? r.supplyMagnitudeV : -r.supplyMagnitudeV).toFixed(2) },
        { header: 'Series_Rs (Ohm)', accessor: (r) => r.seriesResistanceOhm },
        { header: 'Temp (C)', accessor: (r) => r.temperatureC.toFixed(1) },
        { header: 'Diode_Voltage_Vd_Meter (V)', accessor: (r) => r.diodeVoltageV },
        { header: 'Diode_Current_Meter', accessor: (r) => r.currentDisplay },
        { header: 'Current_Unit', accessor: (r) => r.currentUnit },
        { header: 'Vd_Exact (V)', accessor: (r) => r.diodeVoltageExactV.toFixed(6) },
        { header: 'Id_Exact (A)', accessor: (r) => r.currentExactA.toExponential(6) },
      ],
      rows: [...fwd, ...rev].map((row) => row),
    })
    onExportSuccess?.()
  }

  const renderTable = (title: string, bias: BiasMode, rows: ObservationPoint[], unit: 'mA' | 'µA') => (
    <section className="rounded-xl border border-rule bg-panel shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-ink">{title}</h3>
          <p className="text-xs text-ink-muted">
            {bias === 'forward'
              ? 'Resolution: Vd ±0.01 V · Id ±0.01 mA'
              : 'Resolution: Vd ±0.1 V · Ir ±0.1 µA'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onClearBias(bias)}
          disabled={rows.length === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-rule bg-panel-subtle px-2.5 py-1 text-xs font-semibold text-ink-muted transition hover:border-red-300 hover:bg-red-50 hover:text-status-danger disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Clear {bias === 'forward' ? 'Forward' : 'Reverse'}
        </button>
      </div>

      <div className="overflow-x-auto">
        {rows.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-ink-muted">
            No {bias} bias readings recorded yet. Use the Lab Workbench to adjust supply voltage and click{' '}
            <strong>Record Reading to Table</strong> (or run a deterministic sweep).
          </p>
        ) : (
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-rule bg-panel-subtle font-mono text-[11px] font-semibold text-ink-muted">
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">Diode</th>
                <th className="px-3 py-2.5">Vₛ (V)</th>
                <th className="px-3 py-2.5">Rₛ (Ω)</th>
                <th className="px-3 py-2.5">T (°C)</th>
                <th className="px-3 py-2.5">Vᵈ (V)</th>
                <th className="px-3 py-2.5">I ({unit})</th>
                <th className="px-3 py-2.5">R = V/I</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule font-mono tabular-nums">
              {rows.map((row, idx) => {
                const absI = Math.abs(row.currentExactA)
                const staticR =
                  absI > 1e-12
                    ? bias === 'forward'
                      ? `${(Math.abs(row.diodeVoltageExactV) / absI).toFixed(1)} Ω`
                      : `${(Math.abs(row.diodeVoltageExactV) / absI / 1e6).toFixed(2)} MΩ`
                    : '—'
                return (
                  <tr key={row.id} className="hover:bg-panel-subtle/70">
                    <td className="px-3 py-2 text-ink-soft">{idx + 1}</td>
                    <td className="px-3 py-2 font-semibold text-lab-primary">{row.diodeSymbol}</td>
                    <td className="px-3 py-2">
                      {(bias === 'forward' ? row.supplyMagnitudeV : -row.supplyMagnitudeV).toFixed(
                        bias === 'forward' ? 2 : 1,
                      )}
                    </td>
                    <td className="px-3 py-2">{row.seriesResistanceOhm}</td>
                    <td className="px-3 py-2">{row.temperatureC.toFixed(0)}</td>
                    <td className="px-3 py-2 font-semibold text-ink">
                      {row.diodeVoltageV.toFixed(bias === 'forward' ? 2 : 1)}
                    </td>
                    <td className="px-3 py-2 font-semibold text-ink">
                      {row.currentDisplay.toFixed(bias === 'forward' ? 2 : 1)}
                    </td>
                    <td className="px-3 py-2 text-ink-muted">{staticR}</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => onDelete(row.id)}
                        aria-label={`Delete reading ${idx + 1}`}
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
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rule bg-panel px-4 py-3 shadow-xs">
        <div>
          <h2 className="text-sm font-bold text-ink">Recorded Observation Log</h2>
          <p className="text-xs text-ink-muted">
            {observations.length} total readings saved locally in your browser ·{' '}
            {fwd.length} forward, {rev.length} reverse
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={observations.length === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-lab-primary px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-lab-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV
        </button>
      </div>

      {renderTable('Table 1: Forward Bias Observations', 'forward', fwd, 'mA')}
      {renderTable('Table 2: Reverse Bias Observations', 'reverse', rev, 'µA')}
    </div>
  )
}
