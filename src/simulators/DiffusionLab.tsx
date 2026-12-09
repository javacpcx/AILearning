import { ArrowLeft, ArrowRight, Pause } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

type ShapeKey = 'spiral' | 'rings' | 'heart'

interface Particle {
  x0: number
  y0: number
  ex: number
  ey: number
  color: string
}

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

function makeShape(shape: ShapeKey): Particle[] {
  const rng = mulberry32(shape === 'spiral' ? 123 : shape === 'rings' ? 456 : 789)
  const randn = () => {
    const u = Math.max(1e-6, rng())
    const v = rng()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }

  const pts: Particle[] = []
  const N = 48
  for (let i = 0; i < N; i++) {
    let x0 = 0
    let y0 = 0
    let color = '#c026d3'

    if (shape === 'spiral') {
      const arm = i % 2
      const frac = Math.floor(i / 2) / (N / 2 - 1)
      const theta = frac * 2.6 * Math.PI + arm * Math.PI
      const r = 0.25 + frac * 1.45
      x0 = Math.cos(theta) * r
      y0 = Math.sin(theta) * r
      color = arm === 0 ? '#3b5bdb' : '#c026d3'
    } else if (shape === 'rings') {
      const outer = i >= 18
      const idx = outer ? i - 18 : i
      const total = outer ? N - 18 : 18
      const a = (2 * Math.PI * idx) / total
      const r = outer ? 1.55 : 0.65
      x0 = Math.cos(a) * r
      y0 = Math.sin(a) * r
      color = outer ? '#19946b' : '#d97706'
    } else {
      // Parametric Heart
      const a = (2 * Math.PI * i) / N
      x0 = (16 * Math.sin(a) ** 3) / 10.5
      y0 = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 10.5 + 0.15
      color = '#d94848'
    }

    pts.push({ x0, y0, ex: randn() * 1.05, ey: randn() * 1.05, color })
  }
  return pts
}

const MAX_T = 50
const W = 600
const H = 355
const CX = W / 2
const CY = H / 2
const SCALE = 74

export function DiffusionLab() {
  const [shape, setShape] = useState<ShapeKey>('spiral')
  const [t, setT] = useState(0)
  const [dir, setDir] = useState<'idle' | 'forward' | 'reverse'>('idle')
  const [showScoreField, setShowScoreField] = useState(true)

  const particles = useMemo(() => makeShape(shape), [shape])

  // Cosine-inspired alpha_bar schedule from 1.0 (t=0) down to 0.005 (t=50)
  const alphaBar = useMemo(() => {
    const s = t / MAX_T
    return Math.max(0.004, Math.cos((s * Math.PI) / 2) ** 2)
  }, [t])

  const signalScale = Math.sqrt(alphaBar)
  const noiseScale = Math.sqrt(1 - alphaBar)

  const activeDir =
    dir === 'forward' && t < MAX_T
      ? 'forward'
      : dir === 'reverse' && t > 0
        ? 'reverse'
        : 'idle'

  useEffect(() => {
    if (activeDir === 'idle') return
    const timer = window.setInterval(() => {
      setT((prev) => {
        if (activeDir === 'forward') return prev < MAX_T ? prev + 1 : prev
        return prev > 0 ? prev - 1 : prev
      })
    }, 85)
    return () => window.clearInterval(timer)
  }, [activeDir])

  const currentPts = useMemo(
    () =>
      particles.map((p) => {
        const xt = signalScale * p.x0 + noiseScale * p.ex
        const yt = signalScale * p.y0 + noiseScale * p.ey
        // Denoising velocity vector pointing from x_t back toward x_0
        const dx = p.x0 - xt
        const dy = p.y0 - yt
        return { ...p, xt, yt, dx, dy }
      }),
    [particles, signalScale, noiseScale],
  )

  return (
    <SvgExportFrame
      title={`擴散模型（DDPM）前向加噪與逆向去噪模擬（時間步 t = ${t} / ${MAX_T}）`}
      subtitle="點擊「前向加噪」看清晰流形崩解為高斯白雜訊，再按「逆向去噪」看分數向量場如何從純雜訊中雕琢回幾何結構"
      filename={`6.7-diffusion-${shape}-t${t}.svg`}
      onReset={() => {
        setDir('idle')
        setT(0)
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (activeDir === 'forward') setDir('idle')
              else {
                if (t >= MAX_T) setT(0)
                setDir('forward')
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
          >
            {activeDir === 'forward' ? <Pause className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            前向加噪
          </button>
          <button
            type="button"
            onClick={() => {
              if (activeDir === 'reverse') setDir('idle')
              else {
                if (t <= 0) setT(MAX_T)
                setDir('reverse')
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
          >
            {activeDir === 'reverse' ? <Pause className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
            逆向去噪
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[var(--text-secondary)] font-medium">目標流形 x₀：</span>
              {(
                [
                  ['spiral', '雙螺旋 Spiral'],
                  ['rings', '同心圓 Rings'],
                  ['heart', '心形曲線'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setShape(k)
                    setDir('idle')
                  }}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                    shape === k
                      ? 'bg-fuchsia-600 text-white'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-[var(--text-secondary)]">
              <input type="checkbox" checked={showScoreField} onChange={(e) => setShowScoreField(e.target.checked)} />
              顯示去噪向量場 (-ε_θ)
            </label>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span className="text-[var(--text-secondary)]">時間步 Timestep t（0 = 純淨資料 x₀ ↔ 50 = 純高斯雜訊 x_T）</span>
              <strong className="text-fuchsia-600 dark:text-fuchsia-400">
                t = {t}（訊號 √ᾱₜ = {signalScale.toFixed(2)} ｜ 雜訊 = {noiseScale.toFixed(2)}）
              </strong>
            </div>
            <input
              type="range"
              min={0}
              max={MAX_T}
              step={1}
              value={t}
              onChange={(e) => {
                setDir('idle')
                setT(Number(e.target.value))
              }}
              className="w-full"
            />
          </label>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center katex-compact">
            <MathFormula
              latex={String.raw`x_{${t}} = \underbrace{${signalScale.toFixed(2)}}_{\sqrt{\bar{\alpha}_t}}\,x_0 + \underbrace{${noiseScale.toFixed(2)}}_{\sqrt{1-\bar{\alpha}_t}}\,\epsilon \quad\big(\text{SNR} = ${(alphaBar / Math.max(1e-4, 1 - alphaBar)).toFixed(2)}\big)`}
            />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          <defs>
            <marker id="diff-arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0.5 L5.5,3 L0,5.5 Z" fill="#19946b" />
            </marker>
          </defs>

          {/* Subtle Gaussian reference rings */}
          <circle cx={CX} cy={CY} r={SCALE} fill="none" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 4" />
          <circle cx={CX} cy={CY} r={SCALE * 2} fill="none" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="4 4" />
          <line x1="20" y1={CY} x2={W - 20} y2={CY} stroke="currentColor" strokeOpacity="0.14" />
          <line x1={CX} y1="16" x2={CX} y2={H - 16} stroke="currentColor" strokeOpacity="0.14" />

          {/* Ghost clean manifold outline */}
          {t > 4 &&
            particles.map((p, i) => (
              <circle
                key={`g-${i}`}
                cx={CX + p.x0 * SCALE}
                cy={CY - p.y0 * SCALE}
                r="2.4"
                fill={p.color}
                fillOpacity="0.18"
              />
            ))}

          {/* Score / Denoising Vector Field arrows */}
          {showScoreField &&
            t > 2 &&
            currentPts.map((p, i) => {
              const sx = CX + p.xt * SCALE
              const sy = CY - p.yt * SCALE
              const stepFrac = 0.24
              const ex = CX + (p.xt + p.dx * stepFrac) * SCALE
              const ey = CY - (p.yt + p.dy * stepFrac) * SCALE
              return (
                <line
                  key={`sc-${i}`}
                  x1={sx}
                  y1={sy}
                  x2={ex}
                  y2={ey}
                  stroke="#19946b"
                  strokeOpacity="0.58"
                  strokeWidth="1.4"
                  markerEnd="url(#diff-arr)"
                />
              )
            })}

          {/* Active Particles at timestep t */}
          {currentPts.map((p, i) => (
            <circle
              key={`pt-${i}`}
              cx={CX + p.xt * SCALE}
              cy={CY - p.yt * SCALE}
              r="5.2"
              fill={p.color}
              fillOpacity={0.35 + 0.65 * signalScale}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          ))}

          {/* Timestep status pill */}
          <g transform="translate(18, 16)">
            <rect width="164" height="44" rx="8" fill="var(--bg-surface)" fillOpacity="0.92" stroke="var(--border-subtle)" />
            <text x="12" y="19" fontSize="11" fontWeight="700" fill="var(--text-primary)" className="mono">
              t = {t} / {MAX_T} ({t === 0 ? '純淨 x₀' : t === MAX_T ? '純雜訊 x_T' : '擴散中間態'})
            </text>
            <text x="12" y="35" fontSize="9.5" fill="var(--text-secondary)">
              綠箭頭 = 神經網路去噪方向
            </text>
          </g>
        </svg>
      )}
    </SvgExportFrame>
  )
}
