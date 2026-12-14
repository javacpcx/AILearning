import { KeyRound, Lock, Move3d, Sparkles } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { useProAccess } from '../../contexts/useProAccess'
import { PRO_UI } from '../../i18n/proUiStrings'
import { useI18n } from '../../i18n/useI18n'

const VectorSpace3DLab = lazy(() => import('./VectorSpace3DLab'))
const GradientDescent3DLab = lazy(() => import('./GradientDescent3DLab'))
const SvmKernel3DLab = lazy(() => import('./SvmKernel3DLab'))
const Gmm3DLab = lazy(() => import('./Gmm3DLab'))
const Pca3DLab = lazy(() => import('./Pca3DLab'))
const TsneSwissRoll3DLab = lazy(() => import('./TsneSwissRoll3DLab'))
const MlpTopology3DLab = lazy(() => import('./MlpTopology3DLab'))
const CnnTensor3DLab = lazy(() => import('./CnnTensor3DLab'))
const Embeddings3DLab = lazy(() => import('./Embeddings3DLab'))
const Transformer3DLab = lazy(() => import('./Transformer3DLab'))
const Gnn3DLab = lazy(() => import('./Gnn3DLab'))
const FlowMatching3DLab = lazy(() => import('./FlowMatching3DLab'))

interface Simulator3DRegistryProps {
  unitId: string
  onSelectUnit: (unitId: string) => void
}

export function Simulator3DRegistry({ unitId, onSelectUnit }: Simulator3DRegistryProps) {
  const { locale } = useI18n()
  const ui = PRO_UI[locale]
  const { canAccess3D, openModal } = useProAccess()

  if (!canAccess3D(unitId)) {
    return (
      <div className="rounded-xl border border-indigo-500/35 bg-gradient-to-br from-indigo-500/10 via-violet-500/8 to-[var(--bg-surface)] p-6 sm:p-8 shadow-sm text-center space-y-5">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md">
          <Lock className="w-7 h-7" />
        </div>
        <div className="space-y-2 max-w-lg mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25">
            <Sparkles className="w-3.5 h-3.5" />
            {ui.pro3dBadge}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
            {ui.gate.title}
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {ui.gate.subtitle}
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-bold shadow-md transition-all cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            {ui.gate.unlockBtn}
          </button>
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)]/80 space-y-2.5 max-w-lg mx-auto">
          <p className="text-xs font-medium text-[var(--text-secondary)]">{ui.gate.freeTryNote}</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => onSelectUnit('0.3')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface)] border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
            >
              <Move3d className="w-3.5 h-3.5" />
              {ui.gate.freeTryBtn03}
            </button>
            <button
              type="button"
              onClick={() => onSelectUnit('1.6')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-surface)] border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
            >
              <Move3d className="w-3.5 h-3.5" />
              {ui.gate.freeTryBtn16}
            </button>
          </div>
        </div>
      </div>
    )
  }

  let content: React.ReactNode = null
  switch (unitId) {
    case '0.1':
      content = <VectorSpace3DLab />
      break
    case '0.3':
      content = <GradientDescent3DLab />
      break
    case '1.6':
      content = <SvmKernel3DLab />
      break
    case '3.4':
      content = <Gmm3DLab />
      break
    case '4.1':
      content = <Pca3DLab />
      break
    case '4.2':
      content = <TsneSwissRoll3DLab />
      break
    case '5.1':
      content = <MlpTopology3DLab />
      break
    case '6.1':
      content = <CnnTensor3DLab />
      break
    case '7.2':
      content = <Embeddings3DLab />
      break
    case '7.5':
      content = <Transformer3DLab />
      break
    case '9.3':
      content = <Gnn3DLab />
      break
    case '9.4':
      content = <FlowMatching3DLab />
      break
    default:
      return null
  }

  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-indigo-500/30 bg-[var(--bg-surface)] p-10 text-center text-xs sm:text-sm text-[var(--text-secondary)] flex flex-col items-center justify-center gap-2.5">
          <Move3d className="w-7 h-7 text-indigo-500 animate-pulse" />
          <span>{ui.viewport.loading3d}</span>
        </div>
      }
    >
      {content}
    </Suspense>
  )
}
