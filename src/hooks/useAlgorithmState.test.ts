import { describe, expect, it } from 'vitest'
import { buildIterativeSteps } from '../algorithms/iterative'
import { buildRecursiveSteps } from '../algorithms/recursive'

describe('Algorithm step builders', () => {
  it('iterative returns expected sample result', () => {
    const steps = buildIterativeSteps([2, 4, 3], [5, 6, 4])
    const last = steps[steps.length - 1]
    expect(last?.snapshot.result).toEqual([7, 0, 8])
  })

  it('recursive returns expected sample result', () => {
    const steps = buildRecursiveSteps([2, 4, 3], [5, 6, 4])
    const last = steps[steps.length - 1]
    expect(last?.snapshot.result).toEqual([7, 0, 8])
  })
})
