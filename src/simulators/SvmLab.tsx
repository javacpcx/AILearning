import { useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface SvmSample {
  x: number
  y: number
  label: 1 | -1
}

type KernelType = 'rbf' | 'linear'
type SvmDataset = 'nonlinear' | 'linear' | 'circle'

const DATASETS: Record<SvmDataset, SvmSample[]> = {
  nonlinear: [
    // Class -1 (Red circles)
    { x: -2.2, y: 1.5, label: -1 },
    { x: -1.6, y: 0.8, label: -1 },
    { x: -1.2, y: 1.8, label: -1 },
    { x: -0.7, y: 0.4, label: -1 },
    { x: -1.9, y: -0.4, label: -1 },
    { x: -1.3, y: -1.3, label: -1 },
    { x: -0.5, y: -0.8, label: -1 },
    { x: -0.2, y: 1.3, label: -1 },
    { x: -2.0, y: -1.5, label: -1 },
    // Class +1 (Blue triangles)
    { x: 0.6, y: 1.4, label: 1 },
    { x: 1.4, y: 1.6, label: 1 },
    { x: 0.9, y: 0.5, label: 1 },
    { x: 1.8, y: 0.8, label: 1 },
    { x: 0.4, y: -0.3, label: 1 },
    { x: 1.3, y: -0.6, label: 1 },
    { x: 2.1, y: -0.2, label: 1 },
    { x: 0.7, y: -1.5, label: 1 },
    { x: 1.7, y: -1.4, label: 1 },
  ],
  linear: [
    { x: -2.3, y: 1.6, label: -1 },
    { x: -1.6, y: 1.9, label: -1 },
    { x: -1.8, y: 0.6, label: -1 },
    { x: -0.9, y: 1.2, label: -1 },
    { x: -0.5, y: 1.7, label: -1 },
    { x: -1.2, y: 0.1, label: -1 },
    { x: -2.1, y: -0.3, label: -1 },
    { x: 0.7, y: -0.4, label: 1 },
    { x: 1.4, y: 0.3, label: 1 },
    { x: 1.9, y: -0.7, label: 1 },
    { x: 0.9, y: -1.4, label: 1 },
    { x: 2.2, y: -1.5, label: 1 },
    { x: 0.2, y: -1.2, label: 1 },
    { x: 1.6, y: -1.7, label: 1 },
  ],
  circle: [
    // Inner red cluster
    { x: 0.0, y: 0.1, label: -1 },
    { x: 0.5, y: 0.4, label: -1 },
    { x: -0.5, y: 0.45, label: -1 },
    { x: 0.4, y: -0.5, label: -1 },
    { x: -0.45, y: -0.45, label: -1 },
    { x: 0.75, y: -0.05, label: -1 },
    { x: -0.75, y: 0.05, label: -1 },
    // Outer blue ring
    { x: 1.9, y: 0.1, label: 1 },
    { x: -1.9, y: 0.0, label: 1 },
    { x: 0.0, y: 1.7, label: 1 },
    { x: 0.1, y: -1.7, label: 1 },
    { x: 1.4, y: 1.25, label: 1 },
    { x: -1.4, y: 1.25, label: 1 },
    { x: 1.4, y: -1.25, label: 1 },
    { x: -1.4, y: -1.25, label: 1 },
  ],
}

const W = 600
const H = 360
const PAD = { x: 36, y: 24, w: 528, h: 310 }

const toSvgX = (x: number) => PAD.x + ((x + 2.8) / 5.6) * PAD.w
const toSvgY = (y: number) => PAD.y + PAD.h - ((y + 2.2) / 4.4) * PAD.h
const fromSvgX = (sx: number) => ((sx - PAD.x) / PAD.w) * 5.6 - 2.8
const fromSvgY = (sy: number) => ((PAD.y + PAD.h - sy) / PAD.h) * 4.4 - 2.2

function kernelFn(ax: number, ay: number, bx: number, by: number, type: KernelType, sigma: number) {
  if (type === 'linear') {
    return ax * bx + ay * by
  }
  const d2 = (ax - bx) ** 2 + (ay - by) ** 2
  return Math.exp(-d2 / (2 * sigma * sigma))
}

/**
 * Genuine Lightweight Simplified SMO Solver for Soft-Margin Dual SVM
 */
function trainSMO(data: SvmSample[], kernel: KernelType, C: number, sigma: number) {
  const n = data.length
  const alphas = new Array<number>(n).fill(0)
  let b = 0

  // Precompute Gram matrix K
  const K: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      kernelFn(data[i].x, data[i].y, data[j].x, data[j].y, kernel, sigma),
    ),
  )

  const evalIndex = (idx: number) => {
    let s = b
    for (let j = 0; j < n; j++) {
      if (alphas[j] > 0) s += alphas[j] * data[j].label * K[j][idx]
    }
    return s
  }

  const tol = 1e-3
  let passes = 0
  const maxPasses = 18
  let totalIters = 0

  while (passes < maxPasses && totalIters < 600) {
    let numChanged = 0
    for (let i = 0; i < n; i++) {
      const Ei = evalIndex(i) - data[i].label
      const yi = data[i].label
      if ((yi * Ei < -tol && alphas[i] < C) || (yi * Ei > tol && alphas[i] > 0)) {
        // Deterministic pseudo-random partner j != i
        const j = (i + 1 + ((totalIters * 7 + i * 3) % (n - 1))) % n
        const Ej = evalIndex(j) - data[j].label
        const yj = data[j].label
        const aiOld = alphas[i]
        const ajOld = alphas[j]

        let L: number
        let Hbound: number
        if (yi !== yj) {
          L = Math.max(0, ajOld - aiOld)
          Hbound = Math.min(C, C + ajOld - aiOld)
        } else {
          L = Math.max(0, aiOld + ajOld - C)
          Hbound = Math.min(C, aiOld + ajOld)
        }
        if (Math.abs(L - Hbound) < 1e-6) continue

        const eta = 2 * K[i][j] - K[i][i] - K[j][j]
        if (eta >= -1e-9) continue

        let ajNew = ajOld - (yj * (Ei - Ej)) / eta
        if (ajNew > Hbound) ajNew = Hbound
        else if (ajNew < L) ajNew = L

        if (Math.abs(ajNew - ajOld) < 1e-5) continue

        const aiNew = aiOld + yi * yj * (ajOld - ajNew)
        const b1 = b - Ei - yi * (aiNew - aiOld) * K[i][i] - yj * (ajNew - ajOld) * K[i][j]
        const b2 = b - Ej - yi * (aiNew - aiOld) * K[i][j] - yj * (ajNew - ajOld) * K[j][j]

        if (aiNew > 0 && aiNew < C) b = b1
        else if (ajNew > 0 && ajNew < C) b = b2
        else b = (b1 + b2) / 2

        alphas[i] = aiNew
        alphas[j] = ajNew
        numChanged++
      }
    }
    passes = numChanged === 0 ? passes + 1 : 0
    totalIters++
  }

  const decision = (x: number, y: number) => {
    let s = b
    for (let i = 0; i < n; i++) {
      if (alphas[i] > 1e-4) {
        s += alphas[i] * data[i].label * kernelFn(data[i].x, data[i].y, x, y, kernel, sigma)
      }
    }
    return s
  }

  const svIndices = alphas
    .map((a, i) => ({ a, i }))
    .filter((o) => o.a > 1e-3)
    .map((o) => o.i)

  const accuracy =
    data.reduce((acc, d) => acc + (decision(d.x, d.y) * d.label > 0 ? 1 : 0), 0) / n

  return { alphas, b, decision, svIndices, accuracy }
}

export function SvmLab() {
  const [datasetKey, setDatasetKey] = useState<SvmDataset>('nonlinear')
  const [samples, setSamples] = useState<SvmSample[]>(DATASETS.nonlinear)
  const [kernel, setKernel] = useState<KernelType>('rbf')
  const [C, setC] = useState(2.5)
  const [sigma, setSigma] = useState(1.1)
  const [addClass, setAddClass] = useState<1 | -1>(-1)

  const svm = useMemo(
    () => trainSMO(samples, kernel, C, sigma),
    [samples, kernel, C, sigma],
  )

  // Compute grid decision values for shaded field & margin corridor (-1 <= f <= +1)
  const fieldCells = useMemo(() => {
    const cols = 48
    const rows = 28
    const cw = PAD.w / cols
    const ch = PAD.h / rows
    const cells: Array<{ x: number; y: number; w: number; h: number; fill: string }> = []

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = -2.8 + ((c + 0.5) / cols) * 5.6
        const py = 2.2 - ((r + 0.5) / rows) * 4.4
        const val = svm.decision(px, py)
        const absV = Math.abs(val)

        let fill: string
        if (absV < 0.09) {
          // Crisp dark decision boundary f(x) ≈ 0
          fill = 'rgba(15, 23, 42, 0.85)'
        } else if (Math.abs(absV - 1) < 0.08) {
          // Dashed-like margin rails f(x) ≈ ±1
          fill = val > 0 ? 'rgba(43, 76, 140, 0.52)' : 'rgba(217, 72, 72, 0.52)'
        } else if (absV < 1) {
          // Inside margin corridor
          fill = val > 0 ? 'rgba(43, 76, 140, 0.14)' : 'rgba(217, 72, 72, 0.14)'
        } else {
          // Confident exterior region
          fill = val > 0 ? 'rgba(43, 76, 140, 0.25)' : 'rgba(217, 72, 72, 0.24)'
        }
        cells.push({
          x: PAD.x + c * cw,
          y: PAD.y + r * ch,
          w: cw + 0.7,
          h: ch + 0.7,
          fill,
        })
      }
    }
    return cells
  }, [svm])

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    const x = Math.max(-2.6, Math.min(2.6, fromSvgX(sx)))
    const y = Math.max(-2.0, Math.min(2.0, fromSvgY(sy)))
    setSamples((prev) => [...prev, { x, y, label: addClass }])
  }

  return (
    <SvgExportFrame
      title="支援向量機（SVM）真實 SMO 求解與核技巧模擬（點擊畫布新增點）"
      subtitle="雙層圓圈標示所有「支援向量（αᵢ > 0）」，深色曲線為 f(x)=0 邊界，淡色通道為 f(x)=±1 最大安全間隔帶"
      filename={`1.6-svm-${kernel}-${datasetKey}.svg`}
      onReset={() => {
        setDatasetKey('nonlinear')
        setSamples(DATASETS.nonlinear)
        setKernel('rbf')
        setC(2.5)
        setSigma(1.1)
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setKernel('rbf')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              kernel === 'rbf' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            RBF 高斯核
          </button>
          <button
            type="button"
            onClick={() => setKernel('linear')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              kernel === 'linear' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            線性核 Linear
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          {/* Dataset & Point add selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[var(--text-secondary)] font-medium">資料集：</span>
              {(
                [
                  ['nonlinear', '微彎邊界（附圖一）'],
                  ['linear', '線性可分'],
                  ['circle', '同心圓（需 RBF 核）'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setDatasetKey(k)
                    setSamples(DATASETS[k])
                    if (k === 'circle') setKernel('rbf')
                  }}
                  className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                    datasetKey === k
                      ? 'bg-indigo-600 text-white'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[var(--text-secondary)]">點擊新增：</span>
              <button
                type="button"
                onClick={() => setAddClass(-1)}
                className={`px-2 py-1 rounded-md font-semibold cursor-pointer ${
                  addClass === -1 ? 'bg-rose-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                ● 紅類 (-1)
              </button>
              <button
                type="button"
                onClick={() => setAddClass(1)}
                className={`px-2 py-1 rounded-md font-semibold cursor-pointer ${
                  addClass === 1 ? 'bg-indigo-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                ▲ 藍類 (+1)
              </button>
            </div>
          </div>

          {/* C & Sigma Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">軟間隔懲罰 C（越大越嚴格）</span>
                <strong className="text-indigo-600 dark:text-indigo-400">C = {C.toFixed(1)}</strong>
              </div>
              <input type="range" min={0.2} max={10} step={0.2} value={C} onChange={(e) => setC(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">
                  RBF 核寬度 σ {kernel === 'linear' ? '（僅 RBF 核有效）' : ''}
                </span>
                <strong className="text-rose-600 dark:text-rose-400">σ = {sigma.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={0.35}
                max={2.4}
                step={0.05}
                disabled={kernel === 'linear'}
                value={sigma}
                onChange={(e) => setSigma(Number(e.target.value))}
                className="w-full disabled:opacity-40"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">支援向量數 / 總樣本</div>
              <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
                {svm.svIndices.length} / {samples.length}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">訓練準確率</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {(svm.accuracy * 100).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">核函數類型</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {kernel === 'rbf' ? 'RBF 高斯核' : 'Linear 線性'}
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
          className="w-full h-auto cursor-crosshair select-none"
          onClick={handleCanvasClick}
        >
          {/* Decision Field & Margin Bands */}
          {fieldCells.map((c, i) => (
            <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} fill={c.fill} />
          ))}
          <rect x={PAD.x} y={PAD.y} width={PAD.w} height={PAD.h} fill="none" stroke="currentColor" strokeOpacity="0.3" />

          {/* Samples with double-ring highlight on Support Vectors */}
          {samples.map((s, idx) => {
            const isSV = svm.svIndices.includes(idx)
            const sx = toSvgX(s.x)
            const sy = toSvgY(s.y)
            return (
              <g key={idx}>
                {isSV && (
                  <circle
                    cx={sx}
                    cy={sy}
                    r="10"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.2"
                  />
                )}
                {s.label === -1 ? (
                  <circle cx={sx} cy={sy} r="5.2" fill="#d94848" stroke="#fff" strokeWidth="1.5" />
                ) : (
                  <polygon
                    points={`${sx},${sy - 6.2} ${sx - 5.6},${sy + 4.8} ${sx + 5.6},${sy + 4.8}`}
                    fill="#2b4c8c"
                    stroke="#fff"
                    strokeWidth="1.4"
                  />
                )}
              </g>
            )
          })}

          {/* Legend */}
          <g transform="translate(46, 32)">
            <rect width="176" height="44" rx="7" fill="var(--bg-surface)" fillOpacity="0.92" stroke="var(--border-subtle)" />
            <circle cx="16" cy="15" r="6" fill="none" stroke="#f59e0b" strokeWidth="2" />
            <circle cx="16" cy="15" r="3" fill="#d94848" />
            <text x="28" y="19" fontSize="10.5" fontWeight="600" fill="var(--text-primary)">
              金圈 = 支援向量 (αᵢ &gt; 0)
            </text>
            <line x1="10" y1="33" x2="24" y2="33" stroke="#0f172a" strokeWidth="2.5" />
            <text x="28" y="37" fontSize="10.5" fill="var(--text-secondary)">
              決策邊界 f(x) = 0
            </text>
          </g>
        </svg>
      )}
    </SvgExportFrame>
  )
}
