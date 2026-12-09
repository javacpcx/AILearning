import { RefreshCw, StepForward } from 'lucide-react'
import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

type TabMode = 'dqn' | 'ppo'

interface Transition {
  id: number
  s: string
  a: string
  r: number
  sNext: string
}

const SAMPLE_POOL: Omit<Transition, 'id'>[] = [
  { s: 's₃', a: '→', r: -1, sNext: 's₄' },
  { s: 's₇', a: '↑', r: -1, sNext: 's₂' },
  { s: 's₉', a: '→', r: 10, sNext: 'Goal' },
  { s: 's₅', a: '↓', r: -10, sNext: 'Pit' },
  { s: 's₁', a: '→', r: -1, sNext: 's₂' },
  { s: 's₈', a: '↑', r: -1, sNext: 's₉' },
]

export function DqnPpoLab() {
  const [tab, setTab] = useState<TabMode>('dqn')

  // DQN interactive state
  const [buffer, setBuffer] = useState<Transition[]>([
    { id: 1, s: 's₁', a: '→', r: -1, sNext: 's₂' },
    { id: 2, s: 's₉', a: '→', r: 10, sNext: 'Goal' },
    { id: 3, s: 's₅', a: '↓', r: -10, sNext: 'Pit' },
    { id: 4, s: 's₇', a: '↑', r: -1, sNext: 's₂' },
  ])
  const [batchId, setBatchId] = useState<number>(2)
  const [onlineStep, setOnlineStep] = useState(3)
  const [targetVersion, setTargetVersion] = useState(0)
  const [qOnlineVal, setQOnlineVal] = useState(6.2)
  const [qTargetNext, setQTargetNext] = useState(8.5)

  // PPO interactive state
  const [advSign, setAdvSign] = useState<1 | -1>(1)
  const [clipEps, setClipEps] = useState(0.2)
  const [ratio, setRatio] = useState(1.28)

  const sampledTrans = buffer.find((t) => t.id === batchId) ?? buffer[0]
  const tdTarget = sampledTrans.r + 0.9 * (sampledTrans.sNext === 'Goal' || sampledTrans.sNext === 'Pit' ? 0 : qTargetNext)
  const tdLoss = (tdTarget - qOnlineVal) ** 2

  const pushExperience = () => {
    const pick = SAMPLE_POOL[onlineStep % SAMPLE_POOL.length]
    const nextId = (buffer[buffer.length - 1]?.id ?? 0) + 1
    setBuffer((prev) => [...prev.slice(-4), { id: nextId, ...pick }])
    setOnlineStep((s) => s + 1)
  }

  const runBatchUpdate = () => {
    const pick = buffer[onlineStep % buffer.length]
    setBatchId(pick.id)
    setQOnlineVal((v) => Math.round((v + 0.25 * (tdTarget - v)) * 100) / 100)
    setOnlineStep((s) => s + 1)
  }

  const syncTargetNet = () => {
    setTargetVersion(onlineStep)
    setQTargetNext(Math.round(Math.max(4, Math.min(9.5, qOnlineVal + 0.6)) * 100) / 100)
  }

  // PPO Clipped Surrogate Objective curve
  const ppoCurve = useMemo(() => {
    const rs = Array.from({ length: 121 }, (_, i) => 0.3 + (1.5 * i) / 120)
    const A = advSign * 1.0
    const evalClip = (r: number) => {
      const unclipped = r * A
      const clipped = Math.max(1 - clipEps, Math.min(1 + clipEps, r)) * A
      return Math.min(unclipped, clipped)
    }
    return {
      rs,
      unclipped: rs.map((r) => r * A),
      clipped: rs.map(evalClip),
      curUnclipped: ratio * A,
      curClipped: evalClip(ratio),
      isClamped:
        (advSign > 0 && ratio > 1 + clipEps) || (advSign < 0 && ratio < 1 - clipEps),
    }
  }, [advSign, clipEps, ratio])

  const CHART = { x: 64, y: 34, w: 530, h: 228 }
  const toX = (r: number) => CHART.x + ((r - 0.3) / 1.5) * CHART.w
  const toY = (v: number) => CHART.y + CHART.h / 2 - (v / 2.1) * (CHART.h / 2)

  return (
    <SvgExportFrame
      title={
        tab === 'dqn'
          ? 'DQN 深度 Q 網路：經驗回放池（Replay Buffer）與凍結目標網路（Target Net）'
          : 'PPO 截斷代理目標（Clipped Surrogate Objective — 驅動 LLM RLHF / GRPO）'
      }
      subtitle={
        tab === 'dqn'
          ? '依序點擊「蒐集經驗 → 隨機抽樣更新 Q_θ → 同步凍結 θ⁻」，理解 DQN 如何克服深度強化學習不穩定問題'
          : '拖動新舊策略比值 rₜ 與截斷半徑 ε，觀察超出信任域 [1-ε, 1+ε] 時目標平坦截斷（零梯度保護）！'
      }
      filename={`8.4-${tab}.svg`}
      onReset={() => {
        setOnlineStep(3)
        setTargetVersion(0)
        setQOnlineVal(6.2)
        setQTargetNext(8.5)
        setAdvSign(1)
        setClipEps(0.2)
        setRatio(1.28)
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab('dqn')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              tab === 'dqn' ? 'bg-amber-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            DQN 深度 Q 網路
          </button>
          <button
            type="button"
            onClick={() => setTab('ppo')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              tab === 'ppo' ? 'bg-amber-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            PPO 截斷策略（RLHF）
          </button>
        </div>
      }
      footer={
        tab === 'dqn' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={pushExperience}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                <StepForward className="w-3.5 h-3.5" />
                1. 互動存入 Replay Buffer
              </button>
              <button
                type="button"
                onClick={runBatchUpdate}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold bg-amber-600 text-white hover:bg-amber-700 cursor-pointer"
              >
                2. 隨機抽樣更新主網 Q_θ
              </button>
              <button
                type="button"
                onClick={syncTargetNet}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                3. 同步 Target Net (θ⁻ ← θ)
              </button>
            </div>
            <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`y = ${sampledTrans.r} + 0.9 \cdot ${sampledTrans.sNext === 'Goal' || sampledTrans.sNext === 'Pit' ? '0' : qTargetNext.toFixed(1)} = ${tdTarget.toFixed(2)},\quad \mathcal{L}_{\text{TD}} = (${tdTarget.toFixed(2)} - ${qOnlineVal.toFixed(2)})^2 = \mathbf{${tdLoss.toFixed(2)}}`}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-[var(--text-secondary)] font-medium">優勢函數符號 Âₜ：</span>
                <button
                  type="button"
                  onClick={() => setAdvSign(1)}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    advSign === 1 ? 'bg-emerald-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                  }`}
                >
                  Âₜ &gt; 0（好動作：鼓勵但設上限 1+ε）
                </button>
                <button
                  type="button"
                  onClick={() => setAdvSign(-1)}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    advSign === -1 ? 'bg-rose-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                  }`}
                >
                  Âₜ &lt; 0（壞動作：壓低但設下限 1-ε）
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-[var(--text-secondary)]">策略機率比 rₜ = π_θ / π_old</span>
                  <strong className={ppoCurve.isClamped ? 'text-rose-600' : 'text-emerald-600'}>
                    rₜ = {ratio.toFixed(2)} {ppoCurve.isClamped ? '（已觸發 Clip 零梯度！）' : '（安全信任域內）'}
                  </strong>
                </div>
                <input type="range" min={0.4} max={1.7} step={0.02} value={ratio} onChange={(e) => setRatio(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-[var(--text-secondary)]">信任域截斷半徑 ε（經典設 0.2）</span>
                  <strong className="text-amber-600 dark:text-amber-400">
                    [{(1 - clipEps).toFixed(2)}, {(1 + clipEps).toFixed(2)}]
                  </strong>
                </div>
                <input type="range" min={0.1} max={0.4} step={0.05} value={clipEps} onChange={(e) => setClipEps(Number(e.target.value))} className="w-full" />
              </label>
            </div>
          </div>
        )
      }
    >
      {(svgRef) =>
        tab === 'dqn' ? (
          <svg ref={svgRef} viewBox="0 0 640 315" className="w-full h-auto select-none">
            <defs>
              <marker id="dqn-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <path d="M0,1 L6,3.5 L0,6 Z" fill="#64748b" />
              </marker>
            </defs>

            {/* Left: Experience Replay Buffer Queue */}
            <rect x="20" y="22" width="186" height="266" rx="12" fill="var(--bg-surface)" stroke="#3b5bdb" strokeWidth="1.8" strokeDasharray="5 3" />
            <text x="113" y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill="#3b5bdb">
              Experience Replay Buffer
            </text>
            <text x="113" y="60" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">
              隨機抽樣打破時序相關性
            </text>
            {buffer.map((tr, idx) => {
              const isPicked = tr.id === sampledTrans.id
              return (
                <g key={tr.id} className="cursor-pointer" onClick={() => setBatchId(tr.id)}>
                  <rect
                    x="32"
                    y={74 + idx * 41}
                    width="162"
                    height="33"
                    rx="6"
                    fill={isPicked ? 'rgba(217,119,6,0.22)' : 'var(--bg-surface-alt)'}
                    stroke={isPicked ? '#d97706' : 'var(--border-subtle)'}
                    strokeWidth={isPicked ? 2 : 1}
                  />
                  <text x="113" y={94 + idx * 41} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)" className="mono">
                    ({tr.s}, {tr.a}, r={tr.r}, {tr.sNext})
                  </text>
                </g>
              )
            })}

            {/* Arrows out of Replay Buffer to Online & Target Nets */}
            <path d="M 206 112 L 266 86" fill="none" stroke="#d97706" strokeWidth="2.2" markerEnd="url(#dqn-a)" />
            <path d="M 206 196 L 266 226" fill="none" stroke="#19946b" strokeWidth="2.2" markerEnd="url(#dqn-a)" />

            {/* Top Center: Online Q-Network (θ) */}
            <rect x="270" y="34" width="166" height="96" rx="11" fill="rgba(217,119,6,0.12)" stroke="#d97706" strokeWidth="2.2" />
            <text x="353" y="58" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#b45309">🔥 主 Q 網路 Q_θ(s,a)</text>
            <text x="353" y="78" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">即時梯度下降更新（Step {onlineStep}）</text>
            <text x="353" y="106" textAnchor="middle" fontSize="14" fontWeight="700" fill="#b45309" className="mono">
              Q_θ = {qOnlineVal.toFixed(2)}
            </text>

            {/* Bottom Center: Frozen Target Network (θ⁻) */}
            <rect x="270" y="182" width="166" height="96" rx="11" fill="rgba(25,148,107,0.12)" stroke="#19946b" strokeWidth="2.2" />
            <text x="353" y="206" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#19946b">❄ 凍結目標網 Q_θ⁻</text>
            <text x="353" y="226" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">上次同步版本：Step {targetVersion}</text>
            <text x="353" y="254" textAnchor="middle" fontSize="14" fontWeight="700" fill="#19946b" className="mono">
              Target y = {tdTarget.toFixed(2)}
            </text>

            {/* Periodic Sync Arrow θ -> θ⁻ */}
            <line x1="353" y1="130" x2="353" y2="178" stroke="#19946b" strokeWidth="2" strokeDasharray="4 3" markerEnd="url(#dqn-a)" />
            <text x="362" y="159" fontSize="9.5" fontWeight="700" fill="#19946b">定期拷貝 θ⁻ ← θ</text>

            {/* Right: MSE TD-Loss Box */}
            <polyline points="436,82 544,82 544,122" fill="none" stroke="#d97706" strokeWidth="2" markerEnd="url(#dqn-a)" />
            <polyline points="436,230 544,230 544,192" fill="none" stroke="#19946b" strokeWidth="2" markerEnd="url(#dqn-a)" />

            <rect x="474" y="124" width="146" height="66" rx="11" fill="rgba(217,72,72,0.13)" stroke="#d94848" strokeWidth="2.2" />
            <text x="547" y="148" textAnchor="middle" fontSize="11" fontWeight="700" fill="#d94848">TD MSE Loss</text>
            <text x="547" y="172" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--text-primary)" className="mono">
              {tdLoss.toFixed(2)}
            </text>
          </svg>
        ) : (
          <svg ref={svgRef} viewBox="0 0 640 305" className="w-full h-auto select-none">
            {/* Trust-region [1-eps, 1+eps] shaded band */}
            <rect
              x={toX(1 - clipEps)}
              y={CHART.y}
              width={toX(1 + clipEps) - toX(1 - clipEps)}
              height={CHART.h}
              fill="rgba(25,148,107,0.12)"
            />
            <line x1={toX(1 - clipEps)} y1={CHART.y} x2={toX(1 - clipEps)} y2={CHART.y + CHART.h} stroke="#d94848" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1={toX(1 + clipEps)} y1={CHART.y} x2={toX(1 + clipEps)} y2={CHART.y + CHART.h} stroke="#d94848" strokeWidth="1.5" strokeDasharray="4 3" />
            <line x1={toX(1)} y1={CHART.y} x2={toX(1)} y2={CHART.y + CHART.h} stroke="currentColor" strokeOpacity="0.28" />
            <line x1={CHART.x} y1={toY(0)} x2={CHART.x + CHART.w} y2={toY(0)} stroke="currentColor" strokeOpacity="0.32" />
            <rect x={CHART.x} y={CHART.y} width={CHART.w} height={CHART.h} fill="none" stroke="currentColor" strokeOpacity="0.28" />

            {/* Unclipped linear objective (faint dashed) */}
            <path
              d={ppoCurve.rs.map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r).toFixed(1)} ${toY(ppoCurve.unclipped[i]).toFixed(1)}`).join(' ')}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2"
              strokeDasharray="5 4"
            />

            {/* PPO Clipped Surrogate Objective (bold solid!) */}
            <path
              d={ppoCurve.rs.map((r, i) => `${i === 0 ? 'M' : 'L'} ${toX(r).toFixed(1)} ${toY(ppoCurve.clipped[i]).toFixed(1)}`).join(' ')}
              fill="none"
              stroke={advSign > 0 ? '#19946b' : '#d94848'}
              strokeWidth="3.2"
            />

            {/* Active Policy Ratio Probe */}
            <circle cx={toX(ratio)} cy={toY(ppoCurve.curClipped)} r="7" fill="#d97706" stroke="#fff" strokeWidth="2.2" />
            <text x={toX(ratio) + 10} y={toY(ppoCurve.curClipped) - 8} fontSize="11" fontWeight="700" fill="#d97706" className="mono">
              L^CLIP = {ppoCurve.curClipped.toFixed(2)}
            </text>

            {/* Axis Labels */}
            <text x={toX(1 - clipEps)} y={CHART.y - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="#d94848" className="mono">
              1-ε ({(1 - clipEps).toFixed(2)})
            </text>
            <text x={toX(1)} y={CHART.y - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)" className="mono">
              r=1.0
            </text>
            <text x={toX(1 + clipEps)} y={CHART.y - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="#d94848" className="mono">
              1+ε ({(1 + clipEps).toFixed(2)})
            </text>
            <text x={CHART.x + CHART.w / 2} y={CHART.y + CHART.h + 24} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-secondary)">
              新舊策略機率比值 rₜ(θ) = π_θ(a|s) / π_old(a|s)
            </text>
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
