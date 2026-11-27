import { beforeEach, describe, expect, it } from 'vitest'
import * as d3 from 'd3'
import { AlgorithmSnapshot } from '../../algorithms/types'
import { drawScene } from './sceneDrawer'

const baseSnapshot: AlgorithmSnapshot = {
  l1: [2],
  l2: [5],
  result: [],
  pointers: { l1: 0, l2: 0, result: -1 },
  carryIn: 0,
  carryOut: 0,
  currentDigits: { l1: null, l2: null, sum: null, digit: null },
  nodeStage: 'idle',
  focus: 'none',
  notes: [],
  flows: [],
  stackFrames: [],
  density: 'small',
}

function render(snapshot: AlgorithmSnapshot): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const root = d3.select(svg).append('g')
  drawScene({ root, width: 960, height: 540, snapshot, scene: 'iterative' })
  return svg
}

describe('drawScene teaching states', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('does not display fabricated zero arithmetic before inputs are read', () => {
    const svg = render(baseSnapshot)
    expect(svg.querySelector('.compute-expression')?.textContent).toBe('等待读取输入位，再开始求和')
    expect(svg.querySelector('.carry-box')).toBeNull()
    expect(svg.querySelectorAll('.list-node.active')).toHaveLength(0)
    expect(svg.textContent).not.toContain('0 + 0 + 0 = 0')
  })

  it('shows an input pointer as current only after alignment reaches the input stage', () => {
    const setup = render({ ...baseSnapshot, pointers: { l1: 0, l2: 0, result: -1 } })
    expect(setup.querySelectorAll('.list-node.active')).toHaveLength(0)

    const l1Read = render({ ...baseSnapshot, pointers: { l1: 0, l2: 0, result: -1 }, focus: 'l1' })
    expect(l1Read.querySelectorAll('.list-node.active')).toHaveLength(1)
    expect(l1Read.textContent).toContain('L1 当前位')
    expect(l1Read.textContent).not.toContain('L2 当前位')
  })

  it('dims non-focus input flows while the arithmetic is the active focus', () => {
    const svg = render({
      ...baseSnapshot,
      currentDigits: { l1: 2, l2: 5, sum: 7, digit: 7 },
      focus: 'sum',
      flows: [
        { kind: 'l1_to_sum', label: 'L1', value: '2' },
        { kind: 'l2_to_sum', label: 'L2', value: '5' },
        { kind: 'carry_to_sum', label: '进位', value: '0' },
      ],
    })
    const contextFlow = svg.querySelector('.flow-group--context')
    const focusFlow = svg.querySelector('.flow-group--focus')
    expect(contextFlow).not.toBeNull()
    expect(contextFlow?.querySelector('path')).toHaveAttribute('opacity', '0.22')
    expect(focusFlow).not.toBeNull()
    expect(focusFlow?.querySelector('path')).toHaveAttribute('opacity', '1')
    expect(svg.querySelector('.compute-expression--focus')).toHaveTextContent('2 + 5 + 0 = 7')
  })

  it('shows allocated node before it is linked into the result', () => {
    const svg = render({
      ...baseSnapshot,
      currentDigits: { l1: 2, l2: 5, sum: 7, digit: 7 },
      nodeStage: 'allocated',
      focus: 'none',
    })
    expect(svg.querySelector('.allocated-node-label')?.textContent).toBe('节点 7')
    expect(svg.querySelector('.flow-group')).toBeNull()
    expect(svg.textContent).not.toContain('本位写入结果')
  })

  it('links the completed digit to the result only on the linked node frame', () => {
    const svg = render({
      ...baseSnapshot,
      result: [7],
      pointers: { l1: 0, l2: 0, result: 0 },
      currentDigits: { l1: 2, l2: 5, sum: 7, digit: 7 },
      nodeStage: 'linked',
      focus: 'result',
      flows: [{ kind: 'sum_to_result', label: 'result', value: '7' }],
    })
    expect(svg.querySelector('.flow-label')?.textContent).toBe('本位写入结果：7')
    expect(svg.querySelector('.list-node.active')).not.toBeNull()
  })
})
