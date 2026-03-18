import { HOT_100_URL, LEETCODE_PROBLEM_URL, PROBLEM_TITLE, REPOSITORY_URL } from '../config/site'
import './Header.css'

interface HeaderProps {
  stars: number
  loadingStars: boolean
  onOpenIdea: () => void
}

export function Header({ stars, loadingStars, onOpenIdea }: HeaderProps) {
  return (
    <header className="header">
      <div className="header-left">
        <a href={HOT_100_URL} target="_blank" rel="noopener noreferrer" className="back-link">
          ← 返回 Leetcode Hot 100
        </a>
      </div>

      <div className="header-center">
        <a
          href={LEETCODE_PROBLEM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="problem-title-link"
          data-testid="leetcode-link"
        >
          {PROBLEM_TITLE}
        </a>
      </div>

      <div className="header-right">
        <button type="button" className="idea-button" onClick={onOpenIdea}>
          算法思路
        </button>

        <a
          href={REPOSITORY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="github-link"
          data-testid="github-link"
          title="单击去 GitHub 给项目点个 Star 支持一下"
          aria-label="GitHub Repository"
        >
          <svg className="github-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.38.6.1.8-.26.8-.58v-2.2c-3.34.72-4.04-1.42-4.04-1.42-.54-1.38-1.32-1.75-1.32-1.75-1.1-.75.08-.73.08-.73 1.2.09 1.83 1.23 1.83 1.23 1.07 1.83 2.8 1.3 3.5 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.93 0-1.32.47-2.38 1.24-3.22-.13-.3-.54-1.53.11-3.18 0 0 1.01-.32 3.3 1.23a11.53 11.53 0 0 1 6.02 0c2.3-1.55 3.3-1.23 3.3-1.23.65 1.65.24 2.88.12 3.18.76.84 1.23 1.9 1.23 3.22 0 4.6-2.8 5.63-5.48 5.92.44.38.82 1.1.82 2.22v3.3c0 .32.2.69.8.57A12 12 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
          </svg>
          <span className="star-count" data-testid="github-stars">
            ★ {loadingStars ? '...' : stars}
          </span>
        </a>
      </div>
    </header>
  )
}
