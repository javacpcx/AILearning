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

interface GaussComp {
  mux: number
  muz: number
  sx: number
  sz: number
  weight: number
  color: string
}

// True 3 Gaussian cluster centers on the 2D floor
const DATA_PTS: Array<[number, number, number]> = (() => {
  const centers: Array<[number, number, number, number]> = [
    [-1.45, -1.05, 0.42, 0],
    [1.45, -0.65, 0.52, 1],
    [0.05, 1.55, 0.46, 2],
  ]
  const pts: Array<[number, number, number]> = []
  centers.forEach(([cx, cz, spread, cls]) => {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + cls * 0.7
      const r = spread * (0.35 + ((i * 7) % 10) / 11)
      pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r, cls])
    }
  })
  return pts
})()

// Deterministic EM progression from poor initial guess (iter 0) to crisp fitted mixture (iter 6)
const EM_STATES: GaussComp[][] = Array.from({ length: 7 }, (_, iter) => {
  const t = iter / 6
  const ease = 1 - (1 - t) ** 2.2
  return [
    {
      mux: -0.45 + (-1.45 - -0.45) * ease,
      muz: -0.15 + (-1.05 - -0.15) * ease,
      sx: 1.15 + (0.52 - 1.15) * ease,
      sz: 1.05 + (0.48 - 1.05) * ease,
      weight: 0.34,
      color: '#3b82f6',
    },
    {
      mux: 0.55 + (1.45 - 0.55) * ease,
      muz: 0.25 + (-0.65 - 0.25) * ease,
      sx: 1.2 + (0.62 - 1.2) * ease,
      sz: 1.05 + (0.55 - 1.05) * ease,
      weight: 0.33,
      color: '#f43f5e',
    },
    {
      mux: 0.25 + (0.05 - 0.25) * ease,
      muz: 0.35 + (1.55 - 0.35) * ease,
      sx: 1.18 + (0.56 - 1.18) * ease,
      sz: 1.15 + (0.5 - 1.15) * ease,
      weight: 0.33,
      color: '#10b981',
    },
  ]
})

function evalGaussian2D(x: number, z: number, c: GaussComp): number {
  const dx = (x - c.mux) / c.sx
  const dz = (z - c.muz) / c.sz
  const norm = 1 / (2 * Math.PI * c.sx * c.sz)
  return c.weight * norm * Math.exp(-0.5 * (dx * dx + dz * dz))
}

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: '3D 機率山峰', position: [5.4, 4.4, 5.4], target: [0, 0.5, 0] },
  { id: 'low', label: '側面鐘形高度', position: [6.8, 1.75, 2.2], target: [0, 0.7, 0] },
  { id: 'top', label: '俯視軟分群', position: [0.01, 8.6, 0.01], target: [0, 0.2, 0] },
]

export default function Gmm3DLab() {
  const [iter, setIter] = useState(6)
  const [playing, setPlaying] = useState(false)

  const comps = EM_STATES[iter]
  const stateRef = useRef({ iter, playing })
  useEffect(() => {
    stateRef.current = { iter, playing }
  }, [iter, playing])

  const logLik = useMemo(() => {
    let ll = 0
    for (const [x, z] of DATA_PTS) {
      const p = comps.reduce((acc, c) => acc + evalGaussian2D(x, z, c), 1e-9)
      ll += Math.log(p)
    }
    return ll
  }, [comps])

  const labels: Label3D[] = useMemo(
    () =>
      comps.map((c, idx) => {
        const peakY = evalGaussian2D(c.mux, c.muz, c) * 9.5 + 0.3
        return {
          id: `g-${idx}`,
          text: `Cluster ${idx + 1} (μ${idx + 1})`,
          position: [c.mux, peakY, c.muz],
          bg: c.color,
          emphasis: true,
        }
      }),
    [comps],
  )

  const setupScene = useCallback(({ scene, isDark }: Scene3DContext) => {
    const grid = new THREE.GridHelper(6.6, 14, isDark ? '#334155' : '#94a3b8', isDark ? '#1e293b' : '#cbd5e1')
    grid.position.y = -0.02
    scene.add(grid)

    // Data points on the floor
    const dotGeo = new THREE.SphereGeometry(0.085, 16, 16)
    const clsHex = ['#3b82f6', '#f43f5e', '#10b981']
    for (const [x, z, cls] of DATA_PTS) {
      const m = new THREE.Mesh(
        dotGeo,
        new THREE.MeshStandardMaterial({ color: clsHex[cls], roughness: 0.3 }),
      )
      m.position.set(x, 0.06, z)
      scene.add(m)
    }

    // Dynamic 3D Gaussian Mixture Probability Density Surface
    const seg = 58
    const surfGeo = new THREE.PlaneGeometry(6.0, 6.0, seg, seg)
    surfGeo.rotateX(-Math.PI / 2)
    const count = surfGeo.attributes.position.count
    const colors = new Float32Array(count * 3)
    surfGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const surfMesh = new THREE.Mesh(
      surfGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.35,
        metalness: 0.08,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.86,
      }),
    )
    scene.add(surfMesh)

    const wireGeo = surfGeo.clone()
    const wireMesh = new THREE.Mesh(
      wireGeo,
      new THREE.MeshBasicMaterial({
        color: isDark ? '#e2e8f0' : '#0f172a',
        wireframe: true,
        transparent: true,
        opacity: 0.08,
      }),
    )
    scene.add(wireMesh)

    const cCols = [new THREE.Color('#3b82f6'), new THREE.Color('#f43f5e'), new THREE.Color('#10b981')]
    const baseCol = new THREE.Color(isDark ? '#1e293b' : '#cbd5e1')
    const tmpCol = new THREE.Color()

    const rebuildSurface = (curIter: number) => {
      const cs = EM_STATES[curIter]
      const pos = surfGeo.attributes.position
      const wPos = wireGeo.attributes.position
      const colAttr = surfGeo.attributes.color as THREE.BufferAttribute

      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        const z = pos.getZ(i)
        const p0 = evalGaussian2D(x, z, cs[0])
        const p1 = evalGaussian2D(x, z, cs[1])
        const p2 = evalGaussian2D(x, z, cs[2])
        const total = p0 + p1 + p2
        const y = Math.min(3.2, total * 9.5)
        pos.setY(i, y)
        wPos.setY(i, y + 0.01)

        // Blend component colors by soft posterior responsibility γ_ik!
        if (total > 0.004) {
          const r0 = p0 / total
          const r1 = p1 / total
          const r2 = p2 / total
          const fade = Math.min(1, total * 18)
          tmpCol.setRGB(
            (cCols[0].r * r0 + cCols[1].r * r1 + cCols[2].r * r2) * fade + baseCol.r * (1 - fade),
            (cCols[0].g * r0 + cCols[1].g * r1 + cCols[2].g * r2) * fade + baseCol.g * (1 - fade),
            (cCols[0].b * r0 + cCols[1].b * r1 + cCols[2].b * r2) * fade + baseCol.b * (1 - fade),
          )
        } else {
          tmpCol.copy(baseCol)
        }
        colAttr.setXYZ(i, tmpCol.r, tmpCol.g, tmpCol.b)
      }
      pos.needsUpdate = true
      wPos.needsUpdate = true
      colAttr.needsUpdate = true
      surfGeo.computeVertexNormals()
    }

    let lastDrawn = -1
    let accum = 0

    return {
      update(dt: number) {
        if (stateRef.current.playing) {
          accum += dt
          if (accum > 0.85) {
            accum = 0
            setIter((prev) => (prev + 1) % EM_STATES.length)
          }
        }
        if (lastDrawn !== stateRef.current.iter) {
          lastDrawn = stateRef.current.iter
          rebuildSurface(lastDrawn)
        }
      },
    }
  }, [])

  return (
    <Lab3DViewport
      title="3D 高斯混合模型（GMM）機率密度山峰與 EM 迭代收斂"
      subtitle="曲面高度＝聯合機率密度 p(x)，顏色依後驗責任度 γᵢₖ 平滑混色——按下播放見證 3 座高斯鐘形山峰如何逐輪移動並貼合資料群集！"
      filename={`3.4-gmm-3d-iter-${iter}.png`}
      presets={PRESETS}
      labels={labels}
      onResetState={() => {
        setIter(0)
        setPlaying(true)
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? '暫停 EM' : '播放 EM 迭代'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false)
                  setIter((prev) => (prev + 1) % EM_STATES.length)
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <StepForward className="w-3.5 h-3.5" />
                單步 E→M
              </button>
            </div>
            <div className="font-mono-code text-xs font-bold text-emerald-600 dark:text-emerald-400">
              EM Iter {iter} / 6 · Log-Likelihood = {logLik.toFixed(1)}
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={6}
            step={1}
            value={iter}
            onChange={(e) => {
              setPlaying(false)
              setIter(Number(e.target.value))
            }}
            className="w-full"
          />

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-center overflow-x-auto katex-compact">
            <MathFormula
              latex={String.raw`p(\mathbf{x}) = \sum_{k=1}^{3} \pi_k\,\mathcal{N}(\mathbf{x}\mid \boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k)\quad (\text{山谷交界處呈現軟分群漸層混色})`}
            />
          </div>
        </div>
      }
    />
  )
}
