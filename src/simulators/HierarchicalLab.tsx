import { useCallback, useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

type Linkage = 'average' | 'single' | 'complete'

interface Pt {
  id: number
  x: number
  y: number
}

const COLORS = ['#0284c7', '#d97706', '#19946b', '#d94848', '#7c3aed', '#db2777', '#0f766e', '#64748b']

// 14 well-spaced points forming 3 macro clusters + sub-clusters
const PTS: Pt[] = [
  // Cluster A (top-left)
  { id: 0, x: 1.5, y: 7.8 },
  { id: 1, x: 2.2, y: 8.4 },
  { id: 2, x: 2.7, y: 7.3 },
  { id: 3, x: 1.9, y: 6.5 },
  { id: 4, x: 3.3, y: 6.7 },
  // Cluster B (top-right)
  { id: 5, x: 7.1, y: 8.2 },
  { id: 6, x: 7.9, y: 8.6 },
  { id: 7, x: 8.4, y: 7.5 },
  { id: 8, x: 7.4, y: 7.0 },
  // Cluster C (bottom)
  { id: 9, x: 4.1, y: 2.6 },
  { id: 10, x: 4.8, y: 1.9 },
  { id: 11, x: 5.5, y: 2.8 },
  { id: 12, x: 6.4, y: 2.2 },
  { id: 13, x: 5.9, y: 1.4 },
]

interface DendroNode {
  id: number
  members: number[]
  height: number
  left?: DendroNode
  right?: DendroNode
  leafOrder?: number
  xPos: number
}

function distPt(a: Pt, b: Pt) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function clusterDist(a: number[], b: number[], linkage: Linkage): number {
  let best = linkage === 'single' ? Infinity : linkage === 'complete' ? -Infinity : 0
  let count = 0
  for (const ia of a) {
    for (const ib of b) {
      const d = distPt(PTS[ia], PTS[ib])
      if (linkage === 'single') {
        if (d < best) best = d
      } else if (linkage === 'complete') {
        if (d > best) best = d
      } else {
        best += d
        count++
      }
    }
  }
  return linkage === 'average' ? best / (count || 1) : best
}

function buildDendrogram(linkage: Linkage): { root: DendroNode; maxHeight: number; leaves: DendroNode[] } {
  let nextId = PTS.length
  const active: DendroNode[] = PTS.map((p) => ({
    id: p.id,
    members: [p.id],
    height: 0,
    xPos: 0,
  }))

  while (active.length > 1) {
    let bi = 0
    let bj = 1
    let bestD = Infinity
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const d = clusterDist(active[i].members, active[j].members, linkage)
        if (d < bestD) {
          bestD = d
          bi = i
          bj = j
        }
      }
    }
    const left = active[bi]
    const right = active[bj]
    const merged: DendroNode = {
      id: nextId++,
      members: [...left.members, ...right.members],
      height: bestD,
      left,
      right,
      xPos: 0,
    }
    active.splice(bj, 1)
    active.splice(bi, 1)
    active.push(merged)
  }

  const root = active[0]
  const leaves: DendroNode[] = []
  function assignPositions(n: DendroNode): number {
    if (!n.left || !n.right) {
      n.leafOrder = leaves.length
      n.xPos = leaves.length
      leaves.push(n)
      return n.xPos
    }
    const lx = assignPositions(n.left)
    const rx = assignPositions(n.right)
    n.xPos = (lx + rx) / 2
    return n.xPos
  }
  assignPositions(root)

  return { root, maxHeight: root.height, leaves }
}

function cutDendrogram(root: DendroNode, cutHeight: number): DendroNode[] {
  const clusters: DendroNode[] = []
  function dfs(n: DendroNode) {
    if (n.height <= cutHeight || !n.left || !n.right) {
      clusters.push(n)
    } else {
      dfs(n.left)
      dfs(n.right)
    }
  }
  dfs(root)
  return clusters
}

const W = 640
const H = 355
const PLOT = { x: 24, y: 28, w: 266, h: 294 }
const DEND = { x: 326, y: 34, w: 292, h: 274 }

const toPxX = (x: number) => PLOT.x + (x / 10) * PLOT.w
const toPxY = (y: number) => PLOT.y + PLOT.h - (y / 10) * PLOT.h

export function HierarchicalLab() {
  const [linkage, setLinkage] = useState<Linkage>('average')
  const [cutRatio, setCutRatio] = useState(0.42) // fraction of maxHeight

  const dendro = useMemo(() => buildDendrogram(linkage), [linkage])
  const cutHeight = cutRatio * dendro.maxHeight

  const clusters = useMemo(() => cutDendrogram(dendro.root, cutHeight), [dendro, cutHeight])

  // Map each point id -> cluster index & color
  const pointCluster = useMemo(() => {
    const map = new Map<number, number>()
    clusters.forEach((cl, ci) => {
      for (const m of cl.members) map.set(m, ci)
    })
    return map
  }, [clusters])

  const toDendX = (xPos: number) => DEND.x + (xPos / (PTS.length - 1)) * DEND.w
  const toDendY = useCallback(
    (h: number) => DEND.y + DEND.h - (h / (dendro.maxHeight * 1.06)) * DEND.h,
    [dendro.maxHeight],
  )

  // Collect all U-connectors for SVG rendering
  const branches = useMemo(() => {
    const out: Array<{
      id: number
      lx: number
      ly: number
      rx: number
      ry: number
      y: number
      color: string
    }> = []
    function walk(n: DendroNode) {
      if (!n.left || !n.right) return
      walk(n.left)
      walk(n.right)
      const belowCut = n.height <= cutHeight
      const ci = pointCluster.get(n.members[0]) ?? 0
      out.push({
        id: n.id,
        lx: toDendX(n.left.xPos),
        ly: toDendY(n.left.height),
        rx: toDendX(n.right.xPos),
        ry: toDendY(n.right.height),
        y: toDendY(n.height),
        color: belowCut ? COLORS[ci % COLORS.length] : '#94a3b8',
      })
    }
    walk(dendro.root)
    return out
  }, [dendro, cutHeight, pointCluster, toDendY])

  const handleDendClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    if (sx < DEND.x - 10) return
    const ratio = ((DEND.y + DEND.h - sy) / DEND.h) * 1.06
    setCutRatio(Math.max(0.05, Math.min(1.02, ratio)))
  }

  return (
    <SvgExportFrame
      title="階層式分群（Agglomerative）與樹狀圖（Dendrogram）動態水平切割"
      subtitle="拖曳下方切割高度滑桿（或直接點擊右側樹狀圖任意高度），左右兩圖同步重新分群上色！"
      filename={`3.2-hierarchical-${linkage}-k${clusters.length}.svg`}
      onReset={() => {
        setLinkage('average')
        setCutRatio(0.42)
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          {(
            [
              ['single', 'Single 最短'],
              ['average', 'Average 平均'],
              ['complete', 'Complete 最遠'],
            ] as const
          ).map(([l, lbl]) => (
            <button
              key={l}
              type="button"
              onClick={() => setLinkage(l)}
              className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                linkage === l ? 'bg-sky-600 text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      }
      footer={
        <div className="space-y-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span className="text-[var(--text-secondary)]">樹狀圖水平切割高度 h_cut（越高群越少、越低群越細）</span>
              <strong className="text-rose-600 dark:text-rose-400">
                h = {cutHeight.toFixed(2)} → 切出 {clusters.length} 個群集
              </strong>
            </div>
            <input
              type="range"
              min={0.05}
              max={1.02}
              step={0.01}
              value={cutRatio}
              onChange={(e) => setCutRatio(Number(e.target.value))}
              className="w-full"
            />
          </label>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">目前分群數 K</div>
              <div className="text-sm font-bold font-mono-code text-sky-600 dark:text-sky-400">
                {clusters.length} 群
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">連結距離準則</div>
              <div className="text-sm font-bold text-[var(--text-primary)] capitalize">
                {linkage} Linkage
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">最高合併距離</div>
              <div className="text-sm font-bold font-mono-code text-amber-600 dark:text-amber-400">
                {dendro.maxHeight.toFixed(2)}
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
          className="w-full h-auto select-none"
          onClick={handleDendClick}
        >
          <text x={PLOT.x} y="18" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            2D 樣本群組（即時隨切割高度變色）
          </text>
          <text x={DEND.x} y="18" fontSize="11" fontWeight="700" fill="var(--text-primary)">
            Dendrogram 樹狀圖（點擊高度線自由切割）
          </text>

          {/* Left 2D Scatter + Cluster Bounding Enclosures */}
          <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} fill="none" stroke="currentColor" strokeOpacity="0.3" />
          {clusters.map((cl, ci) => {
            const members = cl.members.map((id) => PTS[id])
            const cx = members.reduce((s, p) => s + p.x, 0) / members.length
            const cy = members.reduce((s, p) => s + p.y, 0) / members.length
            const maxR = Math.max(0.55, ...members.map((p) => Math.hypot(p.x - cx, p.y - cy) + 0.45))
            const col = COLORS[ci % COLORS.length]
            return (
              <ellipse
                key={cl.id}
                cx={toPxX(cx)}
                cy={toPxY(cy)}
                rx={(maxR / 10) * PLOT.w}
                ry={(maxR / 10) * PLOT.h}
                fill={`${col}1c`}
                stroke={col}
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            )
          })}

          {PTS.map((p) => {
            const ci = pointCluster.get(p.id) ?? 0
            const col = COLORS[ci % COLORS.length]
            return (
              <g key={p.id}>
                <circle cx={toPxX(p.x)} cy={toPxY(p.y)} r="8" fill={col} stroke="#ffffff" strokeWidth="1.6" />
                <text x={toPxX(p.x)} y={toPxY(p.y) + 3.2} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff" className="mono">
                  {p.id + 1}
                </text>
              </g>
            )
          })}

          {/* Divider */}
          <line x1="306" y1="16" x2="306" y2="338" stroke="var(--border-subtle)" strokeDasharray="4 4" />

          {/* Right Dendrogram Axes & U-Branches */}
          <line x1={DEND.x - 6} y1={DEND.y} x2={DEND.x - 6} y2={DEND.y + DEND.h} stroke="currentColor" strokeOpacity="0.3" />
          {branches.map((b) => (
            <polyline
              key={b.id}
              points={`${b.lx.toFixed(1)},${b.ly.toFixed(1)} ${b.lx.toFixed(1)},${b.y.toFixed(1)} ${b.rx.toFixed(1)},${b.y.toFixed(1)} ${b.rx.toFixed(1)},${b.ry.toFixed(1)}`}
              fill="none"
              stroke={b.color}
              strokeWidth="2.2"
            />
          ))}

          {/* Leaf labels at bottom of Dendrogram */}
          {dendro.leaves.map((leaf) => {
            const ci = pointCluster.get(leaf.id) ?? 0
            const col = COLORS[ci % COLORS.length]
            const lx = toDendX(leaf.xPos)
            return (
              <g key={`lf-${leaf.id}`}>
                <circle cx={lx} cy={DEND.y + DEND.h} r="4" fill={col} />
                <text x={lx} y={DEND.y + DEND.h + 16} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={col} className="mono">
                  {leaf.id + 1}
                </text>
              </g>
            )
          })}

          {/* Horizontal Cut Line */}
          <line
            x1={DEND.x - 10}
            y1={toDendY(cutHeight)}
            x2={DEND.x + DEND.w + 8}
            y2={toDendY(cutHeight)}
            stroke="#d94848"
            strokeWidth="2.2"
            strokeDasharray="6 3"
          />
          <rect x={DEND.x + DEND.w - 64} y={toDendY(cutHeight) - 20} width="72" height="17" rx="4" fill="#d94848" />
          <text
            x={DEND.x + DEND.w - 28}
            y={toDendY(cutHeight) - 8}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#ffffff"
            className="mono"
          >
            h = {cutHeight.toFixed(2)}
          </text>
        </svg>
      )}
    </SvgExportFrame>
  )
}
