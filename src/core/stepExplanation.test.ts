import { describe, expect, it } from 'vitest'
import { buildIterativeSteps } from '../algorithms/iterative'
import { buildRecursiveSteps } from '../algorithms/recursive'
import { explainStep } from './stepExplanation'

describe('explainStep', () => {
  it.each([
    ['iterative', buildIterativeSteps([2, 4, 3], [5, 6, 4])],
    ['recursive', buildRecursiveSteps([2, 4, 3], [5, 6, 4])],
  ])('%s frames have a meaningful operation and narration', (_solution, steps) => {
    const explanations = steps.map((step, index) => explainStep(step, steps[index + 1]))
    expect(explanations.every(({ operation, narration }) => operation.length > 0 && narration.length > 0)).toBe(true)
    expect(new Set(explanations.map(({ narration }) => narration)).size).toBeGreaterThan(1)
    expect(explanations.slice(1).every(({ narration }, index) => narration !== explanations[index]?.narration)).toBe(true)
    expect(explanations.some(({ narration }) => narration.includes('进位'))).toBe(true)
    expect(explanations.every(({ operation, narration }) => operation.length > 0 && narration.length > 0)).toBe(true)
  })

  it('explains what the next frame will do, including the final frame', () => {
    const steps = buildIterativeSteps([2, 4, 3], [5, 6, 4])
    expect(explainStep(steps[0]!, steps[1]!).nextHint).toContain('尾指针 p')
    expect(explainStep(steps[steps.length - 1]!).nextHint).toContain('演示到此结束')
  })

  it('uses clear fallback copy when narration is requested for an unknown token', () => {
    const step = buildIterativeSteps([2], [3])[0]
    expect(step).toBeDefined()
    if (!step) return
    step.token = 'unknown.operation'
    step.snapshot.notes = []
    expect(explainStep(step).narration).toBe(step.description)
  })
})
