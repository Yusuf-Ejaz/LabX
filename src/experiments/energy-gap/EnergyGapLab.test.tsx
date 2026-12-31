import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../../App'

describe('Semiconductor Energy Gap Lab — Integration', () => {
  beforeEach(() => {
    localStorage.clear()
    window.location.hash = ''
  })

  it('launches Energy Gap lab from dashboard (8 of 8 Live) and sets hash route', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getAllByText(/8 of 8 Live/i).length).toBeGreaterThanOrEqual(1)
    await user.click(screen.getByRole('button', { name: /Open Energy Gap \(E₉\) Lab/i }))

    expect(window.location.hash).toBe('#/experiments/semiconductor-energy-gap')
    expect(screen.getByRole('heading', { name: 'Semiconductor Energy Gap' })).toBeInTheDocument()
    expect(screen.getByTestId('eg-temp-readout-value')).toHaveTextContent('30.0')
    expect(screen.getByTestId('eg-voltage-readout-value')).toHaveTextContent('2.00')
    expect(Number(screen.getByTestId('eg-resistance-readout-value').textContent)).toBeGreaterThan(800)
  })

  it('decreases resistance as temperature rises and supports Heat/Cool/Stop and Si switching', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/semiconductor-energy-gap'
    render(<App />)

    const r30 = Number(screen.getByTestId('eg-resistance-readout-value').textContent)
    const slider = screen.getByRole('slider', { name: /Oil-Bath Temperature \(T\)/i })
    fireEvent.change(slider, { target: { value: '100' } })
    const r100 = Number(screen.getByTestId('eg-resistance-readout-value').textContent)
    expect(r100).toBeLessThan(r30)

    await user.click(screen.getByRole('button', { name: /^Heat$/i }))
    expect(screen.getByRole('button', { name: /^Heat$/i })).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: /^Stop$/i }))

    await user.selectOptions(screen.getByRole('combobox', { name: /Semiconductor Sample/i }), 'si')
    expect(screen.getByText(/Silicon \(Intrinsic Model\)/i)).toBeInTheDocument()
  })

  it('runs 30→120 °C sweep, supports editable rows, computes Eg in eV & J, and displays 14-part record & viva', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/semiconductor-energy-gap'
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Run Sweep 30→120 °C/i }))
    await user.click(screen.getByRole('tab', { name: /Observation Table/i }))
    expect(screen.getByText(/10 total · 10 simulated · 0 user-entered/i)).toBeInTheDocument()

    // Add manual row & edit trial 1
    await user.click(screen.getByRole('button', { name: /Add Observation/i }))
    expect(screen.getByText(/1 user-entered/i)).toBeInTheDocument()

    const r1 = screen.getByLabelText('Resistance in Ohms for trial 1')
    await user.clear(r1)
    await user.type(r1, '880')
    await user.tab()
    expect(screen.getByText(/2 user-entered/i)).toBeInTheDocument()

    // Graph & Analysis
    await user.click(screen.getByRole('tab', { name: /Graph & Analysis/i }))
    expect(screen.getByText(/Result Statement/i)).toBeInTheDocument()
    expect(screen.getByText(/Energy Gap, Eg \(eV\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Energy Gap, Eg \(Joules\)/i)).toBeInTheDocument()

    // Free Mode unlocks Eg, R300, V sliders
    await user.click(screen.getByRole('button', { name: /Free Mode/i }))
    await user.click(screen.getByRole('tab', { name: /Lab Workbench/i }))
    expect(screen.getByRole('slider', { name: /Model Energy Gap \(Eg\)/i })).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: /Sample R₃₀₀ \(at 300 K\)/i })).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: /DC Supply Bias \(V\)/i })).toBeInTheDocument()

    // Theory & Viva
    await user.click(screen.getByRole('tab', { name: /Theory & Procedure/i }))
    expect(screen.getByRole('heading', { name: /1\. Aim/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /4\. Energy-Band Diagram/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /13\. Sources of Error/i })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Viva Questions/i }))
    const q1 = screen.getByRole('button', { name: /What is the forbidden energy gap/i })
    await user.click(q1)
    expect(q1).toHaveAttribute('aria-expanded', 'true')
  })
})
