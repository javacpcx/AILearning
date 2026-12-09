import { ArrowLeft, ArrowRight, RefreshCw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

type PassMode = 'both' | 'forward' | 'backward'

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z))

export function BackpropLab() {
  const [x, setX] = useState(1.5)
  const [w1, setW1] = useState(0.6)
  const [b, setB] = useState(-0.2)
  const [w2, setW2] = useState(1.2)
  const [targetY, setTargetY] = useState(1.0)
  const [passMode, setPassMode] = useState<PassMode>('both')
  const [stepCount, setStepCount] = useState(0)

  const calc = useMemo(() => {
    // Forward pass
    const m1 = x * w1
    const z = m1 + b
    const a = sigmoid(z)
    const yHat = a * w2
    const err = yHat - targetY
    const loss = 0.5 * err * err

    // Backward pass (exact reverse-mode autodiff)
    const dL_dyHat = err
    const dL_dw2 = dL_dyHat * a
    const dL_da = dL_dyHat * w2
    const da_dz = a * (1 - a)
    const dL_dz = dL_da * da_dz
    const dL_db = dL_dz
    const dL_dw1 = dL_dz * x
    const dL_dx = dL_dz * w1

    return { m1, z, a, yHat, err, loss, dL_dyHat, dL_dw2, dL_da, da_dz, dL_dz, dL_db, dL_dw1, dL_dx }
  }, [x, w1, b, w2, targetY])

  const applyOneUpdate = () => {
    const lr = 0.35
    setW1((v) => Math.round((v - lr * calc.dL_dw1) * 1000) / 1000)
    setB((v) => Math.round((v - lr * calc.dL_db) * 1000) / 1000)
    setW2((v) => Math.round((v - lr * calc.dL_dw2) * 1000) / 1000)
    setStepCount((c) => c + 1)
  }

  const showFwd = passMode === 'both' || passMode === 'forward'
  const showBwd = passMode === 'both' || passMode === 'backward'

  return (
    <SvgExportFrame
      title="反向傳播（Backpropagation）互動計算圖（綠=前向數值 / 紅=反向鏈鎖律梯度）"
      subtitle="調整權重或點擊「套用一步梯度下降更新」，親眼追蹤前向誤差與反向局部偏導數如何逐節點流回 w₁, b, w₂"
      filename="5.3-backprop-computation-graph.svg"
      onReset={() => {
        setX(1.5)
        setW1(0.6)
        setB(-0.2)
        setW2(1.2)
        setTargetY(1.0)
        setPassMode('both')
        setStepCount(0)
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPassMode('forward')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium cursor-pointer ${
                passMode === 'forward' ? 'bg-emerald-600 text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              <ArrowRight className="w-3 h-3" /> 前向
            </button>
            <button
              type="button"
              onClick={() => setPassMode('backward')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium cursor-pointer ${
                passMode === 'backward' ? 'bg-rose-600 text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              <ArrowLeft className="w-3 h-3" /> 反向
            </button>
            <button
              type="button"
              onClick={() => setPassMode('both')}
              className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                passMode === 'both' ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              雙向
            </button>
          </div>
          <button
            type="button"
            onClick={applyOneUpdate}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            更新權重 ({stepCount})
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {(
              [
                ['輸入 x', x, setX, -2, 2],
                ['權重 w₁', w1, setW1, -2, 2],
                ['偏置 b', b, setB, -2, 2],
                ['權重 w₂', w2, setW2, -2, 2],
              ] as const
            ).map(([label, val, setter, min, max]) => (
              <label key={label} className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-[var(--text-secondary)]">{label}</span>
                  <strong>{val.toFixed(2)}</strong>
                </div>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={0.05}
                  value={val}
                  onChange={(e) => setter(Number(e.target.value))}
                  className="w-full"
                />
              </label>
            ))}
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 overflow-x-auto katex-compact">
            <MathFormula
              latex={String.raw`\frac{\partial L}{\partial w_1} = \underbrace{(${calc.dL_dyHat.toFixed(2)})}_{\partial L/\partial\hat{y}} \cdot \underbrace{(${w2.toFixed(2)})}_{\partial\hat{y}/\partial a} \cdot \underbrace{(${calc.da_dz.toFixed(3)})}_{\sigma'(z)} \cdot \underbrace{(${x.toFixed(2)})}_{\partial z/\partial w_1} = \mathbf{${calc.dL_dw1.toFixed(4)}}`}
            />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 310" className="w-full h-auto select-none">
          <defs>
            <marker id="bp-fwd" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#19946b" />
            </marker>
            <marker id="bp-bwd" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#d94848" />
            </marker>
          </defs>

          {/* Forward Edges (green) */}
          <g stroke="#19946b" strokeWidth={showFwd ? 2.2 : 1} strokeOpacity={showFwd ? 0.85 : 0.2}>
            <line x1="80" y1="86" x2="146" y2="120" markerEnd="url(#bp-fwd)" />
            <line x1="80" y1="164" x2="146" y2="132" markerEnd="url(#bp-fwd)" />
            <line x1="202" y1="126" x2="256" y2="126" markerEnd="url(#bp-fwd)" />
            <line x1="226" y1="226" x2="274" y2="152" markerEnd="url(#bp-fwd)" />
            <line x1="312" y1="126" x2="364" y2="126" markerEnd="url(#bp-fwd)" />
            <line x1="422" y1="126" x2="472" y2="126" markerEnd="url(#bp-fwd)" />
            <line x1="444" y1="226" x2="492" y2="152" markerEnd="url(#bp-fwd)" />
            <line x1="528" y1="126" x2="564" y2="126" markerEnd="url(#bp-fwd)" />
          </g>

          {/* Backward Gradient Arcs (crimson dashed) */}
          {showBwd && (
            <g fill="none" stroke="#d94848" strokeWidth="1.9" strokeDasharray="5 3" markerEnd="url(#bp-bwd)">
              <path d="M 568 156 Q 546 184 522 156" />
              <path d="M 476 156 Q 446 184 418 156" />
              <path d="M 368 156 Q 338 184 308 156" />
              <path d="M 260 156 Q 230 184 198 156" />
            </g>
          )}

          {/* Input Leaf Nodes: x, w1, b, w2 */}
          {[
            { cx: 52, cy: 84, title: 'x', val: x, grad: calc.dL_dx, col: '#3b5bdb' },
            { cx: 52, cy: 168, title: 'w₁', val: w1, grad: calc.dL_dw1, col: '#7c3aed' },
            { cx: 214, cy: 244, title: 'b', val: b, grad: calc.dL_db, col: '#7c3aed' },
            { cx: 432, cy: 244, title: 'w₂', val: w2, grad: calc.dL_dw2, col: '#7c3aed' },
          ].map((n) => (
            <g key={n.title}>
              <rect x={n.cx - 32} y={n.cy - 22} width="64" height="44" rx="8" fill="var(--bg-surface)" stroke={n.col} strokeWidth="2" />
              <text x={n.cx} y={n.cy - 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={n.col}>
                {n.title} = {n.val.toFixed(2)}
              </text>
              {showBwd && (
                <text x={n.cx} y={n.cy + 14} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#d94848" className="mono">
                  ∇={n.grad.toFixed(3)}
                </text>
              )}
            </g>
          ))}

          {/* Operator Nodes */}
          {[
            { cx: 174, cy: 126, op: '×', fwd: `m=${calc.m1.toFixed(2)}`, bwd: `∂z=${calc.dL_dz.toFixed(3)}` },
            { cx: 284, cy: 126, op: '+', fwd: `z=${calc.z.toFixed(2)}`, bwd: `∂z=${calc.dL_dz.toFixed(3)}` },
            { cx: 393, cy: 126, op: 'σ(z)', fwd: `a=${calc.a.toFixed(2)}`, bwd: `∂a=${calc.dL_da.toFixed(3)}` },
            { cx: 500, cy: 126, op: '× w₂', fwd: `ŷ=${calc.yHat.toFixed(2)}`, bwd: `∂ŷ=${calc.dL_dyHat.toFixed(3)}` },
          ].map((node) => (
            <g key={node.cx}>
              <rect x={node.cx - 28} y={node.cy - 24} width="56" height="48" rx="10" fill="var(--bg-surface)" stroke="#1e293b" strokeWidth="1.8" />
              <text x={node.cx} y={node.cy + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--text-primary)">
                {node.op}
              </text>
              {showFwd && (
                <text x={node.cx} y={node.cy - 32} textAnchor="middle" fontSize="10" fontWeight="700" fill="#19946b" className="mono">
                  {node.fwd}
                </text>
              )}
              {showBwd && (
                <text x={node.cx} y={node.cy + 40} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#d94848" className="mono">
                  {node.bwd}
                </text>
              )}
            </g>
          ))}

          {/* Loss Node */}
          <g>
            <rect x="566" y="96" width="62" height="60" rx="10" fill="rgba(217,72,72,0.14)" stroke="#d94848" strokeWidth="2.2" />
            <text x="597" y="118" textAnchor="middle" fontSize="11" fontWeight="700" fill="#d94848">
              Loss L
            </text>
            <text x="597" y="136" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)" className="mono">
              {calc.loss.toFixed(3)}
            </text>
            <text x="597" y="150" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)" className="mono">
              (y={targetY.toFixed(1)})
            </text>
          </g>

          {/* Bottom legend */}
          <text x="20" y="298" fontSize="10.5" fill="var(--text-secondary)">
            目標標籤 y = {targetY.toFixed(1)} ｜ 每按一次「更新權重」即以 η=0.35 沿紅字負梯度更新 w₁, b, w₂，觀察 Loss 急速下降！
          </text>
        </svg>
      )}
    </SvgExportFrame>
  )
}
