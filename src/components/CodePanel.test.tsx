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
    expect(screen.getByText('sum')).toBeInTheDocument()
    expect(screen.getByLabelText('此步骤变量')).toHaveTextContent('7')
    expect(screen.getByLabelText('此步骤变量')).toHaveClass('line-vars')
    expect(screen.getByTestId('code-panel')).toHaveTextContent('JAVA')
    expect(screen.getByTestId('code-panel')).toHaveTextContent('PYTHON')
  })

  it('preserves the source indentation on highlighted code lines', () => {
    render(
      <CodePanel
        solution={iterativeSolution}
        language="java"
        onLanguageChange={vi.fn()}
        activeToken="init.pointer"
        debugVars={[]}
      />
    )

    expect(screen.getByTestId('code-line-1').querySelector('code')).toHaveTextContent(/^public/)
    expect(screen.getByTestId('code-line-2').querySelector('code')?.firstChild?.textContent).toBe(' '.repeat(4))
    expect(screen.getByTestId('code-line-8').querySelector('code')?.firstChild?.textContent).toBe(' '.repeat(8))
  })
})
