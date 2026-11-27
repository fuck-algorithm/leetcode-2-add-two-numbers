import { AlgorithmSnapshot, AlgorithmStep, CodeBundle, DebugVariable, SolutionDefinition, StackFrameState } from './types'

function resolveDensity(length: number): AlgorithmSnapshot['density'] {
  if (length <= 8) return 'small'
  if (length <= 20) return 'medium'
  return 'large'
}

function pointerAt(index: number, length: number): number {
  return index >= length ? -1 : index
}

function frameLabel(i: number, j: number, carry: number): string {
  return `dfs(i=${i}, j=${j}, c=${carry})`
}

function cloneFrames(frames: StackFrameState[]): StackFrameState[] {
  return frames.map((frame) => ({ ...frame }))
}

function createCodeBundles(): Record<'java' | 'python' | 'go' | 'javascript', CodeBundle> {
  return {
    java: {
      source: `public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
    return dfs(l1, l2, 0);
}
private ListNode dfs(ListNode l1, ListNode l2, int carry) {
    if (l1 == null && l2 == null && carry == 0) {
        return null;
    }
    int a = l1 == null ? 0 : l1.val;
    int b = l2 == null ? 0 : l2.val;
    int sum = a + b + carry;
    int digit = sum % 10;
    int nextCarry = sum / 10;
    ListNode node = new ListNode(digit);
    node.next = dfs(l1 == null ? null : l1.next, l2 == null ? null : l2.next, nextCarry);
    return node;
}`,
      lineMap: {
        'entry.call': [4], 'base.check': [5], 'base.evaluate': [5], 'base.return': [6], 'compute.sum': [8, 9, 10],
        'split.digit': [11], 'split.carry': [12], 'node.allocate': [13], 'node.create': [13],
        'recurse.call': [14], 'recurse.return': [14], 'return.node': [15],
      },
    },
    python: {
      source: `class Solution:
    def addTwoNumbers(self, l1: ListNode, l2: ListNode) -> ListNode:
        return self.dfs(l1, l2, 0)

    def dfs(self, l1: ListNode, l2: ListNode, carry: int) -> ListNode:
        if l1 is None and l2 is None and carry == 0:
            return None
        a = 0 if l1 is None else l1.val
        b = 0 if l2 is None else l2.val
        total = a + b + carry
        digit = total % 10
        next_carry = total // 10
        node = ListNode(digit)
        node.next = self.dfs(None if l1 is None else l1.next, None if l2 is None else l2.next, next_carry)
        return node`,
      lineMap: {
        'entry.call': [5], 'base.check': [6], 'base.evaluate': [6], 'base.return': [7], 'compute.sum': [10],
        'split.digit': [11], 'split.carry': [12], 'node.allocate': [13], 'node.create': [13],
        'recurse.call': [14], 'recurse.return': [14], 'return.node': [15],
      },
    },
    go: {
      source: `func addTwoNumbers(l1 *ListNode, l2 *ListNode) *ListNode {
    var dfs func(a *ListNode, b *ListNode, carry int) *ListNode
    dfs = func(a *ListNode, b *ListNode, carry int) *ListNode {
        if a == nil && b == nil && carry == 0 {
            return nil
        }
        av, bv := 0, 0
        if a != nil { av = a.Val }
        if b != nil { bv = b.Val }
        sum := av + bv + carry
        digit := sum % 10
        nextCarry := sum / 10
        node := &ListNode{Val: digit}
        var nextA, nextB *ListNode
        if a != nil { nextA = a.Next }
        if b != nil { nextB = b.Next }
        node.Next = dfs(nextA, nextB, nextCarry)
        return node
    }
    return dfs(l1, l2, 0)
}`,
      lineMap: {
        'entry.call': [3], 'base.check': [4], 'base.evaluate': [4], 'base.return': [5], 'compute.sum': [10],
        'split.digit': [11], 'split.carry': [12], 'node.allocate': [13], 'node.create': [13],
        'recurse.call': [17], 'recurse.return': [17], 'return.node': [18],
      },
    },
    javascript: {
      source: `function addTwoNumbers(l1, l2) {
  const dfs = (a, b, carry) => {
    if (a === null && b === null && carry === 0) {
      return null;
    }
    const av = a === null ? 0 : a.val;
    const bv = b === null ? 0 : b.val;
    const sum = av + bv + carry;
    const digit = sum % 10;
    const nextCarry = Math.floor(sum / 10);
    const node = new ListNode(digit);
    node.next = dfs(a === null ? null : a.next, b === null ? null : b.next, nextCarry);
    return node;
  };
  return dfs(l1, l2, 0);
}`,
      lineMap: {
        'entry.call': [2], 'base.check': [3], 'base.evaluate': [3], 'base.return': [4], 'compute.sum': [8],
        'split.digit': [9], 'split.carry': [10], 'node.allocate': [11], 'node.create': [11],
        'recurse.call': [12], 'recurse.return': [12], 'return.node': [13],
      },
    },
  }
}

function buildVars(params: {
  i: number; j: number; l1Length: number; l2Length: number; carry: number
  a: number | null; b: number | null; sum: number | null; digit: number | null
  nextCarry: number | null; depth: number; resultLength: number
}): DebugVariable[] {
  const { i, j, l1Length, l2Length, carry, a, b, sum, digit, nextCarry, depth, resultLength } = params
  return [
    { name: 'depth', value: String(depth), token: 'entry.call', type: 'frame' },
    { name: 'l1', value: i < l1Length ? `node(${a ?? 0})` : 'null', token: 'entry.call', type: 'pointer' },
    { name: 'l1', value: i < l1Length ? `node(${a ?? 0})` : 'null', token: 'base.evaluate', type: 'pointer' },
    { name: 'l2', value: j < l2Length ? `node(${b ?? 0})` : 'null', token: 'entry.call', type: 'pointer' },
    { name: 'l2', value: j < l2Length ? `node(${b ?? 0})` : 'null', token: 'base.evaluate', type: 'pointer' },
    { name: 'carry', value: String(carry), token: 'base.evaluate', type: 'number' },
    { name: 'a', value: String(a ?? 0), token: 'compute.sum', type: 'number' },
    { name: 'b', value: String(b ?? 0), token: 'compute.sum', type: 'number' },
    { name: 'sum', value: sum === null ? '-' : String(sum), token: 'compute.sum', type: 'number' },
    { name: 'digit', value: digit === null ? '-' : String(digit), token: 'split.digit', type: 'number' },
    { name: 'digit', value: digit === null ? '-' : String(digit), token: 'node.allocate', type: 'number' },
    { name: 'nextCarry', value: nextCarry === null ? '-' : String(nextCarry), token: 'split.carry', type: 'number' },
    { name: 'node', value: resultLength === 0 ? 'null' : `resultHead(${resultLength})`, token: 'return.node', type: 'node' },
  ]
}

export function buildRecursiveSteps(l1: number[], l2: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = []
  const density = resolveDensity(Math.max(l1.length, l2.length))
  let stepId = 0
  const pushStep = (params: {
    token: string; description: string; notes: string[]; stackFrames: StackFrameState[]
    i: number; j: number; carryIn: number; carryOut: number; a?: number | null; b?: number | null
    sum?: number | null; digit?: number | null; resultPreview?: number[]
    flows?: AlgorithmSnapshot['flows']; timelineLabel?: string; nodeStage?: AlgorithmSnapshot['nodeStage']; focus?: AlgorithmSnapshot['focus']
  }) => {
    const resultPreview = params.resultPreview ? [...params.resultPreview] : []
    const a = params.a ?? null
    const b = params.b ?? null
    const sum = params.sum ?? null
    const digit = params.digit ?? null
    steps.push({
      id: stepId++, token: params.token, description: params.description, timelineLabel: params.timelineLabel,
      snapshot: {
        l1, l2, result: resultPreview,
        pointers: { l1: pointerAt(params.i, l1.length), l2: pointerAt(params.j, l2.length), result: resultPreview.length > 0 ? 0 : -1 },
        carryIn: params.carryIn, carryOut: params.carryOut, currentDigits: { l1: a, l2: b, sum, digit },
        nodeStage: params.nodeStage ?? 'idle',
        focus: params.focus ?? 'none',
        notes: params.notes, flows: params.flows ?? [], stackFrames: cloneFrames(params.stackFrames), density,
      },
      debugVars: buildVars({
        i: params.i, j: params.j, l1Length: l1.length, l2Length: l2.length, carry: params.carryIn,
        a, b, sum, digit, nextCarry: params.carryOut, depth: params.stackFrames.length - 1, resultLength: resultPreview.length,
      }),
    })
  }

  const dfs = (i: number, j: number, carry: number, stack: StackFrameState[]): number[] => {
    const depth = stack.length
    const currentFrame: StackFrameState = { depth, label: frameLabel(i, j, carry), carry, i, j, status: 'enter' }
    const stackEnter = [...stack, currentFrame]
    pushStep({ token: 'entry.call', description: `进入递归层 depth=${depth}`, notes: ['递归进入：创建新的调用栈帧'], stackFrames: stackEnter, i, j, carryIn: carry, carryOut: carry, timelineLabel: depth === 0 ? '递归开始' : undefined })
    pushStep({ token: 'base.check', description: '检查递归终止条件', notes: ['若 l1/l2 都为 null 且 carry 为 0，则返回 null'], stackFrames: stackEnter, i, j, carryIn: carry, carryOut: carry })

    pushStep({ token: 'base.evaluate', description: `终止条件判断：L1${i >= l1.length ? '为空' : '还有节点'}、L2${j >= l2.length ? '为空' : '还有节点'}、carry=${carry}`, notes: ['三个条件必须同时满足才返回 null；只要还有节点或进位，就需要继续构造结果'], stackFrames: stackEnter, i, j, carryIn: carry, carryOut: carry })

    const done = i >= l1.length && j >= l2.length && carry === 0
    if (done) {
      const baseStack = [...stack, { ...currentFrame, status: 'base' as const }]
      pushStep({ token: 'base.return', description: '命中终止条件，返回 null', notes: ['递归退出：当前层不再创建节点'], stackFrames: baseStack, i, j, carryIn: carry, carryOut: carry, resultPreview: [], flows: [{ kind: 'recurse_out', label: 'return null' }] })
      return []
    }

    const a = i < l1.length ? (l1[i] ?? 0) : null
    const b = j < l2.length ? (l2[j] ?? 0) : null
    const sum = (a ?? 0) + (b ?? 0) + carry
    const digit = sum % 10
    const nextCarry = Math.floor(sum / 10)
    const computeStack = [...stack, { ...currentFrame, status: 'compute' as const }]
    const shared = { stackFrames: computeStack, i, j, carryIn: carry, carryOut: nextCarry, a, b, sum, digit }
    pushStep({ token: 'compute.sum', description: `sum = ${a ?? 0} + ${b ?? 0} + ${carry} = ${sum}`, notes: ['先把两个当前位和传入进位相加'], ...shared, flows: [
      { kind: 'l1_to_sum', label: 'l1 -> sum', value: String(a ?? 0) },
      { kind: 'l2_to_sum', label: 'l2 -> sum', value: String(b ?? 0) },
      { kind: 'carry_to_sum', label: 'carry -> sum', value: String(carry) },
    ] })
    pushStep({ token: 'split.digit', description: `拆出本位数字: ${sum} % 10 = ${digit}`, notes: ['余数成为当前递归层负责的结果节点值'], ...shared, flows: [{ kind: 'sum_to_result', label: '本位数字', value: String(digit) }] })
    pushStep({ token: 'split.carry', description: `计算传递进位: ${sum} / 10 = ${nextCarry}`, notes: ['整除结果作为下一层递归的 carry 参数'], ...shared, flows: [{ kind: 'sum_to_carry', label: '进位传给下一层', value: String(nextCarry) }] })
    pushStep({ token: 'node.allocate', description: `申请节点对象 ListNode(${digit})`, notes: ['节点对象已分配但尚未连接到结果链'], ...shared, nodeStage: 'allocated' })
    pushStep({ token: 'node.create', description: `把本位数字 ${digit} 写入新节点`, notes: ['当前节点只保存本位数字；它还未接入答案链，next 要等子递归返回后连接'], ...shared, nodeStage: 'allocated' })
    pushStep({ token: 'recurse.call', description: `递归调用下一层，携带 nextCarry=${nextCarry}`, notes: ['参数传递：i+1, j+1, nextCarry'], ...shared, flows: [{ kind: 'recurse_in', label: 'call dfs(next)', value: String(nextCarry) }] })

    const child = dfs(i + 1, j + 1, nextCarry, computeStack)
    const nodeResult = [digit, ...child]
    const returnStack = [...stack, { ...currentFrame, status: 'return' as const }]
    pushStep({ token: 'recurse.return', description: '子递归返回，将返回链表接到 node.next', notes: ['接收返回值：把 child 链表挂到当前节点 next'], stackFrames: returnStack, i, j, carryIn: carry, carryOut: nextCarry, a, b, sum, digit, resultPreview: nodeResult, nodeStage: 'linked', flows: [{ kind: 'recurse_out', label: 'child -> node.next' }] })
    pushStep({ token: 'return.node', description: `返回当前子链表头，长度=${nodeResult.length}`, notes: ['递归退出：把当前构造好的链表头返回给上一层'], stackFrames: returnStack, i, j, carryIn: carry, carryOut: nextCarry, a, b, sum, digit, resultPreview: nodeResult, timelineLabel: depth === 0 ? '递归返回' : undefined })
    return nodeResult
  }

  const finalResult = dfs(0, 0, 0, [])
  if (finalResult.length > 0) {
    pushStep({ token: 'return.node', description: `最终返回结果: [${finalResult.join(', ')}]`, notes: ['主函数拿到完整链表结果'], stackFrames: [], i: l1.length, j: l2.length, carryIn: 0, carryOut: 0, resultPreview: finalResult, timelineLabel: '结束' })
  }
  return steps
}

export const recursiveSolution: SolutionDefinition = {
  id: 'recursive',
  name: '解法二：递归 + 调用栈',
  description: '把每一位求和当成一个递归栈帧，天然展示参数传递与返回值拼接。',
  ideaMarkdown: `### 递归解法思路

1. 定义函数 \`dfs(l1, l2, carry)\` 表示“从当前节点开始构造答案”。
2. 终止条件：\`l1 == null && l2 == null && carry == 0\`，直接返回 \`null\`。
3. 计算当前位：\`sum = a + b + carry\`，再拆分个位与进位。
4. 创建当前节点后递归处理更高位，返回时把子链表接到 \`next\`。
5. 最外层调用返回的链表就是答案。`,
  buildSteps: buildRecursiveSteps,
  codeByLanguage: createCodeBundles(),
  scene: 'recursive',
}
