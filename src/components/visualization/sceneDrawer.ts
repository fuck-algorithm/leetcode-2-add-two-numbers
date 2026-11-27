import * as d3 from 'd3'
import { AlgorithmSnapshot } from '../../algorithms/types'

interface Point {
  x: number
  y: number
}

interface RowGeometry {
  centers: Point[]
  nullPoint: Point
}

interface DrawSceneParams {
  root: d3.Selection<SVGGElement, unknown, null, undefined>
  width: number
  height: number
  snapshot: AlgorithmSnapshot
  scene: 'iterative' | 'recursive'
}

const NODE_WIDTH = 58
const NODE_HEIGHT = 38
const NODE_RX = 10

function resolveColor(row: 'l1' | 'l2' | 'result'): string {
  if (row === 'l1') return '#56a8ff'
  if (row === 'l2') return '#5dd3a7'
  return '#f1a93a'
}

function pointerLabel(row: 'l1' | 'l2' | 'result'): string {
  if (row === 'l1') return 'L1 当前位'
  if (row === 'l2') return 'L2 当前位'
  return '结果尾指针'
}

function explainFlow(kind: AlgorithmSnapshot['flows'][number]['kind'], value?: string): string {
  const labels: Record<AlgorithmSnapshot['flows'][number]['kind'], string> = {
    l1_to_sum: 'L1 当前位',
    l2_to_sum: 'L2 当前位',
    carry_to_sum: '上一轮进位',
    sum_to_result: '本位写入结果',
    sum_to_carry: '进位传给下一位',
    recurse_in: '递归处理下一位',
    recurse_out: '子递归结果返回',
  }
  const label = labels[kind]
  return value ? `${label}：${value}` : label
}

function getPointFromPointer(geometry: RowGeometry, pointer: number): Point {
  if (pointer < 0 || pointer >= geometry.centers.length) {
    return geometry.nullPoint
  }
  return geometry.centers[pointer] ?? geometry.nullPoint
}

function drawArrow(
  root: d3.Selection<SVGGElement, unknown, null, undefined>,
  from: Point,
  to: Point,
  color: string,
  label: string,
  emphasis = true
) {
  const group = root.append('g').attr('class', emphasis ? 'flow-group flow-group--focus' : 'flow-group flow-group--context')
  const midX = (from.x + to.x) / 2
  const midY = (from.y + to.y) / 2 - 26
  const curve = `M${from.x},${from.y} Q${midX},${midY} ${to.x},${to.y}`

  group
    .append('path')
    .attr('d', curve)
    .attr('fill', 'none')
    .attr('stroke', color)
    .attr('stroke-width', emphasis ? 2.2 : 1.4)
    .attr('opacity', emphasis ? 1 : 0.22)
    .attr('marker-end', 'url(#arrow-head)')

  group
    .append('text')
    .attr('x', midX)
    .attr('y', midY - 6)
    .attr('class', 'flow-label')
    .attr('fill', color)
    .attr('opacity', emphasis ? 1 : 0.3)
    .text(label)
}

function drawListRow(params: {
  root: d3.Selection<SVGGElement, unknown, null, undefined>
  startX: number
  y: number
  values: number[]
  pointer: number
  row: 'l1' | 'l2' | 'result'
  focus: AlgorithmSnapshot['focus']
  spacing: number
}): RowGeometry {
  const { root, startX, y, values, pointer, row, focus, spacing } = params
  const color = resolveColor(row)
  const centers: Point[] = []

  root
    .append('text')
    .attr('x', startX - 70)
    .attr('y', y + 5)
    .attr('class', 'row-title')
    .attr('fill', color)
    .text(row === 'result' ? '结果链表' : `链表 ${row.toUpperCase()}`)

  values.forEach((value, index) => {
    const x = startX + index * spacing
    const centerX = x + NODE_WIDTH / 2
    const centerY = y + NODE_HEIGHT / 2
    centers.push({ x: centerX, y: centerY })

    const nodeGroup = root.append('g').attr('transform', `translate(${x},${y})`)

    nodeGroup
      .append('rect')
      .attr('width', NODE_WIDTH)
      .attr('height', NODE_HEIGHT)
      .attr('rx', NODE_RX)
      .attr('class', pointer === index && (focus === row || (row === 'result' && focus === 'result')) ? 'list-node active' : 'list-node')

    nodeGroup
      .append('text')
      .attr('x', NODE_WIDTH / 2)
      .attr('y', NODE_HEIGHT / 2 + 5)
      .attr('class', 'node-value')
      .text(String(value))

    nodeGroup
      .append('text')
      .attr('x', NODE_WIDTH / 2)
      .attr('y', NODE_HEIGHT + 14)
      .attr('class', 'node-index')
      .text(`节点 ${index}`)

    if (pointer === index && (focus === row || (row === 'result' && focus === 'result'))) {
      nodeGroup
        .append('text')
        .attr('x', NODE_WIDTH / 2)
        .attr('y', -8)
        .attr('class', 'pointer-label')
        .attr('fill', color)
        .text(pointerLabel(row))
    }

    if (index < values.length - 1) {
      root
        .append('line')
        .attr('x1', x + NODE_WIDTH + 2)
        .attr('y1', y + NODE_HEIGHT / 2)
        .attr('x2', x + spacing - 4)
        .attr('y2', y + NODE_HEIGHT / 2)
        .attr('class', 'list-edge')
    }
  })

  const nullX = startX + values.length * spacing
  const nullY = y
  root
    .append('rect')
    .attr('x', nullX)
    .attr('y', nullY)
    .attr('width', NODE_WIDTH)
    .attr('height', NODE_HEIGHT)
    .attr('rx', NODE_RX)
    .attr('class', 'null-node')

  root
    .append('text')
    .attr('x', nullX + NODE_WIDTH / 2)
    .attr('y', nullY + NODE_HEIGHT / 2 + 5)
    .attr('class', 'null-text')
    .text('null')

  if (row === 'result' && values.length > 0 && focus === 'result') {
    root
      .append('text')
      .attr('x', getPointFromPointer({ centers, nullPoint: { x: nullX + NODE_WIDTH / 2, y: nullY + NODE_HEIGHT / 2 } }, pointer).x)
      .attr('y', y + NODE_HEIGHT + 28)
      .attr('class', 'result-focus-hint')
      .text('新答案尾节点')
  }

  if (row === 'result' && values.length === 0) {
    root
      .append('text')
      .attr('x', startX + NODE_WIDTH / 2)
      .attr('y', y + NODE_HEIGHT + 28)
      .attr('class', 'empty-result-hint')
      .text('答案节点会从这里开始连接')
  }

  if (values.length > 0) {
    root
      .append('line')
      .attr('x1', startX + (values.length - 1) * spacing + NODE_WIDTH + 2)
      .attr('y1', y + NODE_HEIGHT / 2)
      .attr('x2', nullX - 4)
      .attr('y2', y + NODE_HEIGHT / 2)
      .attr('class', 'list-edge')
  }

  return {
    centers,
    nullPoint: { x: nullX + NODE_WIDTH / 2, y: nullY + NODE_HEIGHT / 2 },
  }
}

function drawComputeArea(
  root: d3.Selection<SVGGElement, unknown, null, undefined>,
  x: number,
  y: number,
  snapshot: AlgorithmSnapshot
): { computeCenter: Point; carryPoint: Point; resultPoint: Point } {
  root
    .append('rect')
    .attr('x', x - 110)
    .attr('y', y - 46)
    .attr('width', 220)
    .attr('height', 96)
    .attr('rx', 14)
    .attr('class', 'compute-box')

  const hasSum = snapshot.currentDigits.sum !== null
  const l1Value = snapshot.currentDigits.l1
  const l2Value = snapshot.currentDigits.l2
  const sumValue = snapshot.currentDigits.sum
  const digitValue = snapshot.currentDigits.digit
  const hasAllocatedNode = snapshot.nodeStage === 'allocated' || snapshot.nodeStage === 'linked'
  const isDigitFocus = snapshot.focus === 'digit'
  const isCarryFocus = snapshot.focus === 'carry'
  const isSumFocus = snapshot.focus === 'sum'

  root
    .append('text')
    .attr('x', x)
    .attr('y', y - 18)
    .attr('class', 'compute-title')
    .text(hasSum ? '本位计算结果' : '这一轮要做什么')

  if (hasSum) {
    root
      .append('text')
      .attr('x', x)
      .attr('y', y + 2)
      .attr('class', isSumFocus ? 'compute-expression compute-expression--focus' : 'compute-expression compute-expression--context')
      .text(`${l1Value ?? 0} + ${l2Value ?? 0} + ${snapshot.carryIn} = ${sumValue}`)

    root
      .append('text')
      .attr('x', x)
      .attr('y', y + 22)
      .attr('class', 'compute-expression compute-expression--context')
      .text(digitValue === null ? '正在读取当前位，尚未开始求和' : `本位 ${digitValue}；进位 ${snapshot.carryOut}`)
  } else if (snapshot.nodeStage === 'linked') {
    root
      .append('text')
      .attr('x', x)
      .attr('y', y + 12)
      .attr('class', 'compute-expression')
      .text('子链表已接回当前节点')
  } else {
    root
      .append('text')
      .attr('x', x)
      .attr('y', y + 12)
      .attr('class', 'compute-expression')
      .text('等待读取输入位，再开始求和')
  }

  if (hasAllocatedNode) {
    root
      .append('rect')
      .attr('x', x - 30)
      .attr('y', y + 34)
      .attr('width', 60)
      .attr('height', 38)
      .attr('rx', 9)
      .attr('class', 'allocated-node')

    root
      .append('text')
      .attr('x', x)
      .attr('y', y + 58)
      .attr('class', isDigitFocus ? 'allocated-node-label allocated-node-label--focus' : 'allocated-node-label')
      .text(`节点 ${digitValue ?? ''}`)
  }

  const carryX = x + 170
  const carryY = y - 4
  if (hasSum) {
    root
      .append('rect')
      .attr('x', carryX - 52)
      .attr('y', carryY - 30)
      .attr('width', 104)
      .attr('height', 60)
      .attr('rx', 10)
      .attr('class', 'carry-box')

    root
      .append('text')
      .attr('x', carryX)
      .attr('y', carryY - 8)
      .attr('class', 'carry-label')
      .text('进位给下一位')

    root
      .append('text')
      .attr('x', carryX)
      .attr('y', carryY + 14)
      .attr('class', isCarryFocus ? 'carry-value carry-value--focus' : 'carry-value')
      .text(String(snapshot.carryOut))
  }

  return {
    computeCenter: { x, y: y - 4 },
    carryPoint: { x: carryX, y: carryY },
    resultPoint: { x, y: y + 62 },
  }
}

function drawStack(
  root: d3.Selection<SVGGElement, unknown, null, undefined>,
  x: number,
  y: number,
  snapshot: AlgorithmSnapshot
): Point {
  root
    .append('text')
    .attr('x', x)
    .attr('y', y - 14)
    .attr('class', 'stack-title')
    .text('执行上下文 / 调用栈')

  const frames = snapshot.stackFrames.slice().reverse()
  const width = 230
  const height = 52

  if (frames.length === 0) {
    root
      .append('rect')
      .attr('x', x)
      .attr('y', y)
      .attr('width', width)
      .attr('height', height)
      .attr('rx', 10)
      .attr('class', 'stack-empty')
    root
      .append('text')
      .attr('x', x + width / 2)
      .attr('y', y + 30)
      .attr('class', 'stack-empty-text')
      .text('当前无递归栈帧')
    return { x: x + width / 2, y: y + height / 2 }
  }

  frames.forEach((frame, index) => {
    const rowY = y + index * (height + 8)
    root
      .append('rect')
      .attr('x', x)
      .attr('y', rowY)
      .attr('width', width)
      .attr('height', height)
      .attr('rx', 10)
      .attr('class', `stack-frame ${frame.status}`)

    root
      .append('text')
      .attr('x', x + 10)
      .attr('y', rowY + 20)
      .attr('class', 'stack-frame-title')
      .text(frame.label)

    root
      .append('text')
      .attr('x', x + 10)
      .attr('y', rowY + 38)
      .attr('class', 'stack-frame-meta')
      .text(`depth=${frame.depth}, carry=${frame.carry}`)
  })

  return { x: x + 20, y: y + 8 }
}

export function drawScene({ root, width, height, snapshot, scene }: DrawSceneParams) {
  root
    .append('defs')
    .append('marker')
    .attr('id', 'arrow-head')
    .attr('viewBox', '0 0 10 10')
    .attr('refX', 8)
    .attr('refY', 5)
    .attr('markerWidth', 6)
    .attr('markerHeight', 6)
    .attr('orient', 'auto-start-reverse')
    .append('path')
    .attr('d', 'M 0 0 L 10 5 L 0 10 z')
    .attr('fill', '#78a8d9')

  const reserveRight = scene === 'recursive' ? 280 : 150
  const maxNodes = Math.max(snapshot.l1.length, snapshot.l2.length, snapshot.result.length, 1)
  const trackWidth = Math.max(360, width - reserveRight - 140)
  const spacing = Math.max(62, Math.floor(trackWidth / (maxNodes + 1)))
  const startX = 90
  const topY = 42

  root
    .append('text')
    .attr('x', width / 2)
    .attr('y', 16)
    .attr('class', 'scene-title')
    .text('算法分镜画布（支持拖拽/缩放）')

  const noteText = snapshot.notes[0] ?? '从个位开始逐位相加；空节点按 0 处理'
  root
    .append('text')
    .attr('x', width / 2)
    .attr('y', 34)
    .attr('class', 'scene-note')
    .text(noteText)
    .append('title')
    .text(noteText)

  const l1Geometry = drawListRow({
    root,
    startX,
    y: topY + 26,
    values: snapshot.l1,
    pointer: snapshot.pointers.l1,
    row: 'l1',
    focus: snapshot.focus,
    spacing,
  })

  const l2Geometry = drawListRow({
    root,
    startX,
    y: topY + 112,
    values: snapshot.l2,
    pointer: snapshot.pointers.l2,
    row: 'l2',
    focus: snapshot.focus,
    spacing,
  })

  const resultGeometry = drawListRow({
    root,
    startX,
    y: topY + 256,
    values: snapshot.result,
    pointer: snapshot.pointers.result,
    row: 'result',
    focus: snapshot.focus,
    spacing,
  })

  const compute = drawComputeArea(root, startX + spacing * Math.max(1, snapshot.pointers.result + 1), topY + 206, snapshot)

  const stackAnchor =
    scene === 'recursive' ? drawStack(root, width - 260, topY + 70, snapshot) : { x: width - 180, y: topY + 80 }
  const calculationIsFocus = snapshot.focus === 'sum'

  const sourceMap = {
    l1_to_sum: getPointFromPointer(l1Geometry, snapshot.pointers.l1),
    l2_to_sum: getPointFromPointer(l2Geometry, snapshot.pointers.l2),
    carry_to_sum: compute.carryPoint,
    sum_to_result:
      snapshot.result.length > 0
        ? getPointFromPointer(resultGeometry, snapshot.pointers.result)
        : { x: resultGeometry.nullPoint.x - spacing / 2, y: resultGeometry.nullPoint.y },
    sum_to_carry: compute.computeCenter,
    recurse_in: compute.computeCenter,
    recurse_out: stackAnchor,
  } as const

  const targetMap = {
    l1_to_sum: compute.computeCenter,
    l2_to_sum: compute.computeCenter,
    carry_to_sum: compute.computeCenter,
    sum_to_result:
      snapshot.result.length > 0
        ? getPointFromPointer(resultGeometry, snapshot.pointers.result)
        : { x: resultGeometry.nullPoint.x - spacing / 2, y: resultGeometry.nullPoint.y },
    sum_to_carry: compute.carryPoint,
    recurse_in: stackAnchor,
    recurse_out: compute.computeCenter,
  } as const

  snapshot.flows.forEach((flow) => {
    const from = sourceMap[flow.kind]
    const to = targetMap[flow.kind]
    const label = explainFlow(flow.kind, flow.value)
    const color = flow.kind.includes('recurse') ? '#f08a5d' : flow.kind.includes('carry') ? '#f1c05a' : '#7bc1ff'
    drawArrow(root, from, to, color, label, !calculationIsFocus || flow.kind === 'carry_to_sum' || flow.kind === 'sum_to_carry' || flow.kind === 'sum_to_result')
  })

  root
    .append('text')
    .attr('x', width - reserveRight)
    .attr('y', height - 16)
    .attr('class', 'density-note')
    .text(`密度策略: ${snapshot.density}`)
}
