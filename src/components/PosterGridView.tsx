import { CheckCircle2, Clock, Filter, FlaskConical, Search, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CURRICULUM_LAYERS, CURRICULUM_UNITS } from '../data/curriculum'
import type { LayerId } from '../types/curriculum'
import { AlgorithmThumbnail } from './AlgorithmThumbnail'
import { MathFormula } from './MathFormula'

interface PosterGridViewProps {
  initialLayerFilter: LayerId | 'ALL'
  onLayerFilterChange: (layer: LayerId | 'ALL') => void
  onSelectUnit: (unitId: string) => void
}

type QuickPreset = 'ALL' | 'READY' | 'FIG1' | 'FIG2' | 'FIG3' | 'SIXLAYERS'

export function PosterGridView({
  initialLayerFilter,
  onLayerFilterChange,
  onSelectUnit,
}: PosterGridViewProps) {
  const [preset, setPreset] = useState<QuickPreset>('ALL')
  const [query, setQuery] = useState('')

  const readyCount = useMemo(
    () => CURRICULUM_UNITS.filter((u) => u.status === 'ready').length,
    [],
  )

  const filteredUnits = useMemo(() => {
    const q = query.trim().toLowerCase()
    return CURRICULUM_UNITS.filter((u) => {
      if (initialLayerFilter !== 'ALL' && u.layerId !== initialLayerFilter) return false
      if (preset === 'READY' && u.status !== 'ready') return false
      if (preset === 'FIG1' && u.refImageTag !== '附圖一｜經典 ML 數學') return false
      if (preset === 'FIG2' && u.refImageTag !== '附圖二｜詞嵌入對比') return false
      if (preset === 'FIG3' && u.refImageTag !== '附圖三｜8 大神經架構') return false
      if (preset === 'SIXLAYERS' && !u.sixLayerTag) return false
      if (q) {
        const hay = `${u.id} ${u.titleZh} ${u.titleEn} ${u.shortDesc} ${u.sixLayerTag ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [initialLayerFilter, preset, query])

  return (
    <div className="space-y-6">
      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Quick Presets */}
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] mr-1 shrink-0">
              <Filter className="w-3.5 h-3.5" />
              快速視角：
            </span>
            {(
              [
                ['ALL', `全部 ${CURRICULUM_UNITS.length} 單元`],
                ['READY', `已上線互動 (${readyCount})`],
                ['FIG1', '附圖一｜經典 ML 數學牆'],
                ['FIG2', '附圖二｜詞嵌入與注意力'],
                ['FIG3', '附圖三｜8 大神經架構'],
                ['SIXLAYERS', '30 演算法六層核心'],
              ] as Array<[QuickPreset, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setPreset(key)
                  if (key !== 'ALL') onLayerFilterChange('ALL')
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                  preset === key
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Search input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜尋演算法、數學公式、關鍵字..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Layer pills */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => onLayerFilterChange('ALL')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors shrink-0 ${
              initialLayerFilter === 'ALL'
                ? 'bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)]'
            }`}
          >
            全部層級
          </button>
          {CURRICULUM_LAYERS.map((layer) => (
            <button
              key={layer.id}
              type="button"
              onClick={() => {
                onLayerFilterChange(layer.id)
                setPreset('ALL')
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors shrink-0 ${
                initialLayerFilter === layer.id
                  ? 'text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)]'
              }`}
              style={
                initialLayerFilter === layer.id
                  ? { backgroundColor: layer.badgeColor }
                  : undefined
              }
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor:
                    initialLayerFilter === layer.id ? '#ffffff' : layer.badgeColor,
                }}
              />
              L{layer.order} {layer.titleZh.slice(0, 6)}
            </button>
          ))}
        </div>
      </div>

      {/* Poster Cheat-Sheet Grid (3-column like Figure 1) */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs text-[var(--text-secondary)] px-1">
        <span>
          顯示 <strong className="text-[var(--text-primary)]">{filteredUnits.length}</strong> 個演算法卡片（點擊任一卡片進入互動實驗室）
        </span>
        <span className="inline-flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          純 SVG 向量圖 ＋ KaTeX 數學公式即時渲染
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {filteredUnits.map((unit) => (
          <article
            key={unit.id}
            onClick={() => onSelectUnit(unit.id)}
            className="group min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-indigo-500/70 hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col"
          >
            {/* Card Header */}
            <div className="px-4 pt-3.5 pb-2 flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono-code text-white shrink-0"
                    style={{ backgroundColor: unit.accentColor }}
                  >
                    {unit.id}
                  </span>
                  <h3 className="font-bold text-sm text-[var(--text-primary)] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                    {unit.titleZh}
                  </h3>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 font-medium truncate">
                  {unit.titleEn}
                </p>
              </div>
              {unit.status === 'ready' ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  互動模擬
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-500/10 text-[var(--text-secondary)] border border-[var(--border-subtle)] shrink-0">
                  <Clock className="w-3 h-3" />
                  M{unit.milestone}
                </span>
              )}
            </div>

            {/* Formula Strip (Figure 1 inspired) */}
            <div className="mx-3.5 my-1.5 px-3 py-2 rounded-lg bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]/80 text-center overflow-x-auto katex-compact">
              <MathFormula latex={unit.formulaLatex} />
            </div>

            {/* Vector Diagram Thumbnail on Grid Paper */}
            <div className="mx-3.5 my-2 rounded-lg border border-[var(--border-subtle)]/70 grid-paper-card px-2 py-1 flex items-center justify-center">
              <AlgorithmThumbnail unit={unit} />
            </div>

            {/* Description & Tags */}
            <div className="px-4 pb-3.5 pt-1 flex-1 flex flex-col justify-between gap-2.5">
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                {unit.shortDesc}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-[var(--border-subtle)]/70">
                <div className="flex flex-wrap gap-1">
                  {unit.sixLayerTag && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-medium">
                      {unit.sixLayerTag.split('｜')[0]}
                    </span>
                  )}
                  {unit.refImageTag && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/12 text-amber-700 dark:text-amber-300 font-medium">
                      {unit.refImageTag.split('｜')[0]}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                  <FlaskConical className="w-3 h-3" />
                  {unit.status === 'ready' ? '開啟實驗室' : '檢視公式大綱'}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
