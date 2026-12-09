import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface ParticleSpec {
  id: number
  x0: number
  y0: number
  x1: number
  y1: number
  color: string
  curveDir: number
}

// 6 particles from Gaussian noise ring to 2 target data clusters (in normalized [-1, 1] coords)
const PARTICLES: ParticleSpec[] = [
  { id: 0, x0: -0.78, y0: -0.62, x1: -0.45, y1: 0.56, color: '#3b5bdb', curveDir: 1 },
  { id: 1, x0: -0.25, y0: -0.82, x1: -0.58, y1: 0.42, color: '#3b5bdb', curveDir: -1 },
  { id: 2, x0: -0.86, y0: 0.08, x1: -0.34, y1: 0.64, color: '#3b5bdb', curveDir: 1 },
  { id: 3, x0: 0.3, y0: -0.78, x1: 0.52, y1: 0.52, color: '#e11d48', curveDir: -1 },
  { id: 4, x0: 0.82, y0: -0.48, x1: 0.64, y1: 0.36, color: '#e11d48', curveDir: 1 },
  { id: 5, x0: 0.78, y0: 0.16, x1: 0.42, y1: 0.64, color: '#e11d48', curveDir: -1 },
]

const CTX_LENGTHS = [1, 2, 4, 8, 16, 32, 64, 128] // in K tokens

export function FlowMambaLab() {
  const [tab, setTab] = useState<'flow' | 'mamba'>('flow')
  const [nfe, setNfe] = useState<number>(4)
  const [ctxIdx, setCtxIdx] = useState<number>(5) // 32K
  const [deltaGate, setDeltaGate] = useState<number>(0.72)

  // Simulate Euler integration for curved DDPM score trajectory vs straight Flow Matching ODE
  const flowSim = useMemo(() => {
    const dt = 1 / nfe
    let ddpmErrSum = 0
    let fmErrSum = 0

    const paths = PARTICLES.map((p) => {
      // Exact curved path for DDPM: x(t) = lerp(x0, x1, t) + amp * sin(pi*t) * perp
      const dx = p.x1 - p.x0
      const dy = p.y1 - p.y0
      const len = Math.hypot(dx, dy) || 1
      const px = (-dy / len) * p.curveDir * 0.46
      const py = (dx / len) * p.curveDir * 0.46

      // Forward Euler integration of velocity field of curved trajectory (accumulates discretization drift at low NFE!)
      const ddpmPts: Array<[number, number]> = [[p.x0, p.y0]]
      let cx = p.x0
      let cy = p.y0
      for (let k = 0; k < nfe; k++) {
        const t = k * dt
        // Instantaneous velocity of curved score field + stochastic score curvature error
        const vx = dx + px * Math.PI * Math.cos(Math.PI * t)
        const vy = dy + py * Math.PI * Math.cos(Math.PI * t)
        // Overshoot damping factor decreases as NFE rises
        const driftScale = 1 + 0.55 / Math.sqrt(nfe)
        cx += dt * vx * (k === 0 ? driftScale : 1)
        cy += dt * vy * (k === 0 ? driftScale : 1)
        ddpmPts.push([Math.max(-0.95, Math.min(0.95, cx)), Math.max(-0.92, Math.min(0.92, cy))])
      }
      const ddpmEnd = ddpmPts[ddpmPts.length - 1]
      ddpmErrSum += Math.hypot(ddpmEnd[0] - p.x1, ddpmEnd[1] - p.y1)

      // Flow Matching: constant velocity field v(x_t, t) = x_1 - x_0 => exact straight Euler integration!
      const fmPts: Array<[number, number]> = [[p.x0, p.y0]]
      let fx = p.x0
      let fy = p.y0
      for (let k = 0; k < nfe; k++) {
        fx += dt * dx
        fy += dt * dy
        fmPts.push([fx, fy])
      }
      const fmEnd = fmPts[fmPts.length - 1]
      fmErrSum += Math.hypot(fmEnd[0] - p.x1, fmEnd[1] - p.y1)

      return { p, ddpmPts, fmPts }
    })

    return {
      paths,
      ddpmErr: ddpmErrSum / PARTICLES.length,
      fmErr: fmErrSum / PARTICLES.length,
    }
  }, [nfe])

  // Mamba vs Transformer scaling metrics
  const mambaSim = useMemo(() => {
    const N = CTX_LENGTHS[ctxIdx] // in K
    const tfFlops = N * N // normalized relative to 1K
    const ssmFlops = N * 6 // linear scaling factor
    const speedup = tfFlops / ssmFlops
    const keepWeight = Math.exp(-deltaGate * 1.4) // A_bar = exp(Delta * A)
    const writeWeight = 1 - keepWeight
    return { N, tfFlops, ssmFlops, speedup, keepWeight, writeWeight }
  }, [ctxIdx, deltaGate])

  // Coordinate mapping for Flow panels
  const mapPanel = (ox: number, oy: number, w: number, h: number, nx: number, ny: number) => ({
    x: ox + ((nx + 1) / 2) * w,
    y: oy + ((1 - ny) / 2) * h,
  })

  // Coordinate mapping for Mamba scaling chart
  const CHART = { x: 56, y: 48, w: 280, h: 204 }
  const toCx = (i: number) => CHART.x + (i / (CTX_LENGTHS.length - 1)) * CHART.w
  // Log scale for FLOPs from 1 to 20,000
  const toCy = (val: number) => {
    const lv = Math.log10(Math.max(1, val))
    const maxL = Math.log10(20000)
    return CHART.y + CHART.h - Math.min(1, lv / maxL) * CHART.h
  }

  return (
    <SvgExportFrame
      title={
        tab === 'flow'
          ? 'Flow Matching（直線速度場 ODE）vs DDPM（彎曲隨機擴散）採樣模擬'
          : 'Mamba 選擇性狀態空間（Selective SSM）O(N) vs Transformer O(N²)'
      }
      subtitle={
        tab === 'flow'
          ? '調低採樣步數 NFE（例如 2–4 步），觀察傳統彎曲擴散因離散誤差偏離目標群落，而 Flow Matching 沿直線一步精準抵達'
          : '拉長序列長度（1K → 128K）比較二次方與線性算力差距，並調整輸入依賴閘門 Δₜ 觀察選擇性記憶／遺忘機制'
      }
      filename={tab === 'flow' ? '9.4-flow-matching.svg' : '9.4-mamba-ssm.svg'}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab('flow')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              tab === 'flow' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Flow Matching
          </button>
          <button
            type="button"
            onClick={() => setTab('mamba')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              tab === 'mamba' ? 'bg-indigo-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Mamba SSM
          </button>
        </div>
      }
      onReset={() => {
        setNfe(4)
        setCtxIdx(5)
        setDeltaGate(0.72)
      }}
      footer={
        tab === 'flow' ? (
          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between font-mono-code">
                <span>ODE 數值採樣步數 NFE（Number of Function Evaluations）</span>
                <strong className="text-indigo-600">NFE = {nfe} 步</strong>
              </div>
              <input
                type="range"
                min={2}
                max={16}
                step={1}
                value={nfe}
                onChange={(e) => setNfe(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`\frac{dx_t}{dt} = v_\theta(x_t, t) \approx x_1 - x_0 \;\;\Longrightarrow\;\; \text{NFE}=${nfe}:\;\; \text{DDPM 誤差} = \mathbf{${flowSim.ddpmErr.toFixed(3)}},\;\; \text{Flow 誤差} = \mathbf{${flowSim.fmErr.toFixed(3)}}`}
              />
            </div>
            <p className="text-[var(--text-secondary)]">
              <strong>為何 Flux / SD3 / Sora 全面改用 Flow Matching？</strong>DDPM 的去噪路徑帶有高曲率，少步數 Euler 積分會嚴重甩尾失真；Flow Matching 直接學習「從雜訊 x₀ 指向目標影像 x₁ 的筆直速度向量場」，因此 4 步即可高清生成！
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>輸入序列長度 Context Length N</span>
                  <strong className="text-indigo-600">{mambaSim.N}K tokens</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={CTX_LENGTHS.length - 1}
                  step={1}
                  value={ctxIdx}
                  onChange={(e) => setCtxIdx(Number(e.target.value))}
                  className="w-full"
                />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>選擇性步長閘門 Δₜ（依 Token 重要性動態決定）</span>
                  <strong className="text-emerald-600">Δₜ = {deltaGate.toFixed(2)}</strong>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={1.4}
                  step={0.05}
                  value={deltaGate}
                  onChange={(e) => setDeltaGate(Number(e.target.value))}
                  className="w-full"
                />
              </label>
            </div>
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`h_t = \underbrace{${mambaSim.keepWeight.toFixed(2)}}_{\bar{A}(\Delta_t)\,\text{保留舊記憶}} h_{t-1} + \underbrace{${mambaSim.writeWeight.toFixed(2)}}_{\bar{B}(\Delta_t)\,\text{寫入新 Token}} x_t`}
              />
            </div>
          </div>
        )
      }
    >
      {(svgRef) =>
        tab === 'flow' ? (
          <svg ref={svgRef} viewBox="0 0 640 325" className="w-full h-auto select-none">
            {[
              {
                key: 'ddpm',
                title: '傳統 DDPM 彎曲擴散軌跡',
                err: flowSim.ddpmErr,
                ox: 20,
                badgeColor: '#e11d48',
                note: nfe <= 5 ? '少步數離散化嚴重偏離目標！' : '步數提高後逐漸收斂至目標',
              },
              {
                key: 'fm',
                title: 'Flow Matching 直線速度場 ODE',
                err: flowSim.fmErr,
                ox: 332,
                badgeColor: '#059669',
                note: '筆直軌跡：任意少步數皆零誤差命中',
              },
            ].map((panel) => (
              <g key={panel.key}>
                <text x={panel.ox + 144} y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--text-primary)">
                  {panel.title}
                </text>
                <rect
                  x={panel.ox}
                  y="36"
                  width="288"
                  height="244"
                  rx="12"
                  fill="var(--bg-surface)"
                  stroke="var(--border-subtle)"
                />
                {/* Source & target cluster halos */}
                <ellipse
                  cx={panel.ox + 144}
                  cy={36 + 188}
                  rx="116"
                  ry="38"
                  fill="#94a3b8"
                  fillOpacity="0.1"
                  stroke="#94a3b8"
                  strokeDasharray="3 3"
                />
                <text x={panel.ox + 144} y={36 + 220} textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)">
                  初始高斯雜訊 x₀ ~ N(0, I)
                </text>

                {/* Target cluster A & B */}
                <circle cx={panel.ox + 78} cy={36 + 56} r="32" fill="#3b5bdb" fillOpacity="0.12" stroke="#3b5bdb" strokeDasharray="3 2" />
                <circle cx={panel.ox + 218} cy={36 + 58} r="32" fill="#e11d48" fillOpacity="0.12" stroke="#e11d48" strokeDasharray="3 2" />
                <text x={panel.ox + 78} y={36 + 18} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#3b5bdb">
                  真實資料群 A
                </text>
                <text x={panel.ox + 218} y={36 + 18} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#e11d48">
                  真實資料群 B
                </text>

                {/* Trajectories */}
                {flowSim.paths.map(({ p, ddpmPts, fmPts }) => {
                  const pts = panel.key === 'ddpm' ? ddpmPts : fmPts
                  const mapped = pts.map(([nx, ny]) => mapPanel(panel.ox + 12, 46, 264, 224, nx, ny))
                  const target = mapPanel(panel.ox + 12, 46, 264, 224, p.x1, p.y1)
                  const last = mapped[mapped.length - 1]
                  return (
                    <g key={p.id}>
                      {/* True target star/ring */}
                      <circle cx={target.x} cy={target.y} r="5.5" fill="none" stroke={p.color} strokeWidth="1.4" strokeOpacity="0.45" />
                      {/* Path polyline */}
                      <path
                        d={mapped.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ')}
                        fill="none"
                        stroke={p.color}
                        strokeWidth="1.9"
                        strokeOpacity="0.85"
                      />
                      {/* Intermediate Euler step dots */}
                      {mapped.slice(1, -1).map((pt, idx) => (
                        <circle key={idx} cx={pt.x} cy={pt.y} r="2.3" fill={p.color} />
                      ))}
                      {/* Start noise dot */}
                      <circle cx={mapped[0].x} cy={mapped[0].y} r="3.5" fill="#64748b" />
                      {/* Final generated particle */}
                      <circle cx={last.x} cy={last.y} r="4.8" fill={p.color} stroke="#ffffff" strokeWidth="1.5" />
                    </g>
                  )
                })}

                {/* Footer metric pill */}
                <rect
                  x={panel.ox}
                  y="290"
                  width="288"
                  height="24"
                  rx="7"
                  fill={panel.badgeColor}
                  fillOpacity="0.1"
                  stroke={panel.badgeColor}
                  strokeWidth="1.2"
                />
                <text x={panel.ox + 144} y="306" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={panel.badgeColor}>
                  平均目標誤差：{panel.err.toFixed(3)} ｜ {panel.note}
                </text>
              </g>
            ))}
          </svg>
        ) : (
          <svg ref={svgRef} viewBox="0 0 640 325" className="w-full h-auto select-none">
            {/* LEFT: O(N^2) vs O(N) Log Scaling Chart */}
            <text x={CHART.x + CHART.w / 2} y="26" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
              運算量與記憶體擴展曲線（對數尺度）
            </text>
            <rect
              x={CHART.x}
              y={CHART.y}
              width={CHART.w}
              height={CHART.h}
              rx="10"
              fill="var(--bg-surface)"
              stroke="var(--border-subtle)"
            />

            {[1, 10, 100, 1000, 10000].map((v) => (
              <g key={v}>
                <line x1={CHART.x} y1={toCy(v)} x2={CHART.x + CHART.w} y2={toCy(v)} stroke="var(--border-subtle)" strokeDasharray="3 3" />
                <text x={CHART.x - 6} y={toCy(v) + 3.5} textAnchor="end" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="var(--text-secondary)">
                  {v >= 1000 ? `${v / 1000}K` : v}×
                </text>
              </g>
            ))}

            {CTX_LENGTHS.map((n, i) => (
              <g key={n}>
                {i % 2 === 0 && (
                  <text x={toCx(i)} y={CHART.y + CHART.h + 15} textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="var(--text-secondary)">
                    {n}K
                  </text>
                )}
              </g>
            ))}
            <text x={CHART.x + CHART.w / 2} y={CHART.y + CHART.h + 32} textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
              序列長度 Context Length N
            </text>

            {/* Transformer O(N^2) */}
            <path
              d={CTX_LENGTHS.map((n, i) => `${i === 0 ? 'M' : 'L'} ${toCx(i)} ${toCy(n * n)}`).join(' ')}
              fill="none"
              stroke="#e11d48"
              strokeWidth="2.8"
            />
            {/* Mamba O(N) */}
            <path
              d={CTX_LENGTHS.map((n, i) => `${i === 0 ? 'M' : 'L'} ${toCx(i)} ${toCy(n * 6)}`).join(' ')}
              fill="none"
              stroke="#059669"
              strokeWidth="2.8"
            />

            {/* Vertical marker at ctxIdx */}
            <line
              x1={toCx(ctxIdx)}
              y1={CHART.y}
              x2={toCx(ctxIdx)}
              y2={CHART.y + CHART.h}
              stroke="#6366f1"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            <circle cx={toCx(ctxIdx)} cy={toCy(mambaSim.tfFlops)} r="5.5" fill="#e11d48" stroke="#fff" strokeWidth="1.5" />
            <circle cx={toCx(ctxIdx)} cy={toCy(mambaSim.ssmFlops)} r="5.5" fill="#059669" stroke="#fff" strokeWidth="1.5" />

            {/* Legend */}
            <rect x="70" y="60" width="150" height="44" rx="7" fill="var(--bg-surface-alt)" stroke="var(--border-subtle)" />
            <line x1="80" y1="74" x2="98" y2="74" stroke="#e11d48" strokeWidth="2.6" />
            <text x="104" y="77" fontSize="9" fontWeight="700" fill="#e11d48">
              Transformer O(N²)
            </text>
            <line x1="80" y1="92" x2="98" y2="92" stroke="#059669" strokeWidth="2.6" />
            <text x="104" y="95" fontSize="9" fontWeight="700" fill="#059669">
              Mamba SSM O(N)
            </text>

            <rect x="56" y="294" width="280" height="22" rx="6" fill="#6366f1" fillOpacity="0.1" stroke="#6366f1" />
            <text x="196" y="308" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f46e5">
              在 N = {mambaSim.N}K 時，Mamba 算力優勢 ≈{' '}
              {mambaSim.speedup >= 1 ? `${mambaSim.speedup.toFixed(1)}× 節省` : '短序列相近'}
            </text>

            {/* RIGHT: Selective Gate Architecture Box */}
            <text x="492" y="26" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--text-primary)">
              Mamba 選擇性狀態更新機制（O(1) 單步記憶體）
            </text>
            <rect
              x="360"
              y="48"
              width="264"
              height="268"
              rx="14"
              fill="var(--bg-surface)"
              stroke="var(--border-subtle)"
            />

            {/* Previous state h_{t-1} */}
            <rect x="380" y="68" width="94" height="40" rx="8" fill="#64748b" fillOpacity="0.12" stroke="#64748b" strokeWidth="1.4" />
            <text x="427" y="85" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)">
              舊壓縮狀態 hₜ₋₁
            </text>
            <text x="427" y="100" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)">
              固定大小 · 無 KV 快取
            </text>

            {/* Current token x_t */}
            <rect x="510" y="68" width="94" height="40" rx="8" fill="#3b5bdb" fillOpacity="0.12" stroke="#3b5bdb" strokeWidth="1.4" />
            <text x="557" y="85" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3b5bdb">
              當前輸入 xₜ
            </text>
            <text x="557" y="100" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)">
              動態產生步長 Δₜ
            </text>

            {/* Selective Gate Bars */}
            <rect x="380" y="128" width="224" height="92" rx="10" fill="var(--bg-surface-alt)" stroke="#059669" strokeWidth="1.5" />
            <text x="492" y="146" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669">
              輸入依賴選擇閘門 Δₜ = {deltaGate.toFixed(2)}
            </text>

            {/* Keep bar */}
            <text x="394" y="169" fontSize="9.5" fontWeight="600" fill="var(--text-primary)">
              保留歷史 Ā(Δₜ)
            </text>
            <rect x="476" y="160" width="84" height="12" rx="4" fill="var(--bg-surface)" />
            <rect x="476" y="160" width={mambaSim.keepWeight * 84} height="12" rx="4" fill="#64748b" />
            <text x="594" y="169" textAnchor="end" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="var(--text-primary)">
              {(mambaSim.keepWeight * 100).toFixed(0)}%
            </text>

            {/* Write bar */}
            <text x="394" y="195" fontSize="9.5" fontWeight="600" fill="var(--text-primary)">
              寫入新訊 B̄(Δₜ)
            </text>
            <rect x="476" y="186" width="84" height="12" rx="4" fill="var(--bg-surface)" />
            <rect x="476" y="186" width={mambaSim.writeWeight * 84} height="12" rx="4" fill="#059669" />
            <text x="594" y="195" textAnchor="end" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#059669">
              {(mambaSim.writeWeight * 100).toFixed(0)}%
            </text>

            <text x="492" y="213" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)">
              {deltaGate > 0.7 ? '關鍵 Token：大力寫入新狀態，覆蓋無關舊記憶' : '贅字雜訊：幾乎忽略新輸入，完整保留長程狀態'}
            </text>

            {/* Output state h_t */}
            <path d="M 492 222 L 492 246" stroke="#059669" strokeWidth="2.2" />
            <polygon points="487,246 492,254 497,246" fill="#059669" />
            <rect x="398" y="256" width="188" height="44" rx="10" fill="#059669" fillOpacity="0.14" stroke="#059669" strokeWidth="1.8" />
            <text x="492" y="275" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#059669">
              新隱狀態 hₜ → 輸出 yₜ
            </text>
            <text x="492" y="291" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)">
              訓練可硬體並行掃描 · 推論常數 O(1) 顯存
            </text>
          </svg>
        )
      }
    </SvgExportFrame>
  )
}
