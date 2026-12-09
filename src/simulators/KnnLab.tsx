import { useMemo, useRef, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface KSample {
  x: number
  y: number
  cls: 0 | 1
}

type KDataset = 'moons' | 'blobs' | 'rings'
type Metric = 'l2' | 'l1'

const DATASETS: Record<KDataset, KSample[]> = {
  moons: [
    // Upper blue arc (Figure 1 inspired)
    { x: -2.1, y: 0.1, cls: 0 },
    { x: -1.8, y: 0.9, cls: 0 },
    { x: -1.3, y: 1.5, cls: 0 },
    { x: -0.6, y: 1.7, cls: 0 },
    { x: 0.1, y: 1.5, cls: 0 },
    { x: 0.7, y: 1.0, cls: 0 },
    { x: 1.0, y: 0.3, cls: 0 },
    { x: -1.5, y: 0.5, cls: 0 },
    { x: -0.8, y: 1.1, cls: 0 },
    { x: 0.2, y: 0.8, cls: 0 },
    { x: -1.9, y: -0.4, cls: 0 },
    // Lower amber arc
    { x: -0.6, y: -0.3, cls: 1 },
    { x: -0.1, y: -1.0, cls: 1 },
    { x: 0.6, y: -1.4, cls: 1 },
    { x: 1.3, y: -1.3, cls: 1 },
    { x: 1.9, y: -0.8, cls: 1 },
    { x: 2.2, y: 0.0, cls: 1 },
    { x: 0.4, y: -0.6, cls: 1 },
    { x: 1.1, y: -0.7, cls: 1 },
    { x: 1.6, y: -0.2, cls: 1 },
    { x: -0.3, y: 0.1, cls: 1 },
    { x: 0.9, y: -1.6, cls: 1 },
  ],
  blobs: [
    { x: -2.0, y: 1.3, cls: 0 },
    { x: -1.4, y: 1.6, cls: 0 },
    { x: -1.6, y: 0.6, cls: 0 },
    { x: -0.8, y: 1.0, cls: 0 },
    { x: -2.3, y: 0.4, cls: 0 },
    { x: -0.5, y: 0.2, cls: 0 },
    { x: -1.1, y: -0.2, cls: 0 },
    { x: 0.3, y: 0.7, cls: 0 }, // overlap noise
    { x: 1.4, y: -1.1, cls: 1 },
    { x: 2.0, y: -0.6, cls: 1 },
    { x: 1.7, y: -1.6, cls: 1 },
    { x: 0.8, y: -0.9, cls: 1 },
    { x: 2.2, y: 0.2, cls: 1 },
    { x: 0.6, y: -0.2, cls: 1 },
    { x: 1.1, y: 0.4, cls: 1 },
    { x: -0.2, y: -0.8, cls: 1 },
  ],
  rings: [
    // Inner blue cluster
    { x: 0.0, y: 0.0, cls: 0 },
    { x: 0.45, y: 0.35, cls: 0 },
    { x: -0.5, y: 0.4, cls: 0 },
    { x: 0.3, y: -0.5, cls: 0 },
    { x: -0.45, y: -0.4, cls: 0 },
    { x: 0.7, y: -0.1, cls: 0 },
    { x: -0.7, y: 0.05, cls: 0 },
    { x: 0.05, y: 0.65, cls: 0 },
    // Outer amber ring
    { x: 1.8, y: 0.1, cls: 1 },
    { x: -1.8, y: -0.1, cls: 1 },
    { x: 0.1, y: 1.65, cls: 1 },
    { x: -0.1, y: -1.65, cls: 1 },
    { x: 1.35, y: 1.25, cls: 1 },
    { x: -1.35, y: 1.2, cls: 1 },
    { x: 1.3, y: -1.25, cls: 1 },
    { x: -1.3, y: -1.25, cls: 1 },
    { x: 2.0, y: 0.9, cls: 1 },
    { x: -1.9, y: -0.9, cls: 1 },
  ],
}

const W = 600
const H = 360
const PAD = { x: 36, y: 24, w: 528, h: 310 }

const toSvgX = (x: number) => PAD.x + ((x + 2.8) / 5.6) * PAD.w
const toSvgY = (y: number) => PAD.y + PAD.h - ((y + 2.2) / 4.4) * PAD.h
const fromSvgX = (sx: number) => ((sx - PAD.x) / PAD.w) * 5.6 - 2.8
const fromSvgY = (sy: number) => ((PAD.y + PAD.h - sy) / PAD.h) * 4.4 - 2.2

function dist(ax: number, ay: number, bx: number, by: number, metric: Metric) {
  return metric === 'l2'
    ? Math.hypot(ax - bx, ay - by)
    : Math.abs(ax - bx) + Math.abs(ay - by)
}

export function KnnLab() {
  const [dataset, setDataset] = useState<KDataset>('moons')
  const [k, setK] = useState(5)
  const [metric, setMetric] = useState<Metric>('l2')
  const [query, setQuery] = useState({ x: 0.05, y: 0.3 })
  const draggingRef = useRef(false)

  const samples = DATASETS[dataset]

  const queryNeighbors = useMemo(() => {
    const sorted = samples
      .map((s, idx) => ({ ...s, idx, d: dist(query.x, query.y, s.x, s.y, metric) }))
      .sort((a, b) => a.d - b.d)
    const topK = sorted.slice(0, k)
    const votes0 = topK.filter((n) => n.cls === 0).length
    const votes1 = topK.length - votes0
    const radius = topK[topK.length - 1]?.d ?? 0
    return { topK, votes0, votes1, radius, pred: votes0 >= votes1 ? 0 : 1 }
  }, [samples, query, k, metric])

  // Decision boundary grid
  const bgCells = useMemo(() => {
    const cols = 42
    const rows = 25
    const cw = PAD.w / cols
    const ch = PAD.h / rows
    const cells: Array<{ x: number; y: number; w: number; h: number; fill: string }> = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = -2.8 + ((c + 0.5) / cols) * 5.6
        const py = 2.2 - ((r + 0.5) / rows) * 4.4
        const ds = samples
          .map((s) => ({ cls: s.cls, d: dist(px, py, s.x, s.y, metric) }))
          .sort((a, b) => a.d - b.d)
          .slice(0, k)
        const v0 = ds.filter((d) => d.cls === 0).length
        const ratio = Math.abs(v0 / k - 0.5)
        const alpha = 0.08 + ratio * 0.34
        cells.push({
          x: PAD.x + c * cw,
          y: PAD.y + r * ch,
          w: cw + 0.7,
          h: ch + 0.7,
          fill: v0 * 2 >= k ? `rgba(43,76,140,${alpha.toFixed(3)})` : `rgba(217,119,6,${alpha.toFixed(3)})`,
        })
      }
    }
    return cells
  }, [samples, k, metric])

  const moveQuery = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    setQuery({
      x: Math.max(-2.6, Math.min(2.6, fromSvgX(sx))),
      y: Math.max(-2.0, Math.min(2.0, fromSvgY(sy))),
    })
  }

  const rxScale = PAD.w / 5.6
  const ryScale = PAD.h / 4.4

  return (
    <SvgExportFrame
      title="K 最近鄰（KNN）非線性決策邊界與鄰域半徑模擬（拖曳紫色查詢點）"
      subtitle="調整 K 值體驗過擬合（K=1）與平滑邊界（K=11+），並切換 L2 圓形 vs L1 菱形等距鄰域"
      filename={`1.5-knn-${dataset}-k${k}.svg`}
      onReset={() => {
        setDataset('moons')
        setK(5)
        setMetric('l2')
        setQuery({ x: 0.05, y: 0.3 })
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMetric('l2')}
            className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
              metric === 'l2' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            歐氏 L2（圓）
          </button>
          <button
            type="button"
            onClick={() => setMetric('l1')}
            className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
              metric === 'l1' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            曼哈頓 L1（菱）
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[var(--text-secondary)] font-medium">資料形狀：</span>
              {(
                [
                  ['moons', '雙月交錯（附圖一）'],
                  ['blobs', '重疊雙群'],
                  ['rings', '同心圓環'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDataset(id)}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                    dataset === id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span className="text-[var(--text-secondary)]">鄰居數量 K（建議取奇數避免平手）</span>
              <strong className="text-violet-600 dark:text-violet-400">
                K = {k}（{k <= 2 ? '極高變異／易過擬合' : k >= 11 ? '高平滑／可能欠擬合' : '均衡泛化'}）
              </strong>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              step={2}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="w-full"
            />
          </label>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">投票結果（藍 vs 橘）</div>
              <div className="text-sm font-bold font-mono-code">
                <span className="text-indigo-600">{queryNeighbors.votes0}</span> :{' '}
                <span className="text-amber-600">{queryNeighbors.votes1}</span>
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">預測類別</div>
              <div
                className={`text-sm font-bold ${
                  queryNeighbors.pred === 0 ? 'text-indigo-600' : 'text-amber-600'
                }`}
              >
                {queryNeighbors.pred === 0 ? '● 藍類 (Class A)' : '● 橘類 (Class B)'}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">第 K 鄰居半徑</div>
              <div className="text-sm font-bold font-mono-code text-violet-600 dark:text-violet-400">
                r = {queryNeighbors.radius.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto touch-none select-none cursor-crosshair"
          onPointerDown={(e) => {
            draggingRef.current = true
            moveQuery(e)
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) moveQuery(e)
          }}
          onPointerUp={() => (draggingRef.current = false)}
          onPointerLeave={() => (draggingRef.current = false)}
        >
          <defs>
            <clipPath id="knn-clip">
              <rect x={PAD.x} y={PAD.y} width={PAD.w} height={PAD.h} />
            </clipPath>
          </defs>

          {/* Decision boundary regions */}
          {bgCells.map((c, i) => (
            <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} fill={c.fill} />
          ))}
          <rect x={PAD.x} y={PAD.y} width={PAD.w} height={PAD.h} fill="none" stroke="currentColor" strokeOpacity="0.3" />

          {/* Enclosing neighborhood shape (Ellipse for L2, Diamond for L1) */}
          <g clipPath="url(#knn-clip)">
            {metric === 'l2' ? (
              <ellipse
                cx={toSvgX(query.x)}
                cy={toSvgY(query.y)}
                rx={queryNeighbors.radius * rxScale}
                ry={queryNeighbors.radius * ryScale}
                fill="rgba(124,58,237,0.09)"
                stroke="#7c3aed"
                strokeWidth="1.8"
                strokeDasharray="5 3"
              />
            ) : (
              <polygon
                points={`
                  ${toSvgX(query.x)},${toSvgY(query.y + queryNeighbors.radius)}
                  ${toSvgX(query.x + queryNeighbors.radius)},${toSvgY(query.y)}
                  ${toSvgX(query.x)},${toSvgY(query.y - queryNeighbors.radius)}
                  ${toSvgX(query.x - queryNeighbors.radius)},${toSvgY(query.y)}
                `}
                fill="rgba(124,58,237,0.09)"
                stroke="#7c3aed"
                strokeWidth="1.8"
                strokeDasharray="5 3"
              />
            )}
          </g>

          {/* Lines connecting query to K nearest neighbors */}
          {queryNeighbors.topK.map((n) => (
            <line
              key={`ray-${n.idx}`}
              x1={toSvgX(query.x)}
              y1={toSvgY(query.y)}
              x2={toSvgX(n.x)}
              y2={toSvgY(n.y)}
              stroke={n.cls === 0 ? '#2b4c8c' : '#d97706'}
              strokeWidth="1.8"
              strokeOpacity="0.8"
            />
          ))}

          {/* Samples */}
          {samples.map((s, idx) => {
            const isNeighbor = queryNeighbors.topK.some((n) => n.idx === idx)
            return (
              <g key={idx}>
                {isNeighbor && (
                  <circle
                    cx={toSvgX(s.x)}
                    cy={toSvgY(s.y)}
                    r="9.5"
                    fill="none"
                    stroke={s.cls === 0 ? '#2b4c8c' : '#d97706'}
                    strokeWidth="2"
                  />
                )}
                <circle
                  cx={toSvgX(s.x)}
                  cy={toSvgY(s.y)}
                  r="5.2"
                  fill={s.cls === 0 ? '#2b4c8c' : '#d97706'}
                  stroke="#fff"
                  strokeWidth="1.5"
                />
              </g>
            )
          })}

          {/* Query point */}
          <circle cx={toSvgX(query.x)} cy={toSvgY(query.y)} r="7" fill="#7c3aed" stroke="#fff" strokeWidth="2.2" />
          <text
            x={toSvgX(query.x) + 11}
            y={toSvgY(query.y) - 9}
            fontSize="11"
            fontWeight="700"
            fill="#7c3aed"
            className="mono"
          >
            測試點 x*
          </text>
        </svg>
      )}
    </SvgExportFrame>
  )
}
