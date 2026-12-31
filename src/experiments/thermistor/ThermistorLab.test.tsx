import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../../App'

describe('Thermistor Characteristics Lab — Integration', () => {
  beforeEach(() => {
    localStorage.clear()
    window.location.hash = ''
  })

  it('launches Thermistor lab from dashboard (8 of 8 Live) and sets hash route', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getAllByText(/8 of 8 Live/i).length).toBeGreaterThanOrEqual(1)
    await user.click(screen.getByRole('button', { name: /Open Thermistor Lab/i }))

    expect(window.location.hash).toBe('#/experiments/thermistor-characteristics')
    expect(screen.getByRole('heading', { name: 'Thermistor Characteristics' })).toBeInTheDocument()
    expect(screen.getByTestId('thermometer-readout-value')).toHaveTextContent('25.0')
    expect(screen.getByTestId('ohmmeter-readout-value')).toHaveTextContent('10000')
  })

  it('decreases resistance as temperature rises and supports Heat/Cool/Stop controls', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/thermistor-characteristics'
    render(<App />)

    const slider = screen.getByRole('slider', { name: /Water-Bath Temperature \(T\)/i })
    fireEvent.change(slider, { target: { value: '65' } })

    expect(screen.getByTestId('thermometer-readout-value')).toHaveTextContent('65.0')
    const rAt65 = Number(screen.getByTestId('ohmmeter-readout-value').textContent)
    expect(rAt65).toBeLessThan(2500)
    expect(rAt65).toBeGreaterThan(1800)

    await user.click(screen.getByRole('button', { name: /^Heat$/i }))
    expect(screen.getByRole('button', { name: /^Heat$/i })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: /^Stop$/i }))
    expect(screen.getByRole('button', { name: /^Stop$/i })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: /^Cool$/i }))
    expect(screen.getByRole('button', { name: /^Cool$/i })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: /^Stop$/i }))
  })

  it('records heating and cooling sweeps, supports manual edits, and computes beta and R0', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/thermistor-characteristics'
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Heat 25→85°C/i }))
    await user.click(screen.getByRole('button', { name: /Cool 85→25°C/i }))

    await user.click(screen.getByRole('tab', { name: /Observation Table/i }))
    expect(screen.getByText(/7 heating · 7 cooling · 14 simulated · 0 user-entered/i)).toBeInTheDocument()

    // Add a manual User Entered observation
    await user.click(screen.getByRole('button', { name: /Add Observation/i }))
    expect(screen.getByText(/1 user-entered/i)).toBeInTheDocument()

    // Edit the first resistance cell and verify source flips to User Entered
    const r1Input = screen.getByLabelText('Resistance in Ohms for trial 1')
    await user.clear(r1Input)
    await user.type(r1Input, '9950')
    await user.tab()
    expect(screen.getByText(/2 user-entered/i)).toBeInTheDocument()

    // Check Graph & Analysis
    await user.click(screen.getByRole('tab', { name: /Graph & Analysis/i }))
    expect(screen.getByText(/Result Statement/i)).toBeInTheDocument()
    expect(screen.getByText(/Material Constant, β \(OLS Slope\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Extracted Reference R₀ \(25 °C\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Temp\. Coefficient α \(at 25 °C\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Heating Cycle β/i)).toBeInTheDocument()
    expect(screen.getByText(/Cooling Cycle β/i)).toBeInTheDocument()
  })

  it('unlocks R0 and beta sliders in Free mode and renders 14-part record and Viva', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/thermistor-characteristics'
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Free Mode/i }))
    expect(screen.getByRole('slider', { name: /Reference R₀ \(at 25 °C\)/i })).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: /Material Constant \(β\)/i })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Theory & Procedure/i }))
    expect(screen.getByRole('heading', { name: /1\. Aim/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /3\. Theory & 4\. NTC vs PTC Thermistors/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /13\. Sources of Error/i })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Viva Questions/i }))
    const q1 = screen.getByRole('button', { name: /What is a thermistor\?/i })
    await user.click(q1)
    expect(q1).toHaveAttribute('aria-expanded', 'true')
  })
})
