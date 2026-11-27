import { AlgorithmSnapshot, AlgorithmStep, CodeBundle, DebugVariable, SolutionDefinition } from './types'

function resolveDensity(length: number): AlgorithmSnapshot['density'] {
  if (length <= 8) return 'small'
  if (length <= 20) return 'medium'
  return 'large'
}

function pointerAt(index: number, length: number): number {
  return index >= length ? -1 : index
}

function formatNode(value: number | null): string {
  return value === null ? 'null' : `ListNode(${value})`
}

function buildVars(params: {
  i: number
  j: number
  l1Length: number
  l2Length: number
  carry: number
  sum: number | null
  digit: number | null
  nextCarry: number | null
  a: number | null
  b: number | null
  resultLength: number
}): DebugVariable[] {
  const { i, j, l1Length, l2Length, carry, sum, digit, nextCarry, a, b, resultLength } = params
  return [
    { name: 'l1', value: i < l1Length ? formatNode(a) : 'null', token: 'loop.readL1', type: 'pointer' },
    { name: 'l2', value: j < l2Length ? formatNode(b) : 'null', token: 'loop.readL2', type: 'pointer' },
    { name: 'i', value: String(i), token: 'loop.check', type: 'pointer' },
    { name: 'j', value: String(j), token: 'loop.check', type: 'pointer' },
    { name: 'carry', value: String(carry), token: 'init.carry', type: 'number' },
    { name: 'carry', value: String(carry), token: 'loop.compute', type: 'number' },
    { name: 'carry', value: String(nextCarry ?? carry), token: 'loop.updateCarry', type: 'number' },
    { name: 'a', value: String(a ?? 0), token: 'loop.readL1', type: 'number' },
    { name: 'b', value: String(b ?? 0), token: 'loop.readL2', type: 'number' },
    { name: 'sum', value: sum === null ? '-' : String(sum), token: 'loop.compute', type: 'number' },
    { name: 'digit', value: digit === null ? '-' : String(digit), token: 'loop.createNode', type: 'number' },
    { name: 'p', value: resultLength === 0 ? 'sentinel' : `result[${resultLength - 1}]`, token: 'loop.moveResult', type: 'pointer' },
    { name: 'result', value: `len=${resultLength}`, token: 'return.result', type: 'node' },
  ]
}

function createCodeBundles(): Record<'java' | 'python' | 'go' | 'javascript', CodeBundle> {
  return {
    java: {
      source: `public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
    ListNode sentinel = new ListNode(0);
    ListNode p = sentinel;
    int carry = 0;
    while (l1 != null || l2 != null || carry != 0) {
        int a = l1 == null ? 0 : l1.val;
        int b = l2 == null ? 0 : l2.val;
        int sum = a + b + carry;
        p.next = new ListNode(sum % 10);
        carry = sum / 10;
        p = p.next;
        l1 = l1 == null ? null : l1.next;
        l2 = l2 == null ? null : l2.next;
    }
    return sentinel.next;
}`,
      lineMap: {
        'init.sentinel': [2],
        'init.pointer': [3],
        'init.carry': [4],
        'loop.check': [5],
        'loop.alignDigits': [8],
        'loop.readL1': [6],
        'loop.readL2': [7],
        'loop.compute': [8],
        'loop.splitDigit': [8],
        'loop.splitCarry': [8],
        'loop.allocateNode': [9],
        'loop.createNode': [9],
        'loop.updateCarry': [10],
        'loop.moveResult': [11],
        'loop.moveL1': [12],
        'loop.moveL2': [13],
        'return.result': [15],
      },
    },
    python: {
      source: `class Solution:
    def addTwoNumbers(self, l1: ListNode, l2: ListNode) -> ListNode:
        sentinel = ListNode(0)
        p = sentinel
        carry = 0
        while l1 is not None or l2 is not None or carry != 0:
            a = 0 if l1 is None else l1.val
            b = 0 if l2 is None else l2.val
            total = a + b + carry
            p.next = ListNode(total % 10)
            carry = total // 10
            p = p.next
            l1 = None if l1 is None else l1.next
            l2 = None if l2 is None else l2.next
        return sentinel.next`,
      lineMap: {
        'init.sentinel': [3],
        'init.pointer': [4],
        'init.carry': [5],
        'loop.check': [6],
        'loop.alignDigits': [9],
        'loop.readL1': [7],
        'loop.readL2': [8],
        'loop.compute': [9],
        'loop.splitDigit': [9],
        'loop.splitCarry': [9],
        'loop.allocateNode': [10],
        'loop.createNode': [10],
        'loop.updateCarry': [11],
        'loop.moveResult': [12],
        'loop.moveL1': [13],
        'loop.moveL2': [14],
        'return.result': [15],
      },
    },
    go: {
      source: `func addTwoNumbers(l1 *ListNode, l2 *ListNode) *ListNode {
    sentinel := &ListNode{Val: 0}
    p := sentinel
    carry := 0
    for l1 != nil || l2 != nil || carry != 0 {
        a := 0
        b := 0
        if l1 != nil { a = l1.Val }
        if l2 != nil { b = l2.Val }
        sum := a + b + carry
        p.Next = &ListNode{Val: sum % 10}
        carry = sum / 10
        p = p.Next
        if l1 != nil { l1 = l1.Next }
        if l2 != nil { l2 = l2.Next }
    }
    return sentinel.Next
}`,
      lineMap: {
        'init.sentinel': [2],
        'init.pointer': [3],
        'init.carry': [4],
        'loop.check': [5],
        'loop.alignDigits': [10],
        'loop.readL1': [8],
        'loop.readL2': [9],
        'loop.compute': [10],
        'loop.splitDigit': [10],
        'loop.splitCarry': [10],
        'loop.allocateNode': [11],
        'loop.createNode': [11],
        'loop.updateCarry': [12],
        'loop.moveResult': [13],
        'loop.moveL1': [14],
        'loop.moveL2': [15],
        'return.result': [17],
      },
    },
    javascript: {
      source: `function addTwoNumbers(l1, l2) {
  const sentinel = new ListNode(0);
  let p = sentinel;
  let carry = 0;
  while (l1 !== null || l2 !== null || carry !== 0) {
    const a = l1 === null ? 0 : l1.val;
    const b = l2 === null ? 0 : l2.val;
    const sum = a + b + carry;
    p.next = new ListNode(sum % 10);
    carry = Math.floor(sum / 10);
    p = p.next;
    l1 = l1 === null ? null : l1.next;
    l2 = l2 === null ? null : l2.next;
  }
  return sentinel.next;
}`,
      lineMap: {
        'init.sentinel': [2],
        'init.pointer': [3],
        'init.carry': [4],
        'loop.check': [5],
        'loop.alignDigits': [8],
        'loop.readL1': [6],
        'loop.readL2': [7],
        'loop.compute': [8],
        'loop.splitDigit': [8],
        'loop.splitCarry': [8],
        'loop.allocateNode': [9],
        'loop.createNode': [9],
        'loop.updateCarry': [10],
        'loop.moveResult': [11],
        'loop.moveL1': [12],
        'loop.moveL2': [13],
        'return.result': [15],
      },
    },
  }
}

export function buildIterativeSteps(l1: number[], l2: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = []
  const density = resolveDensity(Math.max(l1.length, l2.length))

  let stepId = 0
  let i = 0
  let j = 0
  let carry = 0
  const result: number[] = []

  const createSnapshot = (params: {
    notes: string[]
    token: string
    a?: number | null
    b?: number | null
    sum?: number | null
    digit?: number | null
    carryIn?: number
    carryOut?: number
    flows?: AlgorithmSnapshot['flows']
    nodeStage?: AlgorithmSnapshot['nodeStage']
    focus?: AlgorithmSnapshot['focus']
  }): AlgorithmSnapshot => {
    const a = params.a ?? null
    const b = params.b ?? null
    const sum = params.sum ?? null
    const digit = params.digit ?? null
    const carryIn = params.carryIn ?? carry
    const carryOut = params.carryOut ?? carry
    return {
      l1,
      l2,
      result: [...result],
      pointers: {
        l1: pointerAt(i, l1.length),
        l2: pointerAt(j, l2.length),
        result: result.length > 0 ? result.length - 1 : -1,
      },
      carryIn,
      carryOut,
      currentDigits: { l1: a, l2: b, sum, digit },
      nodeStage: params.nodeStage ?? 'idle',
      focus: params.focus ?? 'none',
      notes: params.notes,
      flows: params.flows ?? [],
      stackFrames: [],
      density,
    }
  }

  const pushStep = (params: {
    token: string
    description: string
    notes: string[]
    timelineLabel?: string
    a?: number | null
    b?: number | null
    sum?: number | null
    digit?: number | null
    carryIn?: number
    carryOut?: number
    flows?: AlgorithmSnapshot['flows']
    nodeStage?: AlgorithmSnapshot['nodeStage']
    focus?: AlgorithmSnapshot['focus']
    vars?: DebugVariable[]
  }) => {
    const a = params.a ?? null
    const b = params.b ?? null
    const sum = params.sum ?? null
    const digit = params.digit ?? null
    const nextCarry = params.carryOut ?? carry

    steps.push({
      id: stepId++,
      token: params.token,
      description: params.description,
      timelineLabel: params.timelineLabel,
      snapshot: createSnapshot({
        token: params.token,
        notes: params.notes,
        a,
        b,
        sum,
        digit,
        carryIn: params.carryIn,
        carryOut: params.carryOut,
        flows: params.flows,
        nodeStage: params.nodeStage,
        focus: params.focus,
      }),
      debugVars:
        params.vars ??
        buildVars({
          i,
          j,
          l1Length: l1.length,
          l2Length: l2.length,
          carry,
          sum,
          digit,
          nextCarry,
          a,
          b,
          resultLength: result.length,
        }),
    })
  }

  pushStep({
    token: 'init.sentinel',
    description: '创建哨兵节点 sentinel',
    notes: ['初始化结果链表头结点，避免头插边界判断'],
    timelineLabel: '初始化',
  })
  pushStep({
    token: 'init.pointer',
    description: '指针 p 指向 sentinel',
    notes: ['后续所有新节点都挂在 p.next 上'],
  })
  pushStep({
    token: 'init.carry',
    description: '初始化 carry = 0',
    notes: ['进位从 0 开始'],
  })

  while (true) {
    const loopCondition = i < l1.length || j < l2.length || carry !== 0
    pushStep({
      token: 'loop.check',
      description: `检查循环条件: i=${i}, j=${j}, carry=${carry}`,
      notes: [loopCondition ? '循环继续，至少还有一个输入或进位未处理' : '循环结束，所有位都处理完毕'],
      timelineLabel: '循环判断',
    })

    if (!loopCondition) {
      break
    }

    const a = i < l1.length ? (l1[i] ?? 0) : null
    const b = j < l2.length ? (l2[j] ?? 0) : null

    pushStep({
      token: 'loop.alignDigits',
      description: `对齐第 ${Math.max(i, j) + 1} 位输入`,
      notes: ['链表从个位开始；本轮配对各自当前节点，缺少的一边才按 0 补位'],
      a,
      b,
      focus: 'inputs',
    })

    pushStep({
      token: 'loop.readL1',
      description: `读取 l1 当前位: ${a ?? 0}`,
      notes: [a === null ? 'l1 已到 null，本轮按 0 处理' : '从 l1 节点读取当前数值'],
      a,
      b,
      flows: a === null ? [] : [{ kind: 'l1_to_sum', label: 'L1 读出', value: String(a) }],
      focus: a === null ? 'none' : 'l1',
    })

    pushStep({
      token: 'loop.readL2',
      description: `读取 l2 当前位: ${b ?? 0}`,
      notes: [b === null ? 'l2 已到 null，本轮按 0 处理' : '从 l2 节点读取当前数值'],
      a,
      b,
      flows: b === null ? [] : [{ kind: 'l2_to_sum', label: 'L2 读出', value: String(b) }],
      focus: b === null ? 'none' : 'l2',
    })

    const carryIn = carry
    const sum = (a ?? 0) + (b ?? 0) + carryIn
    const digit = sum % 10
    const nextCarry = Math.floor(sum / 10)

    pushStep({
      token: 'loop.compute',
      description: `sum = ${a ?? 0} + ${b ?? 0} + ${carryIn} = ${sum}`,
      notes: ['当前位写入 sum % 10，下一位进位为 sum / 10'],
      a,
      b,
      sum,
      digit,
      carryIn,
      carryOut: nextCarry,
      timelineLabel: '求和',
      flows: [
        { kind: 'carry_to_sum', label: '带入进位', value: String(carryIn) },
        { kind: 'l1_to_sum', label: 'L1 当前位', value: String(a ?? 0) },
        { kind: 'l2_to_sum', label: 'L2 当前位', value: String(b ?? 0) },
      ],
      focus: 'inputs',
    })

    pushStep({
      token: 'loop.splitDigit',
      description: `取个位: ${sum} % 10 = ${digit}`,
      notes: ['余数是当前位要写入结果的数字，整除部分留作进位'],
      a,
      b,
      sum,
      digit,
      carryIn,
      carryOut: nextCarry,
    })

    pushStep({
      token: 'loop.splitCarry',
      description: `算进位: ${sum} / 10 = ${nextCarry}`,
      notes: ['整除结果代表要加到更高一位的进位'],
      a,
      b,
      sum,
      digit,
      carryIn,
      carryOut: nextCarry,
      flows: [{ kind: 'sum_to_carry', label: '进位传给下一位', value: String(nextCarry) }],
    })

    pushStep({
      token: 'loop.allocateNode',
      description: `申请新节点对象 ListNode(${digit})`,
      notes: ['先准备节点对象但还没有接入链表，下一步再连到当前尾节点后面'],
      a,
      b,
      sum,
      digit,
      carryIn,
      carryOut: nextCarry,
      nodeStage: 'allocated',
    })

    result.push(digit)

    pushStep({
      token: 'loop.createNode',
      description: `创建结果节点: ${digit}`,
      notes: ['sum % 10 写入结果链表当前尾节点'],
      a,
      b,
      sum,
      digit,
      carryIn,
      carryOut: nextCarry,
      nodeStage: 'linked',
      flows: [{ kind: 'sum_to_result', label: 'sum -> result', value: String(digit) }],
    })

    carry = nextCarry

    pushStep({
      token: 'loop.updateCarry',
      description: `更新进位 carry = ${carry}`,
      notes: ['sum / 10 作为下一轮输入进位'],
      a,
      b,
      sum,
      digit,
      carryIn,
      carryOut: carry,
      flows: [{ kind: 'sum_to_carry', label: 'sum -> carry', value: String(carry) }],
    })

    pushStep({
      token: 'loop.moveResult',
      description: '结果指针 p 前进到新节点',
      notes: ['p 指向最新尾节点，等待下次追加'],
      a,
      b,
      sum,
      digit,
      carryIn,
      carryOut: carry,
    })

    if (a !== null) {
      i += 1
      pushStep({
        token: 'loop.moveL1',
        description: `L1 指针前进到第 ${i} 位`,
        notes: ['当前位已经读取并参与求和，L1 前进后不会重复使用它'],
        a,
        b,
        sum,
        digit,
        carryIn,
        carryOut: carry,
      })
    }

    if (b !== null) {
      j += 1
      pushStep({
        token: 'loop.moveL2',
        description: `L2 指针前进到第 ${j} 位`,
        notes: ['当前位已经读取并参与求和，L2 前进后不会重复使用它'],
        a,
        b,
        sum,
        digit,
        carryIn,
        carryOut: carry,
      })
    }
  }

  pushStep({
    token: 'return.result',
    description: `返回结果链表: [${result.join(', ')}]`,
    notes: ['返回 sentinel.next，即真实结果头节点'],
    timelineLabel: '返回',
  })

  return steps
}

export const iterativeSolution: SolutionDefinition = {
  id: 'iterative',
  name: '解法一：迭代 + 哨兵节点',
  description: '最常用写法，逐位处理并维护进位 carry。',
  ideaMarkdown: `### 迭代解法思路

1. 使用 \`sentinel\` 作为虚拟头节点，统一处理头节点逻辑。
2. 每一轮读取 \`l1\` 和 \`l2\` 当前位（为空时按 0）。
3. 计算 \`sum = a + b + carry\`，当前位写 \`sum % 10\`，下一轮进位为 \`sum / 10\`。
4. 指针全部前进，直到 \`l1/l2/carry\` 都处理完。
5. 返回 \`sentinel.next\`。`,
  buildSteps: buildIterativeSteps,
  codeByLanguage: createCodeBundles(),
  scene: 'iterative',
}
