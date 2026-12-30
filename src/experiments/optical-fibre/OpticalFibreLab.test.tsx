import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../../App'

describe('Optical Fibre Numerical Aperture Lab — Integration', () => {
  beforeEach(() => {
    localStorage.clear()
    window.location.hash = ''
  })

  it('launches Optical Fibre NA from dashboard and updates hash route', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getAllByText(/3 of 8 Live/i).length).toBeGreaterThanOrEqual(1)
    await user.click(screen.getByRole('button', { name: /Open Optical Fibre NA Lab/i }))

    expect(window.location.hash).toBe('#/experiments/optical-fibre-na')
    expect(screen.getByRole('heading', { name: 'Optical Fibre Numerical Aperture' })).toBeInTheDocument()
    expect(screen.getByTestId('na-readout-value')).toHaveTextContent('0.510')
    expect(screen.getByTestId('acceptance-angle-readout-value')).toHaveTextContent('30.7')
  })

  it('switches between TIR guided and leaky ray states when adjusting launch angle', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/optical-fibre-na'
    render(<App />)

    expect(screen.getByText('TIR GUIDED')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Next guided step/i }))
    await user.click(screen.getByRole('button', { name: /Test Leaky Ray/i }))
    expect(screen.getByText('LEAKY RAY')).toBeInTheDocument()
    expect(screen.getByText(/ray leaks!/i)).toBeInTheDocument()
  })

  it('distinguishes Simulated vs User Entered rows, computes NA result, and supports inline editing', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/optical-fibre-na'
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Run Simulated Sweep/i }))

    await user.click(screen.getByRole('tab', { name: /Observation Table/i }))
    expect(screen.getByText(/8 simulated · 0 user-entered/i)).toBeInTheDocument()

    // Add an explicit user measurement row
    await user.click(screen.getByRole('button', { name: /Add User Measurement/i }))
    expect(screen.getByText(/8 simulated · 1 user-entered/i)).toBeInTheDocument()

    // Editing a simulated cell promotes it to User Entered
    const spotInput = screen.getByLabelText('Spot diameter D for row 1')
    await user.clear(spotInput)
    await user.type(spotInput, '18.5')
    expect(screen.getByText(/7 simulated · 2 user-entered/i)).toBeInTheDocument()

    // Verify Graph & Analysis results
    await user.click(screen.getByRole('tab', { name: /Graph & Analysis/i }))
    expect(screen.getByRole('heading', { name: /Result Statement/i })).toBeInTheDocument()
    expect(screen.getByText(/Theoretical NA \(Refractive Indices\)/i)).toBeInTheDocument()

    // Switch graph mode to NA vs n2
    await user.click(screen.getByRole('button', { name: /NA vs n₂/i }))
    expect(screen.getByText(/Theory Curve: NA = √\(n₁² − n₂²\)/i)).toBeInTheDocument()

    // Check Viva tab
    await user.click(screen.getByRole('tab', { name: /Viva Questions/i }))
    await user.click(screen.getByRole('button', { name: /What is Numerical Aperture/i }))
    expect(screen.getByText(/light-gathering capability/i)).toBeInTheDocument()
  })

  it('unlocks core and cladding refractive index sliders in Free mode', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/optical-fibre-na'
    render(<App />)

    expect(screen.getByLabelText('Core Index (n₁)')).toBeDisabled()
    expect(screen.getByLabelText('Cladding Index (n₂)')).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /Free Mode/i }))
    expect(screen.getByLabelText('Core Index (n₁)')).not.toBeDisabled()
    expect(screen.getByLabelText('Cladding Index (n₂)')).not.toBeDisabled()
  })
})
