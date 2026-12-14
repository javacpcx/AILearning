import { Calculator, RotateCcw, Sparkles } from 'lucide-react'
import { type ReactNode } from 'react'
import { HANDCALC_UI } from '../../i18n/handCalcUiStrings'
import { useI18n } from '../../i18n/useI18n'
import { MathFormula } from '../MathFormula'

export interface CalcStepItem {
  title: string
  latex: string
  note: string
  accent?: 'indigo' | 'emerald' | 'amber' | 'rose'
}

export interface CalcScenario {
  label: string
  apply: () => void
}

interface HandCalcFrameProps {
  subtitle: string
  scenarios?: CalcScenario[]
  onReset: () => void
  inputs: ReactNode
  steps: CalcStepItem[]
  summaryBadge?: string
}

const ACCENT_RING: Record<NonNullable<CalcStepItem['accent']>, string> = {
  indigo: 'bg-indigo-600 text-white',
  emerald: 'bg-emerald-600 text-white',
  amber: 'bg-amber-600 text-white',
  rose: 'bg-rose-600 text-white',
}

export function NumInput({
  label,
  value,
  onChange,
  step = 0.1,
  min,
  max,
  accentClass = 'text-indigo-700 dark:text-indigo-300',
}: {
  label: string
  value: number
  onChange: (next: number) => void
  step?: number
  min?: number
  max?: number
  accentClass?: string
}) {
  return (
    <label className="flex flex-col gap-1 min-w-0">
      <span className={`text-[11px] font-mono-code font-bold truncate ${accentClass}`}>
        {label}
      </span>
      <input
        type="number"
        step={step}
        min={min}
        max={max}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const parsed = Number(e.target.value)
          if (!Number.isFinite(parsed)) return
          let clamped = parsed
          if (min !== undefined && clamped < min) clamped = min
          if (max !== undefined && clamped > max) clamped = max
          onChange(clamped)
        }}
        className="w-full px-2 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs sm:text-sm font-mono-code font-semibold text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
      />
    </label>
  )
}

export function HandCalcFrame({
  subtitle,
  scenarios,
  onReset,
  inputs,
  steps,
  summaryBadge,
}: HandCalcFrameProps) {
  const { locale } = useI18n()
  const ui = HANDCALC_UI[locale]

  return (
    <div className="space-y-4">
      {/* Intro & Scenario Presets Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]/80">
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed flex items-center gap-1.5">
          <Calculator className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>{subtitle}</span>
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {scenarios && scenarios.length > 0 && (
            <>
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                {ui.presetsLabel}
              </span>
              {scenarios.map((sc, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={sc.apply}
                  className="px-2 py-1 rounded-md text-[11px] font-semibold bg-amber-500/12 text-amber-800 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500 hover:text-white transition-colors cursor-pointer"
                >
                  {sc.label}
                </button>
              ))}
            </>
          )}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-indigo-400 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            {ui.resetBtn}
          </button>
        </div>
      </div>

      {/* Editable Numeric Inputs Panel */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/6 p-3 sm:p-3.5 space-y-2.5">
        <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          {ui.editHint}
        </div>
        {inputs}
      </div>

      {/* Live Step-by-Step KaTeX Worked Derivation */}
      <div className="space-y-2.5">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/60 p-3 space-y-1.5"
          >
            <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono-code font-bold shrink-0 ${
                  ACCENT_RING[step.accent ?? 'indigo']
                }`}
              >
                {ui.stepPrefix} {idx + 1}
              </span>
              <span>{step.title}</span>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]/70 px-3 py-2 overflow-x-auto katex-compact">
              <MathFormula latex={step.latex} display />
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{step.note}</p>
          </div>
        ))}
      </div>

      {summaryBadge && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300 text-center">
          {summaryBadge}
        </div>
      )}
    </div>
  )
}
