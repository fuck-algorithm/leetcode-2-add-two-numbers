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
    'loop.moveL1': 'L1 已独立前进；接下来 L2 也会移动，两个输入长度不同仍能按位对齐。',
    'loop.moveL2': '两个输入游标都更新完；接下来回到循环条件，检查是否还要处理下一位。',
    'loop.alignDigits': '先确定两条链表各自当前的位置；接下来分别读取，短链表到头时按 0 补位。',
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
    'base.check': '终止条件正在检查；满足时返回 null，否则继续计算当前位。',
    'base.return': '已确认没有输入位和剩余进位；接下来把 null 作为递归链表的终点返回。',
    'compute.sum': '当前位数字已计算；接下来创建本层节点，再递归处理更高一位。',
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
    'base.check': '检查递归停止条件',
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
    'loop.readL1': snapshot.pointers.l1 < 0 ? 'L1 当前没有节点，把缺少的这一位当作 0；这样较短的链表也能继续与另一条相加。' : `读取 L1[${snapshot.pointers.l1}]=${a}；链表从个位开始存数，因此这是当前要相加的位。`,
    'loop.readL2': snapshot.pointers.l2 < 0 ? 'L2 当前没有节点，把缺少的这一位当作 0；不需要为长度不同的输入另写分支。' : `读取 L2[${snapshot.pointers.l2}]=${b}；它会与 L1 的当前位和 carry 一起决定结果数字。`,
    'loop.moveL1': `本轮的 L1 当前位 ${a} 已参与求和；L1 游标现在前进到索引 ${snapshot.pointers.l1}，下一轮将读取这里。`,
    'loop.moveL2': `本轮的 L2 当前位 ${b} 已参与求和；L2 游标现在前进到索引 ${snapshot.pointers.l2}，下一轮将读取这里。`,
    'loop.compute': `${describeSum(step)} 这一步先只确定总和；下一步再拆成本位数字和进位。`,
    'loop.allocateNode': `已经算出本位数字 ${digit}；先申请保存它的新节点，但此刻还没有连入结果链表。`,
    'node.allocate': `本层数字 ${digit} 已确定；先申请一个节点对象保存它，等更高位递归返回后再连接 next。`,
    'loop.splitDigit': `把总和 ${sum} 除以 10 取余，得到本位数字 ${digit}；它将成为结果链表的新节点。`,
    'loop.splitCarry': `把总和 ${sum} 除以 10 取整，得到进位 ${snapshot.carryOut}；它只影响下一位，不写进当前节点。`,
    'split.digit': `当前总和 ${sum} 对 10 取余得到 ${digit}；这是本层输出的数字，先暂存在当前递归帧。`,
    'split.carry': `当前总和 ${sum} 整除 10 得到进位 ${snapshot.carryOut}；下一层递归会把它加到更高一位。`,
    'loop.createNode': `本位计算得到 ${sum}，只把个位 ${digit} 新建为结果节点；十位 ${snapshot.carryOut} 不丢弃，而是交给下一轮。`,
    'loop.updateCarry': `carry 从 ${snapshot.carryIn} 更新为 ${snapshot.carryOut}；这个值代表本轮十位，下一位相加时必须带上。`,
    'loop.moveResult': `新节点 ${digit} 已接入结果链表；p 跟到最新尾节点，下一次追加就不会插错位置。`,
    'return.result': `输入位和剩余进位都处理完了；返回哨兵后的链表 [${snapshot.result.join(', ')}]，哨兵本身不属于答案。`,
    'entry.call': `${describeFrame(step)}；递归函数把这一位的工作单独放进调用帧，之后再向下一位深入。`,
    'base.check': `准备停止递归前，确认两条输入都没有当前位且进位为 0；${snapshot.pointers.l1 < 0 && snapshot.pointers.l2 < 0 && snapshot.carryIn === 0 ? '条件满足，不需要再创建节点。' : '条件尚未满足，还要生成当前位。'}`,
    'base.return': '两条链表都已到末尾且没有进位，返回 null 作为结果链的终点；继续递归只会多造一个错误节点。',
    'compute.sum': `${describeSum(step)} 个位 ${digit} 归当前节点，进位 ${snapshot.carryOut} 作为下一层参数继续计算。`,
    'node.create': `把 ${sum} 的个位 ${digit} 创建为当前节点；更高位由下一层递归计算，再接到它的 next。`,
    'recurse.call': `当前位已得到 ${digit}，带着进位 ${snapshot.carryOut} 递归处理下一对节点；先深入到底，返回时再连接结果链。`,
    'recurse.return': `更低位的结果链已经返回；把它接在当前节点 ${digit} 后面，逐层回退就能恢复正确位序。`,
    'return.node': snapshot.stackFrames.length === 0
      ? `递归全部结束，主函数取得结果链 [${snapshot.result.join(', ')}]；这个链表就是最终答案。`
      : `本层构造的链表头是 ${snapshot.result.length ? `[${snapshot.result.join(', ')}]` : 'null'}；将它交还调用者，供上一层连接。`,
  }
  return {
    operation: operationByToken[token] ?? '执行算法步骤',
    narration: narrationByToken[token] ?? snapshot.notes[0] ?? description,
    nextHint: nextStepHint(step, nextStep),
  }
}
