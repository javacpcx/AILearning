import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface GraphNode {
  id: number
  label: string
  role: string
  x: number
  y: number
  initFeat: [number, number, number] // 3-channel feature in [0, 1]
}

const NODES: GraphNode[] = [
  { id: 0, label: 'A', role: '核心樞紐', x: 185, y: 155, initFeat: [0.92, 0.25, 0.18] },
  { id: 1, label: 'B', role: '社群節點', x: 78, y: 76, initFeat: [0.85, 0.78, 0.15] },
  { id: 2, label: 'C', role: '社群節點', x: 78, y: 238, initFeat: [0.18, 0.88, 0.28] },
  { id: 3, label: 'D', role: '橋接節點', x: 305, y: 155, initFeat: [0.45, 0.42, 0.82] },
  { id: 4, label: 'E', role: '右側群落', x: 398, y: 82, initFeat: [0.12, 0.24, 0.94] },
  { id: 5, label: 'F', role: '右側群落', x: 398, y: 232, initFeat: [0.22, 0.18, 0.88] },
]

const EDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 2],
  [0, 3],
  [3, 4],
  [3, 5],
  [4, 5],
]

const MAX_HOPS = 6

const FEAT_COLORS = ['#e11d48', '#3b5bdb', '#10b981']
const FEAT_NAMES = ['特徵1 (活躍)', '特徵2 (互動)', '特徵3 (風險)']

function buildNeighbors(n: number): number[][] {
  const adj: number[][] = Array.from({ length: n }, (_, i) => [i]) // include self-loop
  for (const [u, v] of EDGES) {
    adj[u].push(v)
    adj[v].push(u)
  }
  return adj
}

const NEIGHBORS = buildNeighbors(NODES.length)

function dot3(a: readonly number[], b: readonly number[]) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

export function GnnLab() {
  const [mode, setMode] = useState<'gcn' | 'gat'>('gcn')
  const [hops, setHops] = useState<number>(1)
  const [focusId, setFocusId] = useState<number>(0)
  const [attnSharpness, setAttnSharpness] = useState<number>(3.0)
  const [running, setRunning] = useState(false)

  const isRunning = running && hops < MAX_HOPS

  const stepForward = useCallback(() => {
    setHops((h) => (h < MAX_HOPS ? h + 1 : h))
  }, [])

  useEffect(() => {
    if (!isRunning) return
    const timer = window.setInterval(stepForward, 800)
    return () => window.clearInterval(timer)
  }, [isRunning, stepForward])

  // Simulate k message-passing hops
  const sim = useMemo(() => {
    let feats: Array<[number, number, number]> = NODES.map((n) => [...n.initFeat])
    // Store weights of the most recent hop (for focus node display)
    let lastWeights: number[][] = NODES.map((_, i) =>
      NEIGHBORS[i].map((j) => (i === j ? 1 : 0)),
    )

    for (let k = 0; k < hops; k++) {
      const nextFeats: Array<[number, number, number]> = []
      const stepWeights: number[][] = []

      for (let i = 0; i < NODES.length; i++) {
        const nbrs = NEIGHBORS[i]
        let weights: number[]
        if (mode === 'gcn') {
          const degI = nbrs.length
          const raw = nbrs.map((j) => 1 / Math.sqrt(degI * NEIGHBORS[j].length))
          const sumW = raw.reduce((a, b) => a + b, 0)
          weights = raw.map((w) => w / sumW)
        } else {
          // GAT: similarity-driven attention softmax
          const scores = nbrs.map((j) => attnSharpness * dot3(feats[i], feats[j]))
          const maxS = Math.max(...scores)
          const exps = scores.map((s) => Math.exp(s - maxS))
          const sumE = exps.reduce((a, b) => a + b, 0)
          weights = exps.map((e) => e / sumE)
        }
        stepWeights.push(weights)

        const agg: [number, number, number] = [0, 0, 0]
        nbrs.forEach((j, idx) => {
          agg[0] += weights[idx] * feats[j][0]
          agg[1] += weights[idx] * feats[j][1]
          agg[2] += weights[idx] * feats[j][2]
        })
        nextFeats.push(agg)
      }
      feats = nextFeats
      lastWeights = stepWeights
    }

    // Measure feature diversity (mean pairwise L2 distance across nodes) to detect Over-smoothing
    let distSum = 0
    let pairs = 0
    for (let i = 0; i < feats.length; i++) {
      for (let j = i + 1; j < feats.length; j++) {
        const d = Math.hypot(
          feats[i][0] - feats[j][0],
          feats[i][1] - feats[j][1],
          feats[i][2] - feats[j][2],
        )
        distSum += d
        pairs++
      }
    }
    const diversity = distSum / Math.max(1, pairs)
    return { feats, lastWeights, diversity }
  }, [mode, hops, attnSharpness])

  const focusNbrs = NEIGHBORS[focusId]
  const focusWeights = sim.lastWeights[focusId]
  const overSmoothed = hops >= 4 && sim.diversity < 0.24

  return (
    <SvgExportFrame
      title={`圖神經網路（${mode === 'gcn' ? 'GCN 圖卷積' : 'GAT 圖注意力'}）訊息傳遞模擬器`}
      subtitle="點擊圖上任一節點作為目標，增加訊息傳遞層數 k，觀察鄰居特徵聚合與深層「過度平滑（Over-smoothing）」現象"
      filename={`9.3-gnn-${mode}.svg`}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('gcn')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              mode === 'gcn' ? 'bg-teal-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            GCN 度數平均
          </button>
          <button
            type="button"
            onClick={() => setMode('gat')}
            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              mode === 'gat' ? 'bg-teal-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            GAT 動態注意力
          </button>
        </div>
      }
      onReset={() => {
        setRunning(false)
        setHops(1)
        setFocusId(0)
        setAttnSharpness(3.0)
      }}
      footer={
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (hops >= MAX_HOPS) setHops(0)
                setRunning((r) => !r)
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold cursor-pointer"
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isRunning ? '暫停傳遞' : hops >= MAX_HOPS ? '重頭播放' : '播放多層傳遞'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false)
                stepForward()
              }}
              disabled={hops >= MAX_HOPS}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-semibold disabled:opacity-40 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              傳遞 +1 層
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false)
                setHops(0)
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              原始特徵 (k=0)
            </button>
            <span className="ml-auto font-mono-code text-[var(--text-secondary)]">
              節點特徵多樣性 MAD:{' '}
              <strong className={overSmoothed ? 'text-amber-600' : 'text-teal-600'}>
                {sim.diversity.toFixed(3)}
              </strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span>訊息傳遞層數 k（Hops）</span>
                <strong>k = {hops} 層</strong>
              </div>
              <input
                type="range"
                min={0}
                max={MAX_HOPS}
                step={1}
                value={hops}
                onChange={(e) => {
                  setRunning(false)
                  setHops(Number(e.target.value))
                }}
                className="w-full"
              />
            </label>
            {mode === 'gat' ? (
              <label className="space-y-1">
                <div className="flex justify-between font-mono-code">
                  <span>GAT 注意力銳利度 β</span>
                  <strong>β = {attnSharpness.toFixed(1)}</strong>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={6}
                  step={0.2}
                  value={attnSharpness}
                  onChange={(e) => setAttnSharpness(Number(e.target.value))}
                  className="w-full"
                />
              </label>
            ) : (
              <div className="flex items-center text-[var(--text-secondary)] bg-[var(--bg-surface-alt)] rounded-lg px-3 py-1.5">
                GCN 權重僅由節點度數 <span className="font-mono-code mx-1">1/√(dᵢdⱼ)</span> 決定，與特徵內容無關。
              </div>
            )}
          </div>

          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
            <MathFormula
              latex={
                mode === 'gcn'
                  ? String.raw`h_{${NODES[focusId].label}}^{(${hops})} = \sum_{j \in \tilde{\mathcal{N}}(${NODES[focusId].label})} \tilde{w}_{ij}\,h_j^{(${Math.max(0, hops - 1)})} = [${sim.feats[focusId].map((v) => v.toFixed(2)).join(',\\; ')}]`
                  : String.raw`h_{${NODES[focusId].label}}^{(${hops})} = \sum_{j \in \tilde{\mathcal{N}}(${NODES[focusId].label})} \alpha_{ij}\,h_j^{(${Math.max(0, hops - 1)})} = [${sim.feats[focusId].map((v) => v.toFixed(2)).join(',\\; ')}]`
              }
            />
          </div>

          {overSmoothed && (
            <p className="text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2">
              <strong>⚠️ 過度平滑警告（Over-smoothing）：</strong>層數過深（k = {hops}）後，全圖所有節點的特徵條高度趨近一致（多樣性降至 {sim.diversity.toFixed(2)}），模型難以區分不同社群！這正是實務上 GNN 通常只疊 2–3 層（或搭配殘差連接）的根本原因。
            </p>
          )}
        </div>
      }
    >
      {(svgRef) => (
        <svg ref={svgRef} viewBox="0 0 640 325" className="w-full h-auto select-none">
          {/* LEFT: Graph Canvas */}
          <rect
            x="16"
            y="14"
            width="430"
            height="294"
            rx="14"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x="32" y="34" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            社群／分子拓撲圖（點擊節點聚焦聚合權重）
          </text>

          {/* Graph Edges */}
          {EDGES.map(([u, v]) => {
            const nu = NODES[u]
            const nv = NODES[v]
            const touchesFocus = u === focusId || v === focusId
            const other = u === focusId ? v : u
            const wIdx = focusNbrs.indexOf(other)
            const weight = touchesFocus && wIdx >= 0 ? focusWeights[wIdx] : 0
            const mx = (nu.x + nv.x) / 2
            const my = (nu.y + nv.y) / 2

            return (
              <g key={`${u}-${v}`}>
                <line
                  x1={nu.x}
                  y1={nu.y}
                  x2={nv.x}
                  y2={nv.y}
                  stroke={touchesFocus ? '#0d9488' : '#94a3b8'}
                  strokeWidth={touchesFocus ? 1.8 + weight * 8 : 1.6}
                  strokeOpacity={touchesFocus ? 0.9 : 0.4}
                />
                {touchesFocus && hops > 0 && (
                  <g>
                    <rect
                      x={mx - 18}
                      y={my - 10}
                      width="36"
                      height="17"
                      rx="5"
                      fill="var(--bg-surface)"
                      stroke="#0d9488"
                      strokeWidth="1.2"
                    />
                    <text
                      x={mx}
                      y={my + 2}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="800"
                      fontFamily="JetBrains Mono, monospace"
                      fill="#0f766e"
                    >
                      {weight.toFixed(2)}
                    </text>
                  </g>
                )}
              </g>
            )
          })}

          {/* Graph Nodes with Live 3-Channel Feature Mini Bars */}
          {NODES.map((n) => {
            const isFocus = n.id === focusId
            const isNbr = focusNbrs.includes(n.id)
            const f = sim.feats[n.id]

            return (
              <g
                key={n.id}
                className="cursor-pointer"
                onClick={() => setFocusId(n.id)}
              >
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={isFocus ? 28 : 24}
                  fill="var(--bg-surface)"
                  stroke={isFocus ? '#0d9488' : isNbr ? '#0284c7' : '#94a3b8'}
                  strokeWidth={isFocus ? 3 : isNbr ? 2 : 1.4}
                />
                <text
                  x={n.x}
                  y={n.y - 6}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="800"
                  fill={isFocus ? '#0f766e' : 'var(--text-primary)'}
                >
                  {n.label}
                </text>
                {/* 3 mini feature bars inside node */}
                {f.map((val, c) => {
                  const bh = Math.max(2, val * 18)
                  return (
                    <rect
                      key={c}
                      x={n.x - 12 + c * 9}
                      y={n.y + 18 - bh}
                      width="6.5"
                      height={bh}
                      rx="1.5"
                      fill={FEAT_COLORS[c]}
                    />
                  )
                })}
                <text
                  x={n.x}
                  y={n.y + 39}
                  textAnchor="middle"
                  fontSize="8.5"
                  fill="var(--text-secondary)"
                >
                  {n.role}
                </text>
              </g>
            )
          })}

          {/* Legend inside canvas */}
          <g transform="translate(28, 286)">
            {FEAT_NAMES.map((name, i) => (
              <g key={name} transform={`translate(${i * 124}, 0)`}>
                <rect x="0" y="0" width="9" height="9" rx="2" fill={FEAT_COLORS[i]} />
                <text x="13" y="8.5" fontSize="9" fill="var(--text-secondary)">
                  {name}
                </text>
              </g>
            ))}
          </g>

          {/* RIGHT: Focused Node Aggregation Inspector */}
          <rect
            x="458"
            y="14"
            width="166"
            height="294"
            rx="14"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x="541" y="36" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e">
            聚焦節點 {NODES[focusId].label} 聚合明細
          </text>
          <text x="541" y="52" textAnchor="middle" fontSize="9" fill="var(--text-secondary)">
            {hops === 0 ? 'k = 0 原始輸入特徵' : `第 ${hops} 層輸入權重 (${mode.toUpperCase()})`}
          </text>

          {/* Neighbor weights list */}
          {focusNbrs.map((nbrId, idx) => {
            const w = focusWeights[idx]
            const y = 66 + idx * 32
            return (
              <g key={nbrId}>
                <text x="470" y={y + 13} fontSize="10" fontWeight="700" fill="var(--text-primary)">
                  {nbrId === focusId ? `${NODES[nbrId].label} (自身)` : `鄰居 ${NODES[nbrId].label}`}
                </text>
                <text
                  x="612"
                  y={y + 13}
                  textAnchor="end"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill="#0f766e"
                >
                  {(w * 100).toFixed(0)}%
                </text>
                <rect x="470" y={y + 18} width="142" height="7" rx="3.5" fill="var(--bg-surface-alt)" />
                <rect x="470" y={y + 18} width={Math.max(4, w * 142)} height="7" rx="3.5" fill="#0d9488" />
              </g>
            )
          })}

          {/* Focused Node 3-channel readout */}
          <line x1="470" y1="208" x2="612" y2="208" stroke="var(--border-subtle)" />
          <text x="541" y="224" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-primary)">
            節點 {NODES[focusId].label} 當前向量 h⁽{hops}⁾
          </text>
          {sim.feats[focusId].map((val, c) => (
            <g key={c} transform={`translate(470, ${234 + c * 22})`}>
              <text x="0" y="10" fontSize="8.5" fill="var(--text-secondary)">
                d{c + 1}
              </text>
              <rect x="20" y="2" width="84" height="10" rx="3" fill="var(--bg-surface-alt)" />
              <rect x="20" y="2" width={val * 84} height="10" rx="3" fill={FEAT_COLORS[c]} />
              <text x="142" y="10" textAnchor="end" fontSize="9" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="var(--text-primary)">
                {val.toFixed(2)}
              </text>
            </g>
          ))}
        </svg>
      )}
    </SvgExportFrame>
  )
}
