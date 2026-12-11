import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Coffee,
  ExternalLink,
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
  Info,
  Square,
  Volume2,
} from 'lucide-react'
import { useSpeech } from '../hooks/useSpeech'
import { useI18n } from '../i18n/useI18n'

interface AuthorViewProps {
  onSelectUnit: (unitId: string) => void
}

const SPECIALTIES = [
  'OT / ICS Security',
  'Cryptography',
  'Post-Quantum Cryptography',
  'Network Security',
  'Cybersecurity',
  'AI Enablement',
]

const PUBLICATIONS = [
  {
    year: '2025',
    title:
      'Development of a Heat-Exchanger Performance Degradation Model by Integrating Physics-Based Modeling with an LSTM Approach',
    authors: 'Yen-Ju Lu, Dai-Rui Lin, Chen-Hua Wang',
    venue: 'Journal of Loss Prevention in the Process Industries',
    url: 'https://doi.org/10.1016/j.jlp.2025.105788',
    relatedUnitId: '6.3',
  },
  {
    year: '2025',
    title: 'Identity-Based Chameleon Hashing from the SIS Assumption in a Central Authority Model',
    authors: 'Wen-Chung Kuo, Dai-Rui Lin, Shi-Xun Chen',
    venue: 'IEEE Conference on Dependable and Secure Computing (DSC)',
    url: 'https://www.proceedings.com/content/083/083138webtoc.pdf',
  },
  {
    year: '2012',
    title: 'An Efficient Blind Verifying for Firewall Using Online/Offline Signcryption',
    authors: 'Dai-Rui Lin, Chih-I Wang, D. J. Guan',
    venue: 'Journal of Internet Technology',
    url: 'https://jit.ndhu.edu.tw/article/view/808',
  },
]

export function AuthorView({ onSelectUnit }: AuthorViewProps) {
  const { locale, t } = useI18n()
  const speech = useSpeech(locale)

  const handleToggleSpeech = () => {
    if (speech.status === 'playing') {
      speech.stop()
    } else {
      speech.speakSegments([...t.author.speechSegments], 0)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Hero Profile Card */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
              <GraduationCap className="w-3.5 h-3.5" />
              OT / ICS · CYBERSECURITY · AI EDUCATION
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                林岱銳{' '}
                <span className="text-lg sm:text-xl font-semibold text-[var(--text-secondary)] font-mono-code">
                  Dai-Rui Lin, Ph.D.
                </span>
              </h1>
              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mt-1">
                {t.author.role}
              </p>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{t.author.bio}</p>

            {/* Specialty Tags */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {SPECIALTIES.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono-code font-medium bg-[var(--bg-surface-alt)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Right Quick Actions */}
          <div className="flex flex-col gap-2.5 shrink-0 md:min-w-[235px]">
            <a
              href="https://dairuilin.netlify.app/zh/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Globe className="w-4 h-4 shrink-0" />
                {t.author.websiteBtn}
              </span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>

            <a
              href="https://revgenai.netlify.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <BookOpen className="w-4 h-4 shrink-0" />
                {t.author.courseBtn}
              </span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>

            <div className="grid grid-cols-2 gap-2">
              <a
                href="https://www.linkedin.com/in/dai-rui-lin-00b406108/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-sky-400 text-xs font-semibold text-[var(--text-primary)] transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-sky-600" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                LinkedIn
              </a>
              <a
                href="https://www.youtube.com/@java3119/playlists"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-rose-400 text-xs font-semibold text-[var(--text-primary)] transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-rose-600" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                </svg>
                YouTube
              </a>
            </div>

            <a
              href="https://buymeacoffee.com/javacpc3"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold shadow-xs transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Coffee className="w-4 h-4" />
                Buy Me a Coffee
              </span>
              <ArrowUpRight className="w-4 h-4" />
            </a>

            {speech.supported && (
              <button
                type="button"
                onClick={handleToggleSpeech}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  speech.status === 'playing'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-indigo-400'
                }`}
              >
                {speech.status === 'playing' ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    {t.author.stopSpeakBtn}
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    {t.author.speakBtn}
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Two-Column Grid: Teaching Journey & Featured Book */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            {t.author.journeyTitle}
          </h2>
          <div className="space-y-3">
            {t.author.journey.map((item) => (
              <div
                key={item.org}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/70 p-3.5 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4"
              >
                <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-mono-code font-bold bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 shrink-0 w-fit">
                  {item.period}
                </span>
                <div className="space-y-0.5 min-w-0">
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    {item.org} ·{' '}
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">{item.role}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              {t.author.bookTitle}
            </h2>
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-4 space-y-2">
              <div className="text-[11px] font-mono-code font-bold text-amber-700 dark:text-amber-300">
                OT / ICS SECURITY · 2024
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">{t.author.bookName}</h3>
              <p className="text-xs font-semibold text-[var(--text-secondary)]">{t.author.bookSub}</p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1">
                {t.author.bookDesc}
              </p>
            </div>
          </div>

          <a
            href="https://dairuilin.netlify.app/zh/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-amber-400 text-xs font-semibold text-[var(--text-primary)] transition-colors"
          >
            {t.author.moreWorksBtn}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </section>
      </div>

      {/* Selected Publications */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
            <FileText className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            {t.author.pubsTitle}
          </h2>
          <a
            href="https://dairuilin.netlify.app/zh/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
          >
            {t.author.allPubsLink}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="space-y-3">
          {PUBLICATIONS.map((pub) => (
            <div
              key={pub.title}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono-code font-bold bg-teal-500/12 text-teal-700 dark:text-teal-300 shrink-0">
                    {pub.year}
                  </span>
                  <span className="text-xs font-medium text-[var(--text-secondary)] break-words">
                    {pub.venue}
                  </span>
                </div>
                <a
                  href={pub.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-sm font-bold text-[var(--text-primary)] hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors leading-snug break-words"
                >
                  {pub.title}
                </a>
                <div className="text-xs text-[var(--text-secondary)]">{pub.authors}</div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {pub.relatedUnitId && (
                  <button
                    type="button"
                    onClick={() => onSelectUnit(pub.relatedUnitId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/12 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    {t.author.tryLstmBtn}
                  </button>
                )}
                <a
                  href={pub.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-indigo-400 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {t.author.paperLink}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Collaboration & Feedback Notice */}
      <section className="rounded-2xl border border-indigo-500/20 bg-indigo-500/6 p-4 sm:p-5 flex items-start gap-3">
        <Info className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">{t.author.notice}</p>
      </section>
    </div>
  )
}
