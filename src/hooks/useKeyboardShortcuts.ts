import { useEffect } from 'react'

interface KeyboardShortcutHandlers {
  onPrevious: () => void
  onNext: () => void
  onPlayPause: () => void
  onReset: () => void
}

function shouldIgnoreEvent(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName.toLowerCase()
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true
  return target.isContentEditable
}

export function useKeyboardShortcuts({
  onPrevious,
  onNext,
  onPlayPause,
  onReset,
}: KeyboardShortcutHandlers) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (shouldIgnoreEvent(event.target)) return

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        onPrevious()
        return
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        onNext()
        return
      }

      if (event.key === ' ' || event.code === 'Space') {
        event.preventDefault()
        onPlayPause()
        return
      }

      if (event.key.toLowerCase() === 'r') {
        event.preventDefault()
        onReset()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onNext, onPlayPause, onPrevious, onReset])
}
