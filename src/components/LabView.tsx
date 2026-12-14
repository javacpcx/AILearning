import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  KeyRound,
  Layers,
  Lightbulb,
  Link2,
  Lock,
  Move3d,
  Scale,
  Sigma,
  Sparkles,
  Target,
  Unlock,
} from 'lucide-react'
import { useState } from 'react'
import { has3DLab, isFreePreview3D } from '../config/proAccess'
import { useProAccess } from '../contexts/useProAccess'
import { CURRICULUM_UNITS, getLayerById, getUnitById } from '../data/curriculum'
import { PRO_UI } from '../i18n/proUiStrings'
import { useI18n } from '../i18n/useI18n'
import { SimulatorRegistry } from '../simulators/SimulatorRegistry'
import { Simulator3DRegistry } from '../simulators/three/Simulator3DRegistry'
import type { CurriculumUnit } from '../types/curriculum'
import { AlgorithmThumbnail } from './AlgorithmThumbnail'
import { HandCalcRegistry } from './handcalc/HandCalcRegistry'
import { MathFormula } from './MathFormula'
import { VoiceNarrationBar } from './VoiceNarrationBar'

interface LabViewProps {
  unit: CurriculumUnit
  onSelectUnit: (unitId: string) => void
  onBackToPoster: () => void
}

export function LabView({ unit, onSelectUnit, onBackToPoster }: LabViewProps) {
  const { locale, t, extra, getUnitLocalized, getUnitDetail } = useI18n()
  const { unlocked, openModal } = useProAccess()
  const proUi = PRO_UI[locale]
  const [showDerivations, setShowDerivations] = useState(true)
  const [prefer3D, setPrefer3D] = useState(false)

  const unitHas3D = has3DLab(unit.id)
  const unitFree3D = isFreePreview3D(unit.id)
  const show3D = unitHas3D && prefer3D

  const layer = getLayerById(unit.layerId)
  const loc = getUnitLocalized(unit.id)
  const detail = locale === 'zh-TW' ? null : getUnitDetail(unit.id)
  const unitTitle = locale === 'zh-TW' ? unit.titleZh : (loc?.title ?? unit.titleEn)
  const unitSub = locale === 'zh-TW' ? unit.titleEn : unit.titleZh
  const prosList = detail?.pros ?? unit.pros
  const consList = detail?.cons ?? unit.cons
  const useCasesList = detail?.useCases ?? unit.useCases
  const crossLinkText = detail?.crossLinkNote ?? unit.crossLinkNote
  const currentIndex = CURRICULUM_UNITS.findIndex((u) => u.id === unit.id)
  const prevUnit = currentIndex > 0 ? CURRICULUM_UNITS[currentIndex - 1] : null
  const nextUnit =
    currentIndex < CURRICULUM_UNITS.length - 1
      ? CURRICULUM_UNITS[currentIndex + 1]
      : null

  return (
    <div className="space-y-5">
      {/* Top Unit Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 sm:px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToPoster}
            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.lab.backToPoster}
          </button>
          <span
            className="px-2 py-0.5 rounded-md text-xs font-bold font-mono-code text-white shrink-0"
            style={{ backgroundColor: unit.accentColor }}
          >
            {t.lab.unitPrefix} {unit.id}
          </span>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-[var(--text-primary)] leading-tight break-words">
              {unitTitle}
              <span className="ml-2 text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
                {unitSub}
              </span>
            </h1>
            {layer && (
              <p className="text-[11px] text-[var(--text-secondary)]">
                Layer {layer.order}：{t.layers[layer.id].title}
                {unit.sixLayerTag ? ` · ${extra.tagLabels[unit.sixLayerTag] ?? unit.sixLayerTag}` : ''}
                {unit.refImageTag ? ` · ${extra.tagLabels[unit.refImageTag] ?? unit.refImageTag}` : ''}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
          {prevUnit && (
            <button
              type="button"
              onClick={() => onSelectUnit(prevUnit.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] hover:border-indigo-400 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {prevUnit.id}
            </button>
          )}
          <select
            aria-label="Unit Selector"
            value={unit.id}
            onChange={(e) => onSelectUnit(e.target.value)}
            className="flex-1 min-w-0 sm:flex-initial text-xs rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] px-2.5 py-1.5 sm:max-w-[240px] focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            {CURRICULUM_UNITS.map((u) => {
              const uLoc = getUnitLocalized(u.id)
              const label = locale === 'zh-TW' ? u.titleZh : (uLoc?.title ?? u.titleEn)
              return (
                <option key={u.id} value={u.id}>
                  {u.status === 'ready' ? '● ' : '○ '}
                  {u.id} {label}
                </option>
              )
            })}
          </select>
          {nextUnit && (
            <button
              type="button"
              onClick={() => onSelectUnit(nextUnit.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] hover:border-indigo-400 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors shrink-0"
            >
              {nextUnit.id}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Dual-Level Voice Teaching Guide (keyed by unit + locale so speech resets cleanly) */}
      <VoiceNarrationBar key={`${unit.id}-${locale}`} unit={unit} />

      {/* Main Split Layout: Interactive SVG Simulator (Left 7/12) + Dual-Track Math Panel (Right 5/12) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Live Vector / 3D WebGL Simulator */}
        <div className="xl:col-span-7 min-w-0 space-y-4">
          {unitHas3D && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-500/10 via-violet-500/8 to-[var(--bg-surface)] px-3 py-2 shadow-2xs">
              <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-0.5 gap-0.5">
                <button
                  type="button"
                  onClick={() => setPrefer3D(false)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    !show3D
                      ? 'bg-[var(--bg-surface)] text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {proUi.mode2d}
                </button>
                <button
                  type="button"
                  onClick={() => setPrefer3D(true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                    show3D
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-indigo-600 dark:hover:text-indigo-400'
                  }`}
                >
                  <Move3d className="w-3.5 h-3.5" />
                  {proUi.mode3d}
                  {!unitFree3D && !unlocked && <Lock className="w-3 h-3 opacity-80" />}
                </button>
              </div>

              <div className="flex items-center gap-2">
                {unitFree3D ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                    <Sparkles className="w-3 h-3" />
                    {proUi.free3dBadge}
                  </span>
                ) : unlocked ? (
                  <button
                    type="button"
                    onClick={openModal}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 cursor-pointer"
                  >
                    <Unlock className="w-3 h-3" />
                    {proUi.unlockedBadge}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={openModal}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                  >
                    <KeyRound className="w-3 h-3" />
                    {proUi.gate.unlockBtn}
                  </button>
                )}
              </div>
            </div>
          )}

          {unit.status === 'ready' ? (
            show3D ? (
              <Simulator3DRegistry
                unitId={unit.id}
                onSelectUnit={(targetId) => {
                  setPrefer3D(true)
                  onSelectUnit(targetId)
                }}
              />
            ) : (
              <SimulatorRegistry unitId={unit.id} />
            )
          ) : (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                  <Clock className="w-3.5 h-3.5" />
                  排程於 Milestone {unit.milestone} 實作互動模擬器
                </span>
                <span className="text-xs font-mono-code text-[var(--text-secondary)]">
                  Layer {layer?.order}
                </span>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] grid-paper-card p-6 flex flex-col items-center justify-center gap-3">
                <div className="w-64">
                  <AlgorithmThumbnail unit={unit} />
                </div>
                <p className="text-xs text-[var(--text-secondary)] text-center max-w-md">
                  此單元目前展示核心數學公式、白話直覺與示意結構圖；完整互動數據模擬畫布將於{' '}
                  <strong>Milestone {unit.milestone}</strong> 推出。您可以先探索已上線的 41 個互動實驗室（Layer 0 ～ Layer 7）。
                </p>
              </div>
            </div>
          )}

          {/* Worked Numerical Walkthrough Scratchpad (when available for this unit) */}
          <HandCalcRegistry key={`hc-${unit.id}`} unitId={unit.id} onSelectUnit={onSelectUnit} />

          {/* Pros, Cons & Real-world Use Cases */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
              <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mb-2">
                <Scale className="w-3.5 h-3.5" />
                {t.lab.pros}
              </h4>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc list-inside leading-relaxed">
                {prosList.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
              <h4 className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5 mb-2">
                <Compass className="w-3.5 h-3.5" />
                {t.lab.cons}
              </h4>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc list-inside leading-relaxed">
                {consList.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
              <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 mb-2">
                <Target className="w-3.5 h-3.5" />
                {t.lab.useCases}
              </h4>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] list-disc list-inside leading-relaxed">
                {useCasesList.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Dual-Track Math & Intuition Panel */}
        <div className="xl:col-span-5 min-w-0 space-y-4">
          {/* Plain-language Intuition */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs space-y-2">
            <h3 className="text-sm font-bold flex items-center gap-1.5 text-[var(--text-primary)]">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              {t.lab.intuition}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {locale === 'zh-TW' ? unit.intuition : (loc ? `${loc.shortDesc} ${loc.hs[0]} ${loc.hs[1]}` : unit.intuition)}
            </p>
            {crossLinkText && (
              <div className="mt-2 p-2.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-xs text-violet-700 dark:text-violet-300 flex items-start gap-2">
                <Link2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{crossLinkText}</span>
              </div>
            )}
          </div>

          {/* Core Mathematical Formulas + Symbol Table */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-1.5 text-[var(--text-primary)]">
              <Sigma className="w-4 h-4 text-indigo-500" />
              {t.lab.formulasTitle}
            </h3>
            <div className="rounded-lg bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] px-3 py-3 text-center overflow-x-auto space-y-2">
              <MathFormula latex={unit.formulaLatex} display />
              {unit.secondaryFormulaLatex && (
                <div className="pt-2 border-t border-[var(--border-subtle)]/80">
                  <MathFormula latex={unit.secondaryFormulaLatex} display />
                </div>
              )}
            </div>

            {unit.symbols.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {t.lab.symbolsHeading}
                </div>
                <div className="divide-y divide-[var(--border-subtle)]/70 border border-[var(--border-subtle)]/80 rounded-lg overflow-hidden">
                  {unit.symbols.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-baseline gap-3 px-3 py-2 text-xs bg-[var(--bg-surface)]"
                    >
                      <div className="min-w-[68px] sm:min-w-[84px] max-w-[110px] overflow-x-auto shrink-0 text-indigo-700 dark:text-indigo-300 font-medium">
                        <MathFormula latex={item.symbol} />
                      </div>
                      <div className="min-w-0 flex-1 text-[var(--text-secondary)] leading-relaxed break-words">
                        {detail?.symbolMeanings[idx] ?? item.meaning}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Expandable Step-by-Step Derivation */}
          {unit.derivationSteps.length > 0 && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs overflow-hidden">
              <button
                type="button"
                onClick={() => setShowDerivations((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]/60 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  {t.lab.derivationPrefix}
                  {unit.derivationSteps.length}
                  {t.lab.derivationSuffix}
                </span>
                {showDerivations ? (
                  <ChevronUp className="w-4 h-4 text-[var(--text-secondary)]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--text-secondary)]" />
                )}
              </button>

              {showDerivations && (
                <div className="px-4 pb-4 space-y-3 border-t border-[var(--border-subtle)] pt-3">
                  {unit.derivationSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-[var(--border-subtle)]/80 bg-[var(--bg-surface-alt)]/60 p-3 space-y-1.5"
                    >
                      <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-mono-code inline-flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        {detail?.derivationSteps[idx]?.title ?? step.title}
                      </div>
                      <div className="px-2 py-1.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]/60 overflow-x-auto katex-compact">
                        <MathFormula latex={step.formula} display />
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {detail?.derivationSteps[idx]?.note ?? step.note}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Prerequisites */}
          {unit.prerequisites.length > 0 && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs">
              <div className="text-xs font-bold text-[var(--text-primary)] mb-2">
                {t.lab.prerequisites}
              </div>
              <div className="flex flex-wrap gap-2">
                {unit.prerequisites.map((preId) => {
                  const pre = getUnitById(preId)
                  if (!pre) return null
                  const preLoc = getUnitLocalized(preId)
                  const preLabel = locale === 'zh-TW' ? pre.titleZh : (preLoc?.title ?? pre.titleEn)
                  return (
                    <button
                      key={preId}
                      type="button"
                      onClick={() => onSelectUnit(preId)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] hover:border-indigo-400 text-[var(--text-primary)] cursor-pointer transition-colors"
                    >
                      <span className="font-mono-code text-[10px] text-indigo-600 dark:text-indigo-400">
                        {pre.id}
                      </span>
                      {preLabel}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
