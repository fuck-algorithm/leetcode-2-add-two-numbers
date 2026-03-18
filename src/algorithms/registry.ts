import { iterativeSolution } from './iterative'
import { recursiveSolution } from './recursive'
import { SolutionDefinition, SolutionId } from './types'

export const SOLUTIONS: SolutionDefinition[] = [iterativeSolution, recursiveSolution]

export function getSolutionById(id: SolutionId): SolutionDefinition {
  return SOLUTIONS.find((solution) => solution.id === id) ?? iterativeSolution
}
