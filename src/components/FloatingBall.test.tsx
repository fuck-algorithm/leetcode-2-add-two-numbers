import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { FloatingBall } from './FloatingBall'

describe('FloatingBall', () => {
  it('shows qr popup on hover', () => {
    render(<FloatingBall />)
    const trigger = screen.getByTestId('floating-ball')
    fireEvent.mouseEnter(trigger)
    expect(screen.getByTestId('qr-popup')).toBeInTheDocument()
    expect(screen.getByTestId('qr-image')).toHaveAttribute('alt', '算法交流群二维码')
  })
})
