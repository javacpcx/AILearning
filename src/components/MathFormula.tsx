import katex from 'katex'
import { useMemo } from 'react'

interface MathFormulaProps {
  latex: string
  display?: boolean
  className?: string
}

export function MathFormula({ latex, display = false, className = '' }: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      })
    } catch {
      return latex
    }
  }, [latex, display])

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
