import { useCallback, useEffect, useMemo, useState } from 'react'
import { getSolutionById, SOLUTIONS } from './algorithms/registry'
import { Language, SolutionId } from './algorithms/types'
import { CodePanel } from './components/CodePanel'
import { ControlPanel } from './components/ControlPanel'
import { DataInput } from './components/DataInput'
import { FloatingBall } from './components/FloatingBall'
import { Header } from './components/Header'
import { IdeaModal } from './components/IdeaModal'
import { VisualizationPanel } from './components/VisualizationPanel'
import { useGithubStars } from './hooks/useGithubStars'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useStoredPreference } from './hooks/useStoredPreference'
import { parseListInput } from './utils/input'
import { explainStep } from './core/stepExplanation'
import './App.css'

const DEFAULT_L1 = [2, 4, 3]
const DEFAULT_L2 = [5, 6, 4]
const DEFAULT_SOLUTION: SolutionId = 'iterative'

function isSolutionId(value: string | null): value is SolutionId {
  return value === 'iterative' || value === 'recursive'
}

function parseStep(value: string | null): number | null {
  if (!value) return null
  const step = Number(value)
  if (!Number.isFinite(step) || step < 0) return null
  return Math.floor(step)
}

function parseListFromQuery(value: string | null): number[] | null {
  if (!value) return null
  const parsed = parseListInput(value, 'Query')
  return parsed.ok ? parsed.values : null
}

function App() {
  const [l1, setL1] = useState<number[]>(DEFAULT_L1)
  const [l2, setL2] = useState<number[]>(DEFAULT_L2)
  const [solutionId, setSolutionId] = useState<SolutionId>(DEFAULT_SOLUTION)
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [ideaOpen, setIdeaOpen] = useState(false)
  const [shareMessage, setShareMessage] = useState('')

  const { value: language, setValue: setLanguage } = useStoredPreference<Language>(
    'preferred-code-language',
    'java'
  )
  const { value: speed, setValue: setSpeed } = useStoredPreference<number>('preferred-play-speed', 1)

  const { stars, loading: loadingStars } = useGithubStars()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    const nextSolution = params.get('solution')
    if (isSolutionId(nextSolution)) {
      setSolutionId(nextSolution)
    }

    const queryL1 = parseListFromQuery(params.get('l1'))
    const queryL2 = parseListFromQuery(params.get('l2'))
    if (queryL1 && queryL2) {
      setL1(queryL1)
      setL2(queryL2)
    }

    const queryStep = parseStep(params.get('step'))
    if (queryStep !== null) {
      setCurrentStep(queryStep)
    }
  }, [])

  const activeSolution = useMemo(() => getSolutionById(solutionId), [solutionId])
  const steps = useMemo(() => activeSolution.buildSteps(l1, l2), [activeSolution, l1, l2])

  useEffect(() => {
    if (currentStep >= steps.length) {
      setCurrentStep(Math.max(0, steps.length - 1))
    }
  }, [currentStep, steps.length])

  useEffect(() => {
    if (!isPlaying) return
    if (currentStep >= steps.length - 1) {
      setIsPlaying(false)
      return
    }

    const delay = Math.max(120, Math.round(900 / speed))
    const timer = window.setTimeout(() => {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1))
    }, delay)

    return () => window.clearTimeout(timer)
  }, [isPlaying, currentStep, steps.length, speed])

  useEffect(() => {
    if (!shareMessage) return
    const timer = window.setTimeout(() => {
      setShareMessage('')
    }, 1600)
    return () => window.clearTimeout(timer)
  }, [shareMessage])

  const current = steps[currentStep] ?? steps[0]
  const explanation = current ? explainStep(current, steps[currentStep + 1]) : null

  const goPrevious = useCallback(() => setCurrentStep((prev) => Math.max(0, prev - 1)), [])
  const goNext = useCallback(
    () => setCurrentStep((prev) => Math.min(Math.max(steps.length - 1, 0), prev + 1)),
    [steps.length]
  )
  const togglePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev)
  }, [])
  const reset = useCallback(() => {
    setCurrentStep(0)
    setIsPlaying(false)
  }, [])
  const seek = useCallback(
    (step: number) => {
      setCurrentStep(Math.max(0, Math.min(steps.length - 1, step)))
    },
    [steps.length]
  )

  useKeyboardShortcuts({
    onPrevious: goPrevious,
    onNext: goNext,
    onPlayPause: togglePlayPause,
    onReset: reset,
  })

  const handleShare = useCallback(async () => {
    const params = new URLSearchParams({
      solution: solutionId,
      l1: l1.join(','),
      l2: l2.join(','),
      step: String(currentStep),
    })
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      setShareMessage('已复制分享链接')
    } catch {
      setShareMessage('复制失败，请手动复制地址栏链接')
    }
  }, [solutionId, l1, l2, currentStep])

  if (!current) return null

  return (
    <div className="app">
      <Header stars={stars} loadingStars={loadingStars} onOpenIdea={() => setIdeaOpen(true)} />

      <DataInput
        l1={l1}
        l2={l2}
        solutions={SOLUTIONS}
        activeSolutionId={solutionId}
        onSolutionChange={(id) => {
          setSolutionId(id)
          setCurrentStep(0)
          setIsPlaying(false)
        }}
        onApply={(nextL1, nextL2) => {
          setL1(nextL1)
          setL2(nextL2)
          setCurrentStep(0)
          setIsPlaying(false)
        }}
      />

      <main className="app-main">
        <section className="canvas-column">
          <VisualizationPanel snapshot={current.snapshot} scene={activeSolution.scene} />
          {explanation ? (
            <div className="step-description" data-testid="step-explanation" aria-live="polite">
              <div className="step-explanation-heading">
                <span className="step-description-title">{explanation.operation}</span>
                <span className="step-counter">第 {currentStep + 1} / {steps.length} 步</span>
              </div>
              <p>{explanation.narration}</p>
              <p className="step-next-hint"><span>下一步</span>{explanation.nextHint}</p>
              <span className="step-description-detail">代码位置：{current.description}</span>
            </div>
          ) : null}
        </section>

        <section className="side-column">
          <CodePanel
            solution={activeSolution}
            language={language}
            onLanguageChange={setLanguage}
            activeToken={current.token}
            debugVars={current.debugVars}
          />
          <ControlPanel
            currentStep={currentStep}
            totalSteps={steps.length}
            isPlaying={isPlaying}
            speed={speed}
            onPrevious={goPrevious}
            onNext={goNext}
            onPlayPause={togglePlayPause}
            onReset={reset}
            onSeek={seek}
            onSpeedChange={setSpeed}
            onShare={handleShare}
          />
        </section>
      </main>

      {shareMessage ? <div className="share-toast">{shareMessage}</div> : null}

      <FloatingBall />

      <IdeaModal
        open={ideaOpen}
        title={activeSolution.name}
        content={activeSolution.ideaMarkdown}
        onClose={() => setIdeaOpen(false)}
      />
    </div>
  )
}

export default App
