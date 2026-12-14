import { Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { MathFormula } from '../../components/MathFormula'
import {
  type CameraPreset,
  type Label3D,
  Lab3DViewport,
  type Scene3DContext,
} from '../../components/three/Lab3DViewport'

type MatrixPresetId = 'shear' | 'rotate' | 'singular'

interface MatrixPreset {
  id: MatrixPresetId
  name: string
  // 3x3 row-major matrix A
  mat: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ]
  det: number
  eigenVec?: [number, number, number]
  eigenVal?: number
  note: string
}

const MATRIX_PRESETS: Record<MatrixPresetId, MatrixPreset> = {
  shear: {
    id: 'shear',
    name: '3D 剪切＋縮放（有實特徵軸）',
    mat: [
      [1.55, 0.55, 0.15],
      [0, 1.15, 0.45],
      [0, 0, 0.85],
    ],
    det: 1.55 * 1.15 * 0.85,
    eigenVec: [1, 0, 0],
    eigenVal: 1.55,
    note: '紅色基底 î 是特徵向量（方向不變、僅伸縮 1.55×），立方體被剪拉為平行六面體，體積＝|det(A)|！',
  },
  rotate: {
    id: 'rotate',
    name: '3D 正交旋轉（det = +1 保體積）',
    mat: [
      [0.64, -0.64, 0.42],
      [0.72, 0.68, -0.14],
      [-0.27, 0.36, 0.89],
    ],
    det: 1.0,
    note: '正交矩陣 AᵀA = I，所有長度與夾角嚴格守恆，單位立方體僅做剛體旋轉、體積恆為 1.00！',
  },
  singular: {
    id: 'singular',
    name: '奇異矩陣壓扁（det = 0 降維！）',
    mat: [
      [1.3, 0.4, 0.6],
      [0.5, 1.1, 0.55],
      [0.35, 0.35, 0.35],
    ],
    det: 0,
    note: '三條基底向量共面（線性相依），整個 3D 空間被不可逆地壓扁到一張 2D 平面上，體積縮為 0！',
  },
}

function mulMat3(
  m: [[number, number, number], [number, number, number], [number, number, number]],
  v: [number, number, number],
): [number, number, number] {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
  ]
}

function lerpMat3(
  m: [[number, number, number], [number, number, number], [number, number, number]],
  t: number,
): [[number, number, number], [number, number, number], [number, number, number]] {
  const I = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
  return [
    [
      I[0][0] + (m[0][0] - I[0][0]) * t,
      I[0][1] + (m[0][1] - I[0][1]) * t,
      I[0][2] + (m[0][2] - I[0][2]) * t,
    ],
    [
      I[1][0] + (m[1][0] - I[1][0]) * t,
      I[1][1] + (m[1][1] - I[1][1]) * t,
      I[1][2] + (m[1][2] - I[1][2]) * t,
    ],
    [
      I[2][0] + (m[2][0] - I[2][0]) * t,
      I[2][1] + (m[2][1] - I[2][1]) * t,
      I[2][2] + (m[2][2] - I[2][2]) * t,
    ],
  ]
}

function det3(m: [[number, number, number], [number, number, number], [number, number, number]]) {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  )
}

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: '3D 空間等角', position: [4.6, 3.6, 4.9], target: [0.6, 0.5, 0.5] },
  { id: 'front', label: '正面視角', position: [0.6, 0.9, 6.4], target: [0.6, 0.5, 0.5] },
  { id: 'top', label: '俯視 XY 投影', position: [0.6, 6.8, 0.6], target: [0.6, 0.4, 0.5] },
]

// 8 vertices of unit cube [0,1]^3
const CUBE_VERTS: Array<[number, number, number]> = [
  [0, 0, 0],
  [1, 0, 0],
  [1, 1, 0],
  [0, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [1, 1, 1],
  [0, 1, 1],
]
const CUBE_FACES: Array<[number, number, number]> = [
  [0, 1, 2], [0, 2, 3],
  [4, 6, 5], [4, 7, 6],
  [0, 4, 5], [0, 5, 1],
  [3, 2, 6], [3, 6, 7],
  [1, 5, 6], [1, 6, 2],
  [0, 3, 7], [0, 7, 4],
]
const CUBE_EDGES: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
]

export default function VectorSpace3DLab() {
  const [presetId, setPresetId] = useState<MatrixPresetId>('shear')
  const [morph, setMorph] = useState(0.85)
  const [playing, setPlaying] = useState(true)

  const preset = MATRIX_PRESETS[presetId]
  const curMat = useMemo(() => lerpMat3(preset.mat, morph), [preset, morph])
  const curDet = useMemo(() => Math.abs(det3(curMat)), [curMat])

  const stateRef = useRef({ preset, morph, playing })
  useEffect(() => {
    stateRef.current = { preset, morph, playing }
  }, [preset, morph, playing])

  const labels: Label3D[] = useMemo(() => {
    const ti = mulMat3(curMat, [1, 0, 0])
    const tj = mulMat3(curMat, [0, 1, 0])
    const tk = mulMat3(curMat, [0, 0, 1])
    return [
      { id: 'i', text: 'Aî', position: [ti[0] * 1.12, ti[1] * 1.12 + 0.12, ti[2] * 1.12], bg: '#ef4444', emphasis: true },
      { id: 'j', text: 'Aĵ', position: [tj[0] * 1.12, tj[1] * 1.12 + 0.12, tj[2] * 1.12], bg: '#10b981', emphasis: true },
      { id: 'k', text: 'Ak̂', position: [tk[0] * 1.12, tk[1] * 1.12 + 0.12, tk[2] * 1.12], bg: '#3b82f6', emphasis: true },
    ]
  }, [curMat])

  const setupScene = useCallback(({ scene, isDark }: Scene3DContext) => {
    const grid = new THREE.GridHelper(6.4, 12, isDark ? '#334155' : '#94a3b8', isDark ? '#1e293b' : '#cbd5e1')
    scene.add(grid)

    // Ghost wireframe of original unit cube [0,1]^3 for comparison
    const ghostGeo = new THREE.BoxGeometry(1, 1, 1)
    ghostGeo.translate(0.5, 0.5, 0.5)
    scene.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(ghostGeo),
        new THREE.LineBasicMaterial({ color: isDark ? '#64748b' : '#94a3b8', transparent: true, opacity: 0.45 }),
      ),
    )

    // Transformed parallelepiped solid + wireframe
    const solidGeo = new THREE.BufferGeometry()
    const solidPos = new Float32Array(CUBE_FACES.length * 3 * 3)
    solidGeo.setAttribute('position', new THREE.BufferAttribute(solidPos, 3))
    const solidMesh = new THREE.Mesh(
      solidGeo,
      new THREE.MeshStandardMaterial({
        color: '#6366f1',
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        roughness: 0.35,
        depthWrite: false,
      }),
    )
    scene.add(solidMesh)

    const edgeGeo = new THREE.BufferGeometry()
    const edgePos = new Float32Array(CUBE_EDGES.length * 2 * 3)
    edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePos, 3))
    const edgeLines = new THREE.LineSegments(
      edgeGeo,
      new THREE.LineBasicMaterial({ color: isDark ? '#a5b4fc' : '#4338ca' }),
    )
    scene.add(edgeLines)

    // 3 transformed basis vectors (ArrowHelpers)
    const origin = new THREE.Vector3(0, 0, 0)
    const arrI = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), origin, 1, '#ef4444', 0.22, 0.13)
    const arrJ = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), origin, 1, '#10b981', 0.22, 0.13)
    const arrK = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), origin, 1, '#3b82f6', 0.22, 0.13)
    scene.add(arrI, arrJ, arrK)

    // Eigenvector invariant span line (highlighted in gold when shear preset active)
    const eigenLineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-2.5, 0, 0),
      new THREE.Vector3(2.8, 0, 0),
    ])
    const eigenLine = new THREE.Line(
      eigenLineGeo,
      new THREE.LineBasicMaterial({ color: '#f59e0b', transparent: true, opacity: 0.75 }),
    )
    scene.add(eigenLine)

    let phase = 1.2
    let syncAcc = 0

    const applyTransform = (t: number, p: MatrixPreset) => {
      const m = lerpMat3(p.mat, t)
      const tv = CUBE_VERTS.map((v) => mulMat3(m, v))

      // Update solid triangles
      const sArr = solidGeo.attributes.position.array as Float32Array
      CUBE_FACES.forEach(([a, b, c], fi) => {
        const va = tv[a]
        const vb = tv[b]
        const vc = tv[c]
        sArr[fi * 9] = va[0]
        sArr[fi * 9 + 1] = va[1]
        sArr[fi * 9 + 2] = va[2]
        sArr[fi * 9 + 3] = vb[0]
        sArr[fi * 9 + 4] = vb[1]
        sArr[fi * 9 + 5] = vb[2]
        sArr[fi * 9 + 6] = vc[0]
        sArr[fi * 9 + 7] = vc[1]
        sArr[fi * 9 + 8] = vc[2]
      })
      solidGeo.attributes.position.needsUpdate = true
      solidGeo.computeVertexNormals()

      // Update wireframe edges
      const eArr = edgeGeo.attributes.position.array as Float32Array
      CUBE_EDGES.forEach(([a, b], ei) => {
        const va = tv[a]
        const vb = tv[b]
        eArr[ei * 6] = va[0]
        eArr[ei * 6 + 1] = va[1]
        eArr[ei * 6 + 2] = va[2]
        eArr[ei * 6 + 3] = vb[0]
        eArr[ei * 6 + 4] = vb[1]
        eArr[ei * 6 + 5] = vb[2]
      })
      edgeGeo.attributes.position.needsUpdate = true

      // Update basis arrows
      const setArrow = (arr: THREE.ArrowHelper, vec: [number, number, number]) => {
        const v3 = new THREE.Vector3(...vec)
        const len = Math.max(0.05, v3.length())
        arr.setDirection(v3.clone().normalize())
        arr.setLength(len, Math.min(0.24, len * 0.25), Math.min(0.14, len * 0.16))
      }
      setArrow(arrI, tv[1])
      setArrow(arrJ, tv[3])
      setArrow(arrK, tv[4])

      eigenLine.visible = Boolean(p.eigenVec)
    }

    applyTransform(stateRef.current.morph, stateRef.current.preset)

    return {
      update(dt: number) {
        let curM = stateRef.current.morph
        if (stateRef.current.playing) {
          phase += dt * 0.9
          curM = 0.5 - 0.5 * Math.cos(phase)
          syncAcc += dt
          if (syncAcc > 0.05) {
            syncAcc = 0
            setMorph(Number(curM.toFixed(2)))
          }
        }
        applyTransform(curM, stateRef.current.preset)
      },
    }
  }, [])

  const matLatex = String.raw`A(t) = \begin{bmatrix}${curMat[0].map((v) => v.toFixed(2)).join(' & ')} \\ ${curMat[1].map((v) => v.toFixed(2)).join(' & ')} \\ ${curMat[2].map((v) => v.toFixed(2)).join(' & ')}\end{bmatrix},\quad |\det A(t)| = \mathbf{${curDet.toFixed(2)}}`

  return (
    <Lab3DViewport
      title="3D 線性變換、行列式體積（|det A|）與特徵向量軸（3Blue1Brown 視角）"
      subtitle="灰色線框為原始單位立方體（體積 = 1）；拉動變換進度觀察 3×3 矩陣如何將空間旋轉、剪拉或壓扁成 2D 平面！"
      filename={`0.1-vector-space-3d-${presetId}.png`}
      presets={PRESETS}
      labels={labels}
      onResetState={() => {
        setPresetId('shear')
        setMorph(0.85)
        setPlaying(true)
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(Object.values(MATRIX_PRESETS) as MatrixPreset[]).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPresetId(p.id)
                    setMorph(1)
                    setPlaying(false)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    presetId === p.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? '暫停變換' : '自動動畫'}
            </button>
          </div>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono-code">
              <span>矩陣變換進度 t（0% 單位矩陣 I → 100% 目標矩陣 A）</span>
              <strong>{Math.round(morph * 100)}%</strong>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={morph}
              onChange={(e) => {
                setPlaying(false)
                setMorph(Number(e.target.value))
              }}
              className="w-full"
            />
          </label>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 space-y-1">
            <div className="text-center overflow-x-auto katex-compact">
              <MathFormula latex={matLatex} />
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] text-center">{preset.note}</p>
          </div>
        </div>
      }
    />
  )
}
