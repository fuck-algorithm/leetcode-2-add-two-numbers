export interface ParseResult {
  ok: boolean
  values: number[]
  error?: string
}

export interface InputPreset {
  name: string
  l1: number[]
  l2: number[]
  note: string
}

export const INPUT_PRESETS: InputPreset[] = [
  { name: '示例1', l1: [2, 4, 3], l2: [5, 6, 4], note: '342 + 465 = 807' },
  { name: '示例2', l1: [0], l2: [0], note: '0 + 0 = 0' },
  { name: '示例3', l1: [9, 9, 9, 9, 9, 9, 9], l2: [9, 9, 9, 9], note: '长进位链路' },
  { name: '示例4', l1: [1, 8], l2: [0], note: '81 + 0 = 81' },
]

function isDigitToken(token: string): boolean {
  return /^[0-9]$/.test(token)
}

export function parseListInput(raw: string, fieldName: string): ParseResult {
  const text = raw.trim()
  if (!text) {
    return { ok: false, values: [], error: `${fieldName} 不能为空` }
  }

  const tokens = text.split(',').map((part) => part.trim())
  if (tokens.some((token) => token.length === 0)) {
    return { ok: false, values: [], error: `${fieldName} 包含空值，请检查逗号格式` }
  }

  if (tokens.length < 1 || tokens.length > 100) {
    return { ok: false, values: [], error: `${fieldName} 长度必须在 1 到 100 之间` }
  }

  const values: number[] = []
  for (const token of tokens) {
    if (!isDigitToken(token)) {
      return { ok: false, values: [], error: `${fieldName} 中 "${token}" 不是 0-9 的单个数字` }
    }
    values.push(Number(token))
  }

  // LeetCode #2 规则：数字不允许前导 0（反向链表中对应最高位，即数组最后一位）
  if (values.length > 1 && values[values.length - 1] === 0) {
    return { ok: false, values: [], error: `${fieldName} 的最高位不能是 0` }
  }

  return { ok: true, values }
}

export function parseTwoLists(l1Raw: string, l2Raw: string) {
  const l1Result = parseListInput(l1Raw, 'L1')
  const l2Result = parseListInput(l2Raw, 'L2')
  return { l1Result, l2Result }
}

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

export function generateRandomList(minLen = 1, maxLen = 8): number[] {
  const length = randomInt(minLen, maxLen)
  const values = Array.from({ length }, () => randomInt(0, 9))
  if (length > 1 && values[length - 1] === 0) {
    values[length - 1] = randomInt(1, 9)
  }
  return values
}
