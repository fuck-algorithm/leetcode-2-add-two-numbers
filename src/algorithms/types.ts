export type Language = 'java' | 'python' | 'go' | 'javascript'
export type SolutionId = 'iterative' | 'recursive'
export type StepToken = string

export interface PointerState {
  l1: number
  l2: number
  result: number
}

export interface StackFrameState {
  depth: number
  label: string
  carry: number
  i: number
  j: number
  status: 'enter' | 'compute' | 'return' | 'base'
}

export type FlowKind =
  | 'l1_to_sum'
  | 'l2_to_sum'
  | 'carry_to_sum'
  | 'sum_to_result'
  | 'sum_to_carry'
  | 'recurse_in'
  | 'recurse_out'

export interface FlowEvent {
  kind: FlowKind
  label: string
  value?: string
}

export interface DebugVariable {
  name: string
  value: string
  token: StepToken
  type: 'pointer' | 'number' | 'node' | 'frame'
}

export interface AlgorithmSnapshot {
  l1: number[]
  l2: number[]
  result: number[]
  pointers: PointerState
  carryIn: number
  carryOut: number
  currentDigits: {
    l1: number | null
    l2: number | null
    sum: number | null
    digit: number | null
  }
  nodeStage: 'idle' | 'allocated' | 'linked'
  focus: 'none' | 'l1' | 'l2' | 'inputs' | 'sum' | 'digit' | 'carry' | 'result'
  notes: string[]
  flows: FlowEvent[]
  stackFrames: StackFrameState[]
  density: 'small' | 'medium' | 'large'
}

export interface AlgorithmStep {
  id: number
  token: StepToken
  description: string
  snapshot: AlgorithmSnapshot
  debugVars: DebugVariable[]
  timelineLabel?: string
}

export interface CodeBundle {
  source: string
  lineMap: Record<StepToken, number[]>
}

export interface SolutionDefinition {
  id: SolutionId
  name: string
  description: string
  ideaMarkdown: string
  buildSteps: (l1: number[], l2: number[]) => AlgorithmStep[]
  codeByLanguage: Record<Language, CodeBundle>
  scene: 'iterative' | 'recursive'
}
