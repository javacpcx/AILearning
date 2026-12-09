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

const QUICK_PROMPTS = [
  '用高中生聽得懂的話再舉一個生活例子',
  '用大學數學角度講解推導、數值與複雜度',
  '逐一解釋這條公式的每個符號意思',
  '幫我出 2 題觀念選擇題考考我',
]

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
  const [open, setOpen] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [config, setConfig] = useState<AiConfig>(() => loadAiConfig())
  const [savedFlash, setSavedFlash] = useState(false)

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        '嗨！我是你的 **AI 學習助教** 👋\n不管看到哪一條數學公式或互動模擬器卡關，都可以直接在下面輸入問題，我會結合你目前正在看的單元，用高中生也能秒懂的方式為你解答！',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null)

  const speech = useSpeech()
  const scrollRef = useRef<HTMLDivElement | null>(null)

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

    // If no API key configured yet, respond cleanly via offline quick guide
    if (!hasApiReady) {
      const offlineReply = buildOfflineQuickAnswer(q, currentView === 'lab' ? activeUnit : null)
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
      const sysPrompt = buildTutorSystemPrompt(activeUnit, currentView)
      const reply = await callAiTutor(
        config,
        sysPrompt,
        nextHistory.filter((m) => m.id !== 'welcome' && !m.isOffline),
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
      const msg = err instanceof Error ? err.message : '無法連線至 AI API，請檢查網路或設定。'
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: `⚠️ **連線發生問題**\n${msg}`,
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

  const contextLabel =
    currentView === 'lab' && activeUnit
      ? `連動中：單元 ${activeUnit.id} ${activeUnit.titleZh}`
      : '全學程 10 層 51 單元模式'

  return (
    <>
      {/* Floating Trigger Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-lg hover:shadow-xl transition-all cursor-pointer ring-4 ring-indigo-500/20"
          title="開啟 AI 學習助教，隨時提問"
        >
          <Sparkles className="w-4 h-4" />
          <span>AI 學習助教</span>
          <span
            className={`w-2 h-2 rounded-full ${hasApiReady ? 'bg-emerald-300' : 'bg-amber-300'}`}
            title={hasApiReady ? 'API 已設定' : '尚未設定 API Key（點開設定）'}
          />
        </button>
      )}

      {/* Right Slide-Over Tutor Drawer */}
      {open && (
        <aside className="fixed inset-y-0 right-0 z-50 w-full sm:w-[430px] flex flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  AI 學習助教
                  <span
                    className={`text-[10px] font-mono-code px-1.5 py-0.5 rounded-md font-semibold ${
                      hasApiReady
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {hasApiReady ? config.provider.toUpperCase() : '未設 API'}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] truncate">
                  {contextLabel}
                </div>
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
                title="設定 AI API Key 與模型"
              >
                <Settings className="w-3.5 h-3.5" />
                API 設定
              </button>
              <button
                type="button"
                onClick={() => {
                  speech.stop()
                  setMessages((prev) => prev.slice(0, 1))
                }}
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-rose-500 hover:bg-[var(--bg-surface)] cursor-pointer"
                title="清空對話紀錄"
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
                title="收合 AI 助教"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Collapsible API Settings Panel */}
          {showSettings && (
            <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/70 space-y-3 text-xs overflow-y-auto max-h-[60vh]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
                  API 供應商與金鑰設定
                </span>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  免費申請 Gemini Key
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Provider Selector */}
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['gemini', 'Gemini（推薦）'],
                    ['openai', 'OpenAI'],
                    ['custom', '自訂相容 API'],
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

              {/* Custom Base URL */}
              {config.provider === 'custom' && (
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    Base URL（相容 OpenAI 格式：Groq / OpenRouter / DeepSeek / Ollama）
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

              {/* API Key Input */}
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  API Key {config.provider === 'custom' ? '（本機 Ollama 可留空）' : ''}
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
                          : '貼上您的 API Key'
                    }
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-2.5 pr-9 py-1.5 font-mono-code text-xs text-[var(--text-primary)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    title={showKey ? '隱藏金鑰' : '顯示金鑰'}
                  >
                    {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </label>

              {/* Model Selector / Input */}
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">模型名稱 Model</span>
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

              {/* Storage Security Preference */}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">金鑰儲存方式：</span>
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
                    關閉分頁即清除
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
                    記住在此瀏覽器
                  </button>
                </div>
              </div>

              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1.5 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-start gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>金鑰僅保存在您本機瀏覽器中，請求直接由瀏覽器送往所選 API 供應商，絕不經過第三方伺服器。</span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleClearConfig}
                  className="px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold cursor-pointer"
                >
                  清除金鑰
                </button>
                <button
                  type="button"
                  onClick={handleSaveConfig}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  儲存設定
                </button>
              </div>
            </div>
          )}

          {savedFlash && (
            <div className="px-4 py-1.5 bg-emerald-600 text-white text-xs font-semibold text-center">
              ✓ API 設定已儲存，可以直接開始提問！
            </div>
          )}

          {/* Messages Scroll Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg) => {
              const isUser = msg.role === 'user'
              const isSpeakingThis = speech.status === 'playing' && speakingMsgId === msg.id
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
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
                          <span className="text-emerald-600">停止朗讀</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          朗讀這段回答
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
                AI 助教正在思考解答中…
              </div>
            )}
          </div>

          {/* Quick Prompt Pills */}
          <div className="px-3 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/50 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((qp) => (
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
              placeholder={
                hasApiReady
                  ? '輸入任何看不懂的概念或公式（Enter 送出）…'
                  : '輸入問題體驗離線導讀，或點上方「API 設定」填入免費 Gemini Key…'
              }
              className="flex-1 resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="h-10 w-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              title="送出提問"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  )
}
