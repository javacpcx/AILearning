import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Pt {
  x: number
  y: number
  truth: number
}

// Smooth underlying signal + 2 sharp outlier spikes to showcase XGBoost gamma/lambda protection
const DATA: Pt[] = Array.from({ length: 22 }, (_, i) => {
  const x = 0.4 + (i * 9.2) / 21
  const truth = 4.8 + 2.5 * Math.sin(x * 0.65)
  let noise = Math.sin(i * 3.1) * 0.28
  if (i === 6) noise = 3.1 // Sharp spike 1
  if (i === 15) noise = -3.0 // Sharp spike 2
  return { x, y: Math.max(0.6, Math.min(9.5, truth + noise)), truth }
})

interface XgbNode {
  weight: number
  gain: number
  G: number
  H: number
  thresh?: number
  left?: XgbNode
  right?: XgbNode
}

function fitXgbTree(
  xs: number[],
  gs: number[],
  hs: number[],
  depth: number,
  maxDepth: number,
  gamma: number,
  lambda: number,
): XgbNode {
  const G = gs.reduce((a, b) => a + b, 0)
  const H = hs.reduce((a, b) => a + b, 0)
  const weight = -G / (H + lambda)
  const parentScore = (G * G) / (H + lambda)

  if (depth >= maxDepth || xs.length < 2) {
    return { weight, gain: 0, G, H }
  }

  const order = xs.map((x, i) => ({ x, g: gs[i], h: hs[i] })).sort((a, b) => a.x - b.x)
  let bestGain = 0
  let bestIdx = -1
  let bestThresh = 0

  let GL = 0
  let HL = 0
  for (let i = 0; i < order.length - 1; i++) {
    GL += order[i].g
    HL += order[i].h
    if (Math.abs(order[i].x - order[i + 1].x) < 1e-5) continue
    const GR = G - GL
    const HR = H - HL
    const gain = 0.5 * ((GL * GL) / (HL + lambda) + (GR * GR) / (HR + lambda) - parentScore) - gamma
    if (gain > bestGain) {
      bestGain = gain
      bestIdx = i
      bestThresh = (order[i].x + order[i + 1].x) / 2
    }
  }

  // XGBoost exact pruning rule: if best Gain <= 0, prune split!
  if (bestIdx < 0 || bestGain <= 0) {
    return { weight, gain: 0, G, H }
  }

  const L = order.slice(0, bestIdx + 1)
  const R = order.slice(bestIdx + 1)
  return {
    weight,
    gain: bestGain,
    G,
    H,
    thresh: bestThresh,
    left: fitXgbTree(
      L.map((o) => o.x),
      L.map((o) => o.g),
      L.map((o) => o.h),
      depth + 1,
      maxDepth,
      gamma,
      lambda,
    ),
    right: fitXgbTree(
      R.map((o) => o.x),
      R.map((o) => o.g),
      R.map((o) => o.h),
      depth + 1,
      maxDepth,
      gamma,
      lambda,
    ),
  }
}

function evalXgb(node: XgbNode, x: number): number {
  if (node.thresh === undefined || !node.left || !node.right) return node.weight
  return x <= node.thresh ? evalXgb(node.left, x) : evalXgb(node.right, x)
}

function countLeaves(node: XgbNode): number {
  if (!node.left && !node.right) return 1
  return (node.left ? countLeaves(node.left) : 0) + (node.right ? countLeaves(node.right) : 0)
}

function trainXgbEnsemble(gamma: number, lambda: number, rounds = 10, eta = 0.35) {
  const xs = DATA.map((d) => d.x)
  const ys = DATA.map((d) => d.y)
  const f0 = ys.reduce((a, b) => a + b, 0) / ys.length
  let preds = ys.map(() => f0)
  const trees: XgbNode[] = []
  let totalLeaves = 0

  for (let t = 0; t < rounds; t++) {
    // For squared loss L = 0.5*(y - y_hat)^2: g_i = y_hat - y, h_i = 1
    const gs = preds.map((p, i) => p - ys[i])
    const hs = preds.map(() => 1.0)
    const tree = fitXgbTree(xs, gs, hs, 0, 3, gamma, lambda)
    trees.push(tree)
    totalLeaves += countLeaves(tree)
    preds = preds.map((p, i) => p + eta * evalXgb(tree, xs[i]))
  }

  const predict = (x: number) => {
    let val = f0
    for (const tr of trees) val += eta * evalXgb(tr, x)
    return val
  }

  const trainMse = ys.reduce((s, y, i) => s + (y - preds[i]) ** 2, 0) / ys.length
  const trueMse = DATA.reduce((s, d, i) => s + (d.truth - preds[i]) ** 2, 0) / DATA.length

  return { predict, totalLeaves, trainMse, trueMse, firstTree: trees[0] }
}

const W = 600
const H = 350
const BOX = { x: 48, y: 26, w: 526, h: 282 }
const toX = (x: number) => BOX.x + (x / 10) * BOX.w
const toY = (y: number) => BOX.y + BOX.h - (y / 10) * BOX.h

export function XgboostLab() {
  const [gamma, setGamma] = useState(1.8)
  const [lambda, setLambda] = useState(2.5)

  // Unregularized reference GBDT (gamma=0, lambda=0.01)
  const unreg = useMemo(() => trainXgbEnsemble(0, 0.01), [])
  // Live regularized XGBoost
  const xgb = useMemo(() => trainXgbEnsemble(gamma, lambda), [gamma, lambda])

  const sampleXs = useMemo(() => Array.from({ length: 181 }, (_, i) => (i * 10) / 180), [])

  const truthPath = sampleXs
    .map((x, i) => `${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(4.8 + 2.5 * Math.sin(x * 0.65)).toFixed(1)}`)
    .join(' ')
  const unregPath = sampleXs
    .map((x, i) => `${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(Math.max(0.2, Math.min(9.8, unreg.predict(x)))).toFixed(1)}`)
    .join(' ')
  const xgbPath = sampleXs
    .map((x, i) => `${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(Math.max(0.2, Math.min(9.8, xgb.predict(x)))).toFixed(1)}`)
    .join(' ')

  return (
    <SvgExportFrame
      title="XGBoost 二階正則化分裂增益與剪枝對照（對抗極端雜訊尖峰）"
      subtitle="紅虛線為無正則 GBDT（追著兩顆極端離群點過擬合），綠實線為 XGBoost（調高 γ 剪枝、調高 λ 收縮葉權重）"
      filename={`2.5-xgboost-g${gamma}-l${lambda}.svg`}
      onReset={() => {
        setGamma(1.8)
        setLambda(2.5)
      }}
      footer={
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">葉數剪枝門檻 γ（Gain ≤ 0 即剪枝）</span>
                <strong className="text-emerald-600 dark:text-emerald-400">γ = {gamma.toFixed(1)}</strong>
              </div>
              <input type="range" min={0} max={8} step={0.2} value={gamma} onChange={(e) => setGamma(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">葉權重 L2 懲罰 λ（壓縮極端葉值）</span>
                <strong className="text-indigo-600 dark:text-indigo-400">λ = {lambda.toFixed(1)}</strong>
              </div>
              <input type="range" min={0.1} max={12} step={0.2} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} className="w-full" />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">總葉節點數（XGB vs 無正則）</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {xgb.totalLeaves} / {unreg.totalLeaves}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">真實訊號泛化 MSE（越低越好）</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {xgb.trueMse.toFixed(3)}{' '}
                <span className="text-[10px] text-rose-500 font-normal">(原 {unreg.trueMse.toFixed(3)})</span>
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">第 1 棵樹根節點分裂 Gain</div>
              <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
                {xgb.firstTree.gain.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center katex-compact">
            <MathFormula
              latex={String.raw`\text{葉權重收縮：} w_j^* = -\frac{G_j}{H_j + ${lambda.toFixed(1)}},\quad \text{剪枝門檻：}\text{Gain} > 0 \iff \Delta\text{Obj} > ${gamma.toFixed(1)}`}
            />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} fill="none" stroke="currentColor" strokeOpacity="0.28" />
          {[0, 2, 4, 6, 8, 10].map((v) => (
            <g key={v}>
              <line x1={BOX.x} y1={toY(v)} x2={BOX.x + BOX.w} y2={toY(v)} stroke="currentColor" strokeOpacity="0.09" />
              <text x={BOX.x - 8} y={toY(v) + 4} textAnchor="end" fontSize="10" fill="var(--text-secondary)" className="mono">
                {v}
              </text>
            </g>
          ))}

          {/* Underlying smooth ground truth */}
          <path d={truthPath} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" />

          {/* Overfitted Unregularized GBDT */}
          <path d={unregPath} fill="none" stroke="#d94848" strokeOpacity="0.65" strokeWidth="1.9" strokeDasharray="3 2" />

          {/* Regularized XGBoost */}
          <path d={xgbPath} fill="none" stroke="#19946b" strokeWidth="3" />

          {/* Data points (highlight the 2 noisy spikes) */}
          {DATA.map((d, i) => {
            const isSpike = i === 6 || i === 15
            return (
              <g key={i}>
                {isSpike && (
                  <circle cx={toX(d.x)} cy={toY(d.y)} r="10" fill="rgba(217,72,72,0.14)" stroke="#d94848" strokeWidth="1.4" strokeDasharray="3 2" />
                )}
                <circle
                  cx={toX(d.x)}
                  cy={toY(d.y)}
                  r={isSpike ? 5 : 3.8}
                  fill={isSpike ? '#d94848' : '#2b4c8c'}
                  stroke="#fff"
                  strokeWidth="1.3"
                />
              </g>
            )
          })}

          {/* Legend */}
          <g transform="translate(60, 34)">
            <rect width="234" height="62" rx="8" fill="var(--bg-surface)" fillOpacity="0.93" stroke="var(--border-subtle)" />
            <line x1="10" y1="16" x2="32" y2="16" stroke="#19946b" strokeWidth="3" />
            <text x="38" y="20" fontSize="10.5" fontWeight="700" fill="var(--text-primary)">XGBoost（正則化抗噪）</text>
            <line x1="10" y1="34" x2="32" y2="34" stroke="#d94848" strokeWidth="2" strokeDasharray="3 2" />
            <text x="38" y="38" fontSize="10.5" fill="var(--text-secondary)">無正則 GBDT（追逐尖峰過擬合）</text>
            <line x1="10" y1="51" x2="32" y2="51" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" />
            <text x="38" y="55" fontSize="10.5" fill="var(--text-secondary)">真實隱藏訊號曲線</text>
          </g>
        </svg>
      )}
    </SvgExportFrame>
  )
}
