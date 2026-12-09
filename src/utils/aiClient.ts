import { getUniversityVoiceScript } from '../data/universityVoiceScripts'
import { getVoiceScript } from '../data/voiceScripts'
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

export function buildTutorSystemPrompt(unit: CurriculumUnit | null, view: ViewMode): string {
  const baseRole = [
    '你是「AI 知識向量圖互動學程」的專屬 AI 學習助教。',
    '請一律使用親切、清楚的繁體中文回答，善用生活比喻讓高中生與大學初學者一聽就懂。',
    '若需要寫數學公式，行內請用 $...$，獨立公式塊請用 $$...$$，並用白話解釋每個符號的意思。',
    '回答保持條理分明、簡潔有力（約 150–350 字為佳，除非學生要求深入推導）。',
  ].join('\n')

  if (!unit || view !== 'lab') {
    return `${baseRole}\n\n目前學生位於學程的「${
      view === 'roadmap'
        ? '10 層知識路線圖'
        : view === 'poster'
          ? '海報卡片牆'
          : view === 'glossary'
            ? '專有名詞字典'
            : '關於作者頁'
    }」，涵蓋 Layer 0 數學基礎到 Layer 9 前沿多模態、GRPO、GNN、Flow Matching/Mamba、量化與 SHAP 等 51 個 AI 單元。`
  }

  const script = getVoiceScript(unit)
  const uniScript = getUniversityVoiceScript(unit)
  const symbolText = unit.symbols.map((s) => `${s.symbol}：${s.meaning}`).join('；')
  return [
    baseRole,
    '',
    `【學生目前正在學習的單元】單元 ${unit.id}：${unit.titleZh}（${unit.titleEn}）`,
    `【核心公式】$${unit.formulaLatex}$`,
    `【進階數學關鍵式】$${uniScript.mathFocusLatex}$`,
    `【符號說明】${symbolText}`,
    `【白話直覺】${unit.intuition}`,
    `【高中生比喻摘要】${script.headline}。${script.segments[0]?.text ?? ''}`,
    `【大學數學重點】${uniScript.headline}。${uniScript.segments.map((s) => `${s.tag}：${s.text}`).join(' ')}`,
    `【優點】${unit.pros.join('、')}`,
    `【限制】${unit.cons.join('、')}`,
    `【常見應用】${unit.useCases.join('、')}`,
    '請依學生提問深度自動切換語氣：要求白話時用高中生聽得懂的生活比喻；要求大學／進階數學時務實清晰講解建模、推導、數值穩定性與複雜度。',
  ].join('\n')
}

export function buildOfflineQuickAnswer(question: string, unit: CurriculumUnit | null): string {
  if (!unit) {
    return '目前尚未設定 AI API 金鑰，無法進行自由問答。\n\n請點擊上方「⚙️ API 設定」，貼入免費的 **Google Gemini API Key**（或 OpenAI / 自訂相容端點）即可立即啟用即時 AI 助教！'
  }
  const script = getVoiceScript(unit)
  const uniScript = getUniversityVoiceScript(unit)
  if (question.includes('大學') || question.includes('推導') || question.includes('複雜度')) {
    return `**單元 ${unit.id} ${unit.titleZh}（大學數學進階解析）：**\n$$${uniScript.mathFocusLatex}$$\n${uniScript.segments.map((s) => `**${s.tag}：** ${s.text}`).join('\n\n')}\n\n（💡 這是離線內建大學進階導讀；填入上方免費 Gemini API Key 即可針對任何推導步驟無限追問！）`
  }
  if (question.includes('符號') || question.includes('公式')) {
    const syms = unit.symbols.map((s) => `- $${s.symbol}$：${s.meaning}`).join('\n')
    return `**單元 ${unit.id} ${unit.titleZh} 核心公式：**\n$$${unit.formulaLatex}$$\n**符號白話對照：**\n${syms}\n\n（💡 這是離線內建速查；填入上方免費 Gemini API Key 後即可針對任意細節無限追問！）`
  }
  if (question.includes('應用') || question.includes('真實世界')) {
    return `**${unit.titleZh} 的真實世界應用：**\n${unit.useCases.map((u) => `- ${u}`).join('\n')}\n\n**主要優勢：** ${unit.pros.join('；')}\n\n（💡 填入上方 API Key 即可讓 AI 助教為您舉出更多客製化案例！）`
  }
  return `**用高中生聽得懂的方式介紹「${unit.titleZh}」：**\n\n${script.segments.map((s) => `**${s.tag}：** ${s.text}`).join('\n\n')}\n\n（💡 目前為離線教材導讀模式；點擊上方「⚙️ API 設定」輸入您的 Gemini / OpenAI API Key 即可解鎖自由追問與出題互動！）`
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
