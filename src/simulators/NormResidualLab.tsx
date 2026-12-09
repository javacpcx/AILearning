import { useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

type TabMode = 'norm' | 'resnet'
type NormOp = 'bn' | 'ln' | 'dropout'

// Raw 4 (Batch Samples) x 5 (Feature Channels) activation tensor
const RAW_TENSOR: number[][] = [
  [8.2, -1.5, 4.0, 0.2, 12.0],
  [2.1, -0.8, 3.2, 0.6, 4.5],
  [5.4, -2.2, 5.1, 0.1, 8.2],
  [1.1, -0.3, 2.5, 0.9, 2.9],
]

export function NormResidualLab() {
  const [tab, setTab] = useState<TabMode>('norm')
  const [normOp, setNormOp] = useState<NormOp>('ln')
  const [dropSeed, setDropSeed] = useState(1)
  const [dropRate, setDropRate] = useState(0.4)

  // ResNet tab parameters
  const [layerDeriv, setLayerDeriv] = useState(0.42)
  const [depth, setDepth] = useState(8)

  const transformed = useMemo(() => {
    const N = RAW_TENSOR.length
    const D = RAW_TENSOR[0].length
    if (normOp === 'bn') {
      // Normalize along each column (Batch axis)
      const colMeans = Array.from({ length: D }, (_, d) => RAW_TENSOR.reduce((s, row) => s + row[d], 0) / N)
      const colStds = Array.from({ length: D }, (_, d) =>
        Math.sqrt(RAW_TENSOR.reduce((s, row) => s + (row[d] - colMeans[d]) ** 2, 0) / N + 1e-5),
      )
      return RAW_TENSOR.map((row) => row.map((v, d) => (v - colMeans[d]) / colStds[d]))
    }
    if (normOp === 'ln') {
      // Normalize along each row (Feature axis per sample/token)
      return RAW_TENSOR.map((row) => {
        const m = row.reduce((a, b) => a + b, 0) / D
        const std = Math.sqrt(row.reduce((s, v) => s + (v - m) ** 2, 0) / D + 1e-5)
        return row.map((v) => (v - m) / std)
      })
    }
    // Inverted Dropout
    const scale = 1 / Math.max(0.1, 1 - dropRate)
    return RAW_TENSOR.map((row, r) =>
      row.map((v, c) => {
        const hash = Math.abs(Math.sin((r * 7 + c * 13 + dropSeed * 31) * 12.9898) * 43758.5453) % 1
        return hash < dropRate ? null : v * scale
      }),
    )
  }, [normOp, dropRate, dropSeed])

  // Gradient magnitude surviving back from layer L to layer 1
  const gradFlow = useMemo(() => {
    const plain: number[] = []
    const resnet: number[] = []
    for (let k = 0; k < depth; k++) {
      // Steps back from output = depth - 1 - k
      const steps = depth - 1 - k
      plain.push(Math.pow(layerDeriv, steps))
      // With ResNet skip connection: each block passes gradient factor (1 + 0.25 * layerDeriv) or normalized ~ 1.0
      resnet.push(Math.min(1.8, Math.pow(0.88 + 0.14 * layerDeriv, steps)))
    }
    return { plain, resnet }
  }, [layerDeriv, depth])

  return (
    <SvgExportFrame
      title={
        tab === 'norm'
          ? 'BatchNorm vs LayerNorm vs Dropout 張量正規化切片視覺化'
          : 'ResNet 殘差連接（Skip Connection）深層梯度高速公路對比'
      }
      subtitle={
        tab === 'norm'
          ? '觀察 BatchNorm（直行跨樣本）與 LayerNorm（橫列跨特徵／LLM 標配）如何將異質數值拉齊至 μ=0, σ=1'
          : '比較普通深層網路（梯度連乘指數歸零）與 ResNet（+x 捷徑讓梯度無損直達第 1 層）'
      }
      filename={`5.4-${tab}-${normOp}.svg`}
      onReset={() => {
        setNormOp('ln')
        setDropRate(0.4)
        setLayerDeriv(0.42)
        setDepth(8)
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab('norm')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              tab === 'norm' ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            BN / LN / Dropout
          </button>
          <button
            type="button"
            onClick={() => setTab('resnet')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              tab === 'resnet' ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            ResNet 殘差捷徑
          </button>
        </div>
      }
      footer={
        tab === 'norm' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-[var(--text-secondary)] font-medium">切換操作：</span>
                {(
                  [
                    ['bn', 'BatchNorm（沿直行批次）'],
                    ['ln', 'LayerNorm（沿橫列特徵 · LLM）'],
                    ['dropout', 'Inverted Dropout 隨機遮罩'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setNormOp(k)}
                    className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                      normOp === k
                        ? 'bg-violet-600 text-white'
                        : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              {normOp === 'dropout' && (
                <button
                  type="button"
                  onClick={() => setDropSeed((s) => s + 1)}
                  className="px-2.5 py-1 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-violet-500 cursor-pointer"
                >
                  重新擲骰遮罩
                </button>
              )}
            </div>
            {normOp === 'dropout' && (
              <label className="block space-y-1 text-xs">
                <div className="flex justify-between font-mono-code">
                  <span className="text-[var(--text-secondary)]">丟棄率 Dropout p（存活值自動乘上 1/(1-p)）</span>
                  <strong className="text-violet-600 dark:text-violet-400">
                    p = {(dropRate * 100).toFixed(0)}%（縮放倍率 {(1 / (1 - dropRate)).toFixed(2)}×）
                  </strong>
                </div>
                <input type="range" min={0.1} max={0.7} step={0.1} value={dropRate} onChange={(e) => setDropRate(Number(e.target.value))} className="w-full" />
              </label>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-[var(--text-secondary)]">每層主幹局部梯度 |∂F/∂x|</span>
                  <strong className="text-rose-600 dark:text-rose-400">{layerDeriv.toFixed(2)}</strong>
                </div>
                <input type="range" min={0.15} max={0.9} step={0.03} value={layerDeriv} onChange={(e) => setLayerDeriv(Number(e.target.value))} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span className="text-[var(--text-secondary)]">網路層數 Depth L</span>
                  <strong className="text-violet-600 dark:text-violet-400">{depth} 層</strong>
                </div>
                <input type="range" min={4} max={10} step={1} value={depth} onChange={(e) => setDepth(Number(e.target.value))} className="w-full" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="rounded-lg bg-[var(--bg-surface)] border border-rose-500/30 p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">普通深網傳回第 1 層梯度</div>
                <div className="text-sm font-bold font-mono-code text-rose-600">
                  {gradFlow.plain[0] < 0.001 ? gradFlow.plain[0].toExponential(1) : gradFlow.plain[0].toFixed(4)}（嚴重消失）
                </div>
              </div>
              <div className="rounded-lg bg-[var(--bg-surface)] border border-emerald-500/30 p-2">
                <div className="text-[10px] text-[var(--text-secondary)]">ResNet 殘差傳回第 1 層梯度</div>
                <div className="text-sm font-bold font-mono-code text-emerald-600">
                  {gradFlow.resnet[0].toFixed(3)}（梯度高速公路暢通）
                </div>
              </div>
            </div>
          </div>
        )
      }
    >
      {(svgRef) =>
        tab === 'norm' ? (
          <svg ref={svgRef} viewBox="0 0 640 300" className="w-full h-auto select-none">
            <text x="48" y="28" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
              原始輸入張量 X (Batch N=4 × 特徵 D=5)
            </text>
            <text x="358" y="28" fontSize="11.5" fontWeight="700" fill="#7c3aed">
              {normOp === 'bn'
                ? 'BatchNorm 輸出（每直行 μ=0, σ=1）'
                : normOp === 'ln'
                  ? 'LayerNorm 輸出（每橫列 μ=0, σ=1）'
                  : 'Inverted Dropout 輸出（✕=丟棄歸零）'}
            </text>

            {/* Left Raw Matrix */}
            {RAW_TENSOR.map((row, r) =>
              row.map((val, c) => (
                <g key={`raw-${r}-${c}`}>
                  <rect
                    x={48 + c * 48}
                    y={52 + r * 50}
                    width="44"
                    height="42"
                    rx="6"
                    fill="var(--bg-surface)"
                    stroke={
                      normOp === 'bn' && c === 0
                        ? '#3b5bdb'
                        : normOp === 'ln' && r === 0
                          ? '#19946b'
                          : 'var(--border-subtle)'
                    }
                    strokeWidth={(normOp === 'bn' && c === 0) || (normOp === 'ln' && r === 0) ? 2.2 : 1.2}
                  />
                  <text
                    x={70 + c * 48}
                    y={77 + r * 50}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="var(--text-primary)"
                    className="mono"
                  >
                    {val.toFixed(1)}
                  </text>
                </g>
              )),
            )}

            {/* Axis labels on left */}
            {[0, 1, 2, 3].map((r) => (
              <text key={`rn-${r}`} x="38" y={77 + r * 50} textAnchor="end" fontSize="9.5" fill="var(--text-secondary)" className="mono">
                B{r + 1}
              </text>
            ))}
            {[0, 1, 2, 3, 4].map((c) => (
              <text key={`cn-${c}`} x={70 + c * 48} y="268" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)" className="mono">
                F{c + 1}
              </text>
            ))}

            {/* Highlight Slice Bracket */}
            {normOp === 'bn' && (
              <rect x="44" y="47" width="52" height="202" rx="8" fill="rgba(59,91,219,0.08)" stroke="#3b5bdb" strokeDasharray="4 3" strokeWidth="1.8" pointerEvents="none" />
            )}
            {normOp === 'ln' && (
              <rect x="43" y="48" width="246" height="50" rx="8" fill="rgba(25,148,107,0.08)" stroke="#19946b" strokeDasharray="4 3" strokeWidth="1.8" pointerEvents="none" />
            )}

            {/* Center Arrow */}
            <path d="M 304 150 L 342 150" stroke="#7c3aed" strokeWidth="2.8" />
            <polygon points="348,150 338,144 338,156" fill="#7c3aed" />

            {/* Right Transformed Matrix */}
            {transformed.map((row, r) =>
              row.map((val, c) => {
                const dropped = val === null
                const bg = dropped
                  ? 'rgba(100,116,139,0.18)'
                  : val >= 0
                    ? `rgba(25,148,107,${Math.min(0.35, 0.08 + Math.abs(val) * 0.14).toFixed(2)})`
                    : `rgba(217,72,72,${Math.min(0.35, 0.08 + Math.abs(val) * 0.14).toFixed(2)})`
                return (
                  <g key={`tr-${r}-${c}`}>
                    <rect
                      x={358 + c * 48}
                      y={52 + r * 50}
                      width="44"
                      height="42"
                      rx="6"
                      fill={bg}
                      stroke={dropped ? '#64748b' : 'var(--border-subtle)'}
                      strokeDasharray={dropped ? '3 2' : undefined}
                    />
                    <text
                      x={380 + c * 48}
                      y={77 + r * 50}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={dropped ? '#64748b' : 'var(--text-primary)'}
                      className="mono"
                    >
                      {dropped ? '✕ 0' : val.toFixed(2)}
                    </text>
                  </g>
                )
              }),
            )}
          </svg>
        ) : (
          <svg ref={svgRef} viewBox="0 0 640 300" className="w-full h-auto select-none">
            {/* Top Track: Plain Deep Net */}
            <text x="24" y="28" fontSize="11.5" fontWeight="700" fill="#d94848">
              無殘差普通深網（反向梯度自右向左連乘急速衰減）
            </text>
            {gradFlow.plain.map((g, idx) => {
              const stepW = 550 / depth
              const cx = 56 + idx * stepW
              const barH = Math.max(3, g * 58)
              return (
                <g key={`pl-${idx}`}>
                  {idx < depth - 1 && (
                    <line x1={cx + 18} y1="84" x2={cx + stepW - 18} y2="84" stroke="#d94848" strokeOpacity={Math.max(0.18, g)} strokeWidth={Math.max(1.2, g * 4)} />
                  )}
                  <rect x={cx - 18} y="66" width="36" height="36" rx="7" fill="var(--bg-surface)" stroke="#d94848" strokeOpacity={Math.max(0.3, g)} strokeWidth="1.8" />
                  <text x={cx} y="88" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)" className="mono">
                    L{idx + 1}
                  </text>
                  <rect x={cx - 10} y={136 - barH / 2} width="20" height={barH / 2} rx="2" fill="#d94848" fillOpacity="0.8" />
                  <text x={cx} y="148" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)" className="mono">
                    {g < 0.01 ? g.toExponential(0) : g.toFixed(2)}
                  </text>
                </g>
              )
            })}

            {/* Bottom Track: ResNet with Skip Connections */}
            <text x="24" y="182" fontSize="11.5" fontWeight="700" fill="#19946b">
              ResNet 殘差網路 H(x) = F(x) + x（上方綠色弧線形成梯度高速公路）
            </text>
            {gradFlow.resnet.map((g, idx) => {
              const stepW = 550 / depth
              const cx = 56 + idx * stepW
              const barH = Math.max(4, Math.min(58, g * 42))
              return (
                <g key={`rs-${idx}`}>
                  {idx < depth - 1 && (
                    <>
                      <line x1={cx + 18} y1="226" x2={cx + stepW - 18} y2="226" stroke="#64748b" strokeWidth="1.6" />
                      {/* Skip arc */}
                      <path
                        d={`M ${cx} 208 Q ${cx + stepW / 2} 184 ${cx + stepW} 208`}
                        fill="none"
                        stroke="#19946b"
                        strokeWidth="2.4"
                      />
                    </>
                  )}
                  <rect x={cx - 18} y="208" width="36" height="36" rx="7" fill="var(--bg-surface)" stroke="#19946b" strokeWidth="2" />
                  <text x={cx} y="230" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)" className="mono">
                    L{idx + 1}
                  </text>
                  <rect x={cx - 10} y={278 - barH / 2} width="20" height={barH / 2} rx="2" fill="#19946b" fillOpacity="0.85" />
                  <text x={cx} y="290" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#19946b" className="mono">
                    {g.toFixed(2)}
                  </text>
                </g>
              )
            })}
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
