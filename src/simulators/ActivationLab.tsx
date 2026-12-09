import { useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

type ActKey = 'sigmoid' | 'tanh' | 'relu' | 'leaky' | 'gelu'

interface ActDef {
  key: ActKey
  name: string
  color: string
  fn: (z: number) => number
  deriv: (z: number) => number
}

const SQRT_2_OVER_PI = Math.sqrt(2 / Math.PI)

const ACTIVATIONS: ActDef[] = [
  {
    key: 'sigmoid',
    name: 'Sigmoid',
    color: '#d94848',
    fn: (z) => 1 / (1 + Math.exp(-z)),
    deriv: (z) => {
      const s = 1 / (1 + Math.exp(-z))
      return s * (1 - s)
    },
  },
  {
    key: 'tanh',
    name: 'Tanh',
    color: '#d97706',
    fn: (z) => Math.tanh(z),
    deriv: (z) => {
      const t = Math.tanh(z)
      return 1 - t * t
    },
  },
  {
    key: 'relu',
    name: 'ReLU',
    color: '#7c3aed',
    fn: (z) => Math.max(0, z),
    deriv: (z) => (z > 0 ? 1 : 0),
  },
  {
    key: 'leaky',
    name: 'Leaky ReLU',
    color: '#0284c7',
    fn: (z) => (z > 0 ? z : 0.12 * z),
    deriv: (z) => (z > 0 ? 1 : 0.12),
  },
  {
    key: 'gelu',
    name: 'GELU (LLM)',
    color: '#19946b',
    fn: (z) => 0.5 * z * (1 + Math.tanh(SQRT_2_OVER_PI * (z + 0.044715 * z * z * z))),
    deriv: (z) => {
      const eps = 1e-4
      const f = (v: number) => 0.5 * v * (1 + Math.tanh(SQRT_2_OVER_PI * (v + 0.044715 * v * v * v)))
      return (f(z + eps) - f(z - eps)) / (2 * eps)
    },
  },
]

const W = 640
const H = 330
const LBOX = { x: 40, y: 34, w: 264, h: 254 }
const RBOX = { x: 356, y: 34, w: 264, h: 254 }

const toX = (z: number, box: { x: number; w: number }) => box.x + ((z + 4.5) / 9) * box.w
const toYFn = (y: number) => LBOX.y + LBOX.h - ((y + 1.5) / 5.5) * LBOX.h
const toYDeriv = (y: number) => RBOX.y + RBOX.h - ((y + 0.25) / 1.55) * RBOX.h

export function ActivationLab() {
  const [activeKeys, setActiveKeys] = useState<ActKey[]>(['sigmoid', 'relu', 'gelu'])
  const [probeZ, setProbeZ] = useState(1.2)
  const [layers, setLayers] = useState(10)

  const toggleKey = (k: ActKey) => {
    setActiveKeys((prev) =>
      prev.includes(k)
        ? prev.length > 1
          ? prev.filter((x) => x !== k)
          : prev
        : [...prev, k],
    )
  }

  const zs = useMemo(() => Array.from({ length: 161 }, (_, i) => -4.5 + (9 * i) / 160), [])
  const selected = ACTIVATIONS.filter((a) => activeKeys.includes(a.key))

  return (
    <SvgExportFrame
      title="啟動函數 σ(z) 與導數 σ'(z) 同步探針（直觀驗證深層梯度消失）"
      subtitle="左右並排對照函數曲線與一階導數；拖動輸入 z 觀察 Sigmoid 在兩端飽和區導數歸零 vs ReLU/GELU 保持梯度暢通"
      filename="5.2-activation-functions.svg"
      onReset={() => {
        setActiveKeys(['sigmoid', 'relu', 'gelu'])
        setProbeZ(1.2)
        setLayers(10)
      }}
      footer={
        <div className="space-y-3">
          {/* Function toggle chips */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--text-secondary)] font-medium">疊加比較函數：</span>
            {ACTIVATIONS.map((a) => {
              const on = activeKeys.includes(a.key)
              return (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => toggleKey(a.key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold cursor-pointer border transition-colors ${
                    on ? 'text-white border-transparent' : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                  style={on ? { backgroundColor: a.color } : undefined}
                >
                  {a.name}
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">輸入探針位置 z（移往 ±3.5 觀察飽和區）</span>
                <strong className="text-violet-600 dark:text-violet-400">z = {probeZ.toFixed(2)}</strong>
              </div>
              <input type="range" min={-4.2} max={4.2} step={0.1} value={probeZ} onChange={(e) => setProbeZ(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">模擬深層連乘層數 L（計算 |σ&apos;(z)|^L）</span>
                <strong className="text-indigo-600 dark:text-indigo-400">L = {layers} 層</strong>
              </div>
              <input type="range" min={2} max={20} step={1} value={layers} onChange={(e) => setLayers(Number(e.target.value))} className="w-full" />
            </label>
          </div>

          {/* Live Chain-Rule Gradient Survival Table */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            {selected.slice(0, 3).map((a) => {
              const val = a.fn(probeZ)
              const d = a.deriv(probeZ)
              const chained = Math.pow(Math.abs(d), layers)
              return (
                <div
                  key={a.key}
                  className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5"
                >
                  <div className="font-bold flex items-center justify-between" style={{ color: a.color }}>
                    <span>{a.name}</span>
                    <span className="font-mono-code text-[11px]">σ={val.toFixed(2)}</span>
                  </div>
                  <div className="font-mono-code text-[11px] text-[var(--text-secondary)] mt-1">
                    單層導數 σ&apos;(z) = <strong className="text-[var(--text-primary)]">{d.toFixed(3)}</strong>
                  </div>
                  <div className="font-mono-code text-[11px] text-[var(--text-secondary)]">
                    {layers} 層連乘 ={' '}
                    <strong className={chained < 1e-3 ? 'text-rose-600' : 'text-emerald-600'}>
                      {chained < 1e-4 ? chained.toExponential(1) : chained.toFixed(4)}
                    </strong>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          <defs>
            <clipPath id="act-l"><rect x={LBOX.x} y={LBOX.y} width={LBOX.w} height={LBOX.h} /></clipPath>
            <clipPath id="act-r"><rect x={RBOX.x} y={RBOX.y} width={RBOX.w} height={RBOX.h} /></clipPath>
          </defs>

          {/* Left Plot: Activation Function */}
          <text x={LBOX.x} y="20" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
            啟動函數輸出 σ(z)
          </text>
          <rect x={LBOX.x} y={LBOX.y} width={LBOX.w} height={LBOX.h} fill="none" stroke="currentColor" strokeOpacity="0.28" />
          <line x1={LBOX.x} y1={toYFn(0)} x2={LBOX.x + LBOX.w} y2={toYFn(0)} stroke="currentColor" strokeOpacity="0.32" />
          <line x1={toX(0, LBOX)} y1={LBOX.y} x2={toX(0, LBOX)} y2={LBOX.y + LBOX.h} stroke="currentColor" strokeOpacity="0.32" />

          {/* Right Plot: First Derivative */}
          <text x={RBOX.x} y="20" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
            一階導數 σ&apos;(z)（決定反向梯度保留率）
          </text>
          <rect x={RBOX.x} y={RBOX.y} width={RBOX.w} height={RBOX.h} fill="none" stroke="currentColor" strokeOpacity="0.28" />
          <line x1={RBOX.x} y1={toYDeriv(0)} x2={RBOX.x + RBOX.w} y2={toYDeriv(0)} stroke="currentColor" strokeOpacity="0.32" />
          <line x1={RBOX.x} y1={toYDeriv(1)} x2={RBOX.x + RBOX.w} y2={toYDeriv(1)} stroke="#19946b" strokeOpacity="0.35" strokeDasharray="4 3" />
          <line x1={RBOX.x} y1={toYDeriv(0.25)} x2={RBOX.x + RBOX.w} y2={toYDeriv(0.25)} stroke="#d94848" strokeOpacity="0.35" strokeDasharray="3 3" />
          <text x={RBOX.x - 6} y={toYDeriv(1) + 3.5} textAnchor="end" fontSize="9.5" fill="#19946b" className="mono">1.0</text>
          <text x={RBOX.x - 6} y={toYDeriv(0.25) + 3.5} textAnchor="end" fontSize="9" fill="#d94848" className="mono">0.25</text>
          <line x1={toX(0, RBOX)} y1={RBOX.y} x2={toX(0, RBOX)} y2={RBOX.y + RBOX.h} stroke="currentColor" strokeOpacity="0.32" />

          {/* Curves */}
          <g clipPath="url(#act-l)">
            {selected.map((a) => (
              <path
                key={`fn-${a.key}`}
                d={zs.map((z, i) => `${i === 0 ? 'M' : 'L'} ${toX(z, LBOX).toFixed(1)} ${toYFn(a.fn(z)).toFixed(1)}`).join(' ')}
                fill="none"
                stroke={a.color}
                strokeWidth="2.5"
              />
            ))}
          </g>
          <g clipPath="url(#act-r)">
            {selected.map((a) => (
              <path
                key={`dv-${a.key}`}
                d={zs.map((z, i) => `${i === 0 ? 'M' : 'L'} ${toX(z, RBOX).toFixed(1)} ${toYDeriv(a.deriv(z)).toFixed(1)}`).join(' ')}
                fill="none"
                stroke={a.color}
                strokeWidth="2.5"
              />
            ))}
          </g>

          {/* Synchronized Vertical Probe Laser on Both Plots */}
          <line x1={toX(probeZ, LBOX)} y1={LBOX.y} x2={toX(probeZ, LBOX)} y2={LBOX.y + LBOX.h} stroke="#7c3aed" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1={toX(probeZ, RBOX)} y1={RBOX.y} x2={toX(probeZ, RBOX)} y2={RBOX.y + RBOX.h} stroke="#7c3aed" strokeWidth="1.4" strokeDasharray="4 3" />

          {/* Probe Dots */}
          {selected.map((a) => (
            <g key={`pd-${a.key}`}>
              <circle cx={toX(probeZ, LBOX)} cy={toYFn(Math.max(-1.4, Math.min(3.9, a.fn(probeZ))))} r="4.8" fill={a.color} stroke="#fff" strokeWidth="1.5" />
              <circle cx={toX(probeZ, RBOX)} cy={toYDeriv(a.deriv(probeZ))} r="4.8" fill={a.color} stroke="#fff" strokeWidth="1.5" />
            </g>
          ))}

          {/* X-axis tick labels */}
          {[-4, -2, 0, 2, 4].map((t) => (
            <g key={t}>
              <text x={toX(t, LBOX)} y={LBOX.y + LBOX.h + 15} textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)" className="mono">{t}</text>
              <text x={toX(t, RBOX)} y={RBOX.y + RBOX.h + 15} textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)" className="mono">{t}</text>
            </g>
          ))}
        </svg>
      )}
    </SvgExportFrame>
  )
}
