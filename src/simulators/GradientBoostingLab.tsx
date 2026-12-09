import { Pause, Play, StepForward } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Pt1D {
  x: number
  y: number
}

type CurvePreset = 'sine' | 'step' | 'quad'

const CURVES: Record<CurvePreset, Pt1D[]> = {
  sine: Array.from({ length: 24 }, (_, i) => {
    const x = 0.4 + (i * 9.2) / 23
    const noise = Math.sin(i * 4.7) * 0.32
    return { x, y: 5.0 + 3.0 * Math.sin(x * 0.72) + noise }
  }),
  step: Array.from({ length: 24 }, (_, i) => {
    const x = 0.4 + (i * 9.2) / 23
    const base = x < 3.4 ? 2.6 : x < 6.8 ? 7.6 : 4.2
    const noise = Math.cos(i * 3.9) * 0.35
    return { x, y: base + noise }
  }),
  quad: Array.from({ length: 24 }, (_, i) => {
    const x = 0.4 + (i * 9.2) / 23
    const base = 2.0 + 0.28 * (x - 5) * (x - 5)
    const noise = Math.sin(i * 5.3) * 0.3
    return { x, y: base + noise }
  }),
}

interface RegNode {
  val: number
  thresh?: number
  left?: RegNode
  right?: RegNode
}

function fitRegTree(xs: number[], ys: number[], depth: number, maxDepth: number): RegNode {
  const n = ys.length
  const mean = ys.reduce((a, b) => a + b, 0) / (n || 1)
  if (depth >= maxDepth || n < 3) return { val: mean }

  const order = xs.map((x, i) => ({ x, y: ys[i] })).sort((a, b) => a.x - b.x)
  let bestLoss = Infinity
  let bestThresh: number | undefined
  let bestIdx = -1

  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(order[i].x - order[i + 1].x) < 1e-5) continue
    const lYs = order.slice(0, i + 1).map((o) => o.y)
    const rYs = order.slice(i + 1).map((o) => o.y)
    const lMean = lYs.reduce((a, b) => a + b, 0) / lYs.length
    const rMean = rYs.reduce((a, b) => a + b, 0) / rYs.length
    const loss =
      lYs.reduce((s, y) => s + (y - lMean) ** 2, 0) +
      rYs.reduce((s, y) => s + (y - rMean) ** 2, 0)
    if (loss < bestLoss) {
      bestLoss = loss
      bestThresh = (order[i].x + order[i + 1].x) / 2
      bestIdx = i
    }
  }

  if (bestThresh === undefined || bestIdx < 0) return { val: mean }
  const leftArr = order.slice(0, bestIdx + 1)
  const rightArr = order.slice(bestIdx + 1)
  return {
    val: mean,
    thresh: bestThresh,
    left: fitRegTree(
      leftArr.map((o) => o.x),
      leftArr.map((o) => o.y),
      depth + 1,
      maxDepth,
    ),
    right: fitRegTree(
      rightArr.map((o) => o.x),
      rightArr.map((o) => o.y),
      depth + 1,
      maxDepth,
    ),
  }
}

function evalRegTree(node: RegNode, x: number): number {
  if (node.thresh === undefined || !node.left || !node.right) return node.val
  return x <= node.thresh ? evalRegTree(node.left, x) : evalRegTree(node.right, x)
}

const W = 600
const H = 370
const TOP_BOX = { x: 48, y: 24, w: 528, h: 176 }
const BOT_BOX = { x: 48, y: 230, w: 528, h: 112 }

const toSvgX = (x: number) => TOP_BOX.x + (x / 10) * TOP_BOX.w
const toTopY = (y: number) => TOP_BOX.y + TOP_BOX.h - (y / 10) * TOP_BOX.h
const toBotY = (r: number) => BOT_BOX.y + BOT_BOX.h / 2 - (r / 4.2) * (BOT_BOX.h / 2)

export function GradientBoostingLab() {
  const MAX_TREES = 15
  const [preset, setPreset] = useState<CurvePreset>('sine')
  const [numTrees, setNumTrees] = useState(4)
  const [lr, setLr] = useState(0.35)
  const [playing, setPlaying] = useState(false)

  const data = CURVES[preset]

  // Precompute boosting rounds 0..MAX_TREES
  const stages = useMemo(() => {
    const xs = data.map((d) => d.x)
    const ys = data.map((d) => d.y)
    const f0 = ys.reduce((a, b) => a + b, 0) / ys.length
    let preds = ys.map(() => f0)

    const out: Array<{
      round: number
      tree: RegNode | null
      residualsBefore: number[]
      predsAfter: number[]
      mse: number
    }> = [
      {
        round: 0,
        tree: null,
        residualsBefore: ys.map((y) => y - f0),
        predsAfter: [...preds],
        mse: ys.reduce((s, y) => s + (y - f0) ** 2, 0) / ys.length,
      },
    ]

    for (let m = 1; m <= MAX_TREES; m++) {
      const residuals = ys.map((y, i) => y - preds[i])
      const tree = fitRegTree(xs, residuals, 0, 2)
      preds = preds.map((p, i) => p + lr * evalRegTree(tree, xs[i]))
      const mse = ys.reduce((s, y, i) => s + (y - preds[i]) ** 2, 0) / ys.length
      out.push({
        round: m,
        tree,
        residualsBefore: residuals,
        predsAfter: [...preds],
        mse,
      })
    }
    return { f0, out }
  }, [data, lr])

  const isPlaying = playing && numTrees < MAX_TREES

  useEffect(() => {
    if (!isPlaying) return
    const timer = window.setInterval(() => {
      setNumTrees((n) => (n < MAX_TREES ? n + 1 : n))
    }, 650)
    return () => window.clearInterval(timer)
  }, [isPlaying])

  const currentStage = stages.out[numTrees]
  const sampleXs = useMemo(() => Array.from({ length: 161 }, (_, i) => (i * 10) / 160), [])

  const evalEnsemble = (x: number, upTo: number) => {
    let val = stages.f0
    for (let m = 1; m <= upTo; m++) {
      const t = stages.out[m].tree
      if (t) val += lr * evalRegTree(t, x)
    }
    return val
  }

  const mainCurvePath = sampleXs
    .map((x, i) => `${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toTopY(evalEnsemble(x, numTrees)).toFixed(1)}`)
    .join(' ')

  const treeCurvePath =
    currentStage.tree
      ? sampleXs
          .map(
            (x, i) =>
              `${i === 0 ? 'M' : 'L'} ${toSvgX(x).toFixed(1)} ${toBotY(evalRegTree(currentStage.tree!, x)).toFixed(1)}`,
          )
          .join(' ')
      : ''

  return (
    <SvgExportFrame
      title={`梯度提升樹（GBDT）逐輪殘差擬合模擬（累積 ${numTrees} 棵樹）`}
      subtitle="上圖為累積預測曲線 Fₘ(x)；下圖為當輪「偽殘差 rᵢₘ」與新弱樹 hₘ(x) 如何專注修補剩餘誤差"
      filename={`2.4-gradient-boosting-m${numTrees}.svg`}
      onReset={() => {
        setPlaying(false)
        setPreset('sine')
        setNumTrees(4)
        setLr(0.35)
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (numTrees >= MAX_TREES) {
                setNumTrees(0)
                setPlaying(true)
              } else {
                setPlaying((p) => !p)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? '暫停' : '播放殘差擬合'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false)
              setNumTrees((n) => (n < MAX_TREES ? n + 1 : 0))
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-emerald-500 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            +1 棵樹
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--text-secondary)] font-medium">目標函數曲線：</span>
            {(
              [
                ['sine', '正弦波浪'],
                ['step', '階梯跳躍'],
                ['quad', 'U 型拋物線'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setPreset(k)
                  setPlaying(false)
                }}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  preset === k
                    ? 'bg-emerald-600 text-white'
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
                <span className="text-[var(--text-secondary)]">累積提升輪數 M（0 = 僅常數平均）</span>
                <strong className="text-emerald-600 dark:text-emerald-400">M = {numTrees} 棵樹</strong>
              </div>
              <input
                type="range"
                min={0}
                max={MAX_TREES}
                step={1}
                value={numTrees}
                onChange={(e) => {
                  setPlaying(false)
                  setNumTrees(Number(e.target.value))
                }}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">學習率 Shrinkage (η)</span>
                <strong className="text-indigo-600 dark:text-indigo-400">η = {lr.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={0.1}
                max={1.0}
                step={0.05}
                value={lr}
                onChange={(e) => setLr(Number(e.target.value))}
                className="w-full"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">初始基準 MSE (F₀)</div>
              <div className="text-sm font-bold font-mono-code text-slate-500">
                {stages.out[0].mse.toFixed(3)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">當前累積 MSE (F_{numTrees})</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {currentStage.mse.toFixed(3)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">誤差下降幅度</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {((1 - currentStage.mse / (stages.out[0].mse || 1)) * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          {/* TOP PANEL: Cumulative Model F_m(x) */}
          <text x={TOP_BOX.x} y="15" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            主圖：累積預測模型 F_{numTrees}(x) = F₀ + η·Σ hₘ(x)
          </text>
          <rect x={TOP_BOX.x} y={TOP_BOX.y} width={TOP_BOX.w} height={TOP_BOX.h} fill="none" stroke="currentColor" strokeOpacity="0.28" />
          {[0, 2.5, 5, 7.5, 10].map((v) => (
            <g key={v}>
              <line x1={TOP_BOX.x} y1={toTopY(v)} x2={TOP_BOX.x + TOP_BOX.w} y2={toTopY(v)} stroke="currentColor" strokeOpacity="0.09" />
              <text x={TOP_BOX.x - 8} y={toTopY(v) + 4} textAnchor="end" fontSize="9.5" fill="var(--text-secondary)" className="mono">
                {v}
              </text>
            </g>
          ))}

          {/* Residual error bars on top chart */}
          {data.map((d, i) => (
            <line
              key={`rtop-${i}`}
              x1={toSvgX(d.x)}
              y1={toTopY(d.y)}
              x2={toSvgX(d.x)}
              y2={toTopY(currentStage.predsAfter[i])}
              stroke="#d94848"
              strokeOpacity="0.5"
              strokeWidth="1.4"
              strokeDasharray="2 2"
            />
          ))}

          {/* Cumulative step curve */}
          <path d={mainCurvePath} fill="none" stroke="#19946b" strokeWidth="2.8" />

          {/* Data scatter points */}
          {data.map((d, i) => (
            <circle key={i} cx={toSvgX(d.x)} cy={toTopY(d.y)} r="4" fill="#2b4c8c" stroke="#fff" strokeWidth="1.2" />
          ))}

          {/* BOTTOM PANEL: Pseudo-Residuals & Current Weak Tree h_m */}
          <text x={BOT_BOX.x} y="220" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            {numTrees === 0
              ? '下圖：初始殘差 rᵢ₀ = yᵢ - F₀（向右拖動滑桿加入第一棵樹）'
              : `下圖：第 ${numTrees} 輪輸入偽殘差 rᵢ,${numTrees} 與新擬合弱樹 h_${numTrees}(x)（橘線）`}
          </text>
          <rect x={BOT_BOX.x} y={BOT_BOX.y} width={BOT_BOX.w} height={BOT_BOX.h} fill="none" stroke="currentColor" strokeOpacity="0.28" />
          {/* Zero residual baseline */}
          <line
            x1={BOT_BOX.x}
            y1={toBotY(0)}
            x2={BOT_BOX.x + BOT_BOX.w}
            y2={toBotY(0)}
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeDasharray="4 3"
          />
          <text x={BOT_BOX.x - 8} y={toBotY(0) + 3.5} textAnchor="end" fontSize="9.5" fill="var(--text-secondary)" className="mono">
            0
          </text>

          {/* Residual bars */}
          {data.map((d, i) => {
            const res = currentStage.residualsBefore[i]
            const clamped = Math.max(-4, Math.min(4, res))
            const y0 = toBotY(0)
            const y1 = toBotY(clamped)
            return (
              <g key={`rb-${i}`}>
                <line
                  x1={toSvgX(d.x)}
                  y1={y0}
                  x2={toSvgX(d.x)}
                  y2={y1}
                  stroke={res >= 0 ? '#3b5bdb' : '#d94848'}
                  strokeWidth="2.2"
                  strokeOpacity="0.65"
                />
                <circle cx={toSvgX(d.x)} cy={y1} r="3.4" fill={res >= 0 ? '#3b5bdb' : '#d94848'} />
              </g>
            )
          })}

          {/* Weak tree h_m fitted to residuals */}
          {treeCurvePath && (
            <path d={treeCurvePath} fill="none" stroke="#d97706" strokeWidth="2.5" />
          )}
        </svg>
      )}
    </SvgExportFrame>
  )
}
