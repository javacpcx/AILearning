import { useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Pt {
  x: number
  y: number
}

type DbDataset = 'moons' | 'rings' | 'noiseBlobs'

const COLORS = ['#0284c7', '#19946b', '#d97706', '#7c3aed', '#d94848', '#db2777']

const DATASETS: Record<DbDataset, Pt[]> = {
  moons: [
    // Upper moon
    ...Array.from({ length: 18 }, (_, i) => {
      const a = (Math.PI * i) / 17
      return { x: 3.8 + Math.cos(a) * 2.4, y: 5.2 + Math.sin(a) * 2.3 }
    }),
    // Lower moon
    ...Array.from({ length: 18 }, (_, i) => {
      const a = (Math.PI * i) / 17
      return { x: 6.2 - Math.cos(a) * 2.4, y: 4.9 - Math.sin(a) * 2.3 }
    }),
    // Outliers (Noise)
    { x: 1.0, y: 8.8 },
    { x: 9.1, y: 8.5 },
    { x: 1.2, y: 1.4 },
    { x: 9.0, y: 1.5 },
  ],
  rings: [
    // Inner dense ring
    ...Array.from({ length: 14 }, (_, i) => {
      const a = (2 * Math.PI * i) / 14
      return { x: 5.0 + Math.cos(a) * 1.15, y: 5.0 + Math.sin(a) * 1.15 }
    }),
    // Outer ring
    ...Array.from({ length: 26 }, (_, i) => {
      const a = (2 * Math.PI * i) / 26
      return { x: 5.0 + Math.cos(a) * 3.1, y: 5.0 + Math.sin(a) * 3.1 }
    }),
    // Noise
    { x: 0.9, y: 8.9 },
    { x: 9.1, y: 1.2 },
    { x: 9.2, y: 8.6 },
  ],
  noiseBlobs: [
    // Blob 1
    { x: 2.0, y: 7.4 }, { x: 2.5, y: 8.0 }, { x: 2.9, y: 7.2 }, { x: 2.3, y: 6.7 }, { x: 1.7, y: 6.9 }, { x: 2.7, y: 7.7 }, { x: 2.1, y: 7.8 },
    // Blob 2
    { x: 7.5, y: 7.5 }, { x: 8.1, y: 7.9 }, { x: 7.9, y: 6.9 }, { x: 7.1, y: 7.0 }, { x: 7.6, y: 8.2 }, { x: 8.3, y: 7.4 }, { x: 7.4, y: 7.5 },
    // Blob 3
    { x: 4.8, y: 2.6 }, { x: 5.3, y: 2.1 }, { x: 5.6, y: 2.9 }, { x: 4.4, y: 2.1 }, { x: 5.1, y: 3.1 }, { x: 4.9, y: 2.4 }, { x: 5.5, y: 2.4 },
    // Scattered Noise
    { x: 5.0, y: 6.2 }, { x: 1.1, y: 2.5 }, { x: 8.8, y: 2.2 }, { x: 4.9, y: 8.9 }, { x: 2.9, y: 4.3 },
  ],
}

interface DbResult {
  clusterId: number[] // -1 = noise
  role: Array<'core' | 'border' | 'noise'>
  clusterCount: number
  coreCount: number
  noiseCount: number
}

function runDbscan(pts: Pt[], eps: number, minPts: number): DbResult {
  const n = pts.length
  const neighbors = pts.map((p) => {
    const list: number[] = []
    for (let j = 0; j < n; j++) {
      if (Math.hypot(p.x - pts[j].x, p.y - pts[j].y) <= eps) list.push(j)
    }
    return list
  })

  const clusterId = new Array<number>(n).fill(-2) // -2 unvisited, -1 noise
  const role: Array<'core' | 'border' | 'noise'> = new Array(n).fill('noise')
  let cid = 0

  for (let i = 0; i < n; i++) {
    if (clusterId[i] !== -2) continue
    if (neighbors[i].length < minPts) {
      clusterId[i] = -1
      role[i] = 'noise'
      continue
    }
    // Start new cluster from core point i
    const currentCluster = cid++
    clusterId[i] = currentCluster
    role[i] = 'core'
    const queue = [...neighbors[i]]
    let head = 0
    while (head < queue.length) {
      const q = queue[head++]
      if (clusterId[q] === -1) {
        clusterId[q] = currentCluster
        role[q] = 'border'
      }
      if (clusterId[q] !== -2) continue
      clusterId[q] = currentCluster
      if (neighbors[q].length >= minPts) {
        role[q] = 'core'
        for (const nb of neighbors[q]) {
          if (clusterId[nb] === -2 || clusterId[nb] === -1) queue.push(nb)
        }
      } else {
        role[q] = 'border'
      }
    }
  }

  return {
    clusterId,
    role,
    clusterCount: cid,
    coreCount: role.filter((r) => r === 'core').length,
    noiseCount: role.filter((r) => r === 'noise').length,
  }
}

const W = 600
const H = 355
const BOX = { x: 40, y: 24, w: 520, h: 304 }
const toX = (x: number) => BOX.x + (x / 10) * BOX.w
const toY = (y: number) => BOX.y + BOX.h - (y / 10) * BOX.h

export function DbscanLab() {
  const [ds, setDs] = useState<DbDataset>('moons')
  const [eps, setEps] = useState(1.05)
  const [minPts, setMinPts] = useState(3)
  const [showEpsCircles, setShowEpsCircles] = useState(true)

  const pts = DATASETS[ds]
  const res = useMemo(() => runDbscan(pts, eps, minPts), [pts, eps, minPts])

  const rxScale = BOX.w / 10
  const ryScale = BOX.h / 10

  return (
    <SvgExportFrame
      title="DBSCAN 密度分群模擬（輕鬆切出非凸月牙／同心圓並隔離雜訊點）"
      subtitle="實心圓 = 核心點（Core）、空心環 = 邊界點（Border）、灰色 ✕ = 自動隔離的離群雜訊點（Noise）"
      filename={`3.3-dbscan-${ds}-eps${eps}.svg`}
      onReset={() => {
        setDs('moons')
        setEps(1.05)
        setMinPts(3)
        setShowEpsCircles(true)
      }}
      headerActions={
        <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <input
            type="checkbox"
            checked={showEpsCircles}
            onChange={(e) => setShowEpsCircles(e.target.checked)}
          />
          顯示核心 ε 鄰域圈
        </label>
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--text-secondary)] font-medium">資料形狀（K-Means 難以處理的場景）：</span>
            {(
              [
                ['moons', '雙月交錯＋離群點'],
                ['rings', '同心圓環＋離群點'],
                ['noiseBlobs', '三群＋散落雜訊'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setDs(k)}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  ds === k
                    ? 'bg-sky-600 text-white'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">鄰域半徑 ε（Epsilon）</span>
                <strong className="text-sky-600 dark:text-sky-400">ε = {eps.toFixed(2)}</strong>
              </div>
              <input type="range" min={0.4} max={2.3} step={0.05} value={eps} onChange={(e) => setEps(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">核心點最少鄰居數 MinPts</span>
                <strong className="text-emerald-600 dark:text-emerald-400">MinPts = {minPts}</strong>
              </div>
              <input type="range" min={2} max={7} step={1} value={minPts} onChange={(e) => setMinPts(Number(e.target.value))} className="w-full" />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">自動發現群數（免設 K）</div>
              <div className="text-sm font-bold font-mono-code text-sky-600 dark:text-sky-400">
                {res.clusterCount} 群
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">核心點（Core）數量</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {res.coreCount} / {pts.length}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">隔離雜訊點（Noise）</div>
              <div className="text-sm font-bold font-mono-code text-rose-600 dark:text-rose-400">
                {res.noiseCount} 筆
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          <defs>
            <clipPath id="dbscan-clip">
              <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} />
            </clipPath>
          </defs>

          <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} fill="none" stroke="currentColor" strokeOpacity="0.3" />

          {/* Translucent ε density neighborhoods around Core Points */}
          {showEpsCircles && (
            <g clipPath="url(#dbscan-clip)">
              {pts.map((p, i) => {
                if (res.role[i] !== 'core') return null
                const col = COLORS[res.clusterId[i] % COLORS.length]
                return (
                  <ellipse
                    key={`eps-${i}`}
                    cx={toX(p.x)}
                    cy={toY(p.y)}
                    rx={eps * rxScale}
                    ry={eps * ryScale}
                    fill={`${col}14`}
                    stroke={col}
                    strokeOpacity="0.24"
                    strokeWidth="1"
                  />
                )
              })}
            </g>
          )}

          {/* Points: Core / Border / Noise */}
          {pts.map((p, i) => {
            const sx = toX(p.x)
            const sy = toY(p.y)
            const r = res.role[i]
            if (r === 'noise') {
              return (
                <g key={i}>
                  <path d={`M ${sx - 4.5} ${sy - 4.5} L ${sx + 4.5} ${sy + 4.5} M ${sx + 4.5} ${sy - 4.5} L ${sx - 4.5} ${sy + 4.5}`} stroke="#64748b" strokeWidth="2.2" />
                </g>
              )
            }
            const col = COLORS[res.clusterId[i] % COLORS.length]
            if (r === 'border') {
              return (
                <circle key={i} cx={sx} cy={sy} r="5.2" fill="#ffffff" stroke={col} strokeWidth="2.5" />
              )
            }
            return (
              <circle key={i} cx={sx} cy={sy} r="5.4" fill={col} stroke="#ffffff" strokeWidth="1.6" />
            )
          })}
        </svg>
      )}
    </SvgExportFrame>
  )
}
