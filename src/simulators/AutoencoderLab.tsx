import { useMemo, useRef, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

type SampleKey = 'cross' | 'box' | 'xshape' | 'ring' | 'anomaly' | 'latent'

// 4 clean normal 5x5 prototypes anchored at 4 corners of 2D latent space [0,1]^2
const PROTOS: Record<'cross' | 'box' | 'xshape' | 'ring', { label: string; z: [number, number]; grid: number[][] }> = {
  cross: {
    label: '正常：十字 +',
    z: [0.1, 0.1],
    grid: [
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [1, 1, 1, 1, 1],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
    ],
  },
  box: {
    label: '正常：方框 □',
    z: [0.9, 0.1],
    grid: [
      [1, 1, 1, 1, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 1, 1, 1, 1],
    ],
  },
  xshape: {
    label: '正常：斜叉 ✕',
    z: [0.1, 0.9],
    grid: [
      [1, 0, 0, 0, 1],
      [0, 1, 0, 1, 0],
      [0, 0, 1, 0, 0],
      [0, 1, 0, 1, 0],
      [1, 0, 0, 0, 1],
    ],
  },
  ring: {
    label: '正常：圓環 ○',
    z: [0.9, 0.9],
    grid: [
      [0, 1, 1, 1, 0],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [0, 1, 1, 1, 0],
    ],
  },
}

const ANOMALY_GRID: number[][] = [
  [1, 0, 1, 0, 1],
  [0, 1, 0, 1, 0],
  [1, 0, 0, 0, 1],
  [0, 1, 1, 1, 0],
  [1, 1, 0, 1, 1],
]

// Smooth bilinear decoder mapping continuous 2D latent z=(z1, z2) in [0,1]^2 -> 5x5 probabilities
function decodeLatent(z1: number, z2: number): number[][] {
  const u = Math.max(0, Math.min(1, (z1 - 0.1) / 0.8))
  const v = Math.max(0, Math.min(1, (z2 - 0.1) / 0.8))
  const w00 = (1 - u) * (1 - v)
  const w10 = u * (1 - v)
  const w01 = (1 - u) * v
  const w11 = u * v
  return Array.from({ length: 5 }, (_, r) =>
    Array.from(
      { length: 5 },
      (_, c) =>
        w00 * PROTOS.cross.grid[r][c] +
        w10 * PROTOS.box.grid[r][c] +
        w01 * PROTOS.xshape.grid[r][c] +
        w11 * PROTOS.ring.grid[r][c],
    ),
  )
}

function calcMse(a: number[][], b: number[][]): number {
  let s = 0
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      s += (a[r][c] - b[r][c]) ** 2
    }
  }
  return s / 25
}

const W = 640
const H = 310
const LATENT_BOX = { x: 264, y: 78, w: 112, h: 112 }

export function AutoencoderLab() {
  const [sampleKey, setSampleKey] = useState<SampleKey>('cross')
  const [latentZ, setLatentZ] = useState<[number, number]>([0.14, 0.14])
  const draggingRef = useRef(false)

  const inputGrid = useMemo(() => {
    if (sampleKey === 'anomaly') return ANOMALY_GRID
    if (sampleKey === 'latent') return decodeLatent(latentZ[0], latentZ[1])
    return PROTOS[sampleKey].grid
  }, [sampleKey, latentZ])

  const outputGrid = useMemo(() => decodeLatent(latentZ[0], latentZ[1]), [latentZ])
  const mse = useMemo(() => calcMse(inputGrid, outputGrid), [inputGrid, outputGrid])
  const isAnomalyAlert = mse > 0.08

  const pickPreset = (key: 'cross' | 'box' | 'xshape' | 'ring' | 'anomaly') => {
    setSampleKey(key)
    if (key === 'anomaly') {
      // Out-of-distribution anomaly collapses near center of latent manifold
      setLatentZ([0.48, 0.52])
    } else {
      const [z1, z2] = PROTOS[key].z
      setLatentZ([z1 + 0.02, z2 + 0.01])
    }
  }

  const updateLatentFromPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    if (
      sx < LATENT_BOX.x - 16 ||
      sx > LATENT_BOX.x + LATENT_BOX.w + 16 ||
      sy < LATENT_BOX.y - 16 ||
      sy > LATENT_BOX.y + LATENT_BOX.h + 16
    ) {
      return
    }
    const z1 = Math.max(0.05, Math.min(0.95, (sx - LATENT_BOX.x) / LATENT_BOX.w))
    const z2 = Math.max(0.05, Math.min(0.95, 1 - (sy - LATENT_BOX.y) / LATENT_BOX.h))
    setSampleKey('latent')
    setLatentZ([z1, z2])
  }

  return (
    <SvgExportFrame
      title="自編碼器與 VAE（壓縮重建＋2D 潛在空間漫遊＋異常偵測）"
      subtitle="點擊下方「異常雜訊」觀察重建誤差 MSE 暴衝（連結 Layer 4），或直接拖曳中央 2D 潛在點連續生成過渡圖樣！"
      filename={`6.5-autoencoder-${sampleKey}.svg`}
      onReset={() => pickPreset('cross')}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[var(--text-secondary)] font-medium">測試樣本：</span>
            {(['cross', 'box', 'xshape', 'ring'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => pickPreset(k)}
                className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                  sampleKey === k
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                {PROTOS[k].label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => pickPreset('anomaly')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                sampleKey === 'anomaly'
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-500/10 border border-rose-500/40 text-rose-600 dark:text-rose-400'
              }`}
            >
              ⚠ 輸入異常雜訊（測試異常偵測）
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">2D 潛在壓縮碼 (z₁, z₂)</div>
              <div className="text-sm font-bold font-mono-code text-violet-600 dark:text-violet-400">
                ({latentZ[0].toFixed(2)}, {latentZ[1].toFixed(2)})
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">重建均方誤差 MSE</div>
              <div className={`text-sm font-bold font-mono-code ${isAnomalyAlert ? 'text-rose-600' : 'text-emerald-600'}`}>
                {mse.toFixed(4)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">異常偵測狀態（門檻 0.08）</div>
              <div className={`text-sm font-bold ${isAnomalyAlert ? 'text-rose-600' : 'text-emerald-600'}`}>
                {sampleKey === 'latent'
                  ? 'VAE 潛在生成模式'
                  : isAnomalyAlert
                    ? '⚠ 偵測到異常樣本！'
                    : '✓ 正常分佈樣本'}
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto touch-none select-none"
          onPointerDown={(e) => {
            draggingRef.current = true
            updateLatentFromPointer(e)
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) updateLatentFromPointer(e)
          }}
          onPointerUp={() => (draggingRef.current = false)}
          onPointerLeave={() => (draggingRef.current = false)}
        >
          {/* Headers */}
          <text x="80" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            Input (5×5 = 25D)
          </text>
          <text x="196" y="44" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3b5bdb">
            Encoder
          </text>
          <text x="320" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7c3aed">
            2D Latent Space（拖曳漫遊）
          </text>
          <text x="444" y="44" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#c026d3">
            Decoder
          </text>
          <text x="560" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            Output 重建 (5×5)
          </text>

          {/* Left 5x5 Input */}
          {inputGrid.map((row, r) =>
            row.map((val, c) => (
              <rect
                key={`in-${r}-${c}`}
                x={20 + c * 24}
                y={74 + r * 24}
                width="21"
                height="21"
                rx="3"
                fill={sampleKey === 'anomaly' ? '#d94848' : '#3b5bdb'}
                fillOpacity={0.08 + val * 0.85}
                stroke="var(--border-subtle)"
              />
            )),
          )}

          {/* Encoder Trapezoid */}
          <polygon points="154,68 238,104 238,166 154,202" fill="rgba(59,91,219,0.14)" stroke="#3b5bdb" strokeWidth="1.8" />
          <text x="196" y="139" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3b5bdb" className="mono">
            25 → 2
          </text>

          {/* Center Interactive 2D Latent Space Box */}
          <rect
            x={LATENT_BOX.x}
            y={LATENT_BOX.y}
            width={LATENT_BOX.w}
            height={LATENT_BOX.h}
            rx="8"
            fill="var(--bg-surface)"
            stroke="#7c3aed"
            strokeWidth="1.8"
            className="cursor-crosshair"
          />
          {/* 4 prototype anchor dots */}
          {Object.entries(PROTOS).map(([k, p]) => {
            const px = LATENT_BOX.x + p.z[0] * LATENT_BOX.w
            const py = LATENT_BOX.y + (1 - p.z[1]) * LATENT_BOX.h
            return (
              <g key={k} pointerEvents="none">
                <circle cx={px} cy={py} r="4.5" fill="#94a3b8" fillOpacity="0.55" />
                <text x={px} y={py + (p.z[1] > 0.5 ? -7 : 13)} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--text-secondary)">
                  {k === 'cross' ? '+' : k === 'box' ? '□' : k === 'xshape' ? '✕' : '○'}
                </text>
              </g>
            )
          })}

          {/* Draggable Latent Code Point z */}
          {(() => {
            const zx = LATENT_BOX.x + latentZ[0] * LATENT_BOX.w
            const zy = LATENT_BOX.y + (1 - latentZ[1]) * LATENT_BOX.h
            return (
              <g className="cursor-grab active:cursor-grabbing">
                <circle cx={zx} cy={zy} r="12" fill="#7c3aed" fillOpacity="0.2" />
                <circle cx={zx} cy={zy} r="6" fill="#7c3aed" stroke="#fff" strokeWidth="2" />
              </g>
            )
          })()}

          <text x="320" y="212" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7c3aed" className="mono">
            z = ({latentZ[0].toFixed(2)}, {latentZ[1].toFixed(2)})
          </text>

          {/* Decoder Trapezoid */}
          <polygon points="402,104 486,68 486,202 402,166" fill="rgba(192,38,211,0.14)" stroke="#c026d3" strokeWidth="1.8" />
          <text x="444" y="139" textAnchor="middle" fontSize="10" fontWeight="700" fill="#c026d3" className="mono">
            2 → 25
          </text>

          {/* Right 5x5 Reconstructed Output */}
          {outputGrid.map((row, r) =>
            row.map((val, c) => (
              <rect
                key={`out-${r}-${c}`}
                x={500 + c * 24}
                y={74 + r * 24}
                width="21"
                height="21"
                rx="3"
                fill="#c026d3"
                fillOpacity={0.08 + val * 0.85}
                stroke="var(--border-subtle)"
              />
            )),
          )}

          {/* Bottom MSE Banner (Figure 3 signature detail!) */}
          <rect
            x="170"
            y="246"
            width="300"
            height="36"
            rx="9"
            fill={isAnomalyAlert ? 'rgba(217,72,72,0.14)' : 'rgba(25,148,107,0.12)'}
            stroke={isAnomalyAlert ? '#d94848' : '#19946b'}
            strokeWidth="1.6"
          />
          <text
            x="320"
            y="269"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill={isAnomalyAlert ? '#d94848' : '#19946b'}
            className="mono"
          >
            Reconstruction MSE = {mse.toFixed(4)} {isAnomalyAlert ? '⚠ 異常！' : '✓ 重建良好'}
          </text>
        </svg>
      )}
    </SvgExportFrame>
  )
}
