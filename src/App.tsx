import {
  BookMarked,
  Compass,
  FlaskConical,
  Globe,
  KeyRound,
  LayoutGrid,
  Moon,
  Sigma,
  Sun,
  Unlock,
  UserRound,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { AiTutorDrawer } from './components/AiTutorDrawer'
import { AuthorView } from './components/AuthorView'
import { GlossaryView } from './components/GlossaryView'
import { LabView } from './components/LabView'
import { PosterGridView } from './components/PosterGridView'
import { ProUnlockModal } from './components/ProUnlockModal'
import { RoadmapView } from './components/RoadmapView'
import { useProAccess } from './contexts/useProAccess'
import { CURRICULUM_UNITS, getUnitById } from './data/curriculum'
import { PRO_UI } from './i18n/proUiStrings'
import { useI18n } from './i18n/useI18n'
import { type FontScale, LOCALE_LIST, type Locale } from './i18n/types'
import type { LayerId, ViewMode } from './types/curriculum'

const FONT_SCALE_STORAGE_KEY = 'ai_learning_font_scale_v1'

function loadInitialFontScale(): FontScale {
  if (typeof window === 'undefined') return 'md'
  const saved = window.localStorage.getItem(FONT_SCALE_STORAGE_KEY)
  return saved === 'sm' || saved === 'lg' ? saved : 'md'
}

export function App() {
  const { locale, setLocale, t } = useI18n()
  const { unlocked, openModal } = useProAccess()
  const proUi = PRO_UI[locale]
  const [view, setView] = useState<ViewMode>('poster')
  const [selectedUnitId, setSelectedUnitId] = useState<string>('1.6')
  const [layerFilter, setLayerFilter] = useState<LayerId | 'ALL'>('ALL')
  const [dark, setDark] = useState(false)
  const [fontScale, setFontScaleState] = useState<FontScale>(loadInitialFontScale)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  useEffect(() => {
    document.documentElement.dataset.fontScale = fontScale
  }, [fontScale])

  const setFontScale = (next: FontScale) => {
    setFontScaleState(next)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(FONT_SCALE_STORAGE_KEY, next)
    }
  }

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

  const NAV_ITEMS = [
    ['roadmap', t.nav.roadmap, t.nav.roadmapShort, Compass],
    ['poster', t.nav.poster, t.nav.posterShort, LayoutGrid],
    ['lab', t.nav.lab, t.nav.labShort, FlaskConical],
    ['glossary', t.nav.glossary, t.nav.glossaryShort, BookMarked],
    ['author', t.nav.author, t.nav.authorShort, UserRound],
  ] as const

  const FONT_SCALES: Array<[FontScale, string]> = [
    ['sm', t.fontScale.sm],
    ['md', t.fontScale.md],
    ['lg', t.fontScale.lg],
  ]

  return (
    <div className="min-h-screen grid-paper flex flex-col transition-colors duration-200 overflow-x-clip">
      {/* Top Sticky Scientific Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 xl:px-8 h-13 sm:h-15 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setView('roadmap')}
            className="flex items-center gap-2 sm:gap-2.5 text-left cursor-pointer group min-w-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs group-hover:bg-indigo-700 transition-colors shrink-0">
              <Sigma className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs sm:text-base tracking-tight text-[var(--text-primary)] leading-tight truncate">
                {t.brandTitle}
              </div>
              <div className="hidden sm:block text-[10.5px] font-mono-code text-emerald-600 dark:text-emerald-400 font-semibold truncate">
                {t.brandSubtitle}
              </div>
            </div>
          </button>

          {/* Desktop 5-View Switcher */}
          <nav className="hidden lg:inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-1 gap-0.5 shrink-0">
            {NAV_ITEMS.map(([id, label, , Icon]) => (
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
                <span>{label}</span>
              </button>
            ))}
          </nav>

          {/* Right Utility Controls: Pro 3D Unlock + 6-Language Dropdown + S/M/L Font Scale + Theme */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Pro 3D Access Code Button */}
            <button
              type="button"
              onClick={openModal}
              className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                unlocked
                  ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
                  : 'border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white'
              }`}
              title={proUi.modal.title}
            >
              {unlocked ? <Unlock className="w-3.5 h-3.5 shrink-0" /> : <KeyRound className="w-3.5 h-3.5 shrink-0" />}
              <span className="hidden md:inline">{unlocked ? proUi.unlockedBadge : proUi.pro3dBadge}</span>
              <span className="md:hidden">3D</span>
            </button>

            {/* 6-Language Selector */}
            <label className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-indigo-400 transition-colors cursor-pointer">
              <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <select
                aria-label="Language Selector"
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="bg-transparent text-[11px] sm:text-xs font-semibold text-[var(--text-primary)] focus:outline-none cursor-pointer pr-0.5"
              >
                {LOCALE_LIST.map((item) => (
                  <option key={item.code} value={item.code} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                    {item.nativeName}
                  </option>
                ))}
              </select>
            </label>

            {/* Font Size Manual Toggle (Small / Medium / Large) */}
            <div
              role="group"
              aria-label={t.fontScale.ariaLabel}
              className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-0.5"
              title={t.fontScale.ariaLabel}
            >
              {FONT_SCALES.map(([scale, label]) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => setFontScale(scale)}
                  className={`px-1.5 sm:px-2 py-1 rounded-lg text-[10.5px] sm:text-xs font-bold transition-colors cursor-pointer ${
                    fontScale === scale
                      ? 'bg-[var(--bg-surface)] text-indigo-600 dark:text-indigo-400 shadow-2xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-indigo-400 transition-colors cursor-pointer shrink-0"
              title={dark ? t.theme.toLightTitle : t.theme.toDarkTitle}
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              <span className="hidden xl:inline">{dark ? t.theme.light : t.theme.dark}</span>
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Full-Width 5-Tab Bar (< lg) */}
        <nav
          aria-label="Primary Mobile Navigation"
          className="lg:hidden border-t border-[var(--border-subtle)]/80 bg-[var(--bg-surface-alt)]/80 px-2 py-1 grid grid-cols-5 gap-1"
        >
          {NAV_ITEMS.map(([id, fullLabel, shortLabel, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-1 sm:py-1.5 rounded-lg text-[10.5px] sm:text-xs font-semibold transition-all cursor-pointer ${
                view === id
                  ? 'bg-[var(--bg-surface)] text-indigo-600 dark:text-indigo-400 shadow-2xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="sm:hidden">{shortLabel}</span>
              <span className="hidden sm:inline">{fullLabel}</span>
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content Container (widened smoothly for large screens up to 1680px) */}
      <main className="flex-1 max-w-[1680px] w-full min-w-0 mx-auto px-3 sm:px-6 xl:px-8 py-4 sm:py-6">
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

      {/* Pro 3D Access Code Unlock Modal */}
      <ProUnlockModal />

      {/* Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 pt-4 pb-20 sm:pb-4 px-4 text-center text-xs text-[var(--text-secondary)]">
        {t.footer.prefix}
        <button
          type="button"
          onClick={() => {
            setView('author')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
        >
          {t.footer.authorLabel}
        </button>
      </footer>
    </div>
  )
}

export default App
