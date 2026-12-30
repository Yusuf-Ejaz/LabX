import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from '../../App'

describe("Newton's Rings Lab — Integration", () => {
  beforeEach(() => {
    localStorage.clear()
    window.location.hash = ''
  })

  it("launches Newton's Rings from dashboard and updates hash route", async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getAllByText(/3 of 8 Live/i).length).toBeGreaterThanOrEqual(1)
    await user.click(screen.getByRole('button', { name: /Open Newton's Rings Lab/i }))

    expect(window.location.hash).toBe('#/experiments/newtons-rings')
    expect(screen.getByRole('heading', { name: "Newton's Rings" })).toBeInTheDocument()
    expect(screen.getByTestId('microscope-total-reading')).toHaveTextContent('10.00 mm')
  })

  it('loads directly via hash route and captures left/right edge readings to record a ring diameter', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/newtons-rings'
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Align Left \(xL\)/i }))
    await user.click(screen.getByRole('button', { name: /Capture Left \(xL\)/i }))

    await user.click(screen.getByRole('button', { name: /Align Right \(xR\)/i }))
    await user.click(screen.getByRole('button', { name: /Capture Right \(xR\)/i }))

    const recordBtn = screen.getByRole('button', { name: /Record Ring n=6/i })
    expect(recordBtn).not.toBeDisabled()
    await user.click(recordBtn)

    await user.click(screen.getByRole('tab', { name: /Observation Table/i }))
    expect(screen.getByText(/1 dark ring reading/i)).toBeInTheDocument()
  })

  it('measures standard rings, supports inline table editing, computes OLS radius R, and reveals viva answers', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/newtons-rings'
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Measure Standard Rings/i }))

    // Check Graph & Analysis results
    await user.click(screen.getByRole('tab', { name: /Graph & Analysis/i }))
    expect(screen.getByRole('heading', { name: /Result Statement/i })).toBeInTheDocument()
    expect(screen.getByText(/Difference Method Cross-Check/i)).toBeInTheDocument()

    // Check Observation Table is editable
    await user.click(screen.getByRole('tab', { name: /Observation Table/i }))
    expect(screen.getByText(/8 dark ring readings/i)).toBeInTheDocument()
    const xLInput = screen.getByLabelText('Left scale reading xL for ring 2')
    await user.clear(xLInput)
    await user.type(xLInput, '8.80')
    expect(xLInput).toHaveValue(8.8)

    // Check Viva tab
    await user.click(screen.getByRole('tab', { name: /Viva Questions/i }))
    await user.click(screen.getByRole('button', { name: /Why is the central spot dark/i }))
    expect(screen.getByText(/π phase change/i)).toBeInTheDocument()
  })

  it('exposes reference zero scale x0 control in Free mode', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/experiments/newtons-rings'
    render(<App />)

    expect(screen.queryByLabelText('Reference Zero Scale (x₀)')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Free Mode/i }))
    expect(screen.getByLabelText('Reference Zero Scale (x₀)')).toBeInTheDocument()
  })
})
