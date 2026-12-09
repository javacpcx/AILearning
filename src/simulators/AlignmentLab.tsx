import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

const PIPELINE = [
  {
    id: 0,
    title: '1. Pre-training 預訓練',
    data: '兆級網頁／書籍／程式碼',
    obj: 'Next-Token Cross-Entropy',
    desc: '學出世界知識與語言規律，但只會接著寫文章，還不懂如何當助理回答問題。',
    color: '#3b5bdb',
  },
  {
    id: 1,
    title: '2. SFT 指令微調',
    data: '數萬筆高品質對話範例',
    obj: 'Supervised Cross-Entropy',
    desc: '教導基座模型聽懂人類指令格式（問答、摘要、寫程式），作為對齊參考模型 π_ref。',
    color: '#7c3aed',
  },
  {
    id: 2,
    title: '3. RLHF / DPO 偏好對齊',
    data: '成對好壞回答 (y_w > y_l)',
    obj: 'DPO / PPO / GRPO',
    desc: '推高誠實、安全、有條理回答（y_w）的對數機率，壓低幻覺／有害回答（y_l），並用 β 防止遺忘。',
    color: '#0f766e',
  },
]

const sigmoid = (z: number) => 1 / (1 + Math.exp(-Math.max(-25, Math.min(25, z))))

export function AlignmentLab() {
  const [activeStage, setActiveStage] = useState(2)
  const [beta, setBeta] = useState(0.5)
  const [deltaWin, setDeltaWin] = useState(1.8) // log(pi(y_w)/pi_ref(y_w))
  const [deltaLose, setDeltaLose] = useState(-1.2) // log(pi(y_l)/pi_ref(y_l))

  const dpo = useMemo(() => {
    const rWin = beta * deltaWin
    const rLose = beta * deltaLose
    const margin = rWin - rLose
    const probWinBeatsLose = sigmoid(margin)
    const loss = -Math.log(Math.max(1e-8, probWinBeatsLose))
    const gradScale = sigmoid(-margin) // How strongly gradient pushes update
    return { rWin, rLose, margin, probWinBeatsLose, loss, gradScale }
  }, [beta, deltaWin, deltaLose])

  // Sigmoid Loss Curve data (margin in [-5, 5])
  const curvePts = useMemo(() => {
    const xs = Array.from({ length: 101 }, (_, i) => -5 + (10 * i) / 100)
    return xs.map((m) => ({ m, loss: -Math.log(Math.max(1e-6, sigmoid(m))) }))
  }, [])

  const CHART = { x: 354, y: 158, w: 256, h: 146 }
  const toX = (m: number) => CHART.x + ((m + 5) / 10) * CHART.w
  const toY = (l: number) => CHART.y + CHART.h - (Math.min(5, l) / 5) * CHART.h

  return (
    <SvgExportFrame
      title="LLM 三階段訓練管線與 DPO 直接偏好對齊模擬器"
      subtitle="調整好回答增幅 Δlog π(y_w)、壞回答壓抑 Δlog π(y_l) 與 KL 係數 β，即時觀察 DPO 損失與隱式獎勵拉鋸"
      filename="7.7-llm-alignment-dpo.svg"
      onReset={() => {
        setActiveStage(2)
        setBeta(0.5)
        setDeltaWin(1.8)
        setDeltaLose(-1.2)
      }}
      footer={
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-emerald-600">好回答增益 log(π/π_ref)_w</span>
                <strong>{deltaWin >= 0 ? '+' : ''}{deltaWin.toFixed(1)}</strong>
              </div>
              <input type="range" min={-3} max={4} step={0.1} value={deltaWin} onChange={(e) => setDeltaWin(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-rose-600">壞回答壓抑 log(π/π_ref)_l</span>
                <strong>{deltaLose >= 0 ? '+' : ''}{deltaLose.toFixed(1)}</strong>
              </div>
              <input type="range" min={-4} max={3} step={0.1} value={deltaLose} onChange={(e) => setDeltaLose(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-indigo-600">KL 約束係數 β</span>
                <strong>β = {beta.toFixed(2)}</strong>
              </div>
              <input type="range" min={0.1} max={1.5} step={0.05} value={beta} onChange={(e) => setBeta(Number(e.target.value))} className="w-full" />
            </label>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
            <MathFormula
              latex={String.raw`\text{Margin} = ${dpo.rWin.toFixed(2)} - (${dpo.rLose.toFixed(2)}) = ${dpo.margin.toFixed(2)} \;\Longrightarrow\; \mathcal{L}_{\text{DPO}} = -\ln\sigma(${dpo.margin.toFixed(2)}) = \mathbf{${dpo.loss.toFixed(3)}}`}
            />
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            <strong style={{ color: PIPELINE[activeStage].color }}>{PIPELINE[activeStage].title}：</strong>
            {PIPELINE[activeStage].desc}
          </p>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 335" className="w-full h-auto select-none">
          {/* TOP: 3-Stage Modern LLM Training Pipeline */}
          {PIPELINE.map((st, idx) => {
            const x = 20 + idx * 206
            const active = activeStage === idx
            return (
              <g key={st.id} className="cursor-pointer" onClick={() => setActiveStage(idx)}>
                {idx < 2 && (
                  <path d={`M ${x + 188} 54 L ${x + 204} 54`} stroke="#64748b" strokeWidth="2.4" />
                )}
                <rect
                  x={x}
                  y="16"
                  width="188"
                  height="78"
                  rx="11"
                  fill={active ? `${st.color}18` : 'var(--bg-surface)'}
                  stroke={st.color}
                  strokeWidth={active ? 2.4 : 1.3}
                />
                <text x={x + 12} y="37" fontSize="11" fontWeight="700" fill={st.color}>{st.title}</text>
                <text x={x + 12} y="56" fontSize="9.5" fill="var(--text-primary)">資料：{st.data}</text>
                <text x={x + 12} y="75" fontSize="9" fontWeight="600" fill="var(--text-secondary)" className="mono">
                  {st.obj}
                </text>
              </g>
            )
          })}

          {/* BOTTOM LEFT: Chosen vs Rejected Implicit Reward Battle */}
          <rect x="20" y="114" width="308" height="206" rx="12" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x="34" y="136" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            DPO 隱式獎勵對決：好回答 y_w vs 壞回答 y_l
          </text>

          {/* Chosen Card */}
          <rect x="34" y="148" width="280" height="58" rx="8" fill="rgba(25,148,107,0.1)" stroke="#19946b" strokeWidth="1.4" />
          <text x="46" y="168" fontSize="10.5" fontWeight="700" fill="#19946b">
            ✓ Chosen (y_w)：步驟清楚、誠實引證
          </text>
          <text x="46" y="188" fontSize="10" fill="var(--text-secondary)" className="mono">
            隱式獎勵 r(y_w) = {dpo.rWin >= 0 ? '+' : ''}{dpo.rWin.toFixed(2)}
          </text>
          <text x="302" y="188" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#19946b" className="mono">
            勝率 {(dpo.probWinBeatsLose * 100).toFixed(1)}%
          </text>

          {/* Rejected Card */}
          <rect x="34" y="216" width="280" height="58" rx="8" fill="rgba(217,72,72,0.1)" stroke="#d94848" strokeWidth="1.4" />
          <text x="46" y="236" fontSize="10.5" fontWeight="700" fill="#d94848">
            ✕ Rejected (y_l)：捏造數據、敷衍幻覺
          </text>
          <text x="46" y="256" fontSize="10" fill="var(--text-secondary)" className="mono">
            隱式獎勵 r(y_l) = {dpo.rLose >= 0 ? '+' : ''}{dpo.rLose.toFixed(2)}
          </text>
          <text x="302" y="256" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#d94848" className="mono">
            梯度修正力 {(dpo.gradScale * 100).toFixed(0)}%
          </text>

          <text x="34" y="302" fontSize="9.5" fill="var(--text-secondary)">
            {dpo.margin < 0
              ? '⚠ 壞回答分數高於好回答，DPO 產生強大梯度拉正模型！'
              : '✓ 好回答穩佔上風，損失平緩收斂且受 β 保護不偏離 π_ref'}
          </text>

          {/* BOTTOM RIGHT: DPO Loss Curve vs Margin */}
          <text x={CHART.x} y="138" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            DPO 損失曲線：-ln σ(Margin)
          </text>
          <rect x={CHART.x} y={CHART.y} width={CHART.w} height={CHART.h} fill="none" stroke="currentColor" strokeOpacity="0.28" />
          <line x1={toX(0)} y1={CHART.y} x2={toX(0)} y2={CHART.y + CHART.h} stroke="currentColor" strokeOpacity="0.26" strokeDasharray="3 3" />

          <path
            d={curvePts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.m).toFixed(1)} ${toY(pt.loss).toFixed(1)}`).join(' ')}
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.8"
          />

          {/* Active Point on DPO Loss Curve */}
          {(() => {
            const cx = toX(Math.max(-5, Math.min(5, dpo.margin)))
            const cy = toY(dpo.loss)
            return (
              <g>
                <line x1={cx} y1={CHART.y + CHART.h} x2={cx} y2={cy} stroke="#d97706" strokeDasharray="3 2" />
                <circle cx={cx} cy={cy} r="6.5" fill="#d97706" stroke="#fff" strokeWidth="2" />
                <text x={Math.min(586, cx + 8)} y={Math.max(CHART.y + 16, cy - 8)} fontSize="10" fontWeight="700" fill="#d97706" className="mono">
                  L={dpo.loss.toFixed(2)}
                </text>
              </g>
            )
          })()}

          <text x={toX(0)} y={CHART.y + CHART.h + 15} textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)" className="mono">
            Margin = 0（好壞平手）
          </text>
        </svg>
      )}
    </SvgExportFrame>
  )
}
