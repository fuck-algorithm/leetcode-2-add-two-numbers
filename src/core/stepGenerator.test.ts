import { describe, expect, it } from 'vitest'
import { buildIterativeSteps } from '../algorithms/iterative'

describe('buildIterativeSteps', () => {
  it('handles long carry chain', () => {
    const steps = buildIterativeSteps([9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9])
    const last = steps[steps.length - 1]
    expect(last?.snapshot.result).toEqual([8, 9, 9, 9, 0, 0, 0, 1])
  })
})
