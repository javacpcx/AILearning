import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Point {
  x: number
  y: number
}

type RegType = 'none' | 'ridge' | 'lasso'

const W = 600
const H = 360
const PAD = { l: 48, r: 24, t: 24, b: 42 }

const PRESETS: Record<string, Point[]> = {
  clean: [
    { x: 1.0, y: 1.9 },
    { x: 1.8, y: 2.5 },
    { x: 2.6, y: 3.1 },
    { x: 3.5, y: 3.4 },
    { x: 4.3, y: 4.5 },
    { x: 5.2, y: 4.8 },
    { x: 6.1, y: 5.9 },
    { x: 7.0, y: 6.2 },
    { x: 8.1, y: 7.4 },
    { x: 8.9, y: 7.8 },
  ],
  outlier: [
    { x: 1.2, y: 2.1 },
    { x: 2.1, y: 2.8 },
    { x: 3.0, y: 3.2 },
    { x: 4.0, y: 4.1 },
    { x: 5.1, y: 4.7 },
    { x: 6.0, y: 5.3 },
    { x: 7.2, y: 6.2 },
    { x: 8.4, y: 7.0 },
    { x: 8.8, y: 1.3 }, // Extreme outlier!
  ],
  noisy: [
    { x: 0.9, y: 2.8 },
    { x: 1.7, y: 1.5 },
    { x: 2.4, y: 4.1 },
    { x: 3.2, y: 2.9 },
    { x: 4.4, y: 5.4 },
    { x: 5.0, y: 3.7 },
    { x: 6.2, y: 6.9 },
    { x: 7.1, y: 5.2 },
    { x: 8.0, y: 8.1 },
    { x: 9.0, y: 6.6 },
  ],
}

const toSvgX = (x: number) => PAD.l + (x / 10) * (W - PAD.l - PAD.r)
const toSvgY = (y: number) => H - PAD.b - (y / 10) * (H - PAD.t - PAD.b)
const fromSvgX = (sx: number) => ((sx - PAD.l) / (W - PAD.l - PAD.r)) * 10
const fromSvgY = (sy: number) => ((H - PAD.b - sy) / (H - PAD.t - PAD.b)) * 10

function fit1D(pts: Point[], reg: RegType, lambda: number) {
  const n = pts.length
  if (n < 2) return { w: 0, b: 5, mse: 0, r2: 0 }
  const meanX = pts.reduce((s, p) => s + p.x, 0) / n
  const meanY = pts.reduce((s, p) => s + p.y, 0) / n
  let sxy = 0
  let sxx = 0
  for (const p of pts) {
    sxy += (p.x - meanX) * (p.y - meanY)
    sxx += (p.x - meanX) * (p.x - meanX)
  }

  let w = sxx > 1e-8 ? sxy / sxx : 0
  if (reg === 'ridge') {
    w = sxy / (sxx + n * lambda)
  } else if (reg === 'lasso') {
    const thresh = (n * lambda) / 2
    if (Math.abs(sxy) <= thresh) {
      w = 0
    } else {
      w = (Math.sign(sxy) * (Math.abs(sxy) - thresh)) / (sxx + 1e-8)
    }
  }
  const b = meanY - w * meanX

  let ssRes = 0
  let ssTot = 0
  for (const p of pts) {
    const pred = w * p.x + b
    ssRes += (p.y - pred) ** 2
    ssTot += (p.y - meanY) ** 2
  }
  const mse = ssRes / n
  const r2 = ssTot > 1e-8 ? 1 - ssRes / ssTot : 1
  return { w, b, mse, r2 }
}

export function LinearRegressionLab() {
  const [points, setPoints] = useState<Point[]>(PRESETS.clean)
  const [regType, setRegType] = useState<RegType>('none')
  const [lambda, setLambda] = useState(1.2)
  const [showSquares, setShowSquares] = useState(false)

  const ols = useMemo(() => fit1D(points, 'none', 0), [points])
  const model = useMemo(
    () => fit1D(points, regType, regType === 'none' ? 0 : lambda),
    [points, regType, lambda],
  )

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    const x = Math.max(0.3, Math.min(9.7, fromSvgX(sx)))
    const y = Math.max(0.3, Math.min(9.7, fromSvgY(sy)))

    // If clicked near an existing point, remove it (keep >= 2 points)
    const hitIdx = points.findIndex((p) => Math.hypot(toSvgX(p.x) - sx, toSvgY(p.y) - sy) < 11)
    if (hitIdx >= 0 && points.length > 2) {
      setPoints((prev) => prev.filter((_, i) => i !== hitIdx))
    } else if (hitIdx < 0) {
      setPoints((prev) => [...prev, { x, y }])
    }
  }

  return (
    <SvgExportFrame
      title="線性迴歸與正規化模擬器（點擊畫布新增點、點擊現有點可移除）"
      subtitle="即時計算最小平方法（OLS）與 Ridge (L2) / Lasso (L1) 斜率收縮，視覺化垂直殘差與 MSE"
      filename="1.1-linear-regression.svg"
      onReset={() => {
        setPoints(PRESETS.clean)
        setRegType('none')
        setLambda(1.2)
      }}
      headerActions={
        <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <input
            type="checkbox"
            checked={showSquares}
            onChange={(e) => setShowSquares(e.target.checked)}
          />
          顯示殘差平方塊
        </label>
      }
      footer={
        <div className="space-y-3">
          {/* Dataset & Regularization controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[var(--text-secondary)] font-medium">資料集：</span>
              {[
                ['clean', '標準線性'],
                ['outlier', '含極端離群值'],
                ['noisy', '高雜訊散佈'],
              ].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setPoints(PRESETS[k])}
                  className="px-2 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-indigo-400 text-[var(--text-primary)] cursor-pointer"
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              {(
                [
                  ['none', '無正規化 (OLS)'],
                  ['ridge', 'Ridge (L2)'],
                  ['lasso', 'Lasso (L1)'],
                ] as const
              ).map(([r, lbl]) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegType(r)}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                    regType === r ? 'bg-rose-600 text-white' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {regType !== 'none' && (
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">
                  正規化懲罰強度 λ（{regType === 'ridge' ? 'L2 平滑收縮' : 'L1 稀疏歸零'}）
                </span>
                <strong className="text-rose-600 dark:text-rose-400">λ = {lambda.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={0.1}
                value={lambda}
                onChange={(e) => setLambda(Number(e.target.value))}
                className="w-full"
              />
            </label>
          )}

          {/* Readouts */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">擬合斜率 w / 截距 b</div>
              <div className="text-sm font-bold font-mono-code text-rose-600 dark:text-rose-400">
                {model.w.toFixed(3)} / {model.b.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">均方誤差 MSE</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {model.mse.toFixed(3)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">決定係數 R²</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {model.r2.toFixed(3)}
              </div>
            </div>
          </div>
          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center katex-compact">
            <MathFormula
              latex={String.raw`\hat{y} = ${model.w.toFixed(3)}\,x ${model.b >= 0 ? '+' : '-'} ${Math.abs(model.b).toFixed(3)}`}
            />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto cursor-crosshair select-none"
          onClick={handleSvgClick}
        >
          {/* Axes & Ticks */}
          {[0, 2, 4, 6, 8, 10].map((v) => (
            <g key={v}>
              <line x1={toSvgX(v)} y1={PAD.t} x2={toSvgX(v)} y2={H - PAD.b} stroke="currentColor" strokeOpacity={v === 0 ? 0.5 : 0.1} />
              <line x1={PAD.l} y1={toSvgY(v)} x2={W - PAD.r} y2={toSvgY(v)} stroke="currentColor" strokeOpacity={v === 0 ? 0.5 : 0.1} />
              <text x={toSvgX(v)} y={H - PAD.b + 16} textAnchor="middle" fontSize="10.5" fill="var(--text-secondary)" className="mono">
                {v}
              </text>
              <text x={PAD.l - 10} y={toSvgY(v) + 4} textAnchor="end" fontSize="10.5" fill="var(--text-secondary)" className="mono">
                {v}
              </text>
            </g>
          ))}
          <text x={W - PAD.r} y={H - 8} textAnchor="end" fontSize="11.5" fontWeight="700" fill="var(--text-secondary)">
            特徵 x
          </text>
          <text x={PAD.l + 4} y={PAD.t - 6} fontSize="11.5" fontWeight="700" fill="var(--text-secondary)">
            目標值 y
          </text>

          {/* Optional residual squares + vertical residual bars */}
          {points.map((p, idx) => {
            const yhat = model.w * p.x + model.b
            const px = toSvgX(p.x)
            const py = toSvgY(p.y)
            const pyhat = toSvgY(yhat)
            const diffPx = Math.abs(py - pyhat)
            return (
              <g key={`res-${idx}`}>
                {showSquares && (
                  <rect
                    x={px}
                    y={Math.min(py, pyhat)}
                    width={diffPx}
                    height={diffPx}
                    fill="rgba(217,72,72,0.12)"
                    stroke="#d94848"
                    strokeOpacity="0.4"
                    strokeWidth="1"
                  />
                )}
                <line
                  x1={px}
                  y1={py}
                  x2={px}
                  y2={pyhat}
                  stroke="#d94848"
                  strokeOpacity="0.65"
                  strokeWidth="1.6"
                  strokeDasharray="3 2"
                />
              </g>
            )
          })}

          {/* Reference unregularized OLS line when regularization active */}
          {regType !== 'none' && (
            <line
              x1={toSvgX(0)}
              y1={toSvgY(ols.b)}
              x2={toSvgX(10)}
              y2={toSvgY(ols.w * 10 + ols.b)}
              stroke="#64748b"
              strokeWidth="1.6"
              strokeDasharray="6 4"
            />
          )}

          {/* Fitted Regression Line */}
          <line
            x1={toSvgX(0)}
            y1={toSvgY(model.b)}
            x2={toSvgX(10)}
            y2={toSvgY(model.w * 10 + model.b)}
            stroke="#d94848"
            strokeWidth="2.8"
          />

          {/* Data points */}
          {points.map((p, idx) => (
            <circle
              key={`pt-${idx}`}
              cx={toSvgX(p.x)}
              cy={toSvgY(p.y)}
              r="5.5"
              fill="#2b4c8c"
              stroke="#ffffff"
              strokeWidth="1.8"
              className="hover:r-7 transition-all"
            />
          ))}

          {/* Legend */}
          <g transform="translate(64, 30)">
            <rect width="174" height={regType !== 'none' ? 50 : 32} rx="7" fill="var(--bg-surface)" fillOpacity="0.92" stroke="var(--border-subtle)" />
            <line x1="10" y1="16" x2="32" y2="16" stroke="#d94848" strokeWidth="2.5" />
            <text x="38" y="20" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">
              {regType === 'none' ? 'OLS 最小平方線' : `${regType.toUpperCase()} 正規化線`}
            </text>
            {regType !== 'none' && (
              <>
                <line x1="10" y1="36" x2="32" y2="36" stroke="#64748b" strokeWidth="1.6" strokeDasharray="4 3" />
                <text x="38" y="40" fontSize="10.5" fill="var(--text-secondary)">原 OLS 對照線</text>
              </>
            )}
          </g>
        </svg>
      )}
    </SvgExportFrame>
  )
}
