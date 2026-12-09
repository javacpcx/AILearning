import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface PairItem {
  id: number
  icon: string
  imgZh: string
  textEn: string
  color: string
  // Target 2D coordinates on unit circle in shared embedding space
  targetAngle: number
  // Initial noisy image & text angles (before contrastive alignment)
  initImgAngle: number
  initTxtAngle: number
}

const PAIRS: PairItem[] = [
  {
    id: 0,
    icon: '🐕',
    imgZh: '柴犬照片',
    textEn: '"a shiba dog"',
    color: '#d97706',
    targetAngle: -2.4,
    initImgAngle: -1.1,
    initTxtAngle: 0.9,
  },
  {
    id: 1,
    icon: '🚀',
    imgZh: '火箭升空',
    textEn: '"rocket launch"',
    color: '#3b5bdb',
    targetAngle: -0.75,
    initImgAngle: 1.5,
    initTxtAngle: -2.2,
  },
  {
    id: 2,
    icon: '🍣',
    imgZh: '鮭魚壽司',
    textEn: '"salmon sushi"',
    color: '#e11d48',
    targetAngle: 0.85,
    initImgAngle: 2.6,
    initTxtAngle: -0.3,
  },
  {
    id: 3,
    icon: '🏔️',
    imgZh: '阿爾卑斯雪山',
    textEn: '"snowy peak"',
    color: '#0f766e',
    targetAngle: 2.45,
    initImgAngle: -2.8,
    initTxtAngle: 1.9,
  },
]

const MAX_STEP = 10

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a
  while (diff > Math.PI) diff -= 2 * Math.PI
  while (diff < -Math.PI) diff += 2 * Math.PI
  return a + diff * t
}

const VIT_PATCHES = [
  { id: 1, label: 'P1 天空', bg: '#bae6fd', accent: '#0284c7', col: 0, row: 0, attn: [0.18, 0.42, 0.14, 0.12, 0.14] },
  { id: 2, label: 'P2 夕陽', bg: '#fde68a', accent: '#d97706', col: 1, row: 0, attn: [0.22, 0.15, 0.45, 0.1, 0.08] },
  { id: 3, label: 'P3 雪峰', bg: '#e2e8f0', accent: '#475569', col: 0, row: 1, attn: [0.24, 0.12, 0.14, 0.36, 0.14] },
  { id: 4, label: 'P4 柴犬', bg: '#fed7aa', accent: '#c2410c', col: 1, row: 1, attn: [0.36, 0.08, 0.1, 0.16, 0.3] },
]

export function MultimodalClipLab() {
  const [tab, setTab] = useState<'clip' | 'vit'>('clip')
  const [step, setStep] = useState(6)
  const [tau, setTau] = useState(0.14)
  const [running, setRunning] = useState(false)
  const [focusPatch, setFocusPatch] = useState<number>(4)

  const isRunning = running && step < MAX_STEP && tab === 'clip'

  const advance = useCallback(() => {
    setStep((s) => (s < MAX_STEP ? s + 1 : s))
  }, [])

  useEffect(() => {
    if (!isRunning) return
    const timer = window.setInterval(advance, 550)
    return () => window.clearInterval(timer)
  }, [isRunning, advance])

  // Compute embeddings & 4x4 cosine similarity matrix
  const clipState = useMemo(() => {
    const progress = 1 - Math.pow(1 - step / MAX_STEP, 1.55)
    const imgVecs = PAIRS.map((p) => {
      const ang = lerpAngle(p.initImgAngle, p.targetAngle, progress)
      return [Math.cos(ang), Math.sin(ang)] as const
    })
    const txtVecs = PAIRS.map((p) => {
      const ang = lerpAngle(p.initTxtAngle, p.targetAngle + 0.06 * (1 - progress), progress)
      return [Math.cos(ang), Math.sin(ang)] as const
    })

    const sim: number[][] = imgVecs.map((iv) =>
      txtVecs.map((tv) => iv[0] * tv[0] + iv[1] * tv[1]),
    )

    // Symmetric InfoNCE Loss
    let lossI2T = 0
    let lossT2I = 0
    let avgDiagProb = 0
    for (let i = 0; i < 4; i++) {
      const rowLogits = sim[i].map((v) => v / tau)
      const maxR = Math.max(...rowLogits)
      const expR = rowLogits.map((z) => Math.exp(z - maxR))
      const sumR = expR.reduce((a, b) => a + b, 0)
      const pDiag = expR[i] / sumR
      lossI2T += -Math.log(Math.max(1e-9, pDiag))
      avgDiagProb += pDiag

      const colLogits = [0, 1, 2, 3].map((r) => sim[r][i] / tau)
      const maxC = Math.max(...colLogits)
      const expC = colLogits.map((z) => Math.exp(z - maxC))
      const sumC = expC.reduce((a, b) => a + b, 0)
      lossT2I += -Math.log(Math.max(1e-9, expC[i] / sumC))
    }

    const loss = (lossI2T / 4 + lossT2I / 4) / 2
    const diagAvg = (sim[0][0] + sim[1][1] + sim[2][2] + sim[3][3]) / 4
    return { imgVecs, txtVecs, sim, loss, diagProb: avgDiagProb / 4, diagAvg }
  }, [step, tau])

  const cellFill = (val: number) => {
    if (val >= 0) {
      const a = Math.min(0.88, 0.1 + val * 0.78)
      return `rgba(16, 185, 129, ${a.toFixed(2)})`
    }
    const a = Math.min(0.75, 0.08 + Math.abs(val) * 0.62)
    return `rgba(225, 29, 72, ${a.toFixed(2)})`
  }

  return (
    <SvgExportFrame
      title={
        tab === 'clip'
          ? 'CLIP 圖文對比學習（Contrastive Learning）向量對齊模擬器'
          : 'ViT 影像切塊（Patchify）× 統一多模態 Transformer 融合架構'
      }
      subtitle={
        tab === 'clip'
          ? '推進對比訓練步數，觀察 4×4 餘弦相似度矩陣的對角線亮起，以及右側共享空間中圖文成對靠攏、異類互斥'
          : '點擊不同影像 Patch 區塊，觀察圖片如何被切成向量 Token 並與文字 Token 透過跨模態注意力融合'
      }
      filename={tab === 'clip' ? '9.1-clip-contrastive.svg' : '9.1-vit-multimodal.svg'}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              setTab('clip')
            }}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              tab === 'clip' ? 'bg-sky-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            CLIP 圖文對比
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              setTab('vit')
            }}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              tab === 'vit' ? 'bg-sky-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            ViT 影像切塊
          </button>
        </div>
      }
      onReset={() => {
        setRunning(false)
        setStep(0)
        setTau(0.14)
        setFocusPatch(4)
      }}
      footer={
        tab === 'clip' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (step >= MAX_STEP) setStep(0)
                  setRunning((r) => !r)
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
              >
                {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isRunning ? '暫停訓練' : step >= MAX_STEP ? '重新對齊' : '播放對比訓練'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false)
                  advance()
                }}
                disabled={step >= MAX_STEP}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
                單步 +1
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false)
                  setStep(0)
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                未對齊初態
              </button>
              <span className="ml-auto text-xs font-mono-code text-[var(--text-secondary)]">
                對角平均相似度: <strong className="text-emerald-600">{clipState.diagAvg.toFixed(2)}</strong> · 正配對機率:{' '}
                <strong className="text-sky-600">{(clipState.diagProb * 100).toFixed(1)}%</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>對比訓練進度 Epoch</span>
                  <strong>
                    {step} / {MAX_STEP}
                  </strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={MAX_STEP}
                  step={1}
                  value={step}
                  onChange={(e) => {
                    setRunning(false)
                    setStep(Number(e.target.value))
                  }}
                  className="w-full"
                />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>溫度縮放係數 τ（越小越銳利）</span>
                  <strong>τ = {tau.toFixed(2)}</strong>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.45}
                  step={0.01}
                  value={tau}
                  onChange={(e) => setTau(Number(e.target.value))}
                  className="w-full"
                />
              </label>
            </div>

            <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`\mathcal{L}_{\text{InfoNCE}} = -\frac{1}{2N}\sum_i \left[\ln\frac{e^{s_{ii}/${tau.toFixed(2)}}}{\sum_j e^{s_{ij}/${tau.toFixed(2)}}} + \ln\frac{e^{s_{ii}/${tau.toFixed(2)}}}{\sum_j e^{s_{ji}/${tau.toFixed(2)}}}\right] = \mathbf{${clipState.loss.toFixed(3)}}`}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[var(--text-secondary)]">點選聚焦視覺區塊：</span>
              {VIT_PATCHES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setFocusPatch(p.id)}
                  className={`px-2.5 py-1 rounded-md border font-mono-code font-semibold cursor-pointer ${
                    focusPatch === p.id
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              <strong>關鍵洞見：</strong>ViT 拋棄傳統卷積滑動視窗，直接將影像切成固定大小的 Patch 並壓平做線性投影（Linear Projection）變成與文字相同維度的向量 Token；因此原生多模態模型（GPT-4o / Gemini）只需同一個 Transformer 就能同時理解圖片與文字。
            </p>
          </div>
        )
      }
    >
      {(svgRef) =>
        tab === 'clip' ? (
          <svg ref={svgRef} viewBox="0 0 640 330" className="w-full h-auto select-none">
            {/* LEFT: 4x4 Cosine Similarity Matrix */}
            <text x="190" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
              4 × 4 圖文餘弦相似度矩陣 Iᵢ · Tⱼ
            </text>
            <text x="190" y="40" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              對角線（正配對）拉近 → +1；非對角線（負配對）推遠 → 負值
            </text>

            {/* Column headers (Text Encoder outputs) */}
            {PAIRS.map((p, j) => (
              <g key={`th-${p.id}`}>
                <rect
                  x={108 + j * 64}
                  y={52}
                  width={58}
                  height={28}
                  rx="6"
                  fill={p.color}
                  fillOpacity="0.12"
                  stroke={p.color}
                  strokeWidth="1.2"
                />
                <text
                  x={137 + j * 64}
                  y={64}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fill={p.color}
                >
                  T{j + 1}
                </text>
                <text
                  x={137 + j * 64}
                  y={75}
                  textAnchor="middle"
                  fontSize="7.5"
                  fill="var(--text-secondary)"
                >
                  {p.textEn.slice(1, 9)}
                </text>
              </g>
            ))}

            {/* Row headers (Image Encoder outputs) + Matrix cells */}
            {PAIRS.map((p, i) => (
              <g key={`row-${p.id}`}>
                <rect
                  x={22}
                  y={88 + i * 52}
                  width={80}
                  height={44}
                  rx="7"
                  fill={p.color}
                  fillOpacity="0.1"
                  stroke={p.color}
                  strokeWidth="1.2"
                />
                <text x={34} y={114 + i * 52} fontSize="15">
                  {p.icon}
                </text>
                <text x={56} y={107 + i * 52} fontSize="9.5" fontWeight="700" fill="var(--text-primary)">
                  I{i + 1}
                </text>
                <text x={56} y={120 + i * 52} fontSize="8.5" fill="var(--text-secondary)">
                  {p.imgZh.slice(0, 4)}
                </text>

                {PAIRS.map((_, j) => {
                  const val = clipState.sim[i][j]
                  const isDiag = i === j
                  return (
                    <g key={`c-${i}-${j}`}>
                      <rect
                        x={108 + j * 64}
                        y={88 + i * 52}
                        width={58}
                        height={44}
                        rx="7"
                        fill={cellFill(val)}
                        stroke={isDiag ? '#059669' : 'var(--border-subtle)'}
                        strokeWidth={isDiag ? 2.2 : 1}
                      />
                      <text
                        x={137 + j * 64}
                        y={113 + i * 52}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight={isDiag ? '800' : '600'}
                        fontFamily="JetBrains Mono, monospace"
                        fill={Math.abs(val) > 0.45 ? '#ffffff' : 'var(--text-primary)'}
                      >
                        {val >= 0 ? '+' : ''}
                        {val.toFixed(2)}
                      </text>
                    </g>
                  )
                })}
              </g>
            ))}

            {/* InfoNCE badge */}
            <rect
              x="22"
              y="300"
              width="336"
              height="22"
              rx="6"
              fill="var(--bg-surface-alt)"
              stroke="var(--border-subtle)"
            />
            <text x="190" y="314" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--text-secondary)">
              對稱 InfoNCE Loss ={' '}
              <tspan fontWeight="800" fill="#0284c7">
                {clipState.loss.toFixed(3)}
              </tspan>{' '}
              ｜ 零樣本分類準確率趨勢：
              <tspan fontWeight="800" fill="#059669">
                {(clipState.diagProb * 100).toFixed(0)}%
              </tspan>
            </text>

            {/* RIGHT: Shared Unit Hypersphere Embedding Space */}
            <text x="502" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
              共享圖文嵌入空間（單位圓投影）
            </text>
            <text x="502" y="40" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              ■ 影像向量 Iᵢ　● 文字向量 Tᵢ（同色成對收斂）
            </text>

            <rect
              x="382"
              y="52"
              width="240"
              height="240"
              rx="14"
              fill="var(--bg-surface)"
              stroke="var(--border-subtle)"
            />
            {/* Unit circle & axes */}
            <line x1="400" y1="172" x2="604" y2="172" stroke="var(--border-subtle)" strokeDasharray="3 3" />
            <line x1="502" y1="70" x2="502" y2="274" stroke="var(--border-subtle)" strokeDasharray="3 3" />
            <circle
              cx="502"
              cy="172"
              r="86"
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />

            {/* Connecting attractive lines + points */}
            {PAIRS.map((p, i) => {
              const ix = 502 + clipState.imgVecs[i][0] * 86
              const iy = 172 + clipState.imgVecs[i][1] * 86
              const tx = 502 + clipState.txtVecs[i][0] * 86
              const ty = 172 + clipState.txtVecs[i][1] * 86
              return (
                <g key={`emb-${p.id}`}>
                  {/* Origin rays */}
                  <line x1="502" y1="172" x2={ix} y2={iy} stroke={p.color} strokeOpacity="0.22" strokeWidth="1.2" />
                  <line x1="502" y1="172" x2={tx} y2={ty} stroke={p.color} strokeOpacity="0.22" strokeWidth="1.2" />
                  {/* Attractive pair bond */}
                  <line
                    x1={ix}
                    y1={iy}
                    x2={tx}
                    y2={ty}
                    stroke={p.color}
                    strokeWidth="2"
                    strokeDasharray={step < 8 ? '3 3' : undefined}
                  />
                  {/* Image square */}
                  <rect
                    x={ix - 9}
                    y={iy - 9}
                    width="18"
                    height="18"
                    rx="4"
                    fill={p.color}
                    stroke="#ffffff"
                    strokeWidth="1.8"
                  />
                  <text x={ix} y={iy + 3.5} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">
                    I{i + 1}
                  </text>
                  {/* Text circle */}
                  <circle cx={tx} cy={ty} r="9.5" fill="var(--bg-surface)" stroke={p.color} strokeWidth="2.4" />
                  <text x={tx} y={ty + 3.5} textAnchor="middle" fontSize="8.5" fontWeight="800" fill={p.color}>
                    T{i + 1}
                  </text>
                </g>
              )
            })}

            <text x="502" y="314" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              {step >= 8 ? '✓ 已收斂：可進行零樣本圖文檢索（Zero-Shot）' : '訓練中：拉近正樣本對、推開負樣本對…'}
            </text>
          </svg>
        ) : (
          <svg ref={svgRef} viewBox="0 0 640 330" className="w-full h-auto select-none">
            {/* Step 1: Raw Image Split into 2x2 Patches */}
            <text x="86" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
              1. 原始影像切塊 (Patches)
            </text>
            <g transform="translate(26, 40)">
              {VIT_PATCHES.map((p) => {
                const active = focusPatch === p.id
                return (
                  <g
                    key={p.id}
                    className="cursor-pointer"
                    onClick={() => setFocusPatch(p.id)}
                  >
                    <rect
                      x={p.col * 60}
                      y={p.row * 60}
                      width="56"
                      height="56"
                      rx="8"
                      fill={p.bg}
                      stroke={active ? '#0284c7' : '#94a3b8'}
                      strokeWidth={active ? 3 : 1.2}
                    />
                    <text x={p.col * 60 + 28} y={p.row * 60 + 26} textAnchor="middle" fontSize="16">
                      {p.id === 1 ? '☁️' : p.id === 2 ? '☀️' : p.id === 3 ? '🏔️' : '🐕'}
                    </text>
                    <text
                      x={p.col * 60 + 28}
                      y={p.row * 60 + 46}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={p.accent}
                    >
                      P{p.id}
                    </text>
                  </g>
                )
              })}
            </g>
            <text x="86" y="176" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              每個 Patch 壓平為向量 xₚ
            </text>

            {/* Arrow 1 -> 2 */}
            <path d="M 152 100 L 182 100" stroke="#64748b" strokeWidth="2.2" />
            <polygon points="182,95 191,100 182,105" fill="#64748b" />

            {/* Step 2: Patch Linear Projection + Pos + Text Tokens */}
            <text x="285" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
              2. 線性投影 ＋ 位置編碼 → 統一 Token 序列
            </text>
            <rect
              x="196"
              y="38"
              width="178"
              height="252"
              rx="12"
              fill="var(--bg-surface)"
              stroke="var(--border-subtle)"
            />

            {/* [CLS] + 4 Visual Tokens */}
            {[
              { id: 0, label: '[CLS] 全局摘要', color: '#7c3aed', pos: '0' },
              ...VIT_PATCHES.map((p) => ({ id: p.id, label: `Visual ${p.label}`, color: p.accent, pos: String(p.id) })),
            ].map((tok, idx) => {
              const y = 50 + idx * 32
              const active = focusPatch === tok.id
              return (
                <g
                  key={tok.id}
                  className={tok.id > 0 ? 'cursor-pointer' : undefined}
                  onClick={() => tok.id > 0 && setFocusPatch(tok.id)}
                >
                  <rect
                    x="208"
                    y={y}
                    width="154"
                    height="26"
                    rx="6"
                    fill={tok.color}
                    fillOpacity={active ? 0.24 : 0.1}
                    stroke={tok.color}
                    strokeWidth={active ? 2.2 : 1.1}
                  />
                  <circle cx="222" cy={y + 13} r="8" fill={tok.color} />
                  <text x="222" y={y + 16} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fff">
                    {tok.pos}
                  </text>
                  <text x="236" y={y + 16.5} fontSize="9.5" fontWeight="700" fill="var(--text-primary)">
                    {tok.label}
                  </text>
                </g>
              )
            })}

            {/* Divider & Text Tokens */}
            <line x1="208" y1="214" x2="362" y2="214" stroke="var(--border-subtle)" strokeDasharray="3 3" />
            <text x="285" y="227" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f766e">
              ＋ 文字 Prompt Tokens（同維度串接）
            </text>
            {['"圖中"', '"主角是誰?"'].map((word, idx) => (
              <g key={word}>
                <rect
                  x={210 + idx * 78}
                  y="236"
                  width="72"
                  height="26"
                  rx="6"
                  fill="#0f766e"
                  fillOpacity="0.14"
                  stroke="#0f766e"
                  strokeWidth="1.2"
                />
                <text x={246 + idx * 78} y="253" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f766e">
                  {word}
                </text>
              </g>
            ))}

            {/* Arrow 2 -> 3 */}
            <path d="M 380 164 L 410 164" stroke="#64748b" strokeWidth="2.2" />
            <polygon points="410,159 419,164 410,169" fill="#64748b" />

            {/* Step 3: Multimodal Transformer Cross-Attention */}
            <text x="524" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
              3. 多模態自注意力融合輸出
            </text>
            <rect
              x="424"
              y="38"
              width="200"
              height="252"
              rx="12"
              fill="var(--bg-surface)"
              stroke="#0284c7"
              strokeWidth="1.8"
            />
            <text x="524" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0284c7">
              P{focusPatch} 注意力權重分佈
            </text>
            {(() => {
              const pObj = VIT_PATCHES.find((p) => p.id === focusPatch) ?? VIT_PATCHES[3]
              const labels = ['[CLS]', 'P1 天空', 'P2 夕陽', 'P3 雪峰', 'P4 柴犬']
              return labels.map((lbl, i) => {
                const w = pObj.attn[i]
                const y = 76 + i * 32
                return (
                  <g key={lbl}>
                    <text x="438" y={y + 13} fontSize="9.5" fontWeight="600" fill="var(--text-primary)">
                      {lbl}
                    </text>
                    <rect x="492" y={y + 3} width="88" height="14" rx="4" fill="var(--bg-surface-alt)" />
                    <rect x="492" y={y + 3} width={Math.max(8, w * 165)} height="14" rx="4" fill={pObj.accent} />
                    <text
                      x="614"
                      y={y + 13}
                      textAnchor="end"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                      fill="var(--text-primary)"
                    >
                      {(w * 100).toFixed(0)}%
                    </text>
                  </g>
                )
              })
            })()}

            <rect
              x="438"
              y="242"
              width="172"
              height="36"
              rx="8"
              fill="#10b981"
              fillOpacity="0.14"
              stroke="#10b981"
              strokeWidth="1.4"
            />
            <text x="524" y="258" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#059669">
              VLM 回覆輸出
            </text>
            <text x="524" y="271" textAnchor="middle" fontSize="9" fill="var(--text-primary)">
              「夕陽雪山前的一隻柴犬 🐕」
            </text>

            {/* Bottom note */}
            <text x="320" y="315" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              ViT（2020）→ CLIP（2021）→ LLaVA / GPT-4o / Gemini 原生多模態統一架構演進
            </text>
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
