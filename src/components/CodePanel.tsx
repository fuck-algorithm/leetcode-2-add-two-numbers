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
  html: string
  indentation: string
}

function renderIndentation(line: string): string {
  const indentation = line.match(/^[ \t]*/)?.[0] ?? ''
  let columns = 0
  let rendered = ''
  for (const character of indentation) {
    const width = character === '\t' ? 4 - (columns % 4) : 1
    rendered += ' '.repeat(width)
    columns += width
  }
  return rendered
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
    return lines.map<RenderLine>((line) => {
      const indentation = line.match(/^[ \t]*/)?.[0] ?? ''
      const code = line.slice(indentation.length)
      return {
        indentation: renderIndentation(line),
        html: Prism.highlight(code || ' ', grammar, prismKey),
      }
    })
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
                <span className="line-no" aria-hidden="true">{lineNumber}</span>
                <div className="line-content">
                  <code className={`language-${PRISM_LANGUAGE_MAP[language]}`}>
                    {line.indentation}
                    <span dangerouslySetInnerHTML={{ __html: line.html }} />
                  </code>
                  {vars.length > 0 ? (
                    <span className="line-vars" aria-label="此步骤变量">
                      {vars.map((variable, varIndex) => (
                        <span key={`${variable.name}-${varIndex}`} className={`var-pill ${variable.type}`}>
                          <span className="var-name">{variable.name}</span>
                          <span className="var-value">{variable.value}</span>
                        </span>
                      ))}
                    </span>
                  ) : null}
                </div>
              </div>
            )
          })}
        </pre>
      </div>
    </aside>
  )
}
