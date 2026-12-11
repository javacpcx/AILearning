import { Download, RotateCcw } from 'lucide-react'
import { type ReactNode, useRef } from 'react'
import { useI18n } from '../i18n/useI18n'

interface SvgExportFrameProps {
  title: string
  filename: string
  subtitle?: string
  onReset?: () => void
  headerActions?: ReactNode
  footer?: ReactNode
  children: (svgRef: React.RefObject<SVGSVGElement | null>) => ReactNode
}

export function SvgExportFrame({
  title,
  filename,
  subtitle,
  onReset,
  headerActions,
  footer,
  children,
}: SvgExportFrameProps) {
  const { extra } = useI18n()
  const svgRef = useRef<SVGSVGElement | null>(null)

  const handleExportSvg = () => {
    const svgEl = svgRef.current
    if (!svgEl) return

    const clone = svgEl.cloneNode(true) as SVGSVGElement
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')

    const isDark = document.documentElement.classList.contains('dark')
    const bgColor = isDark ? '#131b2b' : '#ffffff'
    const viewBox = clone.getAttribute('viewBox') || '0 0 640 420'
    const [, , vbW, vbH] = viewBox.split(/\s+/).map(Number)

    // Inject clean background rect for standalone SVG export
    const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    bgRect.setAttribute('x', '0')
    bgRect.setAttribute('y', '0')
    bgRect.setAttribute('width', String(vbW || 640))
    bgRect.setAttribute('height', String(vbH || 420))
    bgRect.setAttribute('fill', bgColor)
    clone.insertBefore(bgRect, clone.firstChild)

    // Embed typography defaults
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
    style.textContent = `
      text { font-family: 'Inter', 'Noto Sans TC', sans-serif; }
      .mono { font-family: 'JetBrains Mono', monospace; }
    `
    clone.insertBefore(style, clone.firstChild)

    const serializer = new XMLSerializer()
    const source = `<?xml version="1.0" encoding="UTF-8"?>\n${serializer.serializeToString(clone)}`
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = filename.endsWith('.svg') ? filename : `${filename}.svg`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/70">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] break-words">{title}</h3>
          {subtitle && (
            <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">{subtitle}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
          {headerActions}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-indigo-400 transition-colors cursor-pointer"
              title={extra.svgFrame.resetTitle}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {extra.svgFrame.reset}
            </button>
          )}
          <button
            type="button"
            onClick={handleExportSvg}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer shadow-xs"
            title={extra.svgFrame.exportTitle}
          >
            <Download className="w-3.5 h-3.5" />
            {extra.svgFrame.exportSvg}
          </button>
        </div>
      </div>

      <div className="grid-paper-card p-2.5 sm:p-4 overflow-x-auto">
        {children(svgRef)}
      </div>

      {footer && (
        <div className="px-3 sm:px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/50 min-w-0">
          {footer}
        </div>
      )}
    </div>
  )
}
