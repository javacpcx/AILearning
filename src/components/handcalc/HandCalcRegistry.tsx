import {
  Calculator,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Lock,
  Sparkles,
  Unlock,
} from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { hasHandCalc, isFreePreviewHandCalc } from '../../config/proAccess'
import { useProAccess } from '../../contexts/useProAccess'
import { HANDCALC_UI } from '../../i18n/handCalcUiStrings'
import { useI18n } from '../../i18n/useI18n'

const CoreBoards = lazy(async () => {
  const m = await import('./HandCalcCoreLabs')
  return {
    default: ({ unitId }: { unitId: string }) => {
      switch (unitId) {
        case '0.1':
          return <m.HandCalc01 />
        case '0.2':
          return <m.HandCalc02 />
        case '0.3':
          return <m.HandCalc03 />
        case '1.1':
          return <m.HandCalc11 />
        case '1.2':
          return <m.HandCalc12 />
        case '1.4':
          return <m.HandCalc14 />
        case '2.1':
          return <m.HandCalc21 />
        default:
          return null
      }
    },
  }
})

const DeepBoards = lazy(async () => {
  const m = await import('./HandCalcDeepLabs')
  return {
    default: ({ unitId }: { unitId: string }) => {
      switch (unitId) {
        case '5.3':
          return <m.HandCalc53 />
        case '6.1':
          return <m.HandCalc61 />
        case '7.4':
          return <m.HandCalc74 />
        case '7.8':
          return <m.HandCalc78 />
        case '8.3':
          return <m.HandCalc83 />
        case '9.5':
          return <m.HandCalc95 />
        default:
          return null
      }
    },
  }
})

const CORE_IDS = new Set(['0.1', '0.2', '0.3', '1.1', '1.2', '1.4', '2.1'])

interface HandCalcRegistryProps {
  unitId: string
  onSelectUnit: (unitId: string) => void
}

export function HandCalcRegistry({ unitId, onSelectUnit }: HandCalcRegistryProps) {
  const { locale } = useI18n()
  const ui = HANDCALC_UI[locale]
  const { unlocked, canAccessHandCalc, openModal } = useProAccess()
  const [expanded, setExpanded] = useState(true)

  if (!hasHandCalc(unitId)) return null

  const isFree = isFreePreviewHandCalc(unitId)
  const allowed = canAccessHandCalc(unitId)

  return (
    <section className="rounded-xl border border-amber-500/35 bg-[var(--bg-surface)] shadow-sm overflow-hidden">
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-4 py-3 bg-gradient-to-r from-amber-500/12 via-orange-500/8 to-transparent hover:from-amber-500/18 transition-colors cursor-pointer text-left"
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-2xs shrink-0">
            <Calculator className="w-4 h-4" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
            {ui.sectionTitle}
          </span>
          {isFree ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              <Sparkles className="w-3 h-3" />
              {ui.sectionBadgeFree}
            </span>
          ) : unlocked ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
              <Unlock className="w-3 h-3" />
              {ui.sectionBadgeUnlocked}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
              <Lock className="w-3 h-3" />
              {ui.sectionBadgePro}
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] shrink-0">
          {expanded ? ui.collapseBtn : ui.expandBtn}
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {expanded && (
        <div className="p-3.5 sm:p-4 border-t border-[var(--border-subtle)]/80">
          {!allowed ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/6 p-5 text-center space-y-3.5">
              <div className="mx-auto w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h4 className="text-sm font-bold text-[var(--text-primary)]">{ui.gateTitle}</h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{ui.gateDesc}</p>
              </div>
              <button
                type="button"
                onClick={openModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                {ui.unlockBtn}
              </button>
              <div className="pt-3 border-t border-[var(--border-subtle)]/70 space-y-2">
                <p className="text-[11px] font-medium text-[var(--text-secondary)]">{ui.gateFreeNote}</p>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {(
                    [
                      ['0.3', '0.3 梯度下降'],
                      ['5.3', '5.3 反向傳播'],
                      ['7.4', '7.4 自注意力 QKV'],
                    ] as const
                  ).map(([id, lbl]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectUnit(id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--bg-surface)] border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
                    >
                      <Calculator className="w-3 h-3" />
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="py-6 text-center text-xs text-[var(--text-secondary)]">
                  {ui.loading}
                </div>
              }
            >
              {CORE_IDS.has(unitId) ? (
                <CoreBoards unitId={unitId} />
              ) : (
                <DeepBoards unitId={unitId} />
              )}
            </Suspense>
          )}
        </div>
      )}
    </section>
  )
}
