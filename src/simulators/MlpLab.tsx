import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

type MlpDataset = 'xor' | 'circle'

interface Sample {
  x1: number
  x2: number
  y: 0 | 1
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const DATASETS: Record<MlpDataset, Sample[]> = {
  xor: [
    { x1: -1.3, x2: 1.3, y: 0 }, { x1: -0.9, x2: 0.9, y: 0 }, { x1: -1.5, x2: 0.6, y: 0 }, { x1: -0.6, x2: 1.5, y: 0 },
    { x1: 1.3, x2: -1.3, y: 0 }, { x1: 0.9, x2: -0.9, y: 0 }, { x1: 1.5, x2: -0.6, y: 0 }, { x1: 0.6, x2: -1.5, y: 0 },
    { x1: 1.3, x2: 1.3, y: 1 }, { x1: 0.9, x2: 0.9, y: 1 }, { x1: 1.5, x2: 0.6, y: 1 }, { x1: 0.6, x2: 1.5, y: 1 },
    { x1: -1.3, x2: -1.3, y: 1 }, { x1: -0.9, x2: -0.9, y: 1 }, { x1: -1.5, x2: -0.6, y: 1 }, { x1: -0.6, x2: -1.5, y: 1 },
  ],
  circle: [
    // Inner class 1
    { x1: 0.0, x2: 0.0, y: 1 }, { x1: 0.45, x2: 0.35, y: 1 }, { x1: -0.45, x2: 0.35, y: 1 },
    { x1: 0.4, x2: -0.4, y: 1 }, { x1: -0.4, x2: -0.4, y: 1 }, { x1: 0.0, x2: 0.6, y: 1 },
    { x1: 0.6, x2: 0.0, y: 1 }, { x1: -0.6, x2: 0.0, y: 1 },
    // Outer ring class 0
    { x1: 1.55, x2: 0.1, y: 0 }, { x1: -1.55, x2: -0.1, y: 0 }, { x1: 0.1, x2: 1.55, y: 0 }, { x1: -0.1, x2: -1.55, y: 0 },
    { x1: 1.15, x2: 1.1, y: 0 }, { x1: -1.15, x2: 1.1, y: 0 }, { x1: 1.15, x2: -1.1, y: 0 }, { x1: -1.15, x2: -1.1, y: 0 },
  ],
}

interface MlpNet {
  hiddenSize: number
  w1: number[][] // [hidden][2]
  b1: number[]
  w2: number[] // [hidden]
  b2: number
  epoch: number
  loss: number
}

const sigmoid = (z: number) => 1 / (1 + Math.exp(-Math.max(-25, Math.min(25, z))))

function forward(net: MlpNet, x1: number, x2: number) {
  const h = net.w1.map((row, j) => Math.tanh(row[0] * x1 + row[1] * x2 + net.b1[j]))
  let zOut = net.b2
  for (let j = 0; j < net.hiddenSize; j++) zOut += net.w2[j] * h[j]
  const yHat = sigmoid(zOut)
  return { h, yHat }
}

function calcLoss(net: MlpNet, data: Sample[]) {
  return (
    -data.reduce((s, d) => {
      const p = Math.max(1e-6, Math.min(1 - 1e-6, forward(net, d.x1, d.x2).yHat))
      return s + (d.y * Math.log(p) + (1 - d.y) * Math.log(1 - p))
    }, 0) / data.length
  )
}

function initNet(hiddenSize: number, seed: number, data: Sample[]): MlpNet {
  const rng = mulberry32(seed * 419 + hiddenSize * 37)
  const w1 = Array.from({ length: hiddenSize }, () => [(rng() - 0.5) * 2.2, (rng() - 0.5) * 2.2])
  const b1 = Array.from({ length: hiddenSize }, () => (rng() - 0.5) * 0.6)
  const w2 = Array.from({ length: hiddenSize }, () => (rng() - 0.5) * 2.0)
  const b2 = (rng() - 0.5) * 0.4
  const net: MlpNet = { hiddenSize, w1, b1, w2, b2, epoch: 0, loss: 0 }
  net.loss = calcLoss(net, data)
  return net
}

function trainEpochs(prev: MlpNet, data: Sample[], epochs: number, lr: number): MlpNet {
  const H = prev.hiddenSize
  const w1 = prev.w1.map((r) => [...r])
  const b1 = [...prev.b1]
  const w2 = [...prev.w2]
  let b2 = prev.b2

  for (let e = 0; e < epochs; e++) {
    const gw1 = Array.from({ length: H }, () => [0, 0])
    const gb1 = new Array<number>(H).fill(0)
    const gw2 = new Array<number>(H).fill(0)
    let gb2 = 0

    for (const d of data) {
      const h = w1.map((r, j) => Math.tanh(r[0] * d.x1 + r[1] * d.x2 + b1[j]))
      let z = b2
      for (let j = 0; j < H; j++) z += w2[j] * h[j]
      const yHat = sigmoid(z)
      const dzOut = yHat - d.y // BCE + Sigmoid exact gradient!

      gb2 += dzOut
      for (let j = 0; j < H; j++) {
        gw2[j] += dzOut * h[j]
        const dh = dzOut * w2[j] * (1 - h[j] * h[j])
        gw1[j][0] += dh * d.x1
        gw1[j][1] += dh * d.x2
        gb1[j] += dh
      }
    }

    const invN = lr / data.length
    b2 -= invN * gb2
    for (let j = 0; j < H; j++) {
      w2[j] -= invN * gw2[j]
      w1[j][0] -= invN * gw1[j][0]
      w1[j][1] -= invN * gw1[j][1]
      b1[j] -= invN * gb1[j]
    }
  }

  const next: MlpNet = { hiddenSize: H, w1, b1, w2, b2, epoch: prev.epoch + epochs, loss: 0 }
  next.loss = calcLoss(next, data)
  return next
}

const W = 640
const H = 355
const PLOT = { x: 356, y: 28, w: 262, h: 286 }
const toPxX = (x: number) => PLOT.x + ((x + 2.1) / 4.2) * PLOT.w
const toPxY = (y: number) => PLOT.y + PLOT.h - ((y + 2.1) / 4.2) * PLOT.h

export function MlpLab() {
  const [ds, setDs] = useState<MlpDataset>('xor')
  const [hiddenSize, setHiddenSize] = useState(4)
  const [seed, setSeed] = useState(11)
  const [running, setRunning] = useState(false)
  const [net, setNet] = useState<MlpNet>(() => initNet(4, 11, DATASETS.xor))

  const data = DATASETS[ds]

  const reset = (nextDs = ds, nextH = hiddenSize, nextSeed = seed) => {
    setRunning(false)
    setDs(nextDs)
    setHiddenSize(nextH)
    setSeed(nextSeed)
    setNet(initNet(nextH, nextSeed, DATASETS[nextDs]))
  }

  const stepTrain = useCallback(() => {
    setNet((prev) => (prev.epoch >= 320 ? prev : trainEpochs(prev, data, 8, 0.45)))
  }, [data])

  const isRunning = running && net.epoch < 320 && net.loss > 0.025

  useEffect(() => {
    if (!isRunning) return
    const timer = window.setInterval(stepTrain, 80)
    return () => window.clearInterval(timer)
  }, [isRunning, stepTrain])

  const accuracy = useMemo(() => {
    const ok = data.filter((d) => (forward(net, d.x1, d.x2).yHat >= 0.5 ? 1 : 0) === d.y).length
    return ok / data.length
  }, [net, data])

  // Decision surface heatmap
  const fieldCells = useMemo(() => {
    const cols = 30
    const rows = 30
    const cw = PLOT.w / cols
    const ch = PLOT.h / rows
    const out: Array<{ x: number; y: number; w: number; h: number; fill: string }> = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x1 = -2.1 + ((c + 0.5) / cols) * 4.2
        const x2 = 2.1 - ((r + 0.5) / rows) * 4.2
        const p = forward(net, x1, x2).yHat
        const dist = Math.abs(p - 0.5)
        const fill =
          dist < 0.045
            ? 'rgba(15,23,42,0.82)'
            : p >= 0.5
              ? `rgba(43,76,140,${(0.08 + dist * 0.48).toFixed(3)})`
              : `rgba(217,72,72,${(0.08 + dist * 0.48).toFixed(3)})`
        out.push({ x: PLOT.x + c * cw, y: PLOT.y + r * ch, w: cw + 0.6, h: ch + 0.6, fill })
      }
    }
    return out
  }, [net])

  // Live probe activation for network node display (sample [1.0, 1.0])
  const probeAct = useMemo(() => forward(net, 1.0, 1.0), [net])

  // Node coordinates on left half (0..330)
  const inputPos = [
    { x: 52, y: 122, label: 'x₁', val: '1.0' },
    { x: 52, y: 236, label: 'x₂', val: '1.0' },
  ]
  const hiddenPos = Array.from({ length: hiddenSize }, (_, j) => {
    const span = 228
    const y = hiddenSize === 1 ? 179 : 65 + (j * span) / (hiddenSize - 1)
    return { x: 184, y, val: probeAct.h[j] ?? 0 }
  })
  const outPos = { x: 300, y: 179, val: probeAct.yHat }

  return (
    <SvgExportFrame
      title="多層感知器（MLP / ANN）即時反向傳播訓練模擬（解開 XOR 與同心圓！）"
      subtitle="左側連線粗細與紅綠顏色即時反映權重正負大小；右側呈現隱藏層彎折出的非線性分類面"
      filename={`5.1-mlp-${ds}-h${hiddenSize}.svg`}
      onReset={() => reset(ds, hiddenSize, seed + 1)}
      headerActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (net.epoch >= 320 || net.loss <= 0.025) {
                setNet(initNet(hiddenSize, seed + 1, data))
                setSeed((s) => s + 1)
                setRunning(true)
              } else {
                setRunning((r) => !r)
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-violet-600 text-white hover:bg-violet-700 cursor-pointer"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? '暫停訓練' : '開始訓練'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false)
              stepTrain()
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-violet-500 cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            +8 Epochs
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[var(--text-secondary)] font-medium">非線性任務：</span>
              {(
                [
                  ['xor', 'XOR 四象限（單層感知器失敗題）'],
                  ['circle', '同心圓環'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => reset(k, hiddenSize, seed)}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                    ds === k ? 'bg-violet-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 font-mono-code">
              <span className="text-[var(--text-secondary)]">隱藏神經元數:</span>
              <input
                type="range"
                min={2}
                max={6}
                step={1}
                value={hiddenSize}
                onChange={(e) => reset(ds, Number(e.target.value), seed)}
              />
              <strong className="text-violet-600 dark:text-violet-400">{hiddenSize} 個</strong>
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">訓練輪數 Epochs</div>
              <div className="text-sm font-bold font-mono-code text-violet-600 dark:text-violet-400">
                {net.epoch}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">二元交叉熵 Loss</div>
              <div className="text-sm font-bold font-mono-code text-rose-600 dark:text-rose-400">
                {net.loss.toFixed(4)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">分類準確率</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {(accuracy * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto select-none">
          <text x="20" y="18" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            前饋神經網路拓樸（綠=正權重 / 紅=負權重）
          </text>
          <text x={PLOT.x} y="18" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            2D 非線性決策邊界（即時學習）
          </text>

          {/* Input -> Hidden edges */}
          {inputPos.map((inp, i) =>
            hiddenPos.map((hid, j) => {
              const w = net.w1[j]?.[i] ?? 0
              const sw = Math.min(4.5, 0.7 + Math.abs(w) * 0.9)
              return (
                <line
                  key={`e1-${i}-${j}`}
                  x1={inp.x}
                  y1={inp.y}
                  x2={hid.x}
                  y2={hid.y}
                  stroke={w >= 0 ? '#19946b' : '#d94848'}
                  strokeOpacity={Math.min(0.92, 0.25 + Math.abs(w) * 0.22)}
                  strokeWidth={sw}
                />
              )
            }),
          )}

          {/* Hidden -> Output edges */}
          {hiddenPos.map((hid, j) => {
            const w = net.w2[j] ?? 0
            const sw = Math.min(4.8, 0.8 + Math.abs(w) * 0.85)
            return (
              <line
                key={`e2-${j}`}
                x1={hid.x}
                y1={hid.y}
                x2={outPos.x}
                y2={outPos.y}
                stroke={w >= 0 ? '#19946b' : '#d94848'}
                strokeOpacity={Math.min(0.95, 0.25 + Math.abs(w) * 0.22)}
                strokeWidth={sw}
              />
            )
          })}

          {/* Input Nodes */}
          {inputPos.map((inp, i) => (
            <g key={`in-${i}`}>
              <circle cx={inp.x} cy={inp.y} r="18" fill="#3b5bdb" stroke="#fff" strokeWidth="2" />
              <text x={inp.x} y={inp.y + 4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">
                {inp.label}
              </text>
            </g>
          ))}
          <text x="52" y="330" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text-secondary)">
            Input (2)
          </text>

          {/* Hidden Nodes with live activation values */}
          {hiddenPos.map((hid, j) => (
            <g key={`h-${j}`}>
              <circle cx={hid.x} cy={hid.y} r="16" fill="var(--bg-surface)" stroke="#7c3aed" strokeWidth="2.2" />
              <text x={hid.x} y={hid.y + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-primary)" className="mono">
                {hid.val.toFixed(1)}
              </text>
            </g>
          ))}
          <text x="184" y="330" textAnchor="middle" fontSize="10" fontWeight="600" fill="#7c3aed">
            Hidden tanh ({hiddenSize})
          </text>

          {/* Output Node */}
          <circle cx={outPos.x} cy={outPos.y} r="20" fill="#19946b" stroke="#fff" strokeWidth="2.2" />
          <text x={outPos.x} y={outPos.y + 4} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff" className="mono">
            ŷ={outPos.val.toFixed(2)}
          </text>
          <text x="300" y="330" textAnchor="middle" fontSize="10" fontWeight="600" fill="#19946b">
            Sigmoid
          </text>

          {/* Divider */}
          <line x1="340" y1="22" x2="340" y2="338" stroke="var(--border-subtle)" strokeDasharray="4 4" />

          {/* Right Panel: 2D Non-linear Decision Surface */}
          {fieldCells.map((c, i) => (
            <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} fill={c.fill} />
          ))}
          <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} fill="none" stroke="currentColor" strokeOpacity="0.32" />

          {data.map((d, i) =>
            d.y === 0 ? (
              <circle key={i} cx={toPxX(d.x1)} cy={toPxY(d.x2)} r="5" fill="#d94848" stroke="#fff" strokeWidth="1.5" />
            ) : (
              <polygon
                key={i}
                points={`${toPxX(d.x1)},${toPxY(d.x2) - 5.8} ${toPxX(d.x1) - 5.2},${toPxY(d.x2) + 4.8} ${toPxX(d.x1) + 5.2},${toPxY(d.x2) + 4.8}`}
                fill="#2b4c8c"
                stroke="#fff"
                strokeWidth="1.4"
              />
            ),
          )}
        </svg>
      )}
    </SvgExportFrame>
  )
}
