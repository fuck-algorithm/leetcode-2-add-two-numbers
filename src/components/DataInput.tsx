import { useEffect, useMemo, useState } from 'react'
import { SolutionDefinition, SolutionId } from '../algorithms/types'
import { generateRandomList, INPUT_PRESETS, parseTwoLists } from '../utils/input'
import './DataInput.css'

interface DataInputProps {
  l1: number[]
  l2: number[]
  solutions: SolutionDefinition[]
  activeSolutionId: SolutionId
  onSolutionChange: (id: SolutionId) => void
  onApply: (nextL1: number[], nextL2: number[]) => void
}

export function DataInput({
  l1,
  l2,
  solutions,
  activeSolutionId,
  onSolutionChange,
  onApply,
}: DataInputProps) {
  const [l1Text, setL1Text] = useState(l1.join(','))
  const [l2Text, setL2Text] = useState(l2.join(','))
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    setL1Text(l1.join(','))
    setL2Text(l2.join(','))
  }, [l1, l2])

  const presetHint = useMemo(
    () => INPUT_PRESETS.find((preset) => preset.l1.join(',') === l1Text && preset.l2.join(',') === l2Text)?.note,
    [l1Text, l2Text]
  )

  const applyFromText = () => {
    const { l1Result, l2Result } = parseTwoLists(l1Text, l2Text)
    if (!l1Result.ok) {
      setErrorMessage(l1Result.error ?? 'L1 输入不合法')
      return
    }
    if (!l2Result.ok) {
      setErrorMessage(l2Result.error ?? 'L2 输入不合法')
      return
    }
    setErrorMessage('')
    onApply(l1Result.values, l2Result.values)
  }

  const applyRandom = () => {
    const nextL1 = generateRandomList()
    const nextL2 = generateRandomList()
    setL1Text(nextL1.join(','))
    setL2Text(nextL2.join(','))
    setErrorMessage('')
    onApply(nextL1, nextL2)
  }

  return (
    <section className="data-input" data-testid="data-input">
      <div className="toolbar-scroll">
        <div className="solution-tabs">
          {solutions.map((solution) => (
            <button
              type="button"
              key={solution.id}
              className={solution.id === activeSolutionId ? 'solution-tab active' : 'solution-tab'}
              onClick={() => onSolutionChange(solution.id)}
            >
              {solution.name}
            </button>
          ))}
        </div>

        <label className="compact-input">
          <span>L1</span>
          <input
            data-testid="l1-input"
            value={l1Text}
            onChange={(event) => setL1Text(event.target.value)}
            placeholder="2,4,3"
          />
        </label>

        <label className="compact-input">
          <span>L2</span>
          <input
            data-testid="l2-input"
            value={l2Text}
            onChange={(event) => setL2Text(event.target.value)}
            placeholder="5,6,4"
          />
        </label>

        <button type="button" className="toolbar-btn primary" onClick={applyFromText} data-testid="apply-btn">
          应用输入
        </button>

        <button type="button" className="toolbar-btn" onClick={applyRandom} data-testid="random-btn">
          随机合法数据
        </button>

        <div className="preset-list">
          {INPUT_PRESETS.map((preset, index) => (
            <button
              type="button"
              key={preset.name}
              className="preset-chip"
              title={preset.note}
              data-testid={`preset-${index}`}
              onClick={() => {
                setL1Text(preset.l1.join(','))
                setL2Text(preset.l2.join(','))
                setErrorMessage('')
                onApply(preset.l1, preset.l2)
              }}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar-status" aria-live="polite">
        {errorMessage ? <span className="error-text">{errorMessage}</span> : <span>{presetHint ?? '输入数字范围: 0-9，长度: 1-100'}</span>}
      </div>
    </section>
  )
}
