import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

// Deterministic Gaussian-like sample of 20 LLM weights in [-1.5, 1.5]
const SAMPLE_WEIGHTS = [
  -1.42, -1.18, -0.94, -0.76, -0.61, -0.48, -0.35, -0.22, -0.14, -0.05,
  0.07, 0.16, 0.28, 0.39, 0.53, 0.68, 0.84, 1.05, 1.24, 1.48,
]

type BitMode = 16 | 8 | 4 | 2

const BIT_META: Record<BitMode, { label: string; vram70b: number; gpuNote: string; color: string }> = {
  16: { label: 'FP16 (16-bit)', vram70b: 140, gpuNote: '需 2× H100 (80GB)', color: '#3b5bdb' },
  8: { label: 'INT8 (8-bit)', vram70b: 70, gpuNote: '可進 1× A100 (80GB)', color: '#0284c7' },
  4: { label: 'INT4 (AWQ/GGUF)', vram70b: 35, gpuNote: '單機雙 4090 / Mac Studio', color: '#059669' },
  2: { label: 'INT2 (極限壓縮)', vram70b: 17.5, gpuNote: '單張消費級顯卡（精度下滑）', color: '#d97706' },
}

const DRAFT_TOKENS = [
  { pos: 1, draft: '量子', target: '量子' },
  { pos: 2, draft: '電腦', target: '電腦' },
  { pos: 3, draft: '利用', target: '利用' },
  { pos: 4, draft: '疊加', target: '糾纏' },
  { pos: 5, draft: '態', target: '效應' },
]

export function CompressionLab() {
  const [tab, setTab] = useState<'quant' | 'spec'>('quant')
  const [bits, setBits] = useState<BitMode>(4)
  // First mismatch index in Speculative Decoding (1..5, or 6 = all 5 accepted!)
  const [mismatchAt, setMismatchAt] = useState<number>(4)

  const quantSim = useMemo(() => {
    const maxAbs = Math.max(...SAMPLE_WEIGHTS.map((w) => Math.abs(w)))
    const qMax = bits === 16 ? 32767 : Math.pow(2, bits - 1) - 1
    // For 2-bit symmetric, allow 3 levels (-1, 0, +1) -> qMax = 1 (or 4 asymmetric levels); use qMax = max(1, 2^(b-1)-1)
    const levels = Math.max(1, qMax)
    const scale = maxAbs / levels

    const quantized = SAMPLE_WEIGHTS.map((w) => {
      const qInt = Math.max(-levels, Math.min(levels, Math.round(w / scale)))
      const wHat = bits === 16 ? w : qInt * scale
      return { w, wHat, err: Math.abs(w - wHat), qInt }
    })

    const mse = quantized.reduce((acc, item) => acc + item.err * item.err, 0) / quantized.length
    const signalPow = SAMPLE_WEIGHTS.reduce((acc, w) => acc + w * w, 0) / SAMPLE_WEIGHTS.length
    const sqnrDb = mse < 1e-10 ? 72 : 10 * Math.log10(signalPow / mse)

    // Discrete grid lines for INT4 / INT2
    const gridLevels: number[] = []
    if (bits <= 4) {
      for (let q = -levels; q <= levels; q++) {
        gridLevels.push(q * scale)
      }
    }

    return { maxAbs, scale, levels, quantized, mse, sqnrDb, gridLevels }
  }, [bits])

  const specSim = useMemo(() => {
    const accepted = mismatchAt - 1 // 0..5 draft tokens accepted
    const emitted = Math.min(6, accepted + 1) // accepted + 1 bonus/corrected token from target LLM
    // Cost model: 5 draft calls (~0.08x each) + 1 parallel target verification (1.0x) = 1.4x target cost
    const effectiveSpeedup = emitted / 1.4
    return { accepted, emitted, effectiveSpeedup }
  }, [mismatchAt])

  const CHART = { x: 46, y: 46, w: 392, h: 214 }
  const toQx = (idx: number) => CHART.x + 16 + (idx / (SAMPLE_WEIGHTS.length - 1)) * (CHART.w - 32)
  const toQy = (val: number) => CHART.y + CHART.h / 2 - (val / 1.7) * (CHART.h / 2 - 14)

  const meta = BIT_META[bits]

  return (
    <SvgExportFrame
      title={
        tab === 'quant'
          ? 'LLM 權重量化（Quantization: FP16 → INT8 → INT4 → INT2）模擬器'
          : '推測解碼（Speculative Decoding）無損平行驗證加速模擬器'
      }
      subtitle={
        tab === 'quant'
          ? '切換不同位元精度，觀察連續浮點權重被吸附到離散量化格點的誤差變化，以及 70B 大模型顯存壓縮幅度'
          : '點擊改變小模型草稿首次被大模型否決的位置，觀察「小模型快猜＋大模型一次平行驗證」如何無損換取 2–4× 加速'
      }
      filename={tab === 'quant' ? '9.5-quantization.svg' : '9.5-speculative-decoding.svg'}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab('quant')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              tab === 'quant' ? 'bg-amber-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            權重量化
          </button>
          <button
            type="button"
            onClick={() => setTab('spec')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              tab === 'spec' ? 'bg-amber-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            推測解碼
          </button>
        </div>
      }
      onReset={() => {
        setBits(4)
        setMismatchAt(4)
      }}
      footer={
        tab === 'quant' ? (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[var(--text-secondary)]">選擇量化位元精度：</span>
              {([16, 8, 4, 2] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBits(b)}
                  className={`px-3 py-1.5 rounded-lg border font-mono-code font-bold cursor-pointer transition-colors ${
                    bits === b
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-amber-400'
                  }`}
                >
                  {BIT_META[b].label}
                </button>
              ))}
            </div>
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`\hat{w} = s \cdot \text{round}\!\left(\frac{w}{s}\right),\;\; s = ${quantSim.scale.toFixed(4)} \;\;\Longrightarrow\;\; \text{MSE} = \mathbf{${quantSim.mse.toFixed(5)}},\;\; \text{SQNR} = \mathbf{${quantSim.sqnrDb.toFixed(1)}\text{ dB}}`}
              />
            </div>
            <p className="text-[var(--text-secondary)]">
              <strong>黃金甜蜜點（INT4）：</strong>相較 FP16，INT4 直接將 70B 模型權重顯存砍為 <strong>1/4（140GB → 35GB）</strong>，但訊雜比仍高達 ~20 dB，幾乎不損推理能力；反觀 INT2 僅剩 3 個對稱格點，誤差會急劇飆升。
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[var(--text-secondary)]">設定大模型首次駁回位置：</span>
              {[
                { pos: 2, label: '第 2 格駁回 (1 中)' },
                { pos: 3, label: '第 3 格駁回 (2 中)' },
                { pos: 4, label: '第 4 格駁回 (3 中)' },
                { pos: 6, label: '5 格全部命中！' },
              ].map((opt) => (
                <button
                  key={opt.pos}
                  type="button"
                  onClick={() => setMismatchAt(opt.pos)}
                  className={`px-2.5 py-1 rounded-md border font-semibold cursor-pointer ${
                    mismatchAt === opt.pos
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-[var(--text-secondary)]">
              <strong>為什麼能做到「100% 數學無損」？</strong>LLM 解碼卡在記憶體頻寬而非算力，大模型「驗證 5 個 Token」和「生成 1 個 Token」花費幾乎相同的時間；透過拒絕採樣準則 <span className="font-mono-code">min(1, p_target/q_draft)</span>，最終產出的機率分佈與純跑大模型完全等價！
            </p>
          </div>
        )
      }
    >
      {(svgRef) =>
        tab === 'quant' ? (
          <svg ref={svgRef} viewBox="0 0 640 325" className="w-full h-auto select-none">
            {/* LEFT: Weight Quantization Grid Plot */}
            <text x={CHART.x + CHART.w / 2} y="26" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
              20 個神經網路權重量化誤差視覺化（● 原始 FP16 vs ■ 量化後 ŵ）
            </text>
            <rect
              x={CHART.x}
              y={CHART.y}
              width={CHART.w}
              height={CHART.h}
              rx="12"
              fill="var(--bg-surface)"
              stroke="var(--border-subtle)"
            />

            {/* Zero axis */}
            <line
              x1={CHART.x}
              y1={toQy(0)}
              x2={CHART.x + CHART.w}
              y2={toQy(0)}
              stroke="#94a3b8"
              strokeWidth="1.2"
            />
            {[-1.5, 0, 1.5].map((v) => (
              <text key={v} x={CHART.x - 8} y={toQy(v) + 3.5} textAnchor="end" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="var(--text-secondary)">
                {v.toFixed(1)}
              </text>
            ))}

            {/* Discrete quantization grid lines when INT4 or INT2 */}
            {quantSim.gridLevels.map((lvl, idx) => (
              <line
                key={idx}
                x1={CHART.x + 4}
                y1={toQy(lvl)}
                x2={CHART.x + CHART.w - 4}
                y2={toQy(lvl)}
                stroke={meta.color}
                strokeOpacity="0.24"
                strokeDasharray="3 3"
              />
            ))}

            {/* Original vs Quantized error stems */}
            {quantSim.quantized.map((item, idx) => {
              const x = toQx(idx)
              const yOrig = toQy(item.w)
              const yQuant = toQy(item.wHat)
              return (
                <g key={idx}>
                  {/* Red error line */}
                  <line x1={x} y1={yOrig} x2={x} y2={yQuant} stroke="#e11d48" strokeWidth="2.2" />
                  {/* Original FP16 circle */}
                  <circle cx={x} cy={yOrig} r="3.8" fill="#64748b" />
                  {/* Quantized square */}
                  <rect
                    x={x - 3.8}
                    y={yQuant - 3.8}
                    width="7.6"
                    height="7.6"
                    rx="1.5"
                    fill={meta.color}
                    stroke="#ffffff"
                    strokeWidth="1"
                  />
                </g>
              )
            })}

            <text x={CHART.x + CHART.w / 2} y="282" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              紅線長度代表單一權重的量化誤差 |w − ŵ|（{bits === 16 ? '無壓縮失真' : `離散格點共 ${quantSim.levels * 2 + 1} 階`}）
            </text>

            {/* RIGHT: 70B Model VRAM Comparison Bar */}
            <rect
              x="456"
              y="46"
              width="166"
              height="244"
              rx="12"
              fill="var(--bg-surface)"
              stroke="var(--border-subtle)"
            />
            <text x="539" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
              70B 模型權重顯存占用
            </text>

            {([16, 8, 4, 2] as const).map((b, i) => {
              const m = BIT_META[b]
              const active = b === bits
              const y = 84 + i * 38
              const barW = (m.vram70b / 140) * 136
              return (
                <g key={b} className="cursor-pointer" onClick={() => setBits(b)}>
                  <text x="470" y={y + 11} fontSize="9.5" fontWeight={active ? '800' : '600'} fill={active ? m.color : 'var(--text-secondary)'}>
                    {b}-bit
                  </text>
                  <text x="608" y={y + 11} textAnchor="end" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill={active ? m.color : 'var(--text-primary)'}>
                    {m.vram70b} GB
                  </text>
                  <rect x="470" y={y + 16} width="138" height="10" rx="4" fill="var(--bg-surface-alt)" />
                  <rect
                    x="470"
                    y={y + 16}
                    width={barW}
                    height="10"
                    rx="4"
                    fill={m.color}
                    fillOpacity={active ? 1 : 0.35}
                  />
                </g>
              )
            })}

            <rect
              x="468"
              y="238"
              width="142"
              height="40"
              rx="8"
              fill={meta.color}
              fillOpacity="0.12"
              stroke={meta.color}
              strokeWidth="1.4"
            />
            <text x="539" y="254" textAnchor="middle" fontSize="9" fontWeight="700" fill={meta.color}>
              硬體部署門檻
            </text>
            <text x="539" y="269" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--text-primary)">
              {meta.gpuNote}
            </text>
          </svg>
        ) : (
          <svg ref={svgRef} viewBox="0 0 640 325" className="w-full h-auto select-none">
            {/* Stage 1: Fast Draft Model */}
            <text x="24" y="28" fontSize="11.5" fontWeight="700" fill="#d97706">
              Step 1｜小草稿模型（Draft 1B）：極速串行預測 K = 5 個候選 Token
            </text>
            <rect x="20" y="38" width="600" height="72" rx="12" fill="var(--bg-surface)" stroke="#f59e0b" strokeWidth="1.5" />

            <rect x="34" y="54" width="76" height="40" rx="8" fill="var(--bg-surface-alt)" stroke="var(--border-subtle)" />
            <text x="72" y="71" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-secondary)">
              已生成前文
            </text>
            <text x="72" y="85" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-primary)">
              "現代"
            </text>

            {DRAFT_TOKENS.map((tok, i) => {
              const x = 128 + i * 96
              return (
                <g key={tok.pos} className="cursor-pointer" onClick={() => setMismatchAt(tok.pos)}>
                  <line x1={x - 16} y1="74" x2={x - 2} y2="74" stroke="#f59e0b" strokeWidth="1.6" />
                  <rect
                    x={x}
                    y="54"
                    width="78"
                    height="40"
                    rx="8"
                    fill="#fef3c7"
                    stroke="#d97706"
                    strokeWidth="1.4"
                  />
                  <text x={x + 39} y="70" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#b45309">
                    draft #{tok.pos}
                  </text>
                  <text x={x + 39} y="86" textAnchor="middle" fontSize="11" fontWeight="800" fill="#78350f">
                    {tok.draft}
                  </text>
                </g>
              )
            })}

            {/* Parallel Arrow Down */}
            <path d="M 320 112 L 320 140" stroke="#3b5bdb" strokeWidth="2.4" />
            <polygon points="314,139 320,148 326,139" fill="#3b5bdb" />
            <text x="332" y="133" fontSize="9.5" fontWeight="700" fill="#3b5bdb">
              打包送入大模型「單次平行前向驗證」（僅花 1 次大前向時間！）
            </text>

            {/* Stage 2: Target LLM Parallel Verification */}
            <rect x="20" y="152" width="600" height="96" rx="12" fill="var(--bg-surface)" stroke="#3b5bdb" strokeWidth="1.8" />
            <text x="34" y="172" fontSize="11" fontWeight="700" fill="#3b5bdb">
              Step 2｜目標大模型（Target 70B）：同時驗證 5 格機率分佈
            </text>

            {DRAFT_TOKENS.map((tok, i) => {
              const x = 128 + i * 96
              const isAccepted = tok.pos < mismatchAt
              const isRejected = tok.pos === mismatchAt
              const isDiscarded = tok.pos > mismatchAt

              const fill = isAccepted ? '#d1fae5' : isRejected ? '#ffe4e6' : '#f1f5f9'
              const stroke = isAccepted ? '#059669' : isRejected ? '#e11d48' : '#94a3b8'
              const statusTxt = isAccepted ? '✓ 接受' : isRejected ? `↻ 改「${tok.target}」` : '✕ 捨棄'
              const txtColor = isAccepted ? '#065f46' : isRejected ? '#9f1239' : '#64748b'

              return (
                <g key={tok.pos} className="cursor-pointer" onClick={() => setMismatchAt(tok.pos)}>
                  <rect
                    x={x}
                    y="184"
                    width="78"
                    height="50"
                    rx="8"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isDiscarded ? 1 : 2}
                    strokeDasharray={isDiscarded ? '3 3' : undefined}
                  />
                  <text x={x + 39} y="204" textAnchor="middle" fontSize="11" fontWeight="800" fill={txtColor}>
                    {isRejected ? tok.target : tok.draft}
                  </text>
                  <text x={x + 39} y="222" textAnchor="middle" fontSize="8.8" fontWeight="700" fill={txtColor}>
                    {statusTxt}
                  </text>
                </g>
              )
            })}

            {/* Bonus token note on left */}
            <rect x="34" y="184" width="76" height="50" rx="8" fill="#3b5bdb" fillOpacity="0.1" stroke="#3b5bdb" />
            <text x="72" y="205" textAnchor="middle" fontSize="9" fontWeight="700" fill="#3b5bdb">
              平行驗證
            </text>
            <text x="72" y="221" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)">
              點擊右格測試
            </text>

            {/* Bottom Summary Banner */}
            <rect x="20" y="264" width="600" height="46" rx="10" fill="#059669" fillOpacity="0.1" stroke="#059669" strokeWidth="1.5" />
            <text x="320" y="284" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#059669">
              單輪無損產出 {specSim.emitted} 個最終 Token（接受 {specSim.accepted} 個草稿 ＋ 1 個大模型修正／加贈）
            </text>
            <text x="320" y="301" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              等效推論加速比：約{' '}
              <tspan fontWeight="800" fill="#059669">
                {specSim.effectiveSpeedup.toFixed(2)}×
              </tspan>
              　｜　輸出品質與純跑 70B 大模型 100% 數學一致
            </text>
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
