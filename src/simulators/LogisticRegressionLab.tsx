import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

type LogMode = '1d' | '2d'

interface Sample1D {
  x: number
  y: 0 | 1
}

interface Sample2D {
  x: number
  y: number
  label: 0 | 1
}

const INIT_1D: Sample1D[] = [
  { x: -4.2, y: 0 },
  { x: -3.5, y: 0 },
  { x: -2.6, y: 0 },
  { x: -1.8, y: 0 },
  { x: -1.1, y: 0 },
  { x: -0.4, y: 0 },
  { x: 0.3, y: 0 },
  { x: -0.2, y: 1 },
  { x: 0.8, y: 1 },
  { x: 1.5, y: 1 },
  { x: 2.3, y: 1 },
  { x: 3.1, y: 1 },
  { x: 3.8, y: 1 },
  { x: 4.4, y: 1 },
]

const INIT_2D: Sample2D[] = [
  { x: -2.2, y: 1.5, label: 0 },
  { x: -1.6, y: 2.2, label: 0 },
  { x: -1.1, y: 0.8, label: 0 },
  { x: -2.5, y: 0.2, label: 0 },
  { x: -0.5, y: 1.8, label: 0 },
  { x: -1.9, y: -0.6, label: 0 },
  { x: -0.3, y: 0.5, label: 0 },
  { x: 1.4, y: -1.2, label: 1 },
  { x: 2.1, y: -0.4, label: 1 },
  { x: 0.7, y: -1.8, label: 1 },
  { x: 1.8, y: -2.1, label: 1 },
  { x: 2.4, y: 0.6, label: 1 },
  { x: 0.9, y: -0.5, label: 1 },
  { x: 0.1, y: -1.1, label: 1 },
]

const sigmoid = (z: number) => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))))

function fitLogistic1D(data: Sample1D[]) {
  let w = 1.0
  let b = 0.0
  const lr = 0.15
  for (let iter = 0; iter < 400; iter++) {
    let gw = 0
    let gb = 0
    for (const d of data) {
      const p = sigmoid(w * d.x + b)
      gw += (p - d.y) * d.x
      gb += p - d.y
    }
    w -= (lr * gw) / data.length
    b -= (lr * gb) / data.length
  }
  const bce =
    -data.reduce((s, d) => {
      const p = Math.max(1e-7, Math.min(1 - 1e-7, sigmoid(w * d.x + b)))
      return s + (d.y * Math.log(p) + (1 - d.y) * Math.log(1 - p))
    }, 0) / data.length
  return { w, b, bce }
}

function fitLogistic2D(data: Sample2D[]) {
  let w1 = 0.5
  let w2 = -0.5
  let b = 0
  const lr = 0.18
  for (let iter = 0; iter < 450; iter++) {
    let g1 = 0
    let g2 = 0
    let gb = 0
    for (const d of data) {
      const p = sigmoid(w1 * d.x + w2 * d.y + b)
      const err = p - d.label
      g1 += err * d.x
      g2 += err * d.y
      gb += err
    }
    w1 -= (lr * g1) / data.length
    w2 -= (lr * g2) / data.length
    b -= (lr * gb) / data.length
  }
  return { w1, w2, b }
}

export function LogisticRegressionLab() {
  const [mode, setMode] = useState<LogMode>('1d')
  const [samples1D, setSamples1D] = useState<Sample1D[]>(INIT_1D)
  const [samples2D, setSamples2D] = useState<Sample2D[]>(INIT_2D)
  const [threshold, setThreshold] = useState(0.5)
  const [addClass, setAddClass] = useState<0 | 1>(1)

  const model1D = useMemo(() => fitLogistic1D(samples1D), [samples1D])
  const model2D = useMemo(() => fitLogistic2D(samples2D), [samples2D])

  const metrics1D = useMemo(() => {
    let tp = 0, fp = 0, tn = 0, fn = 0
    for (const d of samples1D) {
      const pred = sigmoid(model1D.w * d.x + model1D.b) >= threshold ? 1 : 0
      if (pred === 1 && d.y === 1) tp++
      else if (pred === 1 && d.y === 0) fp++
      else if (pred === 0 && d.y === 0) tn++
      else fn++
    }
    const acc = (tp + tn) / samples1D.length
    const cutoffX =
      Math.abs(model1D.w) > 1e-5
        ? (Math.log(threshold / (1 - threshold)) - model1D.b) / model1D.w
        : 0
    return { tp, fp, tn, fn, acc, cutoffX }
  }, [samples1D, model1D, threshold])

  const W = 600
  const H = 350

  // 1D Coordinate helpers
  const toX1D = (x: number) => 56 + ((x + 5) / 10) * 512
  const toY1D = (p: number) => 300 - p * 246

  // 2D Coordinate helpers
  const toX2D = (x: number) => 40 + ((x + 3.2) / 6.4) * 520
  const toY2D = (y: number) => 315 - ((y + 3.0) / 6.0) * 280

  const handleClick1D = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    const x = Math.max(-4.8, Math.min(4.8, ((sx - 56) / 512) * 10 - 5))
    const y: 0 | 1 = sy < 177 ? 1 : 0
    setSamples1D((prev) => [...prev, { x, y }])
  }

  const handleClick2D = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    const x = Math.max(-3.0, Math.min(3.0, ((sx - 40) / 520) * 6.4 - 3.2))
    const y = Math.max(-2.8, Math.min(2.8, ((315 - sy) / 280) * 6.0 - 3.0))
    setSamples2D((prev) => [...prev, { x, y, label: addClass }])
  }

  return (
    <SvgExportFrame
      title={
        mode === '1d'
          ? '邏輯斯迴歸 Sigmoid 機率曲線（點上方新增 y=1、點下方新增 y=0）'
          : '2D 邏輯斯迴歸機率等高場與線性決策邊界（點擊新增樣本）'
      }
      subtitle={
        mode === '1d'
          ? '拖曳決策閾值 τ 觀察分類切點 x* 與混淆指標變化，直觀連結對數勝算 Log-Odds'
          : '即時以梯度下降重新擬合二元交叉熵損失，顯示連續機率漸層與 p=0.5 邊界線'
      }
      filename={`1.2-logistic-regression-${mode}.svg`}
      onReset={() => {
        setSamples1D(INIT_1D)
        setSamples2D(INIT_2D)
        setThreshold(0.5)
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('1d')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              mode === '1d' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            1D Sigmoid（附圖一）
          </button>
          <button
            type="button"
            onClick={() => setMode('2d')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              mode === '2d' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            2D 機率分類面
          </button>
        </div>
      }
      footer={
        mode === '1d' ? (
          <div className="space-y-3">
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">決策閾值 Decision Threshold (τ)</span>
                <strong className="text-amber-600 dark:text-amber-400">
                  τ = {threshold.toFixed(2)}（切點 x* = {metrics1D.cutoffX.toFixed(2)}）
                </strong>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.9}
                step={0.02}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">分類準確率 Accuracy</div>
                <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                  {(metrics1D.acc * 100).toFixed(1)}%
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">二元交叉熵 Log-Loss</div>
                <div className="text-sm font-bold font-mono-code text-rose-600 dark:text-rose-400">
                  {model1D.bce.toFixed(3)}
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">TP / FP / TN / FN</div>
                <div className="text-sm font-bold font-mono-code text-[var(--text-primary)]">
                  {metrics1D.tp} / {metrics1D.fp} / {metrics1D.tn} / {metrics1D.fn}
                </div>
              </div>
            </div>
            <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center katex-compact">
              <MathFormula
                latex={String.raw`P(y=1|x) = \frac{1}{1 + e^{-(${model1D.w.toFixed(2)}x ${model1D.b >= 0 ? '+' : '-'} ${Math.abs(model1D.b).toFixed(2)})}}`}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[var(--text-secondary)] font-medium">點擊畫布新增類別：</span>
              <button
                type="button"
                onClick={() => setAddClass(0)}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  addClass === 0 ? 'bg-rose-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                ● 負類 y = 0（紅）
              </button>
              <button
                type="button"
                onClick={() => setAddClass(1)}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  addClass === 1 ? 'bg-indigo-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                ▲ 正類 y = 1（藍）
              </button>
            </div>
            <span className="font-mono-code text-[var(--text-secondary)]">
              z = {model2D.w1.toFixed(2)}x₁ {model2D.w2 >= 0 ? '+' : '-'} {Math.abs(model2D.w2).toFixed(2)}x₂ {model2D.b >= 0 ? '+' : '-'} {Math.abs(model2D.b).toFixed(2)}
            </span>
          </div>
        )
      }
    >
      {(svgRef) =>
        mode === '1d' ? (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto cursor-crosshair select-none"
            onClick={handleClick1D}
          >
            {/* Shaded decision regions */}
            <rect
              x="56"
              y="54"
              width={Math.max(0, Math.min(512, toX1D(metrics1D.cutoffX) - 56))}
              height="246"
              fill="rgba(217,72,72,0.06)"
            />
            <rect
              x={Math.max(56, Math.min(568, toX1D(metrics1D.cutoffX)))}
              y="54"
              width={Math.max(0, 568 - Math.max(56, Math.min(568, toX1D(metrics1D.cutoffX))))}
              height="246"
              fill="rgba(43,76,140,0.07)"
            />

            {/* Grid & Axes */}
            {[0, 0.25, 0.5, 0.75, 1].map((p) => (
              <g key={p}>
                <line x1="56" y1={toY1D(p)} x2="568" y2={toY1D(p)} stroke="currentColor" strokeOpacity={p === 0 || p === 1 ? 0.35 : 0.12} />
                <text x="48" y={toY1D(p) + 4} textAnchor="end" fontSize="10.5" fill="var(--text-secondary)" className="mono">
                  {p.toFixed(2)}
                </text>
              </g>
            ))}
            {[-4, -2, 0, 2, 4].map((x) => (
              <g key={x}>
                <line x1={toX1D(x)} y1="54" x2={toX1D(x)} y2="300" stroke="currentColor" strokeOpacity={x === 0 ? 0.3 : 0.1} />
                <text x={toX1D(x)} y="320" textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)" className="mono">
                  {x}
                </text>
              </g>
            ))}

            {/* Threshold horizontal + vertical cutoff lines */}
            <line x1="56" y1={toY1D(threshold)} x2="568" y2={toY1D(threshold)} stroke="#d97706" strokeWidth="1.6" strokeDasharray="5 4" />
            {metrics1D.cutoffX >= -5 && metrics1D.cutoffX <= 5 && (
              <line
                x1={toX1D(metrics1D.cutoffX)}
                y1="54"
                x2={toX1D(metrics1D.cutoffX)}
                y2="300"
                stroke="#d97706"
                strokeWidth="1.8"
                strokeDasharray="4 3"
              />
            )}

            {/* Sigmoid Curve */}
            <path
              d={Array.from({ length: 121 }, (_, i) => {
                const x = -5 + (10 * i) / 120
                const p = sigmoid(model1D.w * x + model1D.b)
                return `${i === 0 ? 'M' : 'L'} ${toX1D(x).toFixed(1)} ${toY1D(p).toFixed(1)}`
              }).join(' ')}
              fill="none"
              stroke="#2b4c8c"
              strokeWidth="3"
            />

            {/* Samples */}
            {samples1D.map((d, i) => {
              const p = sigmoid(model1D.w * d.x + model1D.b)
              const pred = p >= threshold ? 1 : 0
              const wrong = pred !== d.y
              return (
                <g key={i}>
                  <line
                    x1={toX1D(d.x)}
                    y1={toY1D(d.y)}
                    x2={toX1D(d.x)}
                    y2={toY1D(p)}
                    stroke={wrong ? '#d94848' : '#94a3b8'}
                    strokeOpacity="0.45"
                    strokeDasharray="2 2"
                  />
                  {wrong && (
                    <circle cx={toX1D(d.x)} cy={toY1D(d.y)} r="9" fill="none" stroke="#d97706" strokeWidth="1.6" />
                  )}
                  <circle
                    cx={toX1D(d.x)}
                    cy={toY1D(d.y)}
                    r="5.2"
                    fill={d.y === 1 ? '#2b4c8c' : '#d94848'}
                    stroke="#fff"
                    strokeWidth="1.6"
                  />
                </g>
              )
            })}

            {/* Cutoff intersection dot */}
            {metrics1D.cutoffX >= -5 && metrics1D.cutoffX <= 5 && (
              <circle cx={toX1D(metrics1D.cutoffX)} cy={toY1D(threshold)} r="5.5" fill="#d97706" stroke="#fff" strokeWidth="1.8" />
            )}

            <text x="64" y="34" fontSize="11" fontWeight="700" fill="#2b4c8c">y = 1（正類）</text>
            <text x="64" y="340" fontSize="11" fontWeight="700" fill="#d94848">y = 0（負類）</text>
          </svg>
        ) : (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto cursor-crosshair select-none"
            onClick={handleClick2D}
          >
            {/* 2D Probability Heatmap Grid */}
            {(() => {
              const cols = 36
              const rows = 22
              const cw = 520 / cols
              const ch = 280 / rows
              const cells = []
              for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                  const x = -3.2 + ((c + 0.5) / cols) * 6.4
                  const y = 3.0 - ((r + 0.5) / rows) * 6.0
                  const p = sigmoid(model2D.w1 * x + model2D.w2 * y + model2D.b)
                  const fill =
                    p >= 0.5
                      ? `rgba(43, 76, 140, ${((p - 0.5) * 0.55).toFixed(3)})`
                      : `rgba(217, 72, 72, ${((0.5 - p) * 0.55).toFixed(3)})`
                  cells.push(
                    <rect
                      key={`${r}-${c}`}
                      x={40 + c * cw}
                      y={35 + r * ch}
                      width={cw + 0.7}
                      height={ch + 0.7}
                      fill={fill}
                    />,
                  )
                }
              }
              return cells
            })()}

            {/* Frame */}
            <rect x="40" y="35" width="520" height="280" fill="none" stroke="currentColor" strokeOpacity="0.3" />

            {/* Linear Decision Boundary p=0.5 (w1*x + w2*y + b = 0) */}
            {Math.abs(model2D.w2) > 1e-4 && (
              <line
                x1={toX2D(-3.2)}
                y1={toY2D((-model2D.w1 * -3.2 - model2D.b) / model2D.w2)}
                x2={toX2D(3.2)}
                y2={toY2D((-model2D.w1 * 3.2 - model2D.b) / model2D.w2)}
                stroke="var(--text-primary)"
                strokeWidth="2.4"
                clipPath="url(#log2d-clip)"
              />
            )}
            <defs>
              <clipPath id="log2d-clip">
                <rect x="40" y="35" width="520" height="280" />
              </clipPath>
            </defs>

            {/* Points */}
            {samples2D.map((d, i) =>
              d.label === 0 ? (
                <circle key={i} cx={toX2D(d.x)} cy={toY2D(d.y)} r="5.5" fill="#d94848" stroke="#fff" strokeWidth="1.6" />
              ) : (
                <polygon
                  key={i}
                  points={`${toX2D(d.x)},${toY2D(d.y) - 6.5} ${toX2D(d.x) - 6},${toY2D(d.y) + 5} ${toX2D(d.x) + 6},${toY2D(d.y) + 5}`}
                  fill="#2b4c8c"
                  stroke="#fff"
                  strokeWidth="1.4"
                />
              ),
            )}
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
