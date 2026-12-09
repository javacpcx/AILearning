import { useMemo, useState } from 'react'
import { MathFormula } from '../components/MathFormula'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Pt {
  x: number
  y: number
}

interface CutLine {
  axis: 'x' | 'y'
  val: number
  x0: number
  x1: number
  y0: number
  y1: number
  depth: number
}

interface ITree {
  axis?: 'x' | 'y'
  split?: number
  left?: ITree
  right?: ITree
  size: number
  cuts: CutLine[]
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

const INIT_PTS: Pt[] = (() => {
  const rng = mulberry32(909)
  const randn = () => {
    const u = Math.max(1e-6, rng())
    const v = rng()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
  const pts: Pt[] = []
  // Dense normal cluster near (4.4, 5.2)
  for (let i = 0; i < 24; i++) {
    pts.push({
      x: Math.max(1.2, Math.min(8.8, 4.4 + randn() * 0.95)),
      y: Math.max(1.2, Math.min(8.8, 5.2 + randn() * 0.95)),
    })
  }
  // 4 clear anomalies
  pts.push({ x: 8.8, y: 8.4 })
  pts.push({ x: 8.6, y: 1.7 })
  pts.push({ x: 1.3, y: 8.6 })
  pts.push({ x: 1.5, y: 1.4 })
  return pts
})()

function cFactor(n: number): number {
  if (n <= 1) return 0
  if (n === 2) return 1
  return 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n
}

function buildITree(
  pts: Pt[],
  depth: number,
  maxDepth: number,
  bounds: { x0: number; x1: number; y0: number; y1: number },
  rng: () => number,
  cuts: CutLine[],
): ITree {
  if (pts.length <= 1 || depth >= maxDepth) {
    return { size: pts.length, cuts }
  }
  const axis: 'x' | 'y' = rng() < 0.5 ? 'x' : 'y'
  const vals = pts.map((p) => p[axis])
  const minV = Math.min(...vals)
  const maxV = Math.max(...vals)
  if (maxV - minV < 1e-5) return { size: pts.length, cuts }

  const split = minV + rng() * (maxV - minV)
  cuts.push({ axis, val: split, ...bounds, depth })

  const leftPts = pts.filter((p) => p[axis] < split)
  const rightPts = pts.filter((p) => p[axis] >= split)

  const leftBounds =
    axis === 'x' ? { ...bounds, x1: split } : { ...bounds, y1: split }
  const rightBounds =
    axis === 'x' ? { ...bounds, x0: split } : { ...bounds, y0: split }

  return {
    axis,
    split,
    size: pts.length,
    cuts,
    left: buildITree(leftPts, depth + 1, maxDepth, leftBounds, rng, cuts),
    right: buildITree(rightPts, depth + 1, maxDepth, rightBounds, rng, cuts),
  }
}

function pathLength(pt: Pt, node: ITree, depth = 0): number {
  if (!node.axis || node.split === undefined || !node.left || !node.right) {
    return depth + cFactor(node.size)
  }
  return pt[node.axis] < node.split
    ? pathLength(pt, node.left, depth + 1)
    : pathLength(pt, node.right, depth + 1)
}

const W = 600
const H = 355
const BOX = { x: 40, y: 24, w: 520, h: 304 }
const toX = (x: number) => BOX.x + (x / 10) * BOX.w
const toY = (y: number) => BOX.y + BOX.h - (y / 10) * BOX.h
const fromX = (sx: number) => ((sx - BOX.x) / BOX.w) * 10
const fromY = (sy: number) => ((BOX.y + BOX.h - sy) / BOX.h) * 10

export function IsolationForestLab() {
  const [pts, setPts] = useState<Pt[]>(INIT_PTS)
  const [viewMode, setViewMode] = useState<'heatmap' | 'singleTree'>('heatmap')
  const [treeIdx, setTreeIdx] = useState(0)
  const [threshold, setThreshold] = useState(0.58)
  const [selectedIdx, setSelectedIdx] = useState<number>(24) // First anomaly selected by default

  const NUM_TREES = 24

  const forest = useMemo(() => {
    const trees: ITree[] = []
    const maxDepth = Math.ceil(Math.log2(pts.length)) + 1
    for (let t = 0; t < NUM_TREES; t++) {
      const rng = mulberry32(4001 + t * 137)
      const cuts: CutLine[] = []
      trees.push(buildITree(pts, 0, maxDepth, { x0: 0, x1: 10, y0: 0, y1: 10 }, rng, cuts))
    }
    const cn = cFactor(pts.length)
    const evalPoint = (p: Pt) => {
      const avgH = trees.reduce((s, tr) => s + pathLength(p, tr, 0), 0) / trees.length
      const score = Math.pow(2, -avgH / (cn || 1))
      return { avgH, score }
    }
    const pointScores = pts.map(evalPoint)
    return { trees, cn, evalPoint, pointScores }
  }, [pts])

  // Anomaly heatmap field
  const heatCells = useMemo(() => {
    if (viewMode !== 'heatmap') return []
    const cols = 38
    const rows = 22
    const cw = BOX.w / cols
    const ch = BOX.h / rows
    const out: Array<{ x: number; y: number; w: number; h: number; fill: string }> = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = ((c + 0.5) / cols) * 10
        const py = 10 - ((r + 0.5) / rows) * 10
        const { score } = forest.evalPoint({ x: px, y: py })
        const isHigh = score >= threshold
        const intensity = Math.max(0, Math.min(1, (score - 0.35) / 0.45))
        out.push({
          x: BOX.x + c * cw,
          y: BOX.y + r * ch,
          w: cw + 0.7,
          h: ch + 0.7,
          fill: isHigh
            ? `rgba(217, 72, 72, ${(0.12 + intensity * 0.34).toFixed(3)})`
            : `rgba(43, 76, 140, ${(0.04 + (1 - intensity) * 0.16).toFixed(3)})`,
        })
      }
    }
    return out
  }, [forest, viewMode, threshold])

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    if (sx < BOX.x || sx > BOX.x + BOX.w || sy < BOX.y || sy > BOX.y + BOX.h) return

    // Check if clicking near an existing point to inspect it
    const hit = pts.findIndex((p) => Math.hypot(toX(p.x) - sx, toY(p.y) - sy) < 11)
    if (hit >= 0) {
      setSelectedIdx(hit)
      return
    }
    const x = Math.max(0.2, Math.min(9.8, fromX(sx)))
    const y = Math.max(0.2, Math.min(9.8, fromY(sy)))
    setPts((prev) => {
      setSelectedIdx(prev.length)
      return [...prev, { x, y }]
    })
  }

  const selScore = forest.pointScores[selectedIdx] ?? forest.pointScores[0]
  const anomalyCount = forest.pointScores.filter((s) => s.score >= threshold).length
  const activeTree = forest.trees[treeIdx] ?? forest.trees[0]

  return (
    <SvgExportFrame
      title="孤立森林（Isolation Forest）異常偵測模擬（點擊點檢視深度、點擊空白新增點）"
      subtitle="偏遠離群點只需極少隨機切刀即獨立成葉（路徑 E(h) 短 → 異常分數 s 逼近 1）；可切換檢視單棵隨機切割樹"
      filename={`4.3-isolation-forest-${viewMode}.svg`}
      onReset={() => {
        setPts(INIT_PTS)
        setViewMode('heatmap')
        setThreshold(0.58)
        setSelectedIdx(24)
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setViewMode('heatmap')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              viewMode === 'heatmap' ? 'bg-amber-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            森林異常熱度圖
          </button>
          <button
            type="button"
            onClick={() => setViewMode('singleTree')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              viewMode === 'singleTree' ? 'bg-amber-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            單樹隨機切刀視角
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          {viewMode === 'heatmap' ? (
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">異常判定門檻 Threshold（s ≥ 門檻標為紅色異常警報）</span>
                <strong className="text-rose-600 dark:text-rose-400">
                  門檻 = {threshold.toFixed(2)}（偵測到 {anomalyCount} 筆異常）
                </strong>
              </div>
              <input
                type="range"
                min={0.45}
                max={0.75}
                step={0.01}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full"
              />
            </label>
          ) : (
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between font-mono-code">
                <span className="text-[var(--text-secondary)]">檢視第 #{treeIdx + 1} 棵隨機孤立樹（越紅粗的線代表越淺層切刀）</span>
                <strong className="text-amber-600 dark:text-amber-400">
                  iTree #{treeIdx + 1} / {NUM_TREES}
                </strong>
              </div>
              <input
                type="range"
                min={0}
                max={NUM_TREES - 1}
                step={1}
                value={treeIdx}
                onChange={(e) => setTreeIdx(Number(e.target.value))}
                className="w-full"
              />
            </label>
          )}

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">選中點平均路徑 E(h)</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {selScore.avgH.toFixed(2)} 刀
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">異常分數 s(x, n)</div>
              <div className={`text-sm font-bold font-mono-code ${selScore.score >= threshold ? 'text-rose-600' : 'text-emerald-600'}`}>
                {selScore.score.toFixed(3)} {selScore.score >= threshold ? '⚠ 異常' : '✓ 正常'}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">基準平均深度 c(n)</div>
              <div className="text-sm font-bold font-mono-code text-[var(--text-primary)]">
                {forest.cn.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center katex-compact">
            <MathFormula
              latex={String.raw`s(\mathbf{x}^*, ${pts.length}) = 2^{-\frac{${selScore.avgH.toFixed(2)}}{${forest.cn.toFixed(2)}}} = ${selScore.score.toFixed(3)}`}
            />
          </div>
        </div>
      }
    >
      {(svgRef) => (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto cursor-crosshair select-none"
          onClick={handleCanvasClick}
        >
          {/* Heatmap Background */}
          {heatCells.map((c, i) => (
            <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} fill={c.fill} />
          ))}

          {/* Single iTree Random Axis-Aligned Split Cuts */}
          {viewMode === 'singleTree' &&
            activeTree.cuts.map((cut, idx) => {
              const shallow = cut.depth <= 1
              const stroke = shallow ? '#d94848' : cut.depth === 2 ? '#d97706' : '#64748b'
              const sw = shallow ? 2.2 : cut.depth === 2 ? 1.5 : 1.0
              const op = shallow ? 0.9 : cut.depth === 2 ? 0.65 : 0.35
              return cut.axis === 'x' ? (
                <line
                  key={idx}
                  x1={toX(cut.val)}
                  y1={toY(cut.y1)}
                  x2={toX(cut.val)}
                  y2={toY(cut.y0)}
                  stroke={stroke}
                  strokeWidth={sw}
                  strokeOpacity={op}
                />
              ) : (
                <line
                  key={idx}
                  x1={toX(cut.x0)}
                  y1={toY(cut.val)}
                  x2={toX(cut.x1)}
                  y2={toY(cut.val)}
                  stroke={stroke}
                  strokeWidth={sw}
                  strokeOpacity={op}
                />
              )
            })}

          <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} fill="none" stroke="currentColor" strokeOpacity="0.32" />

          {/* Sample Points */}
          {pts.map((p, i) => {
            const sc = forest.pointScores[i]
            const isAnomaly = sc.score >= threshold
            const isSelected = i === selectedIdx
            const sx = toX(p.x)
            const sy = toY(p.y)
            return (
              <g key={i}>
                {isSelected && (
                  <circle cx={sx} cy={sy} r="13" fill="rgba(245,158,11,0.2)" stroke="#f59e0b" strokeWidth="2.4" />
                )}
                {isAnomaly && (
                  <circle cx={sx} cy={sy} r="9" fill="none" stroke="#d94848" strokeWidth="1.6" strokeDasharray="3 2" />
                )}
                <circle
                  cx={sx}
                  cy={sy}
                  r={isAnomaly ? 5.6 : 4.6}
                  fill={isAnomaly ? '#d94848' : '#2b4c8c'}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              </g>
            )
          })}
        </svg>
      )}
    </SvgExportFrame>
  )
}
