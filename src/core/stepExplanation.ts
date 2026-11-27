import { AlgorithmStep } from '../algorithms/types'

export interface StepExplanation {
  operation: string
  narration: string
  nextHint: string
}

function nextStepHint(step: AlgorithmStep, nextStep?: AlgorithmStep): string {
  if (!nextStep) return '演示到此结束：检查最终结果链表，即可得到相加答案。'

  const token = nextStep.token
  const hints: Record<string, string> = {
    'init.pointer': '哨兵节点已就位；接下来让尾指针 p 指向它，作为结果链表的起点。',
    'init.carry': '尾指针已定位；接下来把进位初始化为 0，开始处理个位。',
    'loop.check': '初始化完成；接下来检查输入节点或进位是否还需要处理。',
    'loop.readL1': '位次已对齐；接下来读取 L1 当前节点，若已到 null 则按 0 补位。',
    'loop.readL2': 'L1 当前位已确认；接下来读取 L2 对应位，再把两边数字一起计算。',
    'loop.moveL1': '这一帧只移动 L1；L2 保持原位，下一帧再单独移动，两个位置不会混淆。',
    'loop.moveL2': '本轮两个输入指针都已处理；回到循环条件检查是否继续下一位。',
    'loop.alignDigits': '链表按个位到高位存储；本轮取 L1、L2 各自当前节点，若一边已经到 null 就把那一位当 0。',
    'loop.compute': '两边当前位已读取；接下来把它们与 carry 相加，再分别拆成本位和进位。',
    'loop.splitDigit': '本位数字已经确定；接下来计算整除结果，明确下一位要接收的进位。',
    'loop.allocateNode': '节点对象准备好后，下一步才把它接到结果链表尾部。',
    'loop.createNode': '本位节点已接入链表；接下来更新进位，并把结果尾指针移到新节点。',
    'loop.splitCarry': '本位与进位都已算出；接下来创建只保存本位数字的结果节点。',
    'split.digit': '本层输出数字已确定；接下来单独算出进位，作为下一递归层的参数。',
    'split.carry': '本层的输出数字和进位都已确定；接下来创建保存本位数字的节点。',
    'loop.updateCarry': '结果节点已创建；接下来保存 sum / 10，供下一位相加使用。',
    'loop.moveResult': '进位已保存；接下来把结果尾指针移到新节点，避免下一位接错位置。',
    'return.result': '输入位和进位都处理完；接下来返回哨兵后面的链表作为最终答案。',
    'entry.call': '递归函数已进入这一层；接下来先判断是否到达输入末尾且没有进位。',
    'base.check': '先提出递归的停止规则：输入都结束并且没有进位时，才可以返回 null。',
    'base.evaluate': '逐项核对 L1、L2 和 carry；必须三项同时结束，当前递归才能停止。',
    'base.return': '已确认没有输入位和剩余进位；接下来把 null 作为递归链表的终点返回。',
    'compute.sum': '当前位数字已计算；接下来拆成本位与进位，再准备递归节点。',
    'node.allocate': '节点对象已准备好；接下来进入下一层递归，返回后再把子链表接上。',
    'node.create': '本层结果节点已创建；接下来递归处理下一位，并把进位带入下一层。',
    'recurse.call': '递归调用已发出；接下来进入更高一层，直到遇到终止条件。',
    'recurse.return': '更高位链表已返回；接下来把它接到当前节点的 next 上。',
    'return.node': '本层链表已构造；接下来将链表头逐层交还调用者，直到主函数拿到答案。',
  }
  if (token === 'loop.check' && step.snapshot.pointers.l1 < 0 && step.snapshot.pointers.l2 < 0 && step.snapshot.carryIn === 0) {
    return 'L1、L2 都已结束且 carry 为 0；循环停止，接下来返回结果链表。'
  }
  if (token === 'base.check' && step.snapshot.pointers.l1 < 0 && step.snapshot.pointers.l2 < 0 && step.snapshot.carryIn === 0) {
    return '两条输入都到末尾且没有进位；接下来返回 null，作为结果链表的终点。'
  }
  return hints[token] ?? `接下来执行“${nextStep.description}”，继续构造或返回结果链表。`
}

function describeFrame(step: AlgorithmStep): string {
  const frames = step.snapshot.stackFrames
  const frame = frames[frames.length - 1]
  return frame ? `当前递归层处理 L1[${frame.i}]、L2[${frame.j}]，进位为 ${frame.carry}` : '递归调用栈已清空'
}

function describeSum(step: AlgorithmStep): string {
  const { l1, l2, pointers, carryIn, currentDigits } = step.snapshot
  const a = currentDigits.l1 ?? 0
  const b = currentDigits.l2 ?? 0
  const i = pointers.l1 < 0 ? 'null' : `L1[${pointers.l1}]`
  const j = pointers.l2 < 0 ? 'null' : `L2[${pointers.l2}]`
  const absent = [pointers.l1 < 0 && l1.length > 0 ? 'L1' : '', pointers.l2 < 0 && l2.length > 0 ? 'L2' : '']
    .filter(Boolean)
    .join('、')
  const absence = absent ? `；${absent}已结束，本轮按 0 补位` : ''
  return `取 ${i}=${a} 与 ${j}=${b}，再加上轮进位 ${carryIn}，得到 ${a}+${b}+${carryIn}=${currentDigits.sum ?? a + b + carryIn}${absence}。`
}

export function explainStep(step: AlgorithmStep, nextStep?: AlgorithmStep): StepExplanation {
  const { snapshot, token, description } = step
  const a = snapshot.currentDigits.l1 ?? 0
  const b = snapshot.currentDigits.l2 ?? 0
  const sum = snapshot.currentDigits.sum ?? a + b + snapshot.carryIn
  const digit = snapshot.currentDigits.digit ?? sum % 10
  const operationByToken: Record<string, string> = {
    'init.sentinel': '建立结果链表起点',
    'init.pointer': '定位结果尾指针',
    'init.carry': '初始化进位',
    'loop.check': '判断循环是否继续',
    'loop.readL1': '读取 L1 当前位',
    'loop.readL2': '读取 L2 当前位',
    'loop.moveL1': 'L1 进入下一位',
    'loop.moveL2': 'L2 进入下一位',
    'loop.compute': '计算当前位总和',
    'loop.alignDigits': '对齐输入位',
    'loop.allocateNode': '申请结果节点',
    'node.allocate': '申请递归结果节点',
    'loop.splitDigit': '拆出本位数字',
    'loop.splitCarry': '拆出进位',
    'loop.createNode': '把个位写入结果',
    'split.digit': '拆出递归本位数字',
    'split.carry': '准备下一层进位',

    'loop.updateCarry': '保存下一轮进位',
    'loop.moveResult': '推进结果尾指针',
    'return.result': '返回相加结果',
    'entry.call': '进入递归调用',
    'base.check': '提出递归停止条件',
    'base.evaluate': '逐项判断能否停止',
    'base.return': '停止递归并返回空节点',
    'compute.sum': '计算当前位总和',
    'node.create': '创建当前位结果节点',
    'recurse.call': '深入处理下一位',
    'recurse.return': '接回下一位的结果链',
    'return.node': '将结果节点交还上一层',
  }
  const narrationByToken: Record<string, string> = {
    'init.sentinel': '先放一个不参与答案的哨兵头结点；后续统一从它后面接结果，避免单独处理首节点。',
    'init.pointer': '尾指针 p 从哨兵开始；每次算出一位都接到 p 后面，结果顺序因此与输入位序一致。',
    'init.carry': '两个个位相加最多产生一次进位，所以先把 carry 设为 0，表示还没有前一位传来的余数。',
    'loop.check': `检查 L1、L2 是否还有节点，或 carry 是否非 0；${snapshot.pointers.l1 < 0 && snapshot.pointers.l2 < 0 && snapshot.carryIn === 0 ? '三者都已结束，因此可以安全返回。' : '只要有一项未处理，就必须再算一位。'}`,
    'loop.readL1': snapshot.pointers.l1 < 0 ? 'L1 当前没有节点，把缺少的这一位当作 0；这样较短的链表也能继续与另一条相加。' : `读取 L1[${snapshot.pointers.l1}]=${a}；从个位开始相加，所以先取出 L1 当前节点的数字。`,
    'loop.readL2': snapshot.pointers.l2 < 0 ? 'L2 当前没有节点，把缺少的这一位当作 0；不需要为长度不同的输入另写分支。' : `读取 L2[${snapshot.pointers.l2}]=${b}；两条链表相同位置代表相同数位，稍后要和 L1 这一位相加。`,
    'loop.moveL1': `刚才参与求和的是 L1[${Math.max(0, snapshot.pointers.l1 - 1)}]=${a}；现在只让 L1 前进到索引 ${snapshot.pointers.l1}，L2 暂时不动。`,
    'loop.moveL2': `L2 的当前值 ${b} 已参与本轮；现在 L2 前进到索引 ${snapshot.pointers.l2}，两条链表各自移动。`,
    'loop.compute': `${describeSum(step)} 现在只得到总和 ${sum}；还不能直接写入答案，因为需要把个位和进位分开处理。`,
    'loop.allocateNode': `为答案数字 ${digit} 准备一个新节点；它现在还悬空，尚未连到哨兵后面的结果链表。`,
    'node.allocate': `先为当前位 ${digit} 准备节点；它暂时没有 next，因为代表更高位的子链表还没算出来。`,
    'loop.splitDigit': `总和 ${sum} 除以 10，余数是 ${digit}；我们只把这个个位放入答案，十位不能丢，要留作进位。`,
    'loop.splitCarry': `总和 ${sum} 中超过个位的部分是 ${snapshot.carryOut}；把它带到下一位相加，当前节点仍只存 ${digit}。`,
    'split.digit': `当前和 ${sum} 的个位是 ${digit}；先记在这一层，等更高位算完再与子链表接起来。`,
    'split.carry': `超过个位的部分 ${snapshot.carryOut} 要交给下一层；所以递归参数除了移动两个输入节点，还要带上这个进位。`,
    'loop.createNode': `把新节点 ${digit} 接到结果链表尾部；这样答案按个位到高位依次长出来，不会覆盖前面的节点。`,
    'loop.updateCarry': `carry 从 ${snapshot.carryIn} 更新为 ${snapshot.carryOut}；这个值代表本轮十位，下一位相加时必须带上。`,
    'loop.moveResult': `新节点 ${digit} 已接入结果链表；p 跟到最新尾节点，下一次追加就不会插错位置。`,
    'return.result': `输入位和剩余进位都处理完了；返回哨兵后的链表 [${snapshot.result.join(', ')}]，哨兵本身不属于答案。`,
    'entry.call': `${describeFrame(step)}；递归函数把这一位的工作单独放进调用帧，之后再向下一位深入。`,
    'base.check': '先明确递归什么时候能结束：两个输入都没有节点，并且没有待传递进位。',
    'base.evaluate': `现在检查具体状态：L1${snapshot.pointers.l1 < 0 ? '已结束' : '还有节点'}，L2${snapshot.pointers.l2 < 0 ? '已结束' : '还有节点'}，carry=${snapshot.carryIn}；${snapshot.pointers.l1 < 0 && snapshot.pointers.l2 < 0 && snapshot.carryIn === 0 ? '三个条件全满足，返回 null。' : '仍有内容需要处理，不能结束。'}`,
    'base.return': '两条链表都已到末尾且没有进位，返回 null 作为结果链的终点；继续递归只会多造一个错误节点。',
    'compute.sum': `${describeSum(step)} 先得到 ${sum}，递归这一层只负责产出一个个位数字；随后把剩余部分作为参数交给下一层。`,
    'node.create': `当前递归帧的节点值是 ${digit}；节点先保留在本层，下一步深入递归计算它的 next 链。`,
    'recurse.call': `当前节点保存 ${digit}，现在把两个输入都前进一位，并把进位 ${snapshot.carryOut} 交给下一层；先算后面的链，再回头连接。`,
    'recurse.return': `更高位子链表 ${snapshot.result.length > 1 ? `[${snapshot.result.slice(1).join(', ')}]` : 'null'} 已返回；把它接到节点 ${digit} 的 next，当前层的答案链才完整。`,
    'return.node': snapshot.stackFrames.length === 0
      ? `递归全部结束，主函数取得结果链 [${snapshot.result.join(', ')}]；按个位到高位读出，得到原数的和。`
      : `当前层完整链为 [${snapshot.result.join(', ')}]；把链头交还上一层，让它接在自己的节点后面。`,
  }
  return {
    operation: operationByToken[token] ?? '执行算法步骤',
    narration: narrationByToken[token] ?? snapshot.notes[0] ?? description,
    nextHint: nextStepHint(step, nextStep),
  }
}
