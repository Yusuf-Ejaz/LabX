import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../../App'

describe('Laser Diffraction Grating Lab — Integration', () => {
  beforeEach(() => {
    localStorage.clear()
    window.location.hash = ''
  })

  it('launches Laser Diffraction lab from dashboard and sets hash route', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getAllByText(/5 of 8 Live/i).length).toBeGreaterThanOrEqual(1)
    await user.click(screen.getByRole('button', { name: /Open Laser Diffraction Lab/i }))

    expect(window.location.hash).toBe('#/experiments/laser-diffraction-grating')
    expect(
      screen.getByRole('heading', { name: 'Laser Wavelength using Diffraction Grating' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('diffraction-angle-readout-value')).toHaveTextContent('21.94')
  })

  it('toggles laser ON/OFF and warns on physically impossible diffraction orders', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/laser-diffraction-grating'
    render(<App />)

    // Select impossible order n=3 for 632.8 nm @ 15,000 LPI
    await user.click(screen.getByRole('button', { name: 'n=3' }))
    expect(screen.getByText(/physically impossible/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Record Order n=3/i })).toBeDisabled()

    // Toggle laser OFF
    await user.click(screen.getByRole('button', { name: /Laser Power: ON/i }))
    expect(screen.getByText(/Laser is OFF — Switch laser ON/i)).toBeInTheDocument()
  })

  it('records orders, distinguishes Simulated vs User Entered rows, calculates mean λ, and renders 12-part record & viva', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/laser-diffraction-grating'
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Record All Orders/i }))

    // Check Observation Table
    await user.click(screen.getByRole('tab', { name: /Observation Table/i }))
    expect(screen.getByText(/3 simulated · 0 user-entered/i)).toBeInTheDocument()
    expect(screen.getByText(/n=0 \(undefined\)/i)).toBeInTheDocument()

    // Edit n=1 left displacement inline -> re-tags as User Entered
    const xLInput = screen.getByLabelText('Left displacement xL for trial 2')
    await user.clear(xLInput)
    await user.type(xLInput, '20.2')
    expect(screen.getByText(/2 simulated · 1 user-entered/i)).toBeInTheDocument()

    // Check Graph & Analysis
    await user.click(screen.getByRole('tab', { name: /Graph & Analysis/i }))
    expect(screen.getByRole('heading', { name: /Result Statement/i })).toBeInTheDocument()
    expect(screen.getByText(/Comparison Across Diffraction Orders/i)).toBeInTheDocument()

    // Check 12-part Theory & Record
    await user.click(screen.getByRole('tab', { name: /Theory & Procedure/i }))
    expect(screen.getByRole('heading', { name: '1. Aim' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '8. Sample Calculation' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '11. Sources of Error' })).toBeInTheDocument()

    // Check Viva tab
    await user.click(screen.getByRole('tab', { name: /Viva Questions/i }))
    await user.click(screen.getByRole('button', { name: /What is a plane transmission diffraction grating/i }))
    expect(screen.getByText(/equidistant, parallel opaque lines/i)).toBeInTheDocument()
  })

  it('unlocks custom wavelength and grating density sliders in Free mode', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/laser-diffraction-grating'
    render(<App />)

    expect(screen.queryByLabelText('Custom λ (Free Mode)')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Free Mode/i }))
    expect(screen.getByLabelText('Custom λ (Free Mode)')).toBeInTheDocument()
    expect(screen.getByLabelText('Custom Grating N')).toBeInTheDocument()
  })
})
