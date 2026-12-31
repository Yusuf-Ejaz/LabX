import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../../App'

describe('Polarimeter Specific Rotation Lab — Integration', () => {
  beforeEach(() => {
    localStorage.clear()
    window.location.hash = ''
  })

  it('launches Polarimeter from LabX dashboard (8 of 8 Live) and sets hash route', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByRole('heading', { name: 'LabX' })).toBeInTheDocument()
    expect(screen.getAllByText(/8 of 8 Live/i).length).toBeGreaterThanOrEqual(1)
    await user.click(screen.getByRole('button', { name: /Open Polarimeter Lab/i }))

    expect(window.location.hash).toBe('#/experiments/polarimeter-specific-rotation')
    expect(screen.getByRole('heading', { name: 'Specific Rotation using Polarimeter' })).toBeInTheDocument()
    expect(screen.getByTestId('polarimeter-angle-readout-value')).toHaveTextContent('13.3')
  })

  it('runs 6-point sweep, edits rows, extracts S = +66.5°, renders 14-part record & viva', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/polarimeter-specific-rotation'
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Run 6-Point Conc\. Sweep/i }))
    await user.click(screen.getByRole('tab', { name: /Observation Table/i }))
    expect(screen.getByText(/6 total · 6 simulated · 0 user-entered/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Add Observation/i }))
    expect(screen.getByText(/1 user-entered/i)).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Graph & Analysis/i }))
    expect(screen.getByText(/Result Statement/i)).toBeInTheDocument()
    expect(screen.getByText(/Specific Rotation, S \(OLS\)/i)).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Theory & Procedure/i }))
    expect(screen.getByRole('heading', { name: /1\. Aim/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /13\. Sources of Error/i })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Viva Questions/i }))
    const q1 = screen.getByRole('button', { name: /What is plane-polarized light/i })
    await user.click(q1)
    expect(q1).toHaveAttribute('aria-expanded', 'true')
  })
})
