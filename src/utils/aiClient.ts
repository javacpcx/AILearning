import { getUniversityVoiceScript } from '../data/universityVoiceScripts'
import { getVoiceScript } from '../data/voiceScripts'
import { getLocaleMeta, type Locale, type LocalizedUnitContent } from '../i18n/types'
import { UI_STRINGS } from '../i18n/uiTranslations'
import type { CurriculumUnit, ViewMode } from '../types/curriculum'

export type AiProvider = 'gemini' | 'openai' | 'custom'
export type KeyStorageMode = 'session' | 'local'

export interface AiConfig {
  provider: AiProvider
  apiKey: string
  model: string
  customBaseUrl: string
  storageMode: KeyStorageMode
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  isOffline?: boolean
}

export const DEFAULT_MODELS: Record<AiProvider, string[]> = {
  gemini: ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-pro'],
  openai: ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o'],
  custom: ['llama-3.3-70b-versatile'],
}

export const DEFAULT_AI_CONFIG: AiConfig = {
  provider: 'gemini',
  apiKey: '',
  model: 'gemini-2.5-flash',
  customBaseUrl: 'https://api.groq.com/openai/v1',
  storageMode: 'session',
}

const STORAGE_KEY = 'ai_learning_tutor_config_v1'

export function loadAiConfig(): AiConfig {
  if (typeof window === 'undefined') return DEFAULT_AI_CONFIG
  try {
    const raw =
      window.sessionStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_AI_CONFIG
    const parsed = JSON.parse(raw) as Partial<AiConfig>
    return {
      provider: parsed.provider ?? 'gemini',
      apiKey: parsed.apiKey ?? '',
      model: parsed.model ?? DEFAULT_MODELS[parsed.provider ?? 'gemini'][0],
      customBaseUrl: parsed.customBaseUrl ?? DEFAULT_AI_CONFIG.customBaseUrl,
      storageMode: parsed.storageMode ?? 'session',
    }
  } catch {
    return DEFAULT_AI_CONFIG
  }
}

export function saveAiConfig(cfg: AiConfig): void {
  if (typeof window === 'undefined') return
  window.sessionStorage.removeItem(STORAGE_KEY)
  window.localStorage.removeItem(STORAGE_KEY)
  const target = cfg.storageMode === 'local' ? window.localStorage : window.sessionStorage
  target.setItem(STORAGE_KEY, JSON.stringify(cfg))
}

export function clearAiConfig(): void {
  if (typeof window === 'undefined') return
  window.sessionStorage.removeItem(STORAGE_KEY)
  window.localStorage.removeItem(STORAGE_KEY)
}

export function buildTutorSystemPrompt(
  unit: CurriculumUnit | null,
  view: ViewMode,
  locale: Locale = 'zh-TW',
): string {
  const langMeta = getLocaleMeta(locale)
  const baseRole = [
    `You are the dedicated AI Study Tutor for the Interactive Vector AI Curriculum.`,
    `ALWAYS reply strictly in ${langMeta.speechNameEn} (${langMeta.nativeName}).`,
    'Adapt depth to the learner: use vivid everyday analogies for high-school intuition, or clear formal derivations, numerical stability, and complexity for university-level math questions.',
    'Format inline math with $...$ and display equations with $$...$$. Keep answers well-structured and concise.',
  ].join('\n')

  if (!unit || view !== 'lab') {
    return `${baseRole}\n\nThe learner is currently browsing the "${view}" tab of the 10-layer, 51-unit AI curriculum (Math, Classic ML, Trees, Clustering, PCA/t-SNE/IF, Neural Nets, CNN/RNN/LSTM/GAN/Diffusion, Transformer/LLM/RAG, RL, and Frontier AI: ViT/CLIP, GRPO, GNN, Flow Matching/Mamba, Quantization, SHAP).`
  }

  const script = getVoiceScript(unit)
  const uniScript = getUniversityVoiceScript(unit)
  const symbolText = unit.symbols.map((s) => `${s.symbol}: ${s.meaning}`).join('; ')
  return [
    baseRole,
    '',
    `[Current Active Unit] Unit ${unit.id}: ${unit.titleEn} (${unit.titleZh})`,
    `[Core Formula] $${unit.formulaLatex}$`,
    `[University Math Focus] $${uniScript.mathFocusLatex}$`,
    `[Symbols] ${symbolText}`,
    `[Intuition] ${unit.intuition}`,
    `[HS Analogy] ${script.headline}`,
    `[University Highlights] ${uniScript.headline}`,
    `[Pros] ${unit.pros.join(', ')}`,
    `[Cons] ${unit.cons.join(', ')}`,
    `[Use Cases] ${unit.useCases.join(', ')}`,
    `Remember: answer strictly in ${langMeta.speechNameEn} (${langMeta.nativeName}).`,
  ].join('\n')
}

export function buildOfflineQuickAnswer(
  question: string,
  unit: CurriculumUnit | null,
  locale: Locale = 'zh-TW',
  localized: LocalizedUnitContent | null = null,
): string {
  const t = UI_STRINGS[locale]
  if (!unit) return t.tutor.offlineNoUnit

  const script = getVoiceScript(unit)
  const uniScript = getUniversityVoiceScript(unit)
  const lowerQ = question.toLowerCase()
  const wantsUni =
    lowerQ.includes('大學') ||
    lowerQ.includes('推導') ||
    lowerQ.includes('複雜度') ||
    lowerQ.includes('university') ||
    lowerQ.includes('derivation') ||
    lowerQ.includes('complexity') ||
    lowerQ.includes('大学') ||
    lowerQ.includes('導出') ||
    lowerQ.includes('université') ||
    lowerQ.includes('dérivation') ||
    lowerQ.includes('uni') ||
    lowerQ.includes('herleitung') ||
    lowerQ.includes('대학') ||
    lowerQ.includes('유도')

  if (wantsUni) {
    const title = locale === 'zh-TW' ? unit.titleZh : (localized?.title ?? unit.titleEn)
    const segs =
      locale !== 'zh-TW' && localized
        ? localized.uni.map((txt, i) => `**${t.voice.uniTags[i]}:** ${txt}`).join('\n\n')
        : uniScript.segments.map((s) => `**${s.tag}：** ${s.text}`).join('\n\n')
    return `**${t.lab.unitPrefix} ${unit.id} ${title} (${t.voice.uniLabel}):**\n$$${uniScript.mathFocusLatex}$$\n${segs}\n\n${t.tutor.offlineTip}`
  }

  const wantsSymbols =
    lowerQ.includes('符號') ||
    lowerQ.includes('公式') ||
    lowerQ.includes('symbol') ||
    lowerQ.includes('formula') ||
    lowerQ.includes('記号') ||
    lowerQ.includes('symbole') ||
    lowerQ.includes('formel') ||
    lowerQ.includes('기호')

  if (wantsSymbols) {
    const title = locale === 'zh-TW' ? unit.titleZh : (localized?.title ?? unit.titleEn)
    const syms = unit.symbols.map((s) => `- $${s.symbol}$: ${s.meaning}`).join('\n')
    return `**${t.lab.unitPrefix} ${unit.id} ${title}:**\n$$${unit.formulaLatex}$$\n${syms}\n\n${t.tutor.offlineTip}`
  }

  const title = locale === 'zh-TW' ? unit.titleZh : (localized?.title ?? unit.titleEn)
  const hsSegs =
    locale !== 'zh-TW' && localized
      ? localized.hs.map((txt, i) => `**${t.voice.hsTags[i]}:** ${txt}`).join('\n\n')
      : script.segments.map((s) => `**${s.tag}：** ${s.text}`).join('\n\n')
  return `**${title} (${t.voice.hsLabel}):**\n\n${hsSegs}\n\n${t.tutor.offlineTip}`
}

export async function callAiTutor(
  config: AiConfig,
  systemPrompt: string,
  history: ChatMessage[],
): Promise<string> {
  const trimmedKey = config.apiKey.trim()
  if (config.provider !== 'custom' && !trimmedKey) {
    throw new Error('請先在「⚙️ API 設定」中填入您的 API Key。')
  }

  const recentHistory = history.slice(-10)

  if (config.provider === 'gemini') {
    const model = config.model.trim() || 'gemini-2.5-flash'
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(trimmedKey)}`
    const body = {
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: recentHistory.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      generationConfig: {
        temperature: 0.65,
        maxOutputTokens: 1024,
      },
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const errData = (await res.json().catch(() => null)) as { error?: { message?: string } } | null
      const msg = errData?.error?.message ?? `HTTP ${res.status}`
      if (res.status === 400 || res.status === 401 || res.status === 403) {
        throw new Error(`Gemini API 驗證失敗（請確認 API Key 與模型名稱正確）：${msg}`)
      }
      if (res.status === 429) {
        throw new Error(`Gemini API 超過頻率或免費額度上限，請稍候再試：${msg}`)
      }
      throw new Error(`Gemini API 回傳錯誤：${msg}`)
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('')
    if (!text) throw new Error('Gemini 回傳空白內容，請稍後再試。')
    return text
  }

  // OpenAI or Custom OpenAI-Compatible endpoint
  const baseUrl =
    config.provider === 'openai'
      ? 'https://api.openai.com/v1'
      : config.customBaseUrl.trim().replace(/\/+$/, '')

  if (!baseUrl) {
    throw new Error('請填寫自訂相容端點的 Base URL（例如 https://api.groq.com/openai/v1）。')
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (trimmedKey) {
    headers.Authorization = `Bearer ${trimmedKey}`
  }

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: config.model.trim() || 'gpt-4o-mini',
      temperature: 0.65,
      messages: [
        { role: 'system', content: systemPrompt },
        ...recentHistory.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  })

  if (!res.ok) {
    const errData = (await res.json().catch(() => null)) as { error?: { message?: string } } | null
    const msg = errData?.error?.message ?? `HTTP ${res.status}`
    if (res.status === 401 || res.status === 403) {
      throw new Error(`API 金鑰驗證失敗（請檢查 Key 或權限）：${msg}`)
    }
    throw new Error(`API 請求失敗：${msg}`)
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const text = data.choices?.[0]?.message?.content
  if (!text) throw new Error('模型回傳空白內容，請重試。')
  return text
}
