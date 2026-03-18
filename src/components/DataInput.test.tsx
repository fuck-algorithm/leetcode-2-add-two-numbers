import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DataInput } from './DataInput'
import { SOLUTIONS } from '../algorithms/registry'

describe('DataInput', () => {
  it('applies valid input', () => {
    const onApply = vi.fn()
    render(
      <DataInput
        l1={[2, 4, 3]}
        l2={[5, 6, 4]}
        solutions={SOLUTIONS}
        activeSolutionId="iterative"
        onSolutionChange={vi.fn()}
        onApply={onApply}
      />
    )

    fireEvent.change(screen.getByTestId('l1-input'), { target: { value: '1,2,3' } })
    fireEvent.change(screen.getByTestId('l2-input'), { target: { value: '4,5,6' } })
    fireEvent.click(screen.getByTestId('apply-btn'))

    expect(onApply).toHaveBeenCalledWith([1, 2, 3], [4, 5, 6])
  })

  it('shows validation error for invalid data', () => {
    render(
      <DataInput
        l1={[2, 4, 3]}
        l2={[5, 6, 4]}
        solutions={SOLUTIONS}
        activeSolutionId="iterative"
        onSolutionChange={vi.fn()}
        onApply={vi.fn()}
      />
    )

    fireEvent.change(screen.getByTestId('l1-input'), { target: { value: '12' } })
    fireEvent.click(screen.getByTestId('apply-btn'))
    expect(screen.getByText(/不是 0-9 的单个数字/)).toBeInTheDocument()
  })
})
