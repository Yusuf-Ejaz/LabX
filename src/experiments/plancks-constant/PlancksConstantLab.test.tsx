import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../../App'

describe("Planck's Constant Photocell Lab — Integration", () => {
  beforeEach(() => {
    localStorage.clear()
    window.location.hash = ''
  })

  it("launches Planck's Constant lab from dashboard and sets hash route", async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getAllByText(/5 of 8 Live/i).length).toBeGreaterThanOrEqual(1)
    await user.click(screen.getByRole('button', { name: /Open Planck's Constant Lab/i }))

    expect(window.location.hash).toBe('#/experiments/plancks-constant')
    expect(
      screen.getByRole('heading', { name: "Planck's Constant using Photocell" }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('photocell-voltmeter-readout-value')).toHaveTextContent('0.5')
    expect(Number(screen.getByTestId('photocell-microammeter-readout-value').textContent)).toBeGreaterThan(0)
  })

  it('drops photocurrent to 0.00 µA at stopping potential and shows threshold cutoff in Free mode', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/plancks-constant'
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Set to Stopping Potential/i }))
    expect(screen.getByTestId('photocell-microammeter-readout-value')).toHaveTextContent('0.00')
    expect(screen.getByText(/STOPPED \(I = 0\)/i)).toBeInTheDocument()

    // Switch to Free mode & select Sodium cathode (2.36 eV) -> Red (4.68e14 Hz) falls below threshold
    await user.click(screen.getByRole('button', { name: /Free Mode/i }))
    await user.selectOptions(screen.getByLabelText(/Photocathode Material/i), 'sodium')
    await user.click(screen.getByRole('button', { name: /^Red\b/i }))
    expect(screen.getByText('BELOW THRESHOLD')).toBeInTheDocument()
    expect(screen.getByTestId('photocell-microammeter-readout-value')).toHaveTextContent('0.00')
  })

  it('records all 4 colours, supports table edits, calculates experimental h and % error, and renders 13-part record & viva', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/plancks-constant'
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Record All 4 Colours/i }))

    // Check Observation Table
    await user.click(screen.getByRole('tab', { name: /Observation Table/i }))
    expect(screen.getByText(/4 simulated · 0 user-entered/i)).toBeInTheDocument()

    // Edit Blue stopping potential -> marks as User Entered
    const vsInput = screen.getByLabelText('Stopping potential Vs for Blue row 1')
    await user.clear(vsInput)
    await user.type(vsInput, '1.42')
    expect(screen.getByText(/3 simulated · 1 user-entered/i)).toBeInTheDocument()

    // Check Graph & Analysis
    await user.click(screen.getByRole('tab', { name: /Graph & Analysis/i }))
    expect(screen.getByRole('heading', { name: /Result Statement/i })).toBeInTheDocument()
    expect(screen.getByText('Percentage Error')).toBeInTheDocument()

    // Check 13-part Theory & Procedure record
    await user.click(screen.getByRole('tab', { name: /Theory & Procedure/i }))
    expect(screen.getByRole('heading', { name: '1. Aim' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '9. Graph (Vs vs ν)' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '12. Sources of Error' })).toBeInTheDocument()

    // Check Viva tab
    await user.click(screen.getByRole('tab', { name: /Viva Questions/i }))
    await user.click(screen.getByRole('button', { name: /What is the photoelectric effect/i }))
    expect(screen.getByText(/emission of electrons/i)).toBeInTheDocument()
  })
})
