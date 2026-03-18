import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { iterativeSolution } from '../algorithms/iterative'
import { CodePanel } from './CodePanel'

describe('CodePanel', () => {
  it('highlights active token line', () => {
    render(
      <CodePanel
        solution={iterativeSolution}
        language="java"
        onLanguageChange={vi.fn()}
        activeToken="loop.compute"
        debugVars={[{ name: 'sum', value: '7', token: 'loop.compute', type: 'number' }]}
      />
    )

    const line = screen.getByTestId('code-line-8')
    expect(line).toHaveClass('active')
    expect(screen.getByText(/sum: 7/)).toBeInTheDocument()
  })
})
