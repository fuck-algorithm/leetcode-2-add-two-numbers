import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { VisualizationPanel } from './VisualizationPanel'

describe('VisualizationPanel', () => {
  it('renders interactive panel', () => {
    render(
      <VisualizationPanel
        scene="iterative"
        snapshot={{
          l1: [2, 4, 3],
          l2: [5, 6, 4],
          result: [7],
          pointers: { l1: 0, l2: 0, result: 0 },
          carryIn: 0,
          carryOut: 0,
          currentDigits: { l1: 2, l2: 5, sum: 7, digit: 7 },
          nodeStage: 'linked',
          focus: 'inputs',
          notes: ['测试步骤'],
          flows: [{ kind: 'sum_to_result', label: 'sum -> result', value: '7' }],
          stackFrames: [],
          density: 'small',
        }}
      />
    )

    expect(screen.getByTestId('visualization-panel')).toBeInTheDocument()
    expect(screen.getByText(/交互式画布/)).toBeInTheDocument()
  })
})
