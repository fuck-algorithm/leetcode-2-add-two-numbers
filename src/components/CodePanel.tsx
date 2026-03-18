import { useMemo } from 'react'
import Prism from 'prismjs'
import 'prismjs/components/prism-java'
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-go'
import 'prismjs/components/prism-javascript'
import 'prismjs/themes/prism-tomorrow.css'
import { DebugVariable, Language, SolutionDefinition } from '../algorithms/types'
import './CodePanel.css'

const LANGUAGE_OPTIONS: Language[] = ['java', 'python', 'go', 'javascript']

const PRISM_LANGUAGE_MAP: Record<Language, string> = {
  java: 'java',
  python: 'python',
  go: 'go',
  javascript: 'javascript',
}

interface CodePanelProps {
  solution: SolutionDefinition
  language: Language
  onLanguageChange: (language: Language) => void
  activeToken: string
  debugVars: DebugVariable[]
}

interface RenderLine {
  line: string
  html: string
}

function sortVars(vars: DebugVariable[]): DebugVariable[] {
  return [...vars].sort((a, b) => a.name.localeCompare(b.name))
}

export function CodePanel({
  solution,
  language,
  onLanguageChange,
  activeToken,
  debugVars,
}: CodePanelProps) {
  const codeBundle = solution.codeByLanguage[language]
  const lines = useMemo(() => codeBundle.source.split('\n'), [codeBundle.source])
  const activeLines = useMemo(() => new Set(codeBundle.lineMap[activeToken] ?? []), [codeBundle.lineMap, activeToken])

  const renderedLines = useMemo(() => {
    const prismKey = PRISM_LANGUAGE_MAP[language]
    const grammar = (Prism.languages[prismKey] ?? Prism.languages.javascript) as Prism.Grammar
    return lines.map<RenderLine>((line) => ({
      line,
      html: Prism.highlight(line || ' ', grammar, prismKey),
    }))
  }, [lines, language])

  const varsByLine = useMemo(() => {
    const next = new Map<number, DebugVariable[]>()
    for (const variable of debugVars) {
      const mappedLines = codeBundle.lineMap[variable.token] ?? []
      for (const lineNumber of mappedLines) {
        const exists = next.get(lineNumber) ?? []
        exists.push(variable)
        next.set(lineNumber, exists)
      }
    }
    for (const [lineNumber, vars] of next.entries()) {
      next.set(lineNumber, sortVars(vars))
    }
    return next
  }, [codeBundle.lineMap, debugVars])

  return (
    <aside className="code-panel" data-testid="code-panel">
      <div className="code-header">
        <div className="code-header-title">{solution.name}</div>
        <div className="language-switcher">
          {LANGUAGE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={option === language ? 'lang-btn active' : 'lang-btn'}
              onClick={() => onLanguageChange(option)}
            >
              {option === 'javascript' ? 'JavaScript' : option.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="code-body">
        <pre className="code-pre">
          {renderedLines.map((line, index) => {
            const lineNumber = index + 1
            const vars = varsByLine.get(lineNumber) ?? []
            return (
              <div
                key={lineNumber}
                className={activeLines.has(lineNumber) ? 'code-line active' : 'code-line'}
                data-testid={`code-line-${lineNumber}`}
              >
                <span className="line-no">{lineNumber}</span>
                <code className={`language-${PRISM_LANGUAGE_MAP[language]}`} dangerouslySetInnerHTML={{ __html: line.html }} />
                {vars.length > 0 ? (
                  <span className="line-vars">
                    {vars.map((variable, varIndex) => (
                      <span key={`${variable.name}-${varIndex}`} className={`var-pill ${variable.type}`}>
                        {variable.name}: {variable.value}
                      </span>
                    ))}
                  </span>
                ) : null}
              </div>
            )
          })}
        </pre>
      </div>
    </aside>
  )
}
