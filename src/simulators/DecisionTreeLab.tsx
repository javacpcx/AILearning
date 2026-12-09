import { useMemo, useState } from 'react'
import { SvgExportFrame } from '../components/SvgExportFrame'

interface Pt2D {
  x: number
  y: number
  cls: 0 | 1
}

type Criterion = 'gini' | 'entropy'
type DsKey = 'xor' | 'moons' | 'diagonal'

const PRESETS: Record<DsKey, Pt2D[]> = {
  xor: [
    { x: 1.5, y: 8.2, cls: 0 },
    { x: 2.6, y: 7.4, cls: 0 },
    { x: 3.4, y: 8.8, cls: 0 },
    { x: 2.1, y: 6.3, cls: 0 },
    { x: 3.9, y: 6.6, cls: 0 },
    { x: 7.4, y: 2.8, cls: 0 },
    { x: 8.2, y: 1.8, cls: 0 },
    { x: 6.4, y: 3.6, cls: 0 },
    { x: 8.7, y: 3.5, cls: 0 },
    { x: 7.0, y: 1.6, cls: 0 },
    { x: 7.2, y: 7.9, cls: 1 },
    { x: 8.3, y: 7.1, cls: 1 },
    { x: 6.5, y: 8.6, cls: 1 },
    { x: 8.6, y: 8.8, cls: 1 },
    { x: 6.7, y: 6.4, cls: 1 },
    { x: 1.8, y: 2.5, cls: 1 },
    { x: 2.9, y: 3.4, cls: 1 },
    { x: 3.7, y: 1.9, cls: 1 },
    { x: 1.6, y: 4.0, cls: 1 },
    { x: 3.9, y: 3.8, cls: 1 },
  ],
  moons: [
    { x: 1.5, y: 4.8, cls: 0 },
    { x: 2.1, y: 6.8, cls: 0 },
    { x: 3.2, y: 8.0, cls: 0 },
    { x: 4.5, y: 8.2, cls: 0 },
    { x: 5.7, y: 7.3, cls: 0 },
    { x: 6.4, y: 5.8, cls: 0 },
    { x: 3.0, y: 6.4, cls: 0 },
    { x: 4.7, y: 6.8, cls: 0 },
    { x: 3.6, y: 4.4, cls: 1 },
    { x: 4.4, y: 3.0, cls: 1 },
    { x: 5.6, y: 2.2, cls: 1 },
    { x: 7.0, y: 2.4, cls: 1 },
    { x: 8.1, y: 3.6, cls: 1 },
    { x: 8.6, y: 5.2, cls: 1 },
    { x: 5.8, y: 3.9, cls: 1 },
    { x: 7.4, y: 4.4, cls: 1 },
  ],
  diagonal: [
    { x: 1.4, y: 7.8, cls: 0 },
    { x: 2.5, y: 8.5, cls: 0 },
    { x: 2.0, y: 5.8, cls: 0 },
    { x: 3.6, y: 7.0, cls: 0 },
    { x: 4.4, y: 8.3, cls: 0 },
    { x: 3.1, y: 4.6, cls: 0 },
    { x: 5.4, y: 7.6, cls: 0 },
    { x: 6.2, y: 8.8, cls: 0 },
    { x: 3.8, y: 2.2, cls: 1 },
    { x: 5.2, y: 3.8, cls: 1 },
    { x: 6.0, y: 2.0, cls: 1 },
    { x: 6.8, y: 4.5, cls: 1 },
    { x: 7.6, y: 3.0, cls: 1 },
    { x: 8.3, y: 5.4, cls: 1 },
    { x: 8.5, y: 2.3, cls: 1 },
    { x: 7.4, y: 6.4, cls: 1 },
  ],
}

interface Bounds {
  x0: number
  x1: number
  y0: number
  y1: number
}

interface TreeNode {
  id: string
  depth: number
  bounds: Bounds
  impurity: number
  counts: [number, number]
  prediction: 0 | 1
  feature?: 'x' | 'y'
  threshold?: number
  left?: TreeNode
  right?: TreeNode
}

function calcImpurity(c0: number, c1: number, crit: Criterion): number {
  const n = c0 + c1
  if (n === 0) return 0
  const p0 = c0 / n
  const p1 = c1 / n
  if (crit === 'gini') return 1 - p0 * p0 - p1 * p1
  let h = 0
  if (p0 > 0) h -= p0 * Math.log2(p0)
  if (p1 > 0) h -= p1 * Math.log2(p1)
  return h
}

function buildTree(
  pts: Pt2D[],
  depth: number,
  maxDepth: number,
  crit: Criterion,
  bounds: Bounds,
  id: string,
): TreeNode {
  const c0 = pts.filter((p) => p.cls === 0).length
  const c1 = pts.length - c0
  const imp = calcImpurity(c0, c1, crit)
  const pred: 0 | 1 = c1 > c0 ? 1 : 0

  const base: TreeNode = { id, depth, bounds, impurity: imp, counts: [c0, c1], prediction: pred }
  if (depth >= maxDepth || imp < 1e-6 || pts.length < 3) return base

  let bestGain = 1e-6
  let bestFeature: 'x' | 'y' | undefined
  let bestThresh = 0
  let bestLeft: Pt2D[] = []
  let bestRight: Pt2D[] = []

  for (const feat of ['x', 'y'] as const) {
    const sorted = [...pts].sort((a, b) => a[feat] - b[feat])
    for (let i = 0; i < sorted.length - 1; i++) {
      if (Math.abs(sorted[i][feat] - sorted[i + 1][feat]) < 1e-5) continue
      const t = (sorted[i][feat] + sorted[i + 1][feat]) / 2
      const left = pts.filter((p) => p[feat] <= t)
      const right = pts.filter((p) => p[feat] > t)
      if (left.length === 0 || right.length === 0) continue

      const l0 = left.filter((p) => p.cls === 0).length
      const r0 = right.filter((p) => p.cls === 0).length
      const wImp =
        (left.length / pts.length) * calcImpurity(l0, left.length - l0, crit) +
        (right.length / pts.length) * calcImpurity(r0, right.length - r0, crit)
      const gain = imp - wImp
      if (gain > bestGain) {
        bestGain = gain
        bestFeature = feat
        bestThresh = t
        bestLeft = left
        bestRight = right
      }
    }
  }

  if (!bestFeature) return base

  const leftBounds: Bounds =
    bestFeature === 'x'
      ? { ...bounds, x1: bestThresh }
      : { ...bounds, y1: bestThresh }
  const rightBounds: Bounds =
    bestFeature === 'x'
      ? { ...bounds, x0: bestThresh }
      : { ...bounds, y0: bestThresh }

  return {
    ...base,
    feature: bestFeature,
    threshold: bestThresh,
    left: buildTree(bestLeft, depth + 1, maxDepth, crit, leftBounds, `${id}L`),
    right: buildTree(bestRight, depth + 1, maxDepth, crit, rightBounds, `${id}R`),
  }
}

function collectNodes(node: TreeNode, out: TreeNode[] = []): TreeNode[] {
  out.push(node)
  if (node.left) collectNodes(node.left, out)
  if (node.right) collectNodes(node.right, out)
  return out
}

function predictTree(node: TreeNode, p: Pt2D): 0 | 1 {
  if (!node.feature || node.threshold === undefined || !node.left || !node.right) {
    return node.prediction
  }
  return p[node.feature] <= node.threshold ? predictTree(node.left, p) : predictTree(node.right, p)
}

const W = 640
const H = 360
const PLOT = { x: 26, y: 28, w: 282, h: 282 }
const toPxX = (x: number) => PLOT.x + (x / 10) * PLOT.w
const toPxY = (y: number) => PLOT.y + PLOT.h - (y / 10) * PLOT.h
const fromPxX = (px: number) => ((px - PLOT.x) / PLOT.w) * 10
const fromPxY = (py: number) => ((PLOT.y + PLOT.h - py) / PLOT.h) * 10

interface LayoutNode {
  node: TreeNode
  cx: number
  cy: number
  parentCx?: number
  parentCy?: number
  branchLabel?: string
}

function layoutTree(root: TreeNode, maxDepth: number): LayoutNode[] {
  const result: LayoutNode[] = []
  const xMin = 330
  const xMax = 626
  const yTop = 44
  const yStep = maxDepth > 0 ? Math.min(72, 260 / maxDepth) : 70

  function dfs(
    n: TreeNode,
    lo: number,
    hi: number,
    parentCx?: number,
    parentCy?: number,
    branchLabel?: string,
  ) {
    const cx = (lo + hi) / 2
    const cy = yTop + n.depth * yStep
    result.push({ node: n, cx, cy, parentCx, parentCy, branchLabel })
    if (n.left && n.right) {
      dfs(n.left, lo, cx, cx, cy, '是')
      dfs(n.right, cx, hi, cx, cy, '否')
    }
  }
  dfs(root, xMin, xMax)
  return result
}

export function DecisionTreeLab() {
  const [dsKey, setDsKey] = useState<DsKey>('xor')
  const [points, setPoints] = useState<Pt2D[]>(PRESETS.xor)
  const [maxDepth, setMaxDepth] = useState(3)
  const [criterion, setCriterion] = useState<Criterion>('gini')
  const [addClass, setAddClass] = useState<0 | 1>(0)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const tree = useMemo(
    () => buildTree(points, 0, maxDepth, criterion, { x0: 0, x1: 10, y0: 0, y1: 10 }, 'R'),
    [points, maxDepth, criterion],
  )

  const allNodes = useMemo(() => collectNodes(tree), [tree])
  const leaves = useMemo(() => allNodes.filter((n) => !n.left && !n.right), [allNodes])
  const layout = useMemo(() => layoutTree(tree, maxDepth), [tree, maxDepth])

  const accuracy = useMemo(() => {
    const ok = points.filter((p) => predictTree(tree, p) === p.cls).length
    return points.length > 0 ? ok / points.length : 1
  }, [points, tree])

  const hoveredNode = allNodes.find((n) => n.id === hoveredId) ?? null

  const handlePlotClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * W
    const sy = ((e.clientY - rect.top) / rect.height) * H
    if (sx < PLOT.x || sx > PLOT.x + PLOT.w || sy < PLOT.y || sy > PLOT.y + PLOT.h) return
    const x = Math.max(0.2, Math.min(9.8, fromPxX(sx)))
    const y = Math.max(0.2, Math.min(9.8, fromPxY(sy)))
    setPoints((prev) => [...prev, { x, y, cls: addClass }])
  }

  return (
    <SvgExportFrame
      title="決策樹（CART / ID3）雙向連動視覺化（懸停右側樹節點高亮左側切割區）"
      subtitle="左側為軸平行矩形分割空間（可點擊新增點），右側為即時生成的決策樹結構與不純度指標"
      filename={`2.1-decision-tree-d${maxDepth}-${criterion}.svg`}
      onReset={() => {
        setDsKey('xor')
        setPoints(PRESETS.xor)
        setMaxDepth(3)
        setCriterion('gini')
        setHoveredId(null)
      }}
      headerActions={
        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setCriterion('gini')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              criterion === 'gini' ? 'bg-emerald-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Gini 不純度
          </button>
          <button
            type="button"
            onClick={() => setCriterion('entropy')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              criterion === 'entropy' ? 'bg-emerald-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Entropy 資訊增益
          </button>
        </div>
      }
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[var(--text-secondary)] font-medium">資料集：</span>
              {(
                [
                  ['xor', '四象限 XOR'],
                  ['moons', '雙月彎曲'],
                  ['diagonal', '斜線邊界（階梯逼近）'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setDsKey(k)
                    setPoints(PRESETS[k])
                    setHoveredId(null)
                  }}
                  className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                    dsKey === k
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[var(--text-secondary)]">點擊新增：</span>
              <button
                type="button"
                onClick={() => setAddClass(0)}
                className={`px-2 py-1 rounded-md font-semibold cursor-pointer ${
                  addClass === 0 ? 'bg-rose-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                ● 紅類
              </button>
              <button
                type="button"
                onClick={() => setAddClass(1)}
                className={`px-2 py-1 rounded-md font-semibold cursor-pointer ${
                  addClass === 1 ? 'bg-indigo-600 text-white' : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)]'
                }`}
              >
                ▲ 藍類
              </button>
            </div>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span className="text-[var(--text-secondary)]">最大樹深度 Max Depth</span>
              <strong className="text-emerald-600 dark:text-emerald-400">
                Depth = {maxDepth}（共 {leaves.length} 個葉節點區域）
              </strong>
            </div>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={maxDepth}
              onChange={(e) => setMaxDepth(Number(e.target.value))}
              className="w-full"
            />
          </label>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">訓練準確率</div>
              <div className="text-sm font-bold font-mono-code text-emerald-600 dark:text-emerald-400">
                {(accuracy * 100).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">根節點不純度</div>
              <div className="text-sm font-bold font-mono-code text-indigo-600 dark:text-indigo-400">
                {tree.impurity.toFixed(3)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
              <div className="text-[10px] text-[var(--text-secondary)]">懸停節點狀態</div>
              <div className="text-xs font-bold font-mono-code text-amber-600 dark:text-amber-400 mt-0.5">
                {hoveredNode
                  ? `紅${hoveredNode.counts[0]}/藍${hoveredNode.counts[1]} · Imp=${hoveredNode.impurity.toFixed(2)}`
                  : '將游標移至樹節點'}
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
          onClick={handlePlotClick}
        >
          {/* Left Panel Title */}
          <text x={PLOT.x} y="18" fontSize="11" fontWeight="700" fill="var(--text-secondary)">
            2D 軸平行矩形空間（點擊新增點）
          </text>
          <text x="334" y="18" fontSize="11" fontWeight="700" fill="var(--text-secondary)">
            決策樹拓樸（懸停雙向高亮區域）
          </text>

          {/* Leaf Region Rectangles */}
          {leaves.map((leaf) => {
            const rx = toPxX(leaf.bounds.x0)
            const ry = toPxY(leaf.bounds.y1)
            const rw = toPxX(leaf.bounds.x1) - rx
            const rh = toPxY(leaf.bounds.y0) - ry
            const isHovered = hoveredId === leaf.id
            const pureRatio =
              leaf.counts[0] + leaf.counts[1] > 0
                ? Math.max(leaf.counts[0], leaf.counts[1]) / (leaf.counts[0] + leaf.counts[1])
                : 0.5
            const alpha = 0.08 + pureRatio * 0.2
            return (
              <rect
                key={leaf.id}
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                fill={
                  leaf.prediction === 0
                    ? `rgba(217,72,72,${alpha.toFixed(2)})`
                    : `rgba(43,76,140,${alpha.toFixed(2)})`
                }
                stroke={isHovered ? '#f59e0b' : 'rgba(15,23,42,0.45)'}
                strokeWidth={isHovered ? 2.6 : 1.1}
                className="cursor-crosshair"
                onMouseEnter={() => setHoveredId(leaf.id)}
                onMouseLeave={() => setHoveredId(null)}
              />
            )
          })}

          {/* Highlighted Internal Node Bounding Box */}
          {hoveredNode && (hoveredNode.left || hoveredNode.right) && (
            <rect
              x={toPxX(hoveredNode.bounds.x0)}
              y={toPxY(hoveredNode.bounds.y1)}
              width={toPxX(hoveredNode.bounds.x1) - toPxX(hoveredNode.bounds.x0)}
              height={toPxY(hoveredNode.bounds.y0) - toPxY(hoveredNode.bounds.y1)}
              fill="rgba(245,158,11,0.12)"
              stroke="#f59e0b"
              strokeWidth="2.6"
              strokeDasharray="5 3"
              pointerEvents="none"
            />
          )}

          {/* Plot Border & Axis labels */}
          <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} fill="none" stroke="currentColor" strokeOpacity="0.35" />
          <text x={PLOT.x + PLOT.w / 2} y={PLOT.y + PLOT.h + 18} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-secondary)">
            特徵 x₁ (0–10)
          </text>
          <text
            x="12"
            y={PLOT.y + PLOT.h / 2}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="600"
            fill="var(--text-secondary)"
            transform={`rotate(-90 12 ${PLOT.y + PLOT.h / 2})`}
          >
            特徵 x₂
          </text>

          {/* Samples */}
          {points.map((p, idx) =>
            p.cls === 0 ? (
              <circle key={idx} cx={toPxX(p.x)} cy={toPxY(p.y)} r="4.6" fill="#d94848" stroke="#fff" strokeWidth="1.4" pointerEvents="none" />
            ) : (
              <polygon
                key={idx}
                points={`${toPxX(p.x)},${toPxY(p.y) - 5.5} ${toPxX(p.x) - 5},${toPxY(p.y) + 4.4} ${toPxX(p.x) + 5},${toPxY(p.y) + 4.4}`}
                fill="#2b4c8c"
                stroke="#fff"
                strokeWidth="1.3"
                pointerEvents="none"
              />
            ),
          )}

          {/* Divider */}
          <line x1="320" y1="16" x2="320" y2="342" stroke="var(--border-subtle)" strokeDasharray="4 4" />

          {/* Right Panel: Tree Edges */}
          {layout.map(
            (item) =>
              item.parentCx !== undefined &&
              item.parentCy !== undefined && (
                <g key={`edge-${item.node.id}`}>
                  <line
                    x1={item.parentCx}
                    y1={item.parentCy + 14}
                    x2={item.cx}
                    y2={item.cy - 14}
                    stroke="#64748b"
                    strokeOpacity="0.6"
                    strokeWidth="1.5"
                  />
                  <text
                    x={(item.parentCx + item.cx) / 2 + (item.branchLabel === '是' ? -7 : 7)}
                    y={(item.parentCy + item.cy) / 2}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="600"
                    fill="var(--text-secondary)"
                  >
                    {item.branchLabel}
                  </text>
                </g>
              ),
          )}

          {/* Right Panel: Tree Nodes */}
          {layout.map(({ node, cx, cy }) => {
            const isLeaf = !node.left && !node.right
            const isHovered = hoveredId === node.id
            if (isLeaf) {
              return (
                <g
                  key={node.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 15 : 13}
                    fill={node.prediction === 0 ? '#d94848' : '#2b4c8c'}
                    stroke={isHovered ? '#f59e0b' : '#ffffff'}
                    strokeWidth={isHovered ? 2.6 : 1.6}
                  />
                  <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff" className="mono">
                    {node.prediction === 0 ? '紅' : '藍'}
                  </text>
                </g>
              )
            }
            return (
              <g
                key={node.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <rect
                  x={cx - 32}
                  y={cy - 15}
                  width="64"
                  height="30"
                  rx="7"
                  fill="var(--bg-surface)"
                  stroke={isHovered ? '#f59e0b' : '#19946b'}
                  strokeWidth={isHovered ? 2.4 : 1.6}
                />
                <text x={cx} y={cy - 2} textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-primary)" className="mono">
                  {node.feature === 'x' ? 'x₁' : 'x₂'}≤{node.threshold?.toFixed(1)}
                </text>
                <text x={cx} y={cy + 10} textAnchor="middle" fontSize="7.8" fill="var(--text-secondary)" className="mono">
                  {criterion === 'gini' ? 'G' : 'H'}={node.impurity.toFixed(2)}
                </text>
              </g>
            )
          })}
        </svg>
      )}
    </SvgExportFrame>
  )
}
