import { useEffect } from 'react'
import './IdeaModal.css'

interface IdeaModalProps {
  open: boolean
  title: string
  content: string
  onClose: () => void
}

export function IdeaModal({ open, title, content, onClose }: IdeaModalProps) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="idea-modal-overlay" role="dialog" aria-modal="true">
      <div className="idea-modal">
        <div className="idea-modal-header">
          <h2>{title}</h2>
          <button type="button" onClick={onClose} aria-label="关闭">
            关闭
          </button>
        </div>
        <pre className="idea-modal-body">{content}</pre>
      </div>
      <button type="button" className="idea-modal-mask" onClick={onClose} aria-label="关闭弹窗" />
    </div>
  )
}
