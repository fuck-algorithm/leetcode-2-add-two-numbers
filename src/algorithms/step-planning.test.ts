import { describe, expect, it } from 'vitest'
import { buildIterativeSteps, iterativeSolution } from './iterative'
import { buildRecursiveSteps, recursiveSolution } from './recursive'

const input = { l1: [2, 4, 3], l2: [5, 6, 4] }

describe('algorithm step planning', () => {
  it('splits each iterative digit calculation into understandable stages', () => {
    const steps = buildIterativeSteps(input.l1, input.l2)
    const tokens = steps.map((step) => step.token)
    expect(tokens).toContain('loop.splitDigit')
    expect(tokens.filter((token) => token === 'loop.alignDigits')).toHaveLength(3)
    expect(steps.slice(0, 3).every((step) => step.snapshot.focus === 'none')).toBe(true)
    expect(steps.find((step) => step.token === 'loop.alignDigits')?.snapshot.focus).toBe('inputs')
    expect(steps.find((step) => step.token === 'loop.compute')?.snapshot.focus).toBe('sum')
    expect(steps.find((step) => step.token === 'loop.splitDigit')?.snapshot.focus).toBe('digit')
    expect(steps.find((step) => step.token === 'loop.splitCarry')?.snapshot.focus).toBe('carry')
    expect(steps.find((step) => step.token === 'loop.createNode')?.snapshot.focus).toBe('result')
    expect(tokens.filter((token) => token === 'loop.compute')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'loop.allocateNode')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'loop.splitDigit')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'loop.splitCarry')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'loop.createNode')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'loop.updateCarry')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'loop.moveResult')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'loop.moveL1')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'loop.moveL2')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'loop.check')).toHaveLength(4)
    expect(steps[steps.length - 1]?.snapshot.result).toEqual([7, 0, 8])
  })

  it('splits recursive sum, digit creation, and carry propagation', () => {
    const steps = buildRecursiveSteps(input.l1, input.l2)
    const tokens = steps.map((step) => step.token)
    expect(tokens.filter((token) => token === 'compute.sum')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'split.digit')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'split.carry')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'node.allocate')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'node.create')).toHaveLength(3)
    expect(tokens.filter((token) => token === 'entry.call')).toHaveLength(4)
    expect(tokens.filter((token) => token === 'base.check')).toHaveLength(4)
    expect(tokens.filter((token) => token === 'recurse.return')).toHaveLength(3)
    expect(steps[steps.length - 1]?.snapshot.result).toEqual([7, 0, 8])
  })

  it('maps each frame to valid code lines in all four languages', () => {
    for (const [solution, solutionSteps] of [
      [iterativeSolution, buildIterativeSteps(input.l1, input.l2)],
      [recursiveSolution, buildRecursiveSteps(input.l1, input.l2)],
    ] as const) {
      for (const language of ['java', 'python', 'go', 'javascript'] as const) {
        const lineCount = solution.codeByLanguage[language].source.split('\n').length
        for (const step of solutionSteps) {
          expect(solution.codeByLanguage[language].lineMap[step.token]?.every((line) => line >= 1 && line <= lineCount)).toBe(true)
        }
      }
      expect(new Set(solutionSteps.map((step) => step.id)).size).toBe(solutionSteps.length)
      for (const step of solutionSteps) {
        expect(step.token).not.toBe('')
        expect(step.snapshot).toBeDefined()
        expect(step.debugVars.length).toBeGreaterThan(0)
      }
    }
  })
})
