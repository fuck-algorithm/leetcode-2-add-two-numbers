import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('./hooks/useStoredPreference', () => ({
  useStoredPreference: () => ({
    value: 'java',
    setValue: vi.fn(),
    ready: true,
  }),
}))

vi.mock('./hooks/useGithubStars', () => ({
  useGithubStars: () => ({
    stars: 0,
    loading: false,
  }),
}))

import App from './App'

describe('App', () => {
  it('renders problem title and control panel', () => {
    render(<App />)
    expect(screen.getByText('2. 两数相加')).toBeInTheDocument()
    expect(screen.getByTestId('control-panel')).toBeInTheDocument()
    expect(screen.getByTestId('visualization-panel')).toBeInTheDocument()
  })
})
