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

const TOKENS = ['AI', 'learns', 'deep', 'math'] as const

const STAGES = [
  { id: 0, name: '1. Embedding + Pos', shape: '(4 × d)', x: -4.2, color: '#3b82f6' },
  { id: 1, name: '2. Multi-Head Attn (3 Heads)', shape: '3 × (4 × d/3)', x: -1.6, color: '#8b5cf6' },
  { id: 2, name: '3. Add & LayerNorm', shape: '(4 × d)', x: 0.7, color: '#10b981' },
  { id: 3, name: '4. FFN Expand (4×d)', shape: '(4 × 4d → d)', x: 2.8, color: '#f59e0b' },
  { id: 4, name: '5. Output Logits', shape: '(4 × |V|)', x: 4.8, color: '#ec4899' },
] as const

// Causal self-attention weights per query token (head-averaged visualization)
const CAUSAL_ATTN: number[][] = [
  [1.0, 0, 0, 0],
  [0.62, 0.38, 0, 0],
  [0.22, 0.54, 0.24, 0],
  [0.18, 0.25, 0.42, 0.15],
]

const PRESETS: CameraPreset[] = [
  { id: 'pipe', label: '3D 張量管線全景', position: [0.4, 5.4, 9.8], target: [0.3, 0.3, 0] },
  { id: 'heads', label: '多頭注意力特寫', position: [-1.4, 3.2, 5.2], target: [-1.5, 0.4, 0] },
  { id: 'top', label: '俯視資料流', position: [0.3, 11.4, 0.4], target: [0.3, 0, 0] },
]

export default function Transformer3DLab() {
  const [activeStage, setActiveStage] = useState(1)
  const [queryIdx, setQueryIdx] = useState(3) // 0..3 ("math")
  const [playing, setPlaying] = useState(true)

  const stateRef = useRef({ activeStage, queryIdx, playing })
  useEffect(() => {
    stateRef.current = { activeStage, queryIdx, playing }
  }, [activeStage, queryIdx, playing])

  const labels: Label3D[] = useMemo(() => {
    const base: Label3D[] = STAGES.map((st) => ({
      id: `st-${st.id}`,
      text: `${st.name} ${st.shape}`,
      position: [st.x, st.id === 3 ? 2.45 : 1.95, 0],
      bg: activeStage === st.id ? st.color : undefined,
      emphasis: activeStage === st.id,
    }))
    TOKENS.forEach((tok, idx) => {
      const z = (idx - 1.5) * 0.85
      base.push({
        id: `tok-${idx}`,
        text: tok,
        position: [-5.35, 0.15, z],
        bg: queryIdx === idx ? '#7c3aed' : undefined,
        emphasis: queryIdx === idx,
      })
    })
    return base
  }, [activeStage, queryIdx])

  const setupScene = useCallback(({ scene, isDark }: Scene3DContext) => {
    const grid = new THREE.GridHelper(13, 26, isDark ? '#334155' : '#94a3b8', isDark ? '#1e293b' : '#cbd5e1')
    grid.position.y = -1.75
    scene.add(grid)

    const stageGroups: THREE.Group[] = []
    const stageHighlightMats: THREE.MeshStandardMaterial[][] = []

    const makeBlock = (w: number, h: number, d: number, hex: string, x: number, y: number, z: number) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.3,
        metalness: 0.12,
        transparent: true,
        opacity: 0.88,
        emissive: hex,
        emissiveIntensity: 0.1,
      })
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
      mesh.position.set(x, y, z)
      mesh.add(
        new THREE.LineSegments(
          new THREE.EdgesGeometry(mesh.geometry),
          new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25 }),
        ),
      )
      return { mesh, mat }
    }

    // Stage 0: Input Embedding + Pos (4 token bars along Z)
    {
      const g = new THREE.Group()
      const mats: THREE.MeshStandardMaterial[] = []
      for (let t = 0; t < 4; t++) {
        const { mesh, mat } = makeBlock(0.65, 1.3, 0.55, '#3b82f6', STAGES[0].x, 0, (t - 1.5) * 0.85)
        g.add(mesh)
        mats.push(mat)
      }
      scene.add(g)
      stageGroups.push(g)
      stageHighlightMats.push(mats)
    }

    // Stage 1: Multi-Head Attention (3 stacked parallel 3D Head slices along Y!)
    {
      const g = new THREE.Group()
      const mats: THREE.MeshStandardMaterial[] = []
      const headCols = ['#7c3aed', '#8b5cf6', '#a855f7']
      for (let h = 0; h < 3; h++) {
        const y = (h - 1) * 0.95
        for (let t = 0; t < 4; t++) {
          const { mesh, mat } = makeBlock(0.9, 0.48, 0.52, headCols[h], STAGES[1].x, y, (t - 1.5) * 0.85)
          g.add(mesh)
          mats.push(mat)
        }
      }
      scene.add(g)
      stageGroups.push(g)
      stageHighlightMats.push(mats)
    }

    // Stage 2: Add & LayerNorm
    {
      const g = new THREE.Group()
      const mats: THREE.MeshStandardMaterial[] = []
      for (let t = 0; t < 4; t++) {
        const { mesh, mat } = makeBlock(0.55, 1.3, 0.55, '#10b981', STAGES[2].x, 0, (t - 1.5) * 0.85)
        g.add(mesh)
        mats.push(mat)
      }
      scene.add(g)
      stageGroups.push(g)
      stageHighlightMats.push(mats)
    }

    // Stage 3: FFN Expand (4x taller 3D slab showing d -> 4d expansion!)
    {
      const g = new THREE.Group()
      const mats: THREE.MeshStandardMaterial[] = []
      for (let t = 0; t < 4; t++) {
        const { mesh, mat } = makeBlock(0.85, 2.75, 0.55, '#f59e0b', STAGES[3].x, 0.35, (t - 1.5) * 0.85)
        g.add(mesh)
        mats.push(mat)
      }
      scene.add(g)
      stageGroups.push(g)
      stageHighlightMats.push(mats)
    }

    // Stage 4: Output Logits
    {
      const g = new THREE.Group()
      const mats: THREE.MeshStandardMaterial[] = []
      for (let t = 0; t < 4; t++) {
        const { mesh, mat } = makeBlock(0.55, 1.6, 0.55, '#ec4899', STAGES[4].x, 0.1, (t - 1.5) * 0.85)
        g.add(mesh)
        mats.push(mat)
      }
      scene.add(g)
      stageGroups.push(g)
      stageHighlightMats.push(mats)
    }

    // Curved 3D Residual Skip Connection Pipe (Stage 0 -> Stage 2 arching underneath!)
    const skipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(STAGES[0].x, -0.75, 0),
      new THREE.Vector3(-2.0, -1.65, 1.55),
      new THREE.Vector3(-0.3, -1.65, 1.55),
      new THREE.Vector3(STAGES[2].x, -0.75, 0),
    ])
    const skipTube = new THREE.Mesh(
      new THREE.TubeGeometry(skipCurve, 32, 0.065, 10, false),
      new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#10b981', emissiveIntensity: 0.35 }),
    )
    scene.add(skipTube)

    // Inter-stage dataflow pipes (straight translucent rails)
    for (let s = 0; s < STAGES.length - 1; s++) {
      for (let t = 0; t < 4; t++) {
        const z = (t - 1.5) * 0.85
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(STAGES[s].x + 0.4, 0, z),
          new THREE.Vector3(STAGES[s + 1].x - 0.4, 0, z),
        ])
        scene.add(
          new THREE.Line(
            lineGeo,
            new THREE.LineBasicMaterial({ color: isDark ? '#475569' : '#94a3b8', transparent: true, opacity: 0.45 }),
          ),
        )
      }
    }

    // Dynamic 3D Causal Attention Arcs above Stage 1 connecting queryIdx to key tokens <= queryIdx
    const attnArcGroup = new THREE.Group()
    scene.add(attnArcGroup)
    const arcTubes: THREE.Mesh[] = []

    const rebuildArcs = (qIdx: number) => {
      while (arcTubes.length) {
        const m = arcTubes.pop()!
        attnArcGroup.remove(m)
        m.geometry.dispose()
        ;(m.material as THREE.Material).dispose()
      }
      const qz = (qIdx - 1.5) * 0.85
      const weights = CAUSAL_ATTN[qIdx]
      for (let k = 0; k <= qIdx; k++) {
        const w = weights[k]
        if (w <= 0.01) continue
        const kz = (k - 1.5) * 0.85
        const midZ = (qz + kz) / 2
        const arcH = 1.65 + Math.abs(qIdx - k) * 0.45
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(STAGES[1].x, 1.25, qz),
          new THREE.Vector3(STAGES[1].x, arcH, midZ),
          new THREE.Vector3(STAGES[1].x, 1.25, kz),
        )
        const mesh = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 20, 0.025 + w * 0.06, 8, false),
          new THREE.MeshStandardMaterial({
            color: '#facc15',
            emissive: '#f59e0b',
            emissiveIntensity: 0.55,
          }),
        )
        attnArcGroup.add(mesh)
        arcTubes.push(mesh)
      }
    }

    // Traveling glowing tensor pulse orbs moving across stages
    const pulseOrbs = Array.from({ length: 4 }, (_, t) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 16),
        new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#facc15', emissiveIntensity: 0.8 }),
      )
      m.position.set(STAGES[0].x, 0, (t - 1.5) * 0.85)
      scene.add(m)
      return m
    })

    let lastQ = -1
    let stageClock = 0

    return {
      update(dt: number, elapsed: number) {
        if (stateRef.current.playing) {
          stageClock += dt
          if (stageClock > 1.35) {
            stageClock = 0
            setActiveStage((prev) => (prev + 1) % STAGES.length)
          }
        }
        const curStage = stateRef.current.activeStage
        const curQ = stateRef.current.queryIdx

        if (lastQ !== curQ) {
          lastQ = curQ
          rebuildArcs(curQ)
        }

        // Highlight active stage blocks
        stageHighlightMats.forEach((mats, si) => {
          const isAct = si === curStage
          mats.forEach((m) => {
            m.opacity = isAct ? 0.96 : 0.48
            m.emissiveIntensity = isAct ? 0.35 + 0.15 * Math.sin(elapsed * 5) : 0.06
          })
        })

        // Glide pulse orbs to current stage X
        const targetX = STAGES[curStage].x
        pulseOrbs.forEach((orb, idx) => {
          orb.position.x += (targetX - orb.position.x) * Math.min(1, dt * 6)
          orb.scale.setScalar(idx === curQ ? 1.35 : 0.85)
        })
      },
    }
  }, [])

  return (
    <Lab3DViewport
      title="3D Transformer 張量管線流（Multi-Head Attention × 殘差通道 × FFN 4× 膨脹）"
      subtitle="像 X 光透視 LLM 內部：觀察 4 個 Token 向量如何穿過 3 層平行注意力頭、綠色殘差捷徑管，再於 FFN 層向上膨脹 4 倍抽取語義！"
      filename="7.5-transformer-3d.png"
      presets={PRESETS}
      labels={labels}
      onResetState={() => {
        setActiveStage(1)
        setQueryIdx(3)
        setPlaying(true)
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">查詢詞 Query Token：</span>
              {TOKENS.map((tok, i) => (
                <button
                  key={tok}
                  type="button"
                  onClick={() => setQueryIdx(i)}
                  className={`px-2.5 py-1 rounded-lg font-mono-code font-bold cursor-pointer transition-colors ${
                    queryIdx === i
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {tok}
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
                {playing ? '暫停流動' : '自動流動'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false)
                  setActiveStage((prev) => (prev + 1) % STAGES.length)
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <StepForward className="w-3.5 h-3.5" />
                下一階段
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 text-[11px]">
            {STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setPlaying(false)
                  setActiveStage(st.id)
                }}
                className={`px-2 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                  activeStage === st.id
                    ? 'text-white font-bold shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
                style={activeStage === st.id ? { backgroundColor: st.color } : undefined}
              >
                {st.name}
              </button>
            ))}
          </div>

          <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-center overflow-x-auto katex-compact">
            <MathFormula
              latex={String.raw`X' = \text{LN}\big(X + \text{MHA}(X)\big) \;\longrightarrow\; Y = \text{LN}\big(X' + \text{FFN}_{d\to 4d\to d}(X')\big)`}
            />
          </div>
        </div>
      }
    />
  )
}
