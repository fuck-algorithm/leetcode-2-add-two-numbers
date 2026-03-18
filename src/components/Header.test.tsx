import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Header } from './Header'

describe('Header', () => {
  it('renders leetcode and github links', () => {
    render(<Header stars={123} loadingStars={false} onOpenIdea={vi.fn()} />)

    expect(screen.getByTestId('leetcode-link')).toHaveAttribute(
      'href',
      'https://leetcode.cn/problems/add-two-numbers/'
    )
    expect(screen.getByTestId('github-link')).toHaveAttribute(
      'href',
      'https://github.com/fuck-algorithm/leetcode-2-add-two-numbers'
    )
    expect(screen.getByTestId('github-stars')).toHaveTextContent('★ 123')
  })
})
