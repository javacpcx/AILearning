export type Locale = 'zh-TW' | 'en' | 'ja' | 'fr' | 'de' | 'ko'

export type FontScale = 'sm' | 'md' | 'lg'

export interface LocaleMeta {
  code: Locale
  nativeName: string
  shortLabel: string
  bcp47: string
  langPrefix: string
  speechNameEn: string
}

export const LOCALE_LIST: LocaleMeta[] = [
  { code: 'zh-TW', nativeName: '繁體中文', shortLabel: '繁中', bcp47: 'zh-TW', langPrefix: 'zh', speechNameEn: 'Traditional Chinese' },
  { code: 'en', nativeName: 'English', shortLabel: 'EN', bcp47: 'en-US', langPrefix: 'en', speechNameEn: 'English' },
  { code: 'ja', nativeName: '日本語', shortLabel: '日本語', bcp47: 'ja-JP', langPrefix: 'ja', speechNameEn: 'Japanese' },
  { code: 'fr', nativeName: 'Français', shortLabel: 'FR', bcp47: 'fr-FR', langPrefix: 'fr', speechNameEn: 'French' },
  { code: 'de', nativeName: 'Deutsch', shortLabel: 'DE', bcp47: 'de-DE', langPrefix: 'de', speechNameEn: 'German' },
  { code: 'ko', nativeName: '한국어', shortLabel: '한국어', bcp47: 'ko-KR', langPrefix: 'ko', speechNameEn: 'Korean' },
]

export function getLocaleMeta(locale: Locale): LocaleMeta {
  return LOCALE_LIST.find((l) => l.code === locale) ?? LOCALE_LIST[0]
}

export interface LocalizedUnitContent {
  title: string
  shortDesc: string
  hsHeadline: string
  hs: [string, string, string, string]
  uniHeadline: string
  uni: [string, string, string, string]
}

export interface LanguagePack {
  units: Record<string, LocalizedUnitContent>
}

export interface LocalizedUnitDetail {
  pros: string[]
  cons: string[]
  useCases: string[]
  symbolMeanings: string[]
  derivationSteps: Array<{ title: string; note: string }>
  crossLinkNote?: string
}

export interface LocalizedGlossaryEntry {
  term: string
  summary: string
  detail?: string
}

export interface DetailPack {
  units: Record<string, LocalizedUnitDetail>
  glossary: Record<string, LocalizedGlossaryEntry>
}
