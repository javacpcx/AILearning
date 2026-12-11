import { ArrowUpRight, BookMarked, FlaskConical, Link2, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { getUnitById } from '../data/curriculum'
import {
  GLOSSARY_CATEGORIES,
  GLOSSARY_ENTRIES,
  type GlossaryCategory,
} from '../data/glossary'
import { useI18n } from '../i18n/useI18n'
import { MathFormula } from './MathFormula'

interface GlossaryViewProps {
  onSelectUnit: (unitId: string) => void
}

const CAT_COLORS: Record<GlossaryCategory, string> = {
  數學與最佳化: '#3b5bdb',
  '經典 ML 與評估': '#d94848',
  '分群、降維與異常': '#0284c7',
  神經網路與深度學習: '#7c3aed',
  'Transformer 與 LLM': '#0f766e',
  前沿主流與多模態: '#c026d3',
  強化學習: '#b45309',
}

export function GlossaryView({ onSelectUnit }: GlossaryViewProps) {
  const { locale, t, extra, getUnitLocalized, getGlossaryLocalized } = useI18n()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<GlossaryCategory | 'ALL'>('ALL')
  const [letter, setLetter] = useState<string>('ALL')
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  const entryMap = useMemo(() => {
    const m = new Map(GLOSSARY_ENTRIES.map((e) => [e.id, e]))
    return m
  }, [])

  const availableLetters = useMemo(() => {
    const set = new Set<string>()
    for (const e of GLOSSARY_ENTRIES) {
      set.add(e.termEn[0].toUpperCase())
    }
    return [...set].sort()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (category !== 'ALL' && entry.category !== category) return false
      if (letter !== 'ALL' && entry.termEn[0].toUpperCase() !== letter) return false
      if (q) {
        const gLoc = getGlossaryLocalized(entry.id)
        const catLabel = extra.glossaryCategories[entry.category] ?? entry.category
        const hay = `${entry.termZh} ${entry.termEn} ${gLoc?.term ?? ''} ${entry.abbr ?? ''} ${entry.summary} ${gLoc?.summary ?? ''} ${entry.detail ?? ''} ${gLoc?.detail ?? ''} ${entry.category} ${catLabel}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [query, category, letter, extra.glossaryCategories, getGlossaryLocalized])

  const jumpToTerm = (targetId: string) => {
    // Clear filters if target is currently hidden
    const visible = filtered.some((e) => e.id === targetId)
    if (!visible) {
      setQuery('')
      setCategory('ALL')
      setLetter('ALL')
    }
    setHighlightedId(targetId)
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        const el = document.getElementById(`glossary-term-${targetId}`)
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 40)
    })
  }

  return (
    <div className="space-y-6">
      {/* Header + Search Panel */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
              <BookMarked className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
              {t.glossary.title}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              {t.glossary.subtitle} ({GLOSSARY_ENTRIES.length})
            </p>
          </div>

          {/* Search box */}
          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.glossary.searchPlaceholder}
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-indigo-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label={extra.clearSearch}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category filter pills */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setCategory('ALL')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
              category === 'ALL'
                ? 'bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.glossary.allCategories} ({GLOSSARY_ENTRIES.length})
          </button>
          {GLOSSARY_CATEGORIES.map((cat) => {
            const count = GLOSSARY_ENTRIES.filter((e) => e.category === cat).length
            const active = category === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors shrink-0 ${
                  active
                    ? 'text-white shadow-xs'
                    : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                style={active ? { backgroundColor: CAT_COLORS[cat] } : undefined}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: active ? '#fff' : CAT_COLORS[cat] }}
                />
                {extra.glossaryCategories[cat] ?? cat} ({count})
              </button>
            )
          })}
        </div>

        {/* A-Z Quick Index */}
        <div className="flex flex-wrap items-center gap-1 text-[11px] font-mono-code">
          <span className="text-[var(--text-secondary)] mr-1 font-sans">{t.glossary.initialLabel}</span>
          <button
            type="button"
            onClick={() => setLetter('ALL')}
            className={`px-2 py-0.5 rounded cursor-pointer ${
              letter === 'ALL'
                ? 'bg-indigo-600 text-white font-bold'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)]'
            }`}
          >
            ALL
          </button>
          {availableLetters.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setLetter(ch)}
              className={`w-6 h-6 rounded inline-flex items-center justify-center cursor-pointer ${
                letter === ch
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-alt)]'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </section>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] px-1">
        <span>
          {t.glossary.matchedPrefix}{' '}
          <strong className="text-[var(--text-primary)]">{filtered.length}</strong>{' '}
          {t.glossary.matchedSuffix}
        </span>
        {(query || category !== 'ALL' || letter !== 'ALL') && (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setCategory('ALL')
              setLetter('ALL')
            }}
            className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
          >
            {t.glossary.resetFilters}
          </button>
        )}
      </div>

      {/* Glossary Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
          {t.glossary.noResult}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((entry) => {
            const catColor = CAT_COLORS[entry.category]
            const isHighlighted = highlightedId === entry.id
            const gLoc = locale === 'zh-TW' ? null : getGlossaryLocalized(entry.id)
            const primaryTerm = locale === 'zh-TW' ? entry.termZh : (gLoc?.term ?? entry.termEn)
            const subTerm = locale === 'zh-TW' ? entry.termEn : (locale === 'en' ? entry.termZh : entry.termEn)
            const summaryText = gLoc?.summary ?? entry.summary
            const detailText = gLoc?.detail ?? entry.detail
            const catLabel = extra.glossaryCategories[entry.category] ?? entry.category
            return (
              <article
                key={entry.id}
                id={`glossary-term-${entry.id}`}
                className={`min-w-0 rounded-xl border bg-[var(--bg-surface)] p-4 shadow-xs transition-all flex flex-col justify-between gap-3 overflow-hidden ${
                  isHighlighted
                    ? 'border-amber-500 ring-2 ring-amber-400/50'
                    : 'border-[var(--border-subtle)] hover:border-indigo-400/60'
                }`}
              >
                <div className="space-y-2.5 min-w-0">
                  {/* Top Title Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-base text-[var(--text-primary)] break-words">
                          {primaryTerm}
                        </h3>
                        {entry.abbr && (
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono-code text-white shrink-0"
                            style={{ backgroundColor: catColor }}
                          >
                            {entry.abbr}
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-mono-code text-[var(--text-secondary)] mt-0.5 break-words">
                        {subTerm}
                      </div>
                    </div>
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 border"
                      style={{
                        color: catColor,
                        borderColor: `${catColor}44`,
                        backgroundColor: `${catColor}12`,
                      }}
                    >
                      {catLabel}
                    </span>
                  </div>

                  {/* Summary + Detail */}
                  <p className="text-xs sm:text-sm font-medium text-[var(--text-primary)] leading-relaxed">
                    {summaryText}
                  </p>
                  {detailText && (
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {detailText}
                    </p>
                  )}

                  {/* Optional Formula */}
                  {entry.formula && (
                    <div className="rounded-lg bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)]/80 px-3 py-1.5 text-center overflow-x-auto katex-compact">
                      <MathFormula latex={entry.formula} />
                    </div>
                  )}
                </div>

                {/* Cross-links Footer */}
                <div className="pt-2.5 border-t border-[var(--border-subtle)]/70 space-y-2">
                  {/* Related Terms Cross-links */}
                  {entry.relatedTerms.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[var(--text-secondary)]">
                        <Link2 className="w-3 h-3" />
                        {t.glossary.relatedTerms}
                      </span>
                      {entry.relatedTerms.map((rid) => {
                        const target = entryMap.get(rid)
                        if (!target) return null
                        const tLoc = locale === 'zh-TW' ? null : getGlossaryLocalized(rid)
                        const tLabel = locale === 'zh-TW' ? target.termZh : (tLoc?.term ?? target.termEn)
                        return (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => jumpToTerm(rid)}
                            className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                          >
                            {tLabel}
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {/* Direct Interactive Lab Jump Buttons */}
                  {entry.relatedUnits.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-indigo-600 dark:text-indigo-400">
                        <FlaskConical className="w-3 h-3" />
                        {t.glossary.jumpToLab}
                      </span>
                      {entry.relatedUnits.map((uid) => {
                        const unit = getUnitById(uid)
                        if (!unit) return null
                        const uLoc = getUnitLocalized(uid)
                        const uLabel = locale === 'zh-TW' ? unit.titleZh : (uLoc?.title ?? unit.titleEn)
                        return (
                          <button
                            key={uid}
                            type="button"
                            onClick={() => onSelectUnit(uid)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-500/10 border border-indigo-500/25 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                          >
                            <span className="font-mono-code text-[10px]">{unit.id}</span>
                            {uLabel}
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
