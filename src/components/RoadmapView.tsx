import { ArrowRight, CheckCircle2, Clock, Layers, Sparkles } from 'lucide-react'
import { CURRICULUM_LAYERS, CURRICULUM_UNITS } from '../data/curriculum'
import { useI18n } from '../i18n/useI18n'
import type { LayerId } from '../types/curriculum'
import { SvgExportFrame } from './SvgExportFrame'

interface RoadmapViewProps {
  onSelectUnit: (unitId: string) => void
  onFilterLayerInPoster: (layerId: LayerId) => void
}

const NODE_POSITIONS: Record<LayerId, { x: number; y: number; w: number; h: number }> = {
  L0: { x: 30, y: 155, w: 150, h: 78 },
  L1: { x: 225, y: 40, w: 162, h: 76 },
  L3: { x: 225, y: 156, w: 162, h: 76 },
  L4: { x: 225, y: 272, w: 162, h: 76 },
  L2: { x: 432, y: 40, w: 162, h: 76 },
  L5: { x: 432, y: 156, w: 162, h: 76 },
  L8: { x: 432, y: 272, w: 162, h: 76 },
  L6: { x: 640, y: 100, w: 168, h: 82 },
  L7: { x: 848, y: 146, w: 172, h: 92 },
  L9: { x: 1058, y: 146, w: 174, h: 92 },
}

const EDGES: Array<{ from: LayerId; to: LayerId; dashed?: boolean; label?: string; bendY?: number }> = [
  { from: 'L0', to: 'L1' },
  { from: 'L0', to: 'L3' },
  { from: 'L0', to: 'L4' },
  { from: 'L1', to: 'L2' },
  { from: 'L1', to: 'L5' },
  { from: 'L4', to: 'L6', dashed: true, label: 'AE 異常偵測' },
  { from: 'L5', to: 'L6' },
  { from: 'L5', to: 'L8', dashed: true, label: 'DQN' },
  { from: 'L6', to: 'L7' },
  { from: 'L8', to: 'L7', dashed: true, label: 'RLHF/PPO' },
  { from: 'L7', to: 'L9' },
  { from: 'L6', to: 'L9', dashed: true, label: 'ViT / Flow Matching', bendY: 54 },
  { from: 'L8', to: 'L9', dashed: true, label: 'GRPO 推理強化', bendY: 336 },
]

export function RoadmapView({ onSelectUnit, onFilterLayerInPoster }: RoadmapViewProps) {
  const { locale, t, extra, getUnitLocalized } = useI18n()
  const readyCount = CURRICULUM_UNITS.filter((u) => u.status === 'ready').length

  return (
    <div className="space-y-8">
      {/* Hero Summary Banner */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              {t.roadmap.badge}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {t.roadmap.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {t.roadmap.heroDesc}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3 shrink-0">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-2.5 sm:px-4 py-2.5 sm:py-3 text-center min-w-0">
              <div className="text-xl sm:text-2xl font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {CURRICULUM_LAYERS.length}
              </div>
              <div className="text-[11px] sm:text-xs text-[var(--text-secondary)] mt-0.5">{t.roadmap.statLayers}</div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-2.5 sm:px-4 py-2.5 sm:py-3 text-center min-w-0">
              <div className="text-xl sm:text-2xl font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {readyCount}/{CURRICULUM_UNITS.length}
              </div>
              <div className="text-[11px] sm:text-xs text-[var(--text-secondary)] mt-0.5">{t.roadmap.statLabs}</div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-2.5 sm:px-4 py-2.5 sm:py-3 text-center min-w-0">
              <div className="text-xl sm:text-2xl font-bold font-mono-code text-amber-600 dark:text-amber-400">SVG</div>
              <div className="text-[11px] sm:text-xs text-[var(--text-secondary)] mt-0.5">{t.roadmap.statSvg}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Vector Architecture Map */}
      <SvgExportFrame
        title={t.roadmap.mapTitle}
        subtitle={t.roadmap.mapSubtitle}
        filename="ai-curriculum-roadmap.svg"
      >
        {(svgRef) => (
          <div className="min-w-0 space-y-1.5">
            <div className="lg:hidden text-[11px] text-center font-medium text-indigo-600 dark:text-indigo-400">
              {t.roadmap.mobileSwipeHint}
            </div>
            <div className="overflow-x-auto pb-1">
              <svg
                ref={svgRef}
                viewBox="0 0 1252 384"
                className="w-full min-w-[860px] h-auto select-none"
              >
              <defs>
                <marker id="rm-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,1 L7,4 L0,7 Z" fill="#64748b" />
                </marker>
                <marker id="rm-arrow-dash" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,1 L7,4 L0,7 Z" fill="#7c3aed" />
                </marker>
              </defs>

              {/* Edges */}
              {EDGES.map((edge, idx) => {
                const a = NODE_POSITIONS[edge.from]
                const b = NODE_POSITIONS[edge.to]
                const x1 = a.x + a.w
                const y1 = a.y + a.h / 2
                const x2 = b.x
                const y2 = b.y + b.h / 2
                const mx = (x1 + x2) / 2
                const pathD =
                  edge.bendY !== undefined
                    ? `M ${x1} ${y1} Q ${mx} ${edge.bendY}, ${x2} ${y2}`
                    : `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`
                const labelY =
                  edge.bendY !== undefined
                    ? (y1 + 2 * edge.bendY + y2) / 4 - 6
                    : (y1 + y2) / 2 - 6

                return (
                  <g key={idx}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={edge.dashed ? '#7c3aed' : '#64748b'}
                      strokeOpacity={edge.dashed ? 0.65 : 0.5}
                      strokeWidth={edge.dashed ? 1.8 : 2}
                      strokeDasharray={edge.dashed ? '5 4' : undefined}
                      markerEnd={edge.dashed ? 'url(#rm-arrow-dash)' : 'url(#rm-arrow)'}
                    />
                    {edge.label && (
                      <text
                        x={mx}
                        y={labelY}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="600"
                        fill="#7c3aed"
                      >
                        {edge.label === 'AE 異常偵測'
                          ? extra.roadmapSvg.edgeAe
                          : edge.label === 'GRPO 推理強化'
                            ? extra.roadmapSvg.edgeGrpo
                            : edge.label}
                      </text>
                    )}
                  </g>
                )
              })}

              {/* Layer Nodes */}
              {CURRICULUM_LAYERS.map((layer) => {
                const pos = NODE_POSITIONS[layer.id]
                const units = CURRICULUM_UNITS.filter((u) => u.layerId === layer.id)
                const readyInLayer = units.filter((u) => u.status === 'ready').length
                const isComplete = readyInLayer === units.length

                return (
                  <g
                    key={layer.id}
                    className="cursor-pointer group"
                    onClick={() => onFilterLayerInPoster(layer.id)}
                  >
                    <rect
                      x={pos.x}
                      y={pos.y}
                      width={pos.w}
                      height={pos.h}
                      rx="12"
                      fill="var(--bg-surface)"
                      stroke={layer.badgeColor}
                      strokeWidth={isComplete ? 2.4 : 1.6}
                    />
                    {/* Top color bar */}
                    <rect
                      x={pos.x}
                      y={pos.y}
                      width={pos.w}
                      height="22"
                      rx="11"
                      fill={layer.badgeColor}
                    />
                    <rect
                      x={pos.x}
                      y={pos.y + 12}
                      width={pos.w}
                      height="10"
                      fill={layer.badgeColor}
                    />
                    <text
                      x={pos.x + 10}
                      y={pos.y + 15}
                      fontSize="10.5"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      Layer {layer.order} · {units.length} {extra.roadmapSvg.unitsSuffix}
                    </text>
                    <text
                      x={pos.x + pos.w - 10}
                      y={pos.y + 15}
                      textAnchor="end"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#ffffff"
                      fillOpacity="0.92"
                    >
                      {isComplete ? `✓ M${layer.milestone} ${extra.roadmapSvg.liveSuffix}` : `M${layer.milestone}`}
                    </text>
                    <text
                      x={pos.x + 10}
                      y={pos.y + 42}
                      fontSize="11.5"
                      fontWeight="700"
                      fill="var(--text-primary)"
                    >
                      {(() => {
                        const lTitle = t.layers[layer.id].title
                        const maxChars = locale === 'zh-TW' || locale === 'ja' || locale === 'ko' ? 11 : 17
                        return lTitle.length > maxChars ? `${lTitle.slice(0, maxChars)}…` : lTitle
                      })()}
                    </text>
                    <text
                      x={pos.x + 10}
                      y={pos.y + 60}
                      fontSize="9.5"
                      fill="var(--text-secondary)"
                    >
                      {extra.roadmapSvg.layerMappings[layer.id]}
                    </text>
                  </g>
                )
              })}
            </svg>
            </div>
          </div>
        )}
      </SvgExportFrame>

      {/* Detailed 10-Layer Unit Index */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <h2 className="text-base sm:text-lg font-bold flex items-center gap-2 text-[var(--text-primary)]">
            <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            {t.roadmap.indexTitle}
          </h2>
          <span className="text-xs text-[var(--text-secondary)]">
            {t.roadmap.indexCount} ({readyCount}/{CURRICULUM_UNITS.length})
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {CURRICULUM_LAYERS.map((layer) => {
            const units = CURRICULUM_UNITS.filter((u) => u.layerId === layer.id)
            const layerText = t.layers[layer.id]
            return (
              <div
                key={layer.id}
                className="min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="px-2 py-0.5 rounded-md text-xs font-bold text-white font-mono-code shrink-0"
                        style={{ backgroundColor: layer.badgeColor }}
                      >
                        L{layer.order}
                      </span>
                      <h3 className="font-bold text-sm text-[var(--text-primary)] truncate">
                        {layerText.title}
                      </h3>
                    </div>
                    <span className="text-[11px] font-mono-code px-2 py-0.5 rounded bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] shrink-0">
                      M{layer.milestone}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mb-3 leading-relaxed">
                    {layerText.subtitle}
                  </p>
                  <div className="space-y-1.5">
                    {units.map((u) => {
                      const loc = getUnitLocalized(u.id)
                      const uTitle = locale === 'zh-TW' ? u.titleZh : (loc?.title ?? u.titleEn)
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => onSelectUnit(u.id)}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs border border-transparent hover:border-indigo-400/50 hover:bg-[var(--bg-surface-alt)] transition-colors cursor-pointer group"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {u.status === 'ready' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            )}
                            <span className="font-mono-code text-[11px] text-[var(--text-secondary)] shrink-0">
                              {u.id}
                            </span>
                            <span className="font-medium text-[var(--text-primary)] truncate">
                              {uTitle}
                            </span>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500 shrink-0" />
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
