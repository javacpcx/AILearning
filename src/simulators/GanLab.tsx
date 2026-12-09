import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

const REAL_MU = 1.6
const REAL_SIG = 0.72

function gauss(x: number, mu: number, sig: number) {
  return Math.exp(-0.5 * ((x - mu) / sig) ** 2) / (sig * Math.sqrt(2 * Math.PI))
}

interface GanState {
  genMu: number
  genSig: number
  step: number
  dSharpness: number
}

const INIT_GAN: GanState = {
  genMu: -1.75,
  genSig: 1.32,
  step: 0,
  dSharpness: 1.0,
}

export function GanLab() {
  const [gan, setGan] = useState<GanState>(INIT_GAN)
  const [running, setRunning] = useState(false)

  const stepGame = useCallback(() => {
    setGan((prev) => {
      if (prev.step >= 32) return prev
      // Generator moves smoothly along optimal discriminator gradient toward p_data
      const nextMu = prev.genMu + 0.16 * (REAL_MU - prev.genMu)
      const nextSig = prev.genSig + 0.14 * (REAL_SIG - prev.genSig)
      return {
        genMu: nextMu,
        genSig: nextSig,
        step: prev.step + 1,
        dSharpness: 1.0,
      }
    })
  }, [])

  const isRunning = running && gan.step < 32

  useEffect(() => {
    if (!isRunning) return
    const timer = window.setInterval(stepGame, 170)
    return () => window.clearInterval(timer)
  }, [isRunning, stepGame])

  const curves = useMemo(() => {
    const xs = Array.from({ length: 121 }, (_, i) => -4.5 + (9 * i) / 120)
    const pReal = xs.map((x) => gauss(x, REAL_MU, REAL_SIG))
    const pGen = xs.map((x) => gauss(x, gan.genMu, gan.genSig))
    // Bayes-optimal Discriminator D*(x) = p_real / (p_real + p_gen)
    const dCurve = xs.map((_, i) => pReal[i] / (pReal[i] + pGen[i] + 1e-6))

    // Average D(real) & D(fake)
    const dAtReal = gauss(REAL_MU, REAL_MU, REAL_SIG) / (gauss(REAL_MU, REAL_MU, REAL_SIG) + gauss(REAL_MU, gan.genMu, gan.genSig) + 1e-6)
    const dAtFake = gauss(gan.genMu, REAL_MU, REAL_SIG) / (gauss(gan.genMu, REAL_MU, REAL_SIG) + gauss(gan.genMu, gan.genMu, gan.genSig) + 1e-6)

    return { xs, pReal, pGen, dCurve, dAtReal, dAtFake }
  }, [gan])

  const W = 640
  const H = 355
  const CHART = { x: 46, y: 158, w: 556, h: 162 }
  const toX = (x: number) => CHART.x + ((x + 4.5) / 9) * CHART.w
  const toYPdf = (y: number) => CHART.y + CHART.h - (y / 0.68) * CHART.h
  const toYD = (d: number) => CHART.y + CHART.h - d * CHART.h

  const buildPath = (ys: number[], mapY: (v: number) => number) =>
    curves.xs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${mapY(ys[i]).toFixed(1)}`).join(' ')

  const converged = Math.abs(curves.dAtFake - 0.5) < 0.03

  return (
    <SvgExportFrame
      title="生成對抗網路（GAN）雙網博弈與納許均衡模擬（還原附圖三架構）"
      subtitle="上方為 Generator ↔ Discriminator 對抗梯度流，下方觀察生成分佈 p_G 如何追上真實分佈 p_data 使 D(x) 趨近 0.50"
      filename={`6.6-gan-step${gan.step}.svg`}
      onReset={() => {
        setRunning(false)
        setGan(INIT_GAN)
      }}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (gan.step >= 32) {
                setGan(INIT_GAN)
                setRunning(true)
              } else {
                setRunning((r) => !r)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-fuchsia-600 text-white hover:bg-fuchsia-700 cursor-pointer"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? '暫停博弈' : '播放對抗訓練'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              stepGame()
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-fuchsia-500 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            單步博弈
          </button>
        </div>
      }
      footer={
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
            <div className="text-[10px] text-[var(--text-secondary)]">對抗輪次 Step</div>
            <div className="text-sm font-bold font-mono-code text-fuchsia-600 dark:text-fuchsia-400">
              {gan.step} / 32
            </div>
          </div>
          <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
            <div className="text-[10px] text-[var(--text-secondary)]">D(real) / D(fake) 判別分數</div>
            <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
              {curves.dAtReal.toFixed(2)} / {curves.dAtFake.toFixed(2)}
            </div>
          </div>
          <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
            <div className="text-[10px] text-[var(--text-secondary)]">博弈狀態</div>
            <div className={`text-sm font-bold ${converged ? 'text-emerald-600' : 'text-indigo-600'}`}>
              {converged ? '✓ 達納許均衡 (D≈0.5)' : 'G 持續逼近 p_data'}
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          <defs>
            <marker id="gan-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#64748b" />
            </marker>
            <marker id="gan-grad" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,1 L6,3.5 L0,6 Z" fill="#d94848" />
            </marker>
          </defs>

          {/* TOP PANEL: Figure 3 GAN Architecture Diagram */}
          <rect x="20" y="10" width="600" height="122" rx="12" fill="var(--bg-surface)" fillOpacity="0.82" stroke="var(--border-subtle)" />

          {/* Noise z */}
          <rect x="36" y="54" width="52" height="36" rx="7" fill="var(--bg-surface-alt)" stroke="#64748b" strokeWidth="1.6" />
          <text x="62" y="70" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">Noise</text>
          <text x="62" y="83" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)" className="mono">z</text>

          {/* Generator G */}
          <line x1="88" y1="72" x2="124" y2="72" stroke="#64748b" strokeWidth="1.8" markerEnd="url(#gan-a)" />
          <rect x="128" y="48" width="112" height="48" rx="9" fill="rgba(25,148,107,0.14)" stroke="#19946b" strokeWidth="2" />
          <text x="184" y="69" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#19946b">Generator G</text>
          <text x="184" y="85" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)" className="mono">
            μ={gan.genMu.toFixed(2)}, σ={gan.genSig.toFixed(2)}
          </text>

          {/* Generated Fake -> Discriminator */}
          <line x1="240" y1="72" x2="352" y2="72" stroke="#19946b" strokeWidth="2" markerEnd="url(#gan-a)" />
          <text x="296" y="65" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#19946b">Generated G(z)</text>

          {/* Real Data -> Discriminator */}
          <rect x="256" y="20" width="80" height="24" rx="6" fill="rgba(59,91,219,0.14)" stroke="#3b5bdb" strokeWidth="1.4" />
          <text x="296" y="36" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#3b5bdb">Real x</text>
          <polyline points="336,32 370,32 370,46" fill="none" stroke="#3b5bdb" strokeWidth="1.6" markerEnd="url(#gan-a)" />

          {/* Discriminator D */}
          <rect x="356" y="48" width="128" height="48" rx="9" fill="rgba(59,91,219,0.14)" stroke="#3b5bdb" strokeWidth="2" />
          <text x="420" y="69" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#3b5bdb">Discriminator D</text>
          <text x="420" y="85" textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">真假機率裁判</text>

          {/* D(fake) score circle (Figure 3 signature badge!) */}
          <line x1="484" y1="72" x2="518" y2="72" stroke="#64748b" strokeWidth="1.8" markerEnd="url(#gan-a)" />
          <text x="562" y="44" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#d97706">D(fake)</text>
          <circle cx="562" cy="72" r="22" fill={converged ? 'rgba(25,148,107,0.2)' : 'rgba(217,119,6,0.2)'} stroke={converged ? '#19946b' : '#d97706'} strokeWidth="2.2" />
          <text x="562" y="77" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--text-primary)" className="mono">
            {curves.dAtFake.toFixed(2)}
          </text>

          {/* Adversarial Gradient Feedback Dashed Arrow back to G */}
          <polyline points="420,96 420,120 184,120 184,100" fill="none" stroke="#d94848" strokeWidth="1.8" strokeDasharray="5 3" markerEnd="url(#gan-grad)" />
          <text x="302" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#d94848">
            ← gradient 推動生成器追趕 p_data
          </text>

          {/* BOTTOM PANEL: 1D Distribution & Discriminator Curve */}
          <text x={CHART.x} y="150" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            1D 機率分佈對抗過程（藍=真實 p_data ｜ 綠=生成 p_G ｜ 橘虛線=鑑別器 D(x)）
          </text>
          <rect x={CHART.x} y={CHART.y} width={CHART.w} height={CHART.h} fill="none" stroke="currentColor" strokeOpacity="0.28" />

          {/* Equilibrium D=0.5 reference line */}
          <line x1={CHART.x} y1={toYD(0.5)} x2={CHART.x + CHART.w} y2={toYD(0.5)} stroke="#d97706" strokeOpacity="0.4" strokeDasharray="4 4" />
          <text x={CHART.x - 6} y={toYD(0.5) + 4} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#d97706" className="mono">
            0.5
          </text>

          {/* Real & Generated PDF areas */}
          <path
            d={`${buildPath(curves.pReal, toYPdf)} L ${toX(4.5)} ${CHART.y + CHART.h} L ${toX(-4.5)} ${CHART.y + CHART.h} Z`}
            fill="rgba(59,91,219,0.16)"
          />
          <path
            d={`${buildPath(curves.pGen, toYPdf)} L ${toX(4.5)} ${CHART.y + CHART.h} L ${toX(-4.5)} ${CHART.y + CHART.h} Z`}
            fill="rgba(25,148,107,0.18)"
          />

          {/* Curves */}
          <path d={buildPath(curves.pReal, toYPdf)} fill="none" stroke="#3b5bdb" strokeWidth="2.6" />
          <path d={buildPath(curves.pGen, toYPdf)} fill="none" stroke="#19946b" strokeWidth="2.6" />
          <path d={buildPath(curves.dCurve, toYD)} fill="none" stroke="#d97706" strokeWidth="2.2" strokeDasharray="6 3" />

          {/* Labels */}
          <text x={toX(REAL_MU)} y={toYPdf(gauss(REAL_MU, REAL_MU, REAL_SIG)) - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="#3b5bdb">
            p_data (真)
          </text>
          <text x={toX(gan.genMu)} y={toYPdf(gauss(gan.genMu, gan.genMu, gan.genSig)) - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="#19946b">
            p_G (假)
          </text>
        </svg>
      )}
    </SvgExportFrame>
  )
}
