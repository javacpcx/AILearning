import {
  Bot,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react'
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { useSpeech } from '../hooks/useSpeech'
import { useI18n } from '../i18n/useI18n'
import type { CurriculumUnit, ViewMode } from '../types/curriculum'
import {
  type AiConfig,
  type AiProvider,
  buildOfflineQuickAnswer,
  buildTutorSystemPrompt,
  callAiTutor,
  type ChatMessage,
  clearAiConfig,
  DEFAULT_AI_CONFIG,
  DEFAULT_MODELS,
  loadAiConfig,
  saveAiConfig,
} from '../utils/aiClient'
import { MathFormula } from './MathFormula'

interface AiTutorDrawerProps {
  currentView: ViewMode
  activeUnit: CurriculumUnit | null
}

// Lightweight safe renderer for **bold**, $$display math$$, and $inline math$
function renderRichText(content: string): ReactNode {
  const blocks = content.split(/(\$\$[\s\S]+?\$\$)/g)
  return blocks.map((block, bIdx) => {
    if (block.startsWith('$$') && block.endsWith('$$')) {
      const latex = block.slice(2, -2).trim()
      return (
        <div
          key={bIdx}
          className="my-2 overflow-x-auto rounded-lg bg-[var(--bg-surface)] px-2.5 py-1.5 border border-[var(--border-subtle)] text-center"
        >
          <MathFormula latex={latex} display />
        </div>
      )
    }

    const lines = block.split('\n')
    return lines.map((line, lIdx) => {
      const parts = line.split(/(\$[^$\n]+\$|\*\*[^*\n]+\*\*)/g)
      return (
        <span key={`${bIdx}-${lIdx}`} className="block leading-relaxed">
          {parts.map((part, pIdx) => {
            if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
              return <MathFormula key={pIdx} latex={part.slice(1, -1)} />
            }
            if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
              return (
                <strong key={pIdx} className="font-bold text-[var(--text-primary)]">
                  {part.slice(2, -2)}
                </strong>
              )
            }
            return <span key={pIdx}>{part}</span>
          })}
          {line === '' && <span className="inline-block h-1.5" />}
        </span>
      )
    })
  })
}

export function AiTutorDrawer({ currentView, activeUnit }: AiTutorDrawerProps) {
  const { locale, t, getUnitLocalized } = useI18n()
  const [open, setOpen] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [config, setConfig] = useState<AiConfig>(() => loadAiConfig())
  const [savedFlash, setSavedFlash] = useState(false)

  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null)

  const speech = useSpeech(locale)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  const displayMessages: ChatMessage[] = [
    {
      id: 'welcome',
      role: 'assistant',
      content: t.tutor.welcomeMsg,
    },
    ...messages,
  ]

  const hasApiReady =
    config.provider === 'custom'
      ? Boolean(config.customBaseUrl.trim())
      : Boolean(config.apiKey.trim())

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading, open])

  const handleSaveConfig = () => {
    saveAiConfig(config)
    setSavedFlash(true)
    window.setTimeout(() => setSavedFlash(false), 1800)
    setShowSettings(false)
  }

  const handleClearConfig = () => {
    clearAiConfig()
    setConfig(DEFAULT_AI_CONFIG)
  }

  const handleProviderChange = (provider: AiProvider) => {
    setConfig((prev) => ({
      ...prev,
      provider,
      model: DEFAULT_MODELS[provider][0],
    }))
  }

  const sendQuestion = async (rawText: string) => {
    const q = rawText.trim()
    if (!q || loading) return

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
    }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput('')

    const localized = activeUnit ? getUnitLocalized(activeUnit.id) : null

    if (!hasApiReady) {
      const offlineReply = buildOfflineQuickAnswer(
        q,
        currentView === 'lab' ? activeUnit : null,
        locale,
        localized,
      )
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: offlineReply,
          isOffline: true,
        },
      ])
      return
    }

    setLoading(true)
    try {
      const sysPrompt = buildTutorSystemPrompt(activeUnit, currentView, locale)
      const reply = await callAiTutor(
        config,
        sysPrompt,
        nextHistory.filter((m) => !m.isOffline),
      )
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: reply,
        },
      ])
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network or API error.'
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: `⚠️ **API Error**\n${msg}`,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void sendQuestion(input)
  }

  const handleSpeakMessage = (msg: ChatMessage) => {
    if (speech.status === 'playing' && speakingMsgId === msg.id) {
      speech.stop()
      setSpeakingMsgId(null)
    } else {
      setSpeakingMsgId(msg.id)
      speech.speakText(msg.content)
    }
  }

  const activeUnitTitle = activeUnit
    ? locale === 'zh-TW'
      ? activeUnit.titleZh
      : (getUnitLocalized(activeUnit.id)?.title ?? activeUnit.titleEn)
    : ''

  const contextLabel =
    currentView === 'lab' && activeUnit
      ? `${t.tutor.contextLabPrefix} ${activeUnit.id} ${activeUnitTitle}`
      : t.tutor.contextAll

  return (
    <>
      {/* Floating Trigger Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-lg hover:shadow-xl transition-all cursor-pointer ring-4 ring-indigo-500/20"
          title={t.tutor.title}
        >
          <Sparkles className="w-4 h-4" />
          <span>{t.tutor.buttonLabel}</span>
          <span
            className={`w-2 h-2 rounded-full ${hasApiReady ? 'bg-emerald-300' : 'bg-amber-300'}`}
          />
        </button>
      )}

      {/* Right Slide-Over Tutor Drawer */}
      {open && (
        <aside className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] flex flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  {t.tutor.title}
                  <span
                    className={`text-[10px] font-mono-code px-1.5 py-0.5 rounded-md font-semibold ${
                      hasApiReady
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {hasApiReady ? config.provider.toUpperCase() : t.tutor.noApiBadge}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] truncate">{contextLabel}</div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowSettings((s) => !s)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  showSettings
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-indigo-400'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                {t.tutor.apiSettings}
              </button>
              <button
                type="button"
                onClick={() => {
                  speech.stop()
                  setMessages([])
                }}
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-rose-500 hover:bg-[var(--bg-surface)] cursor-pointer"
                title={t.tutor.clearChat}
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  speech.stop()
                  setOpen(false)
                }}
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                title={t.tutor.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Collapsible API Settings Panel */}
          {showSettings && (
            <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/70 space-y-3 text-xs overflow-y-auto max-h-[60vh]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
                  {t.tutor.providerHeading}
                </span>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                >
                  {t.tutor.getGeminiKey}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Provider Selector */}
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['gemini', t.tutor.providerGemini],
                    ['openai', t.tutor.providerOpenAI],
                    ['custom', t.tutor.providerCustom],
                  ] as const
                ).map(([p, label]) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleProviderChange(p)}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                      config.provider === p
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {config.provider === 'custom' && (
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    {t.tutor.baseUrlLabel}
                  </span>
                  <input
                    type="url"
                    value={config.customBaseUrl}
                    onChange={(e) => setConfig((c) => ({ ...c, customBaseUrl: e.target.value }))}
                    placeholder="https://api.groq.com/openai/v1"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-code text-xs text-[var(--text-primary)]"
                  />
                </label>
              )}

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {t.tutor.apiKeyLabel} {config.provider === 'custom' ? t.tutor.ollamaHint : ''}
                </span>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={config.apiKey}
                    onChange={(e) => setConfig((c) => ({ ...c, apiKey: e.target.value }))}
                    placeholder={
                      config.provider === 'gemini'
                        ? 'AIzaSy...'
                        : config.provider === 'openai'
                          ? 'sk-...'
                          : 'API Key'
                    }
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-2.5 pr-9 py-1.5 font-mono-code text-xs text-[var(--text-primary)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {t.tutor.modelLabel}
                </span>
                {config.provider === 'custom' ? (
                  <input
                    type="text"
                    value={config.model}
                    onChange={(e) => setConfig((c) => ({ ...c, model: e.target.value }))}
                    placeholder="llama-3.3-70b-versatile"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-code text-xs text-[var(--text-primary)]"
                  />
                ) : (
                  <select
                    value={config.model}
                    onChange={(e) => setConfig((c) => ({ ...c, model: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-code text-xs text-[var(--text-primary)] cursor-pointer"
                  >
                    {DEFAULT_MODELS[config.provider].map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                )}
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {t.tutor.storageLabel}
                </span>
                <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, storageMode: 'session' }))}
                    className={`px-2 py-1 rounded-md text-[10.5px] font-semibold cursor-pointer ${
                      config.storageMode === 'session'
                        ? 'bg-indigo-600 text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {t.tutor.storageSession}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, storageMode: 'local' }))}
                    className={`px-2 py-1 rounded-md text-[10.5px] font-semibold cursor-pointer ${
                      config.storageMode === 'local'
                        ? 'bg-indigo-600 text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {t.tutor.storageLocal}
                  </button>
                </div>
              </div>

              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1.5 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-start gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{t.tutor.privacyNote}</span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleClearConfig}
                  className="px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold cursor-pointer"
                >
                  {t.tutor.clearKey}
                </button>
                <button
                  type="button"
                  onClick={handleSaveConfig}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  {t.tutor.saveBtn}
                </button>
              </div>
            </div>
          )}

          {savedFlash && (
            <div className="px-4 py-1.5 bg-emerald-600 text-white text-xs font-semibold text-center">
              {t.tutor.savedFlash}
            </div>
          )}

          {/* Messages Scroll Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {displayMessages.map((msg) => {
              const isUser = msg.role === 'user'
              const isSpeakingThis = speech.status === 'playing' && speakingMsgId === msg.id
              return (
                <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs ${
                      isUser
                        ? 'bg-indigo-600 text-white rounded-br-sm'
                        : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-bl-sm'
                    }`}
                  >
                    {isUser ? (
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <div className="space-y-1">{renderRichText(msg.content)}</div>
                    )}
                  </div>

                  {!isUser && speech.supported && (
                    <button
                      type="button"
                      onClick={() => handleSpeakMessage(msg)}
                      className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-medium text-[var(--text-secondary)] hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                    >
                      {isSpeakingThis ? (
                        <>
                          <Square className="w-2.5 h-2.5 fill-current text-emerald-600" />
                          <span className="text-emerald-600">{t.tutor.stopSpeakMsg}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          {t.tutor.speakMsg}
                        </>
                      )}
                    </button>
                  )}
                </div>
              )
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] px-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                {t.tutor.thinking}
              </div>
            )}
          </div>

          {/* Quick Prompt Pills */}
          <div className="px-3 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/50 flex flex-wrap gap-1.5">
            {t.tutor.quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={loading}
                onClick={() => void sendQuestion(qp)}
                className="text-[11px] px-2.5 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-indigo-400 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-50"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-end gap-2"
          >
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  void sendQuestion(input)
                }
              }}
              placeholder={hasApiReady ? t.tutor.placeholderReady : t.tutor.placeholderOffline}
              className="flex-1 resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="h-10 w-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  )
}
