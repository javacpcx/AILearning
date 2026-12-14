import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { MathFormula } from '../../components/MathFormula'
import {
  type CameraPreset,
  type Label3D,
  Lab3DViewport,
  type Scene3DContext,
} from '../../components/three/Lab3DViewport'

interface WordNode {
  id: string
  word: string
  cluster: 'royalty' | 'tech' | 'fruit'
  pos: [number, number, number]
}

const CLUSTER_COLORS: Record<WordNode['cluster'], string> = {
  royalty: '#8b5cf6',
  tech: '#0ea5e9',
  fruit: '#10b981',
}

const WORDS: WordNode[] = [
  // Royalty / Gender analogy parallelogram: King - Man + Woman ≈ Queen
  { id: 'man', word: 'Man', cluster: 'royalty', pos: [-2.2, 0.3, 1.3] },
  { id: 'woman', word: 'Woman', cluster: 'royalty', pos: [-2.2, 0.3, -1.1] },
  { id: 'king', word: 'King', cluster: 'royalty', pos: [-0.2, 2.0, 1.3] },
  { id: 'queen', word: 'Queen', cluster: 'royalty', pos: [-0.2, 2.0, -1.1] },
  { id: 'prince', word: 'Prince', cluster: 'royalty', pos: [-1.1, 1.5, 1.9] },

  // Tech cluster
  { id: 'iphone', word: 'iPhone', cluster: 'tech', pos: [2.2, 1.5, 1.6] },
  { id: 'chip', word: 'M4 Chip', cluster: 'tech', pos: [2.6, 0.9, 0.7] },
  { id: 'laptop', word: 'MacBook', cluster: 'tech', pos: [1.7, 1.8, 0.5] },
  { id: 'nvidia', word: 'GPU', cluster: 'tech', pos: [2.9, 1.7, -0.2] },

  // Fruit / Nature cluster
  { id: 'banana', word: 'Banana', cluster: 'fruit', pos: [1.6, -1.4, -1.9] },
  { id: 'orange', word: 'Orange', cluster: 'fruit', pos: [2.4, -1.1, -1.2] },
  { id: 'pie', word: 'Apple Pie', cluster: 'fruit', pos: [1.1, -1.8, -1.0] },
  { id: 'orchard', word: 'Orchard', cluster: 'fruit', pos: [2.2, -1.7, -2.3] },
]

// Contextual drift targets for the polysemous word "Apple"
const APPLE_STATIC: [number, number, number] = [1.85, 0.05, -0.35] // awkward midpoint in static Word2Vec!
const APPLE_FRUIT: [number, number, number] = [1.75, -1.35, -1.35] // "I ate a fresh crisp apple."
const APPLE_TECH: [number, number, number] = [2.15, 1.45, 0.95] // "Apple launched the new M4 chip."

function cosineSim(a: [number, number, number], b: [number, number, number]) {
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const na = Math.hypot(...a)
  const nb = Math.hypot(...b)
  return na && nb ? dot / (na * nb) : 0
}

const PRESETS: CameraPreset[] = [
  { id: 'galaxy', label: '全域語意星雲', position: [5.8, 3.6, 6.2], target: [0.4, 0.2, 0] },
  { id: 'analogy', label: '類比平行四邊形', position: [-1.4, 2.2, 5.2], target: [-1.2, 1.15, 0.1] },
  { id: 'drift', label: 'Apple 上下文漂移', position: [6.4, 0.8, 3.4], target: [1.9, 0.0, -0.3] },
]

export default function Embeddings3DLab() {
  const [mode, setMode] = useState<'analogy' | 'drift'>('drift')
  const [appleContext, setAppleContext] = useState<'static' | 'fruit' | 'tech'>('tech')

  const targetApplePos =
    appleContext === 'fruit'
      ? APPLE_FRUIT
      : appleContext === 'tech'
        ? APPLE_TECH
        : APPLE_STATIC

  const stateRef = useRef({ mode, targetApplePos })
  useEffect(() => {
    stateRef.current = { mode, targetApplePos }
  }, [mode, targetApplePos])

  const simTech = useMemo(() => cosineSim(targetApplePos, [2.2, 1.5, 1.6]), [targetApplePos])
  const simFruit = useMemo(() => cosineSim(targetApplePos, [1.6, -1.4, -1.9]), [targetApplePos])

  const labels: Label3D[] = useMemo(() => {
    const base: Label3D[] = WORDS.map((w) => ({
      id: w.id,
      text: w.word,
      position: [w.pos[0], w.pos[1] + 0.24, w.pos[2]],
      bg: mode === 'analogy' && ['king', 'queen', 'man', 'woman'].includes(w.id) ? '#7c3aed' : undefined,
      emphasis: mode === 'analogy' && ['king', 'queen', 'man', 'woman'].includes(w.id),
    }))
    base.push({
      id: 'apple-dynamic',
      text:
        appleContext === 'static'
          ? 'Apple (靜態平均)'
          : appleContext === 'fruit'
            ? 'Apple (水果語境)'
            : 'Apple (科技語境)',
      position: [targetApplePos[0], targetApplePos[1] + 0.34, targetApplePos[2]],
      bg: '#f59e0b',
      emphasis: true,
    })
    return base
  }, [mode, appleContext, targetApplePos])

  const setupScene = useCallback(({ scene, isDark }: Scene3DContext) => {
    const grid = new THREE.GridHelper(8, 16, isDark ? '#334155' : '#94a3b8', isDark ? '#1e293b' : '#cbd5e1')
    grid.position.y = -2.35
    scene.add(grid)

    // Subtle origin axes
    const axes = new THREE.AxesHelper(2.2)
    ;(axes.material as THREE.LineBasicMaterial).transparent = true
    ;(axes.material as THREE.LineBasicMaterial).opacity = 0.35
    scene.add(axes)

    // Render all word spheres + faint origin rays
    const sphereGeo = new THREE.SphereGeometry(0.15, 22, 22)
    for (const w of WORDS) {
      const col = CLUSTER_COLORS[w.cluster]
      const mesh = new THREE.Mesh(
        sphereGeo,
        new THREE.MeshStandardMaterial({
          color: col,
          roughness: 0.28,
          metalness: 0.15,
          emissive: col,
          emissiveIntensity: 0.22,
        }),
      )
      mesh.position.set(...w.pos)
      scene.add(mesh)

      const rayGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(...w.pos),
      ])
      scene.add(
        new THREE.Line(
          rayGeo,
          new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.16 }),
        ),
      )
    }

    // Analogy parallelogram edges: Man -> King, Woman -> Queen, Man -> Woman, King -> Queen
    const findW = (id: string) => new THREE.Vector3(...WORDS.find((x) => x.id === id)!.pos)
    const vMan = findW('man')
    const vWoman = findW('woman')
    const vKing = findW('king')
    const vQueen = findW('queen')

    const analogyGroup = new THREE.Group()
    const addArrow = (from: THREE.Vector3, to: THREE.Vector3, hex: string) => {
      const dir = new THREE.Vector3().subVectors(to, from)
      const len = dir.length()
      const arrow = new THREE.ArrowHelper(dir.normalize(), from, len - 0.16, hex, 0.32, 0.18)
      analogyGroup.add(arrow)
    }
    addArrow(vMan, vKing, '#a855f7')
    addArrow(vWoman, vQueen, '#a855f7')
    addArrow(vMan, vWoman, '#f43f5e')
    addArrow(vKing, vQueen, '#f43f5e')
    scene.add(analogyGroup)

    // Dynamic "Apple" glowing orb + drift trail lines to both Fruit and Tech clusters
    const appleOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 28, 28),
      new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        roughness: 0.2,
        metalness: 0.2,
        emissive: '#f59e0b',
        emissiveIntensity: 0.45,
      }),
    )
    appleOrb.position.set(...stateRef.current.targetApplePos)
    scene.add(appleOrb)

    const driftGroup = new THREE.Group()
    const makeDashLine = (a: [number, number, number], b: [number, number, number], hex: string) => {
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)])
      const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.65 }))
      driftGroup.add(l)
    }
    makeDashLine(APPLE_STATIC, APPLE_TECH, '#0ea5e9')
    makeDashLine(APPLE_STATIC, APPLE_FRUIT, '#10b981')

    // Ghost marker for static midpoint
    const staticGhost = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#94a3b8', wireframe: true }),
    )
    staticGhost.position.set(...APPLE_STATIC)
    driftGroup.add(staticGhost)
    scene.add(driftGroup)

    const targetVec = new THREE.Vector3(...stateRef.current.targetApplePos)

    return {
      update(dt: number, elapsed: number) {
        analogyGroup.visible = stateRef.current.mode === 'analogy'
        driftGroup.visible = stateRef.current.mode === 'drift'
        targetVec.set(...stateRef.current.targetApplePos)
        appleOrb.position.lerp(targetVec, Math.min(1, dt * 6))
        const pulse = 1 + 0.08 * Math.sin(elapsed * 4.2)
        appleOrb.scale.setScalar(pulse)
      },
    }
  }, [])

  return (
    <Lab3DViewport
      title="3D 語意向量星雲：詞向量類比算術 ＆ 多義詞上下文動態漂移"
      subtitle="旋轉 3D 空間觀察語意星團（皇室紫／科技藍／水果綠），切換語境看 Transformer 如何把同一個字「Apple」拉向完全不同的空間座標！"
      filename={`7.2-embeddings-3d-${mode}.png`}
      presets={PRESETS}
      labels={labels}
      onResetState={() => {
        setMode('drift')
        setAppleContext('tech')
      }}
      setupScene={setupScene}
      footer={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setMode('drift')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  mode === 'drift'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                上下文動態漂移（Apple）
              </button>
              <button
                type="button"
                onClick={() => setMode('analogy')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  mode === 'analogy'
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                語意類比平行四邊形（King − Man + Woman）
              </button>
            </div>
          </div>

          {mode === 'drift' ? (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                {(
                  [
                    ['static', '靜態嵌入（Word2Vec）：卡在兩群中間'],
                    ['fruit', '語境 A：「Eat a crisp fresh apple」→ 水果群'],
                    ['tech', '語境 B：「Apple released M4 chip」→ 科技群'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAppleContext(key)}
                    className={`px-2.5 py-2 rounded-lg text-left font-medium border transition-colors cursor-pointer ${
                      appleContext === key
                        ? 'border-amber-500 bg-amber-500/15 text-[var(--text-primary)] font-semibold'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-indigo-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-code">
                <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 flex justify-between">
                  <span className="text-sky-700 dark:text-sky-300 font-semibold">cos(Apple, iPhone)</span>
                  <strong>{simTech.toFixed(3)}</strong>
                </div>
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 flex justify-between">
                  <span className="text-emerald-700 dark:text-emerald-300 font-semibold">cos(Apple, Banana)</span>
                  <strong>{simFruit.toFixed(3)}</strong>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-center overflow-x-auto katex-compact">
              <MathFormula
                latex={String.raw`\vec{v}_{\text{King}} - \vec{v}_{\text{Man}} + \vec{v}_{\text{Woman}} \approx \vec{v}_{\text{Queen}}\quad (\text{紫色與紅色箭頭構成平行四邊形})`}
              />
            </div>
          )}
        </div>
      }
    />
  )
}
