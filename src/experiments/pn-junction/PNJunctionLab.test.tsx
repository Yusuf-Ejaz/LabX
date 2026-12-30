import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../../App'
import { SYLLABUS_EXPERIMENTS } from '../../core/registry/experiments'
import { buildCsvContent } from '../../core/utils/csv'

describe('MANUU Virtual Physics Lab — Integration', () => {
  beforeEach(() => {
    localStorage.clear()
    window.location.hash = ''
  })

  it('displays all eight syllabus experiments on the dashboard and launches PN Junction Diode', async () => {
    const user = userEvent.setup()
    render(<App />)

    for (const exp of SYLLABUS_EXPERIMENTS) {
      expect(screen.getByRole('heading', { name: exp.title })).toBeInTheDocument()
    }

    const launchBtn = screen.getByRole('button', { name: /Open PN Junction Diode Lab/i })
    await user.click(launchBtn)

    expect(
      screen.getByRole('heading', { name: 'PN Junction Diode V-I Characteristics' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('voltmeter-readout-value')).toBeInTheDocument()
    expect(screen.getByTestId('ammeter-readout-value')).toBeInTheDocument()
  })

  it('switches between forward (mA) and reverse (µA) bias and updates live instruments', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Open PN Junction Diode Lab/i }))

    expect(screen.getByText(/Milliammeter \(Id\)/i)).toBeInTheDocument()
    const fwdCurrent = Number(screen.getByTestId('ammeter-readout-value').textContent)
    expect(fwdCurrent).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: /Reverse Bias \(µA\)/i }))
    expect(screen.getByText(/Microammeter \(Id\)/i)).toBeInTheDocument()
    const revVoltage = Number(screen.getByTestId('voltmeter-readout-value').textContent)
    expect(revVoltage).toBeLessThan(0)
  })

  it('records readings via deterministic sweep, populates table, calculates parameters, and toggles viva answers', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Open PN Junction Diode Lab/i }))

    // Run deterministic forward sweep
    await user.click(screen.getByRole('button', { name: /Run Deterministic Forward Sweep/i }))

    // Switch to Observation Table
    await user.click(screen.getByRole('tab', { name: /Observation Table/i }))
    expect(screen.getByText(/13 total readings saved/i)).toBeInTheDocument()

    // Switch to Graph & Analysis
    await user.click(screen.getByRole('tab', { name: /Graph & Analysis/i }))
    expect(screen.getByText(/Knee \(Cut-In\) Voltage/i)).toBeInTheDocument()
    expect(screen.getByText(/Ideality Factor, η/i)).toBeInTheDocument()
    expect(screen.getByText(/R² = 1\.000|R² = 0\.999/i)).toBeInTheDocument()

    // Switch to Viva Questions and reveal first answer
    await user.click(screen.getByRole('tab', { name: /Viva Questions/i }))
    const q1 = screen.getByRole('button', { name: /knee \(cut-in\) voltage/i })
    await user.click(q1)
    expect(screen.getByText(/0\.6–0\.7 V for Silicon/i)).toBeInTheDocument()
  })

  it('toggles between Guided and Free modes and enables temperature control in Free mode', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Open PN Junction Diode Lab/i }))

    const tempSlider = screen.getByLabelText('Temperature (T)')
    expect(tempSlider).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /Free Mode/i }))
    expect(tempSlider).not.toBeDisabled()
  })

  it('serializes RFC-4180 CSV with metadata headers and sequential serial numbers', () => {
    const csv = buildCsvContent({
      metadataLines: ['MANUU Virtual Physics Lab', 'Unit: V, mA'],
      columns: [
        { header: 'S.No', accessor: (_r, idx) => idx + 1 },
        { header: 'Note', accessor: (r: { note: string; v: number }) => r.note },
        { header: 'Vd (V)', accessor: (r: { note: string; v: number }) => r.v },
      ],
      rows: [
        { note: 'Sub-knee, Si', v: 0.4 },
        { note: 'Above knee', v: 0.65 },
      ],
    })
    expect(csv).toContain('# MANUU Virtual Physics Lab')
    expect(csv).toContain('S.No,Note,Vd (V)')
    expect(csv).toContain('1,"Sub-knee, Si",0.4')
    expect(csv).toContain('2,Above knee,0.65')
  })
})
