import { PLAY_SPEED_OPTIONS } from '../config/site'
import { Timeline } from './Timeline'
import './ControlPanel.css'

interface ControlPanelProps {
  currentStep: number
  totalSteps: number
  isPlaying: boolean
  speed: number
  onPrevious: () => void
  onNext: () => void
  onPlayPause: () => void
  onReset: () => void
  onSeek: (step: number) => void
  onSpeedChange: (speed: number) => void
  onShare: () => void
}

export function ControlPanel({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  onPrevious,
  onNext,
  onPlayPause,
  onReset,
  onSeek,
  onSpeedChange,
  onShare,
}: ControlPanelProps) {
  const isFirst = currentStep <= 0
  const isLast = currentStep >= totalSteps - 1

  return (
    <section className="control-panel" data-testid="control-panel">
      <div className="button-row">
        <button type="button" onClick={onPrevious} disabled={isFirst} data-testid="prev-button">
          上一步 (←)
        </button>
        <button type="button" onClick={onPlayPause} data-testid="play-pause-button">
          {isPlaying ? '暂停 (Space)' : '播放 (Space)'}
        </button>
        <button type="button" onClick={onNext} disabled={isLast} data-testid="next-button">
          下一步 (→)
        </button>
        <button type="button" onClick={onReset} data-testid="reset-button">
          重置 (R)
        </button>
        <button type="button" onClick={onShare}>
          导出分享
        </button>
      </div>

      <div className="speed-row">
        <span>播放速度</span>
        <div className="speed-options">
          {PLAY_SPEED_OPTIONS.map((option) => (
            <button
              type="button"
              key={option}
              className={option === speed ? 'speed-btn active' : 'speed-btn'}
              onClick={() => onSpeedChange(option)}
            >
              {option.toFixed(1)}x
            </button>
          ))}
        </div>
      </div>

      <Timeline currentStep={currentStep} totalSteps={totalSteps} onSeek={onSeek} />
    </section>
  )
}
