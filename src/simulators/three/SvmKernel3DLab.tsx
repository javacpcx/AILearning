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

interface DataPt {
  x1: number
  x2: number
  cls: 1 | -1
  isSV: boolean
}

// Deterministic concentric ring dataset (inner blue +1, outer red -1)
const RING_POINTS: DataPt[] = (() => {
  const pts: DataPt[] = []
  // Inner class (+1): radius ~ 0.65 .. 1.05
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2 + (i % 2) * 0.08
    const r = i % 3 === 0 ? 1.04 : 0.48 + (i % 4) * 0.14
    pts.push({
      x1: Math.cos(angle) * r,
      x2: Math.sin(angle) * r,
      cls: 1,
      isSV: r > 1.0,
    })
  }
  // Outer class (-1): radius ~ 1.75 .. 2.35
  for (let i = 0; i < 30; i++) {
    const angle = (i / 30) * Math.PI * 2 + (i % 2) * 0.06
    const r = i % 5 === 0 ? 1.72 : 1.92 + (i % 4) * 0.14
    pts.push({
      x1: Math.cos(angle) * r,
      x2: Math.sin(angle) * r,
      cls: -1,
      isSV: r < 1.75,
    })
  }
  return pts
})()

const PRESETS: CameraPreset[] = [
  { id: 'lift3d', label: '3D 升維視角', position: [5.2, 4.1, 5.2], target: [0, 1.1, 0] },
  { id: 'top2d', label: '2D 俯視（不可分）', position: [0.01, 8.6, 0.01], target: [0, 0.4, 0] },
  { id: 'slice', label: '側面一刀切', position: [6.8, 1.55, 0.3], target: [0, 1.2, 0] },
]

export default function SvmKernel3DLab() {
  const [lift, setLift] = useState(1.0) // 0 = flat 2D, 1 = full 3D paraboloid lift
  const [planeHeight, setPlaneHeight] = useState(1.25)
  const [showMargins, setShowMargins] = useState(true)
  const [autoMorph, setAutoMorph] = useState(false)

  const stateRef = useRef({ lift, planeHeight, showMargins, autoMorph })
  useEffect(() => {
    stateRef.current = { lift, planeHeight, showMargins, autoMorph }
  }, [lift, planeHeight, showMargins, autoMorph])

  // Compute accuracy of horizontal cutting hyperplane z = planeHeight at current lift
  const stats = useMemo(() => {
    let correct = 0
    for (const p of RING_POINTS) {
      const z = lift * 0.62 * (p.x1 * p.x1 + p.x2 * p.x2)
      const pred: 1 | -1 = z < planeHeight ? 1 : -1
      if (pred === p.cls) correct++
    }
    return { acc: (correct / RING_POINTS.length) * 100, correct, total: RING_POINTS.length }
  }, [lift, planeHeight])

  const labels: Label3D[] = useMemo(
    () => [
      { id: 'x1', text: 'x₁', position: [3.1, 0.1, 0] },
      { id: 'x2', text: 'x₂', position: [0, 0.1, 3.1] },
      { id: 'z', text: 'z = φ(x) = x₁² + x₂²', position: [0, 3.3, 0], bg: '#4f46e5', emphasis: true },
      {
        id: 'plane',
        text: `Hyperplane z = ${planeHeight.toFixed(2)}`,
        position: [2.25, planeHeight + 0.12, -2.0],
        bg: '#059669',
        emphasis: true,
      },
    ],
    [planeHeight],
  )

  const setupScene = useCallback(({ scene, isDark }: Scene3DContext) => {
    const grid = new THREE.GridHelper(6.4, 12, isDark ? '#334155' : '#94a3b8', isDark ? '#1e293b' : '#cbd5e1')
    scene.add(grid)

    // Vertical z-axis stem
    const zAxisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 3.3, 0),
    ])
    scene.add(new THREE.Line(zAxisGeo, new THREE.LineBasicMaterial({ color: '#6366f1' })))

    // Translucent 3D Paraboloid mesh (updates Y scale smoothly with lift)
    const radSeg = 36
    const ringSeg = 22
    const paraGeo = new THREE.PlaneGeometry(5.2, 5.2, radSeg, ringSeg)
    paraGeo.rotateX(-Math.PI / 2)
    const baseXZ: Array<[number, number]> = []
    const pa = paraGeo.attributes.position
    for (let i = 0; i < pa.count; i++) {
      baseXZ.push([pa.getX(i), pa.getZ(i)])
    }
    const paraMesh = new THREE.Mesh(
      paraGeo,
      new THREE.MeshStandardMaterial({
        color: isDark ? '#6366f1' : '#818cf8',
        wireframe: true,
        transparent: true,
        opacity: isDark ? 0.2 : 0.24,
      }),
    )
    scene.add(paraMesh)

    // Translucent cutting Hyperplane + Margin slabs (+1 / -1)
    const planeGeo = new THREE.PlaneGeometry(5.6, 5.6)
    planeGeo.rotateX(-Math.PI / 2)
    const cutPlane = new THREE.Mesh(
      planeGeo,
      new THREE.MeshStandardMaterial({
        color: '#10b981',
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    )
    const cutBorder = new THREE.LineSegments(
      new THREE.EdgesGeometry(planeGeo),
      new THREE.LineBasicMaterial({ color: '#10b981' }),
    )
    cutPlane.add(cutBorder)
    scene.add(cutPlane)

    const makeMarginSlab = (color: string) => {
      const m = new THREE.Mesh(
        planeGeo.clone(),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.1,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      )
      const b = new THREE.LineSegments(
        new THREE.EdgesGeometry(planeGeo),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5 }),
      )
      m.add(b)
      scene.add(m)
      return m
    }
    const upperMargin = makeMarginSlab('#f43f5e')
    const lowerMargin = makeMarginSlab('#3b82f6')

    // Data point spheres + Support Vector halo rings + vertical drop lines
    const ptMeshes: Array<{
      mesh: THREE.Mesh
      ring?: THREE.Mesh
      stemGeo: THREE.BufferGeometry
      pt: DataPt
    }> = []

    const sphereGeo = new THREE.SphereGeometry(0.11, 20, 20)
    const svRingGeo = new THREE.TorusGeometry(0.18, 0.028, 12, 24)
    svRingGeo.rotateX(Math.PI / 2)

    for (const pt of RING_POINTS) {
      const color = pt.cls === 1 ? '#3b82f6' : '#f43f5e'
      const mesh = new THREE.Mesh(
        sphereGeo,
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.25,
          metalness: 0.15,
          emissive: color,
          emissiveIntensity: pt.isSV ? 0.35 : 0.12,
        }),
      )
      scene.add(mesh)

      let ring: THREE.Mesh | undefined
      if (pt.isSV) {
        ring = new THREE.Mesh(
          svRingGeo,
          new THREE.MeshBasicMaterial({ color: '#f59e0b' }),
        )
        scene.add(ring)
      }

      const stemGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(pt.x1, 0, pt.x2),
        new THREE.Vector3(pt.x1, 0.01, pt.x2),
      ])
      scene.add(
        new THREE.Line(
          stemGeo,
          new THREE.LineBasicMaterial({
            color,
            transparent: true,
            opacity: 0.25,
          }),
        ),
      )
      ptMeshes.push({ mesh, ring, stemGeo, pt })
    }

    let morphPhase = Math.PI / 2
    let syncAcc = 0

    const applyGeometry = (curLift: number, curH: number, showM: boolean) => {
      // Update paraboloid height
      const attr = paraGeo.attributes.position
      for (let i = 0; i < baseXZ.length; i++) {
        const [bx, bz] = baseXZ[i]
        const r2 = bx * bx + bz * bz
        attr.setY(i, Math.min(3.5, curLift * 0.62 * r2))
      }
      attr.needsUpdate = true
      paraMesh.visible = curLift > 0.03

      // Update points & stems
      for (const item of ptMeshes) {
        const y = curLift * 0.62 * (item.pt.x1 ** 2 + item.pt.x2 ** 2) + 0.08
        item.mesh.position.set(item.pt.x1, y, item.pt.x2)
        if (item.ring) {
          item.ring.position.set(item.pt.x1, y, item.pt.x2)
          item.ring.visible = curLift > 0.2
        }
        const sArr = item.stemGeo.attributes.position.array as Float32Array
        sArr[4] = y
        item.stemGeo.attributes.position.needsUpdate = true
      }

      cutPlane.position.y = curH
      cutPlane.visible = curLift > 0.12
      upperMargin.position.y = curH + 0.42 * curLift
      lowerMargin.position.y = Math.max(0.05, curH - 0.42 * curLift)
      upperMargin.visible = showM && curLift > 0.25
      lowerMargin.visible = showM && curLift > 0.25
    }

    applyGeometry(stateRef.current.lift, stateRef.current.planeHeight, stateRef.current.showMargins)

    return {
      update(dt: number) {
        let curLift = stateRef.current.lift
        if (stateRef.current.autoMorph) {
          morphPhase += dt * 1.1
          curLift = 0.5 + 0.5 * Math.sin(morphPhase)
          syncAcc += dt
          if (syncAcc > 0.05) {
            syncAcc = 0
            setLift(Number(curLift.toFixed(2)))
          }
        }
        applyGeometry(curLift, stateRef.current.planeHeight, stateRef.current.showMargins)
      },
    }
  }, [])

  return (
    <Lab3DViewport
      title="SVM 核技巧（Kernel Trick）：2D 不可分同心圓 → 3D 拋物面一刀切開"
      subtitle="拖動「升維強度」從 0%（平坦 2D）拉至 100%（3D 拋物面），親眼見證非線性問題在更高維空間變成一片線性超平面！"
      filename="1.6-svm-kernel-3d.png"
      presets={PRESETS}
      labels={labels}
      onResetState={() => {
        setLift(1.0)
        setPlaneHeight(1.25)
        setShowMargins(true)
        setAutoMorph(false)
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs items-center">
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-indigo-600 dark:text-indigo-400 font-semibold">升維映射強度 λ</span>
                <strong>{Math.round(lift * 100)}%</strong>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={lift}
                onChange={(e) => {
                  setAutoMorph(false)
                  setLift(Number(e.target.value))
                }}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono-code">
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">超平面高度 z₀</span>
                <strong>{planeHeight.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={0.3}
                max={2.6}
                step={0.05}
                value={planeHeight}
                onChange={(e) => setPlaneHeight(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2 justify-start sm:justify-end">
              <button
                type="button"
                onClick={() => setAutoMorph((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                {autoMorph ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {autoMorph ? '停止動畫' : '自動升維動畫'}
              </button>
              <button
                type="button"
                onClick={() => setShowMargins((v) => !v)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  showMargins
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {showMargins ? '✓ 顯示邊界層' : '顯示邊界層'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2">
            <div className="overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`\phi(x_1, x_2) = \big(x_1,\; x_2,\; ${lift.toFixed(2)}(x_1^2 + x_2^2)\big)`}
              />
            </div>
            <div className="font-mono-code font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
              超平面分類準確率：{stats.acc.toFixed(1)}% ({stats.correct}/{stats.total})
            </div>
          </div>
        </div>
      }
    />
  )
}
