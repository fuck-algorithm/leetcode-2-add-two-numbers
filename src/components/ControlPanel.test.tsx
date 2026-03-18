import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ControlPanel } from './ControlPanel'

describe('ControlPanel', () => {
  it('renders keyboard shortcut hints', () => {
    render(
      <ControlPanel
        currentStep={1}
        totalSteps={10}
        isPlaying={false}
        speed={1}
        onPrevious={vi.fn()}
        onNext={vi.fn()}
        onPlayPause={vi.fn()}
        onReset={vi.fn()}
        onSeek={vi.fn()}
        onSpeedChange={vi.fn()}
        onShare={vi.fn()}
      />
    )

    expect(screen.getByTestId('prev-button')).toHaveTextContent('(←)')
    expect(screen.getByTestId('next-button')).toHaveTextContent('(→)')
    expect(screen.getByTestId('play-pause-button')).toHaveTextContent('(Space)')
    expect(screen.getByText('1.0x')).toBeInTheDocument()
  })
})
