import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

export function RnnLab() {
  const [h0, setH0] = useState(0.1)
  const [xs, setXs] = useState<[number, number, number, number]>([0.8, -0.4, 0.6, 0.2])
  const [whh, setWhh] = useState(0.75)
  const [wxh, setWxh] = useState(0.9)

  const sim = useMemo(() => {
    const hs: number[] = [h0]
    for (let t = 0; t < 4; t++) {
      hs.push(Math.tanh(whh * hs[t] + wxh * xs[t]))
    }
    // Exact BPTT gradient dh_4 / dh_1 = prod_{t=2..4} (1 - h_t^2) * W_hh
    let bpttGrad = 1
    for (let t = 2; t <= 4; t++) {
      bpttGrad *= (1 - hs[t] * hs[t]) * whh
    }
    // Also estimate 10-step long-range decay
    const avgSlope = (1 - hs[3] * hs[3]) * Math.abs(whh)
    const grad10 = Math.pow(avgSlope, 10)
    return { hs, bpttGrad, grad10 }
  }, [h0, xs, whh, wxh])

  const updateX = (idx: number, val: number) => {
    setXs((prev) => {
      const next = [...prev] as [number, number, number, number]
      next[idx] = val
      return next
    })
  }

  return (
    <SvgExportFrame
      title="循環神經網路（RNN）時間展開數值流動圖（Shared Weights）"
      subtitle="還原附圖三展開結構：修改各步輸入 xₜ 與遞迴權重 Wₕₕ，即時觀察隱藏狀態傳遞與 BPTT 長距離梯度消失"
      filename="6.2-rnn-unrolled.svg"
      onReset={() => {
        setH0(0.1)
        setXs([0.8, -0.4, 0.6, 0.2])
        setWhh(0.75)
        setWxh(0.9)
      }}
      footer={
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            {xs.map((val, idx) => (
              <label key={idx} className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-indigo-600 dark:text-indigo-400">輸入 x_{idx + 1}</span>
                  <strong>{val.toFixed(2)}</strong>
                </div>
                <input
                  type="range"
                  min={-1.5}
                  max={1.5}
                  step={0.1}
                  value={val}
                  onChange={(e) => updateX(idx, Number(e.target.value))}
                  className="w-full"
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">初始狀態 h₀</span>
                <strong>{h0.toFixed(2)}</strong>
              </div>
              <input type="range" min={-1} max={1} step={0.05} value={h0} onChange={(e) => setH0(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">共享遞迴權重 Wₕₕ</span>
                <strong className="text-fuchsia-600 dark:text-fuchsia-400">{whh.toFixed(2)}</strong>
              </div>
              <input type="range" min={0.1} max={1.8} step={0.05} value={whh} onChange={(e) => setWhh(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">共享輸入權重 Wₓₕ</span>
                <strong className="text-indigo-600 dark:text-indigo-400">{wxh.toFixed(2)}</strong>
              </div>
              <input type="range" min={0.1} max={1.8} step={0.05} value={wxh} onChange={(e) => setWxh(Number(e.target.value))} className="w-full" />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">3 步 BPTT 梯度 ∂h₄ / ∂h₁</div>
              <div className="text-sm font-bold font-mono-code text-fuchsia-600 dark:text-fuchsia-400">
                {sim.bpttGrad.toFixed(4)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">估計 10 步後長期梯度殘留</div>
              <div className={`text-sm font-bold font-mono-code ${sim.grad10 < 0.01 ? 'text-rose-600' : sim.grad10 > 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                {sim.grad10 < 1e-4 ? sim.grad10.toExponential(1) : sim.grad10.toFixed(4)}{' '}
                {sim.grad10 < 0.01 ? '（梯度消失！）' : sim.grad10 > 5 ? '（梯度爆炸！）' : '（健康）'}
              </div>
            </div>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center katex-compact">
            <MathFormula
              latex={String.raw`h_4 = \tanh\!\big(${whh.toFixed(2)}\cdot(${sim.hs[3].toFixed(2)}) + ${wxh.toFixed(2)}\cdot(${xs[3].toFixed(2)})\big) = \mathbf{${sim.hs[4].toFixed(3)}}`}
            />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 280" className="w-full h-auto select-none">
          <defs>
            <marker id="rnn-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#c026d3" />
            </marker>
            <marker id="rnn-in" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#3b5bdb" />
            </marker>
          </defs>

          <text x="618" y="22" textAnchor="end" fontSize="10.5" fontWeight="600" fill="var(--text-secondary)">
            same cell, shared weights (Wₕₕ={whh.toFixed(2)}, Wₓₕ={wxh.toFixed(2)})
          </text>

          {/* Initial h0 badge */}
          <rect x="14" y="114" width="54" height="36" rx="8" fill="var(--bg-surface)" stroke="#64748b" strokeWidth="1.6" />
          <text x="41" y="128" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)" className="mono">h₀</text>
          <text x="41" y="143" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)" className="mono">
            {h0.toFixed(2)}
          </text>
          <line x1="68" y1="132" x2="108" y2="132" stroke="#c026d3" strokeWidth="2" markerEnd="url(#rnn-arr)" />

          {/* 4 Unrolled Time Steps */}
          {[0, 1, 2, 3].map((t) => {
            const cx = 148 + t * 130
            const hVal = sim.hs[t + 1]
            return (
              <g key={t}>
                {/* Horizontal recurrent link to next cell */}
                {t < 3 && (
                  <>
                    <line x1={cx + 38} y1="132" x2={cx + 90} y2="132" stroke="#c026d3" strokeWidth="2.2" markerEnd="url(#rnn-arr)" />
                    <text x={cx + 64} y="122" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#c026d3" className="mono">
                      h{t + 1}
                    </text>
                  </>
                )}

                {/* Upward output arrow & badge */}
                <line x1={cx} y1="104" x2={cx} y2="68" stroke="#19946b" strokeWidth="2" />
                <rect x={cx - 32} y="32" width="64" height="32" rx="7" fill="rgba(25,148,107,0.12)" stroke="#19946b" strokeWidth="1.6" />
                <text x={cx} y="46" textAnchor="middle" fontSize="9" fontWeight="600" fill="#19946b" className="mono">h_{t + 1}</text>
                <text x={cx} y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)" className="mono">
                  {hVal.toFixed(2)}
                </text>

                {/* Central tanh cell */}
                <rect x={cx - 38} y="106" width="76" height="52" rx="10" fill="var(--bg-surface)" stroke="#c026d3" strokeWidth="2" />
                <text x={cx} y="136" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="var(--text-primary)">
                  tanh
                </text>

                {/* Bottom Input arrow & badge */}
                <line x1={cx} y1="204" x2={cx} y2="162" stroke="#3b5bdb" strokeWidth="2" markerEnd="url(#rnn-in)" />
                <rect x={cx - 32} y="206" width="64" height="34" rx="7" fill="rgba(59,91,219,0.14)" stroke="#3b5bdb" strokeWidth="1.6" />
                <text x={cx} y="220" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#3b5bdb" className="mono">x_{t + 1}</text>
                <text x={cx} y="234" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)" className="mono">
                  {xs[t].toFixed(2)}
                </text>
              </g>
            )
          })}
        </svg>
      )}
    </SvgExportFrame>
  )
}
