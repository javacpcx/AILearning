import { BookMarked, Compass, FlaskConical, LayoutGrid, Moon, Sigma, Sun, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AiTutorDrawer } from './components/AiTutorDrawer'
import { AuthorView } from './components/AuthorView'
import { GlossaryView } from './components/GlossaryView'
import { LabView } from './components/LabView'
import { PosterGridView } from './components/PosterGridView'
import { RoadmapView } from './components/RoadmapView'
import { CURRICULUM_UNITS, getUnitById } from './data/curriculum'
import type { LayerId, ViewMode } from './types/curriculum'

export function App() {
  const [view, setView] = useState<ViewMode>('poster')
  const [selectedUnitId, setSelectedUnitId] = useState<string>('1.6')
  const [layerFilter, setLayerFilter] = useState<LayerId | 'ALL'>('ALL')
  const [dark, setDark] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  const selectedUnit = getUnitById(selectedUnitId) ?? CURRICULUM_UNITS[0]

  const openUnitLab = (unitId: string) => {
    setSelectedUnitId(unitId)
    setView('lab')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openLayerInPoster = (layerId: LayerId) => {
    setLayerFilter(layerId)
    setView('poster')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen grid-paper flex flex-col transition-colors duration-200">
      {/* Top Sticky Scientific Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setView('roadmap')}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs group-hover:bg-indigo-700 transition-colors">
              <Sigma className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base tracking-tight text-[var(--text-primary)] leading-tight">
                AI 向量知識學程
              </div>
              <div className="text-[10.5px] font-mono-code text-emerald-600 dark:text-emerald-400 font-semibold">
                10 Layers · 51/51 Labs Ready ✓
              </div>
            </div>
          </button>

          {/* 4-View Switcher */}
          <nav className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-1 gap-0.5">
            {(
              [
                ['roadmap', '知識路線圖', Compass],
                ['poster', '海報卡片牆', LayoutGrid],
                ['lab', '互動實驗室', FlaskConical],
                ['glossary', '專有名詞', BookMarked],
                ['author', '關於作者', UserRound],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  view === id
                    ? 'bg-[var(--bg-surface)] text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-indigo-400 transition-colors cursor-pointer"
            title={dark ? '切換至科研方格紙亮色模式' : '切換至深色模式'}
          >
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            <span className="hidden md:inline">{dark ? '亮色方格' : '深色模式'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {view === 'roadmap' && (
          <RoadmapView
            onSelectUnit={openUnitLab}
            onFilterLayerInPoster={openLayerInPoster}
          />
        )}
        {view === 'poster' && (
          <PosterGridView
            initialLayerFilter={layerFilter}
            onLayerFilterChange={setLayerFilter}
            onSelectUnit={openUnitLab}
          />
        )}
        {view === 'lab' && (
          <LabView
            unit={selectedUnit}
            onSelectUnit={openUnitLab}
            onBackToPoster={() => setView('poster')}
          />
        )}
        {view === 'glossary' && <GlossaryView onSelectUnit={openUnitLab} />}
        {view === 'author' && <AuthorView onSelectUnit={openUnitLab} />}
      </main>

      {/* Floating Context-Aware AI Tutor Drawer */}
      <AiTutorDrawer currentView={view} activeUnit={selectedUnit} />

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 py-4 px-4 text-center text-xs text-[var(--text-secondary)]">
        AI 全領域互動向量圖學程（10 層 51 單元 ＋ 語音教學 ＋ AI 助教）｜作者：
        <button
          type="button"
          onClick={() => {
            setView('author')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
        >
          林岱銳 Dai-Rui Lin, Ph.D.
        </button>
      </footer>
    </div>
  )
}

export default App
