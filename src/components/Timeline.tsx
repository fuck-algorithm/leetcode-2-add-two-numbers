import { useRef } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import './Timeline.css'

interface TimelineProps {
  currentStep: number
  totalSteps: number
  onSeek: (step: number) => void
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function Timeline({ currentStep, totalSteps, onSeek }: TimelineProps) {
  const trackRef = useRef<HTMLDivElement>(null)

  const maxIndex = Math.max(0, totalSteps - 1)
  const progress = maxIndex === 0 ? 0 : currentStep / maxIndex

  const seekByClientX = (clientX: number) => {
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1)
    const step = Math.round(ratio * maxIndex)
    onSeek(step)
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    seekByClientX(event.clientX)

    const onMove = (moveEvent: PointerEvent) => {
      seekByClientX(moveEvent.clientX)
    }

    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <div className="timeline">
      <div className="timeline-track" ref={trackRef} onPointerDown={onPointerDown}>
        <div className="timeline-played" style={{ width: `${progress * 100}%` }} />
        <div className="timeline-thumb" style={{ left: `${progress * 100}%` }} />
      </div>
      <div className="timeline-text">
        <span>步骤 {currentStep + 1}</span>
        <span>{totalSteps}</span>
      </div>
    </div>
  )
}
