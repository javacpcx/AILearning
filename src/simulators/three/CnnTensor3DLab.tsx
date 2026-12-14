import { Pause, Play, StepForward } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { MathFormula } from '../../components/MathFormula'
import {
  type CameraPreset,
  type Label3D,
  Lab3DViewport,
  type Scene3DContext,
} from '../../components/three/Lab3DViewport'

// 5x5x3 sample RGB input tensor (values in [0, 1]) representing a sharp color vertical edge + diagonal accent
const INPUT_RGB: number[][][] = [
  // Channel 0 (R): bright on left half
  [
    [0.95, 0.9, 0.2, 0.1, 0.1],
    [0.95, 0.9, 0.2, 0.1, 0.1],
    [0.9, 0.85, 0.3, 0.15, 0.1],
    [0.9, 0.85, 0.25, 0.1, 0.1],
    [0.95, 0.9, 0.2, 0.1, 0.1],
  ],
  // Channel 1 (G): bright center band
  [
    [0.2, 0.3, 0.85, 0.3, 0.2],
    [0.2, 0.4, 0.95, 0.4, 0.2],
    [0.2, 0.4, 0.95, 0.4, 0.2],
    [0.2, 0.3, 0.85, 0.3, 0.2],
    [0.15, 0.25, 0.8, 0.25, 0.15],
  ],
  // Channel 2 (B): bright right half
  [
    [0.1, 0.15, 0.25, 0.9, 0.95],
    [0.1, 0.15, 0.25, 0.9, 0.95],
    [0.1, 0.15, 0.3, 0.88, 0.95],
    [0.1, 0.15, 0.25, 0.9, 0.95],
    [0.1, 0.15, 0.25, 0.9, 0.95],
  ],
]

interface FilterDef {
  id: number
  name: string
  color: string
  // 3 channels x 3x3 kernels
  weights: number[][][]
}

const FILTERS: FilterDef[] = [
  {
    id: 0,
    name: 'Filter #1（垂直邊緣）',
    color: '#6366f1',
    weights: [
      [
        [1, 0, -1],
        [1, 0, -1],
        [1, 0, -1],
      ],
      [
        [0.5, 0, -0.5],
        [0.5, 0, -0.5],
        [0.5, 0, -0.5],
      ],
      [
        [-0.5, 0, 0.5],
        [-0.5, 0, 0.5],
        [-0.5, 0, 0.5],
      ],
    ],
  },
  {
    id: 1,
    name: 'Filter #2（紅藍對比）',
    color: '#ec4899',
    weights: [
      [
        [0.4, 0.4, 0.4],
        [0.4, 0.4, 0.4],
        [0.4, 0.4, 0.4],
      ],
      [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ],
      [
        [-0.4, -0.4, -0.4],
        [-0.4, -0.4, -0.4],
        [-0.4, -0.4, -0.4],
      ],
    ],
  },
  {
    id: 2,
    name: 'Filter #3（綠光中心）',
    color: '#10b981',
    weights: [
      [
        [-0.2, -0.2, -0.2],
        [-0.2, -0.2, -0.2],
        [-0.2, -0.2, -0.2],
      ],
      [
        [0, 0.6, 0],
        [0.6, 1.0, 0.6],
        [0, 0.6, 0],
      ],
      [
        [-0.2, -0.2, -0.2],
        [-0.2, -0.2, -0.2],
        [-0.2, -0.2, -0.2],
      ],
    ],
  },
  {
    id: 3,
    name: 'Filter #4（右緣偵測）',
    color: '#f59e0b',
    weights: [
      [
        [-0.8, 0, 0.8],
        [-0.8, 0, 0.8],
        [-0.8, 0, 0.8],
      ],
      [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ],
      [
        [0.6, 0, -0.6],
        [0.6, 0, -0.6],
        [0.6, 0, -0.6],
      ],
    ],
  },
]

function computeFeatureMaps() {
  return FILTERS.map((f) => {
    const out: number[][] = []
    for (let i = 0; i < 3; i++) {
      const row: number[] = []
      for (let j = 0; j < 3; j++) {
        let sum = 0
        for (let c = 0; c < 3; c++) {
          for (let m = 0; m < 3; m++) {
            for (let n = 0; n < 3; n++) {
              sum += INPUT_RGB[c][i + m][j + n] * f.weights[c][m][n]
            }
          }
        }
        row.push(Math.max(0, sum)) // ReLU
      }
      out.push(row)
    }
    return out
  })
}

const FEATURE_MAPS = computeFeatureMaps()

const PRESETS: CameraPreset[] = [
  { id: 'overview', label: '立體張量全景', position: [6.4, 4.4, 7.6], target: [0.3, 0, 0] },
  { id: 'channels', label: '通道深度側視', position: [0.4, 2.6, 9.6], target: [0.3, 0, 0] },
  { id: 'top', label: '俯視掃描路徑', position: [0.3, 9.2, 1.8], target: [0.3, 0, 0] },
]

export default function CnnTensor3DLab() {
  const [scanIdx, setScanIdx] = useState(4) // 0..8 (3x3 spatial positions)
  const [activeFilter, setActiveFilter] = useState(0) // 0..3
  const [playing, setPlaying] = useState(true)

  const stateRef = useRef({ scanIdx, activeFilter, playing })
  useEffect(() => {
    stateRef.current = { scanIdx, activeFilter, playing }
  }, [scanIdx, activeFilter, playing])

  const outRow = Math.floor(scanIdx / 3)
  const outCol = scanIdx % 3
  const curVal = FEATURE_MAPS[activeFilter][outRow][outCol]

  const labels: Label3D[] = useMemo(
    () => [
      { id: 'in', text: 'Input Tensor (5×5×3 RGB)', position: [-2.6, 2.3, 0], bg: '#3b82f6', emphasis: true },
      { id: 'kern', text: '3D Kernel (3×3×3)', position: [-2.6, -2.35, 0], bg: '#f59e0b', emphasis: true },
      { id: 'out', text: 'Output Feature Maps (3×3×4)', position: [3.2, 2.0, 0], bg: '#7c3aed', emphasis: true },
    ],
    [],
  )

  const setupScene = useCallback(({ scene, isDark }: Scene3DContext) => {
    const grid = new THREE.GridHelper(11, 22, isDark ? '#334155' : '#94a3b8', isDark ? '#1e293b' : '#cbd5e1')
    grid.position.y = -2.4
    scene.add(grid)

    const cell = 0.62
    const chanGap = 0.95
    const inCenterX = -2.6
    const outCenterX = 3.2

    // 1. Input Tensor 5x5x3 voxels (stacked along Z for channel depth!)
    const chanHex = ['#ef4444', '#22c55e', '#3b82f6']
    const voxelGeo = new THREE.BoxGeometry(cell * 0.84, cell * 0.84, 0.24)
    for (let c = 0; c < 3; c++) {
      const z = (c - 1) * chanGap
      const baseCol = new THREE.Color(chanHex[c])
      for (let r = 0; r < 5; r++) {
        for (let col = 0; col < 5; col++) {
          const val = INPUT_RGB[c][r][col]
          const x = inCenterX + (col - 2) * cell
          const y = (2 - r) * cell
          const mat = new THREE.MeshStandardMaterial({
            color: baseCol.clone().multiplyScalar(0.25 + 0.85 * val),
            roughness: 0.35,
            transparent: true,
            opacity: 0.86,
          })
          const m = new THREE.Mesh(voxelGeo, mat)
          m.position.set(x, y, z)
          scene.add(m)
        }
      }
    }

    // 2. Sliding 3D Kernel wireframe box (3x3 across all 3 RGB channels!)
    const kernelBoxGeo = new THREE.BoxGeometry(3 * cell + 0.08, 3 * cell + 0.08, 2 * chanGap + 0.44)
    const kernelEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(kernelBoxGeo),
      new THREE.LineBasicMaterial({ color: '#f59e0b' }),
    )
    const kernelFill = new THREE.Mesh(
      kernelBoxGeo,
      new THREE.MeshBasicMaterial({
        color: '#f59e0b',
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
      }),
    )
    const kernelGroup = new THREE.Group()
    kernelGroup.add(kernelEdges)
    kernelGroup.add(kernelFill)
    scene.add(kernelGroup)

    // 3. Output Feature Maps 3x3x4 voxels
    const outMeshes: THREE.Mesh[][][] = []
    const outChanGap = 0.78
    for (let f = 0; f < 4; f++) {
      const fMatCol = new THREE.Color(FILTERS[f].color)
      const z = (f - 1.5) * outChanGap
      const rows: THREE.Mesh[][] = []
      for (let r = 0; r < 3; r++) {
        const cols: THREE.Mesh[] = []
        for (let col = 0; col < 3; col++) {
          const v = FEATURE_MAPS[f][r][col]
          const norm = Math.min(1, v / 4.2)
          const mat = new THREE.MeshStandardMaterial({
            color: fMatCol.clone().multiplyScalar(0.2 + 0.9 * norm),
            roughness: 0.3,
            transparent: true,
            opacity: 0.9,
          })
          const m = new THREE.Mesh(voxelGeo, mat)
          m.position.set(outCenterX + (col - 1) * cell, (1 - r) * cell, z)
          scene.add(m)
          cols.push(m)
        }
        rows.push(cols)
      }
      outMeshes.push(rows)
    }

    // Active output voxel highlight wireframe
    const activeOutWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(cell * 0.98, cell * 0.98, 0.36)),
      new THREE.LineBasicMaterial({ color: '#facc15' }),
    )
    scene.add(activeOutWire)

    // 4 connecting pyramid rays from 3D kernel corners to active output voxel
    const rayGeo = new THREE.BufferGeometry()
    rayGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(4 * 2 * 3), 3))
    const rayLines = new THREE.LineSegments(
      rayGeo,
      new THREE.LineBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.75 }),
    )
    scene.add(rayLines)

    let accum = 0

    const syncVisual = (idx: number, fIdx: number) => {
      const r = Math.floor(idx / 3)
      const col = idx % 3
      const kx = inCenterX + (col - 1) * cell
      const ky = (1 - r) * cell
      kernelGroup.position.set(kx, ky, 0)

      const oz = (fIdx - 1.5) * outChanGap
      const ox = outCenterX + (col - 1) * cell
      const oy = (1 - r) * cell
      activeOutWire.position.set(ox, oy, oz)

      // Dim inactive filter channels slightly so the active output map pops out
      for (let f = 0; f < 4; f++) {
        for (let rr = 0; rr < 3; rr++) {
          for (let cc = 0; cc < 3; cc++) {
            const mat = outMeshes[f][rr][cc].material as THREE.MeshStandardMaterial
            mat.opacity = f === fIdx ? 0.96 : 0.3
          }
        }
      }

      // Connect 4 right-side corners of the 3D kernel box to the target output voxel
      const hw = (3 * cell) / 2
      const hz = chanGap + 0.15
      const corners: Array<[number, number, number]> = [
        [kx + hw, ky + hw, hz],
        [kx + hw, ky - hw, hz],
        [kx + hw, ky + hw, -hz],
        [kx + hw, ky - hw, -hz],
      ]
      const arr = rayGeo.attributes.position.array as Float32Array
      corners.forEach((cPt, k) => {
        arr[k * 6] = cPt[0]
        arr[k * 6 + 1] = cPt[1]
        arr[k * 6 + 2] = cPt[2]
        arr[k * 6 + 3] = ox - cell * 0.45
        arr[k * 6 + 4] = oy
        arr[k * 6 + 5] = oz
      })
      rayGeo.attributes.position.needsUpdate = true
    }

    syncVisual(stateRef.current.scanIdx, stateRef.current.activeFilter)

    return {
      update(dt: number) {
        if (stateRef.current.playing) {
          accum += dt
          if (accum > 0.72) {
            accum = 0
            setScanIdx((prev) => (prev + 1) % 9)
          }
        }
        syncVisual(stateRef.current.scanIdx, stateRef.current.activeFilter)
      },
    }
  }, [])

  return (
    <Lab3DViewport
      title="3D 多通道卷積張量模擬（RGB 5×5×3 ★ 3×3×3 濾波器 → 3×3×4 特徵圖）"
      subtitle="親眼看懂 CNN 最核心的張量維度：單一 3D 濾波器同時貫穿 R/G/B 全部 3 通道做 27 次乘加，產出右側 1 層特徵圖；4 組濾波器即堆疊出 4 通道輸出！"
      filename="6.1-cnn-tensor-3d.png"
      presets={PRESETS}
      labels={labels}
      onResetState={() => {
        setScanIdx(4)
        setActiveFilter(0)
        setPlaying(true)
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    activeFilter === f.id
                      ? 'text-white shadow-xs'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                  style={activeFilter === f.id ? { backgroundColor: f.color } : undefined}
                >
                  {f.name}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? '暫停掃描' : '自動掃描'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false)
                  setScanIdx((prev) => (prev + 1) % 9)
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <StepForward className="w-3.5 h-3.5" />
                單步滑窗
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
            <div className="overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`Y[${outRow},${outCol},c{=}${activeFilter}] = \text{ReLU}\!\left(\sum_{ch=0}^{2}\sum_{m,n=0}^{2} I_{ch}[${outRow}+m,${outCol}+n] K_{ch}[m,n]\right) = \mathbf{${curVal.toFixed(2)}}`}
              />
            </div>
            <span className="font-mono-code text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
              單窗參數量：3×3×3 = 27
            </span>
          </div>
        </div>
      }
    />
  )
}
