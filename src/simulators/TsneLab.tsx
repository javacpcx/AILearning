import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

const CLUSTER_COLORS = ['#3b5bdb', '#d94848', '#19946b', '#d97706']
const CLUSTER_LABELS = ['群集 A (6D)', '群集 B (6D)', '群集 C (6D)', '群集 D (6D)']

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// 36 points in 6D space forming 4 well-separated semantic clusters
const HIGH_DIM_DATA = (() => {
  const rng = mulberry32(2026)
  const randn = () => {
    const u = Math.max(1e-6, rng())
    const v = rng()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
  const centers = [
    [3.0, 0.2, 0.0, 0.0, 1.5, -0.5],
    [-2.5, 2.8, 0.5, 0.0, -0.8, 0.5],
    [0.0, -2.5, 2.8, -1.0, 0.3, 1.2],
    [0.4, 0.5, -2.6, 2.9, -1.2, -1.5],
  ]
  const pts: Array<{ vec: number[]; cls: number }> = []
  for (let c = 0; c < 4; c++) {
    for (let i = 0; i < 9; i++) {
      pts.push({
        vec: centers[c].map((v) => v + randn() * 0.62),
        cls: c,
      })
    }
  }
  return pts
})()

// Precompute pairwise squared Euclidean distances in 6D
const DIST2_6D: number[][] = (() => {
  const n = HIGH_DIM_DATA.length
  const mat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      let d2 = 0
      for (let d = 0; d < 6; d++) {
        const diff = HIGH_DIM_DATA[i].vec[d] - HIGH_DIM_DATA[j].vec[d]
        d2 += diff * diff
      }
      mat[i][j] = d2
      mat[j][i] = d2
    }
  }
  return mat
})()

// Compute symmetric high-dimensional affinities P via binary search matching target Perplexity
function computePMatrix(perplexity: number): number[][] {
  const n = HIGH_DIM_DATA.length
  const targetH = Math.log(perplexity)
  const condP: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))

  for (let i = 0; i < n; i++) {
    let lo = 1e-4
    let hi = 50
    let beta = 1.0
    for (let iter = 0; iter < 30; iter++) {
      let sum = 0
      for (let j = 0; j < n; j++) {
        if (i === j) continue
        condP[i][j] = Math.exp(-DIST2_6D[i][j] * beta)
        sum += condP[i][j]
      }
      sum = Math.max(1e-12, sum)
      let H = 0
      for (let j = 0; j < n; j++) {
        if (i === j) continue
        condP[i][j] /= sum
        if (condP[i][j] > 1e-12) H -= condP[i][j] * Math.log(condP[i][j])
      }
      if (Math.abs(H - targetH) < 1e-3) break
      if (H > targetH) {
        lo = beta
        beta = (beta + hi) / 2
      } else {
        hi = beta
        beta = (beta + lo) / 2
      }
    }
  }

  const P: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== j) P[i][j] = Math.max(1e-9, (condP[i][j] + condP[j][i]) / (2 * n))
    }
  }
  return P
}

interface TsneState {
  Y: Array<[number, number]>
  V: Array<[number, number]>
  iter: number
  kl: number
}

function makeInitY(seed: number): TsneState {
  const rng = mulberry32(seed * 733)
  const Y: Array<[number, number]> = HIGH_DIM_DATA.map(() => [
    (rng() - 0.5) * 1.4,
    (rng() - 0.5) * 1.4,
  ])
  const V: Array<[number, number]> = HIGH_DIM_DATA.map(() => [0, 0])
  return { Y, V, iter: 0, kl: 1.5 }
}

const W = 600
const H = 355

export function TsneLab() {
  const [perplexity, setPerplexity] = useState(8)
  const [seed, setSeed] = useState(5)
  const [running, setRunning] = useState(false)
  const [state, setState] = useState<TsneState>(() => makeInitY(5))

  const P = useMemo(() => computePMatrix(perplexity), [perplexity])

  const stepTsne = useCallback(
    (steps = 3) => {
      setState((prev) => {
        const n = prev.Y.length
        const Y = prev.Y.map((p) => [p[0], p[1]] as [number, number])
        const V = prev.V.map((v) => [v[0], v[1]] as [number, number])
        let iter = prev.iter
        let kl = prev.kl

        for (let s = 0; s < steps; s++) {
          if (iter >= 180) break
          const exag = iter < 30 ? 3.0 : 1.0
          const lr = 16.0
          const mom = iter < 30 ? 0.5 : 0.78

          // Compute low-dim Student-t Q matrix
          const num: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
          let sumQ = 0
          for (let i = 0; i < n; i++) {
            for (let j = i + 1; j < n; j++) {
              const dx = Y[i][0] - Y[j][0]
              const dy = Y[i][1] - Y[j][1]
              const val = 1 / (1 + dx * dx + dy * dy)
              num[i][j] = val
              num[j][i] = val
              sumQ += 2 * val
            }
          }
          sumQ = Math.max(1e-12, sumQ)

          // Gradient & KL Divergence
          let klVal = 0
          for (let i = 0; i < n; i++) {
            let gx = 0
            let gy = 0
            for (let j = 0; j < n; j++) {
              if (i === j) continue
              const qij = Math.max(1e-9, num[i][j] / sumQ)
              const pij = P[i][j] * exag
              const mult = 4 * (pij - qij) * num[i][j]
              gx += mult * (Y[i][0] - Y[j][0])
              gy += mult * (Y[i][1] - Y[j][1])
              if (s === steps - 1) {
                klVal += P[i][j] * Math.log(P[i][j] / qij)
              }
            }
            V[i][0] = mom * V[i][0] - lr * gx
            V[i][1] = mom * V[i][1] - lr * gy
            Y[i][0] += V[i][0]
            Y[i][1] += V[i][1]
          }

          // Re-center mean to (0,0)
          const mx = Y.reduce((a, p) => a + p[0], 0) / n
          const my = Y.reduce((a, p) => a + p[1], 0) / n
          for (let i = 0; i < n; i++) {
            Y[i][0] -= mx
            Y[i][1] -= my
          }

          iter++
          if (s === steps - 1) kl = Math.max(0, klVal)
        }
        return { Y, V, iter, kl }
      })
    },
    [P],
  )

  const isRunning = running && state.iter < 180

  useEffect(() => {
    if (!isRunning) return
    const t = window.setInterval(() => stepTsne(3), 55)
    return () => window.clearInterval(t)
  }, [isRunning, stepTsne])

  const reset = (nextPerp = perplexity, nextSeed = seed) => {
    setRunning(false)
    setPerplexity(nextPerp)
    setSeed(nextSeed)
    setState(makeInitY(nextSeed))
  }

  // Auto-scale viewport smoothly to keep particles centered
  const maxAbs = Math.max(
    1.8,
    ...state.Y.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y))),
  )
  const scale = 140 / maxAbs
  const toSvgX = (x: number) => W / 2 + x * scale
  const toSvgY = (y: number) => H / 2 - y * scale

  return (
    <SvgExportFrame
      title="t-SNE 非線性流形降維模擬（6 維 4 群集 → 2D 粒子力導向展開）"
      subtitle="點擊「播放展開」觀察高維鄰域引力與重尾 Student-t 斥力如何將混雜點雲拉開成 4 座清晰群島"
      filename={`4.2-tsne-perp${perplexity}-iter${state.iter}.svg`}
      onReset={() => reset(perplexity, seed + 1)}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (state.iter >= 180) {
                setState(makeInitY(seed))
                setRunning(true)
              } else {
                setRunning((r) => !r)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 cursor-pointer"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? '暫停' : '播放展開'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              stepTsne(5)
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-amber-500 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            +5 步
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span className="text-[var(--text-secondary)]">困惑度 Perplexity（局部有效鄰居視野大小）</span>
              <strong className="text-amber-600 dark:text-amber-400">
                Perplexity = {perplexity}
              </strong>
            </div>
            <input
              type="range"
              min={3}
              max={18}
              step={1}
              value={perplexity}
              onChange={(e) => reset(Number(e.target.value), seed)}
              className="w-full"
            />
          </label>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">優化迭代步數</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                Iter {state.iter} / 180
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">KL 散度損失 D_KL(P‖Q)</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {state.kl.toFixed(4)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">維度壓縮</div>
              <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
                ℝ⁶ → ℝ²（36 樣本）
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          {/* Subtle crosshairs */}
          <line x1="24" y1={H / 2} x2={W - 24} y2={H / 2} stroke="currentColor" strokeOpacity="0.16" strokeDasharray="3 3" />
          <line x1={W / 2} y1="20" x2={W / 2} y2={H - 20} stroke="currentColor" strokeOpacity="0.16" strokeDasharray="3 3" />

          {/* High-affinity faint spring links between top neighbor pairs */}
          {state.Y.map((pi, i) =>
            state.Y.map((pj, j) => {
              if (j <= i || P[i][j] < 0.0085) return null
              return (
                <line
                  key={`spr-${i}-${j}`}
                  x1={toSvgX(pi[0])}
                  y1={toSvgY(pi[1])}
                  x2={toSvgX(pj[0])}
                  y2={toSvgY(pj[1])}
                  stroke={CLUSTER_COLORS[HIGH_DIM_DATA[i].cls]}
                  strokeOpacity="0.18"
                  strokeWidth="1.2"
                />
              )
            }),
          )}

          {/* Embedded 2D Particles */}
          {state.Y.map(([x, y], i) => {
            const cls = HIGH_DIM_DATA[i].cls
            return (
              <circle
                key={i}
                cx={toSvgX(x)}
                cy={toSvgY(y)}
                r="6"
                fill={CLUSTER_COLORS[cls]}
                stroke="#ffffff"
                strokeWidth="1.8"
              />
            )
          })}

          {/* Legend */}
          <g transform="translate(18, 16)">
            <rect width="122" height="82" rx="8" fill="var(--bg-surface)" fillOpacity="0.92" stroke="var(--border-subtle)" />
            {CLUSTER_LABELS.map((lbl, idx) => (
              <g key={lbl} transform={`translate(10, ${14 + idx * 17})`}>
                <circle cx="5" cy="0" r="4.2" fill={CLUSTER_COLORS[idx]} />
                <text x="15" y="3.5" fontSize="10" fontWeight="600" fill="var(--text-primary)">
                  {lbl}
                </text>
              </g>
            ))}
          </g>
        </svg>
      )}
    </SvgExportFrame>
  )
}
