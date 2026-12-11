import { createContext, useContext } from 'react'
import type { ExtraUiStrings } from './extraUiStrings'
import type {
  DetailPack,
  LanguagePack,
  Locale,
  LocalizedGlossaryEntry,
  LocalizedUnitContent,
  LocalizedUnitDetail,
} from './types'
import type { UiStrings } from './uiTranslations'

export interface I18nContextValue {
  locale: Locale
  setLocale: (next: Locale) => void
  t: UiStrings
  extra: ExtraUiStrings
  pack: LanguagePack | null
  detailPack: DetailPack | null
  packLoading: boolean
  getUnitLocalized: (unitId: string) => LocalizedUnitContent | null
  getUnitDetail: (unitId: string) => LocalizedUnitDetail | null
  getGlossaryLocalized: (entryId: string) => LocalizedGlossaryEntry | null
}

export const I18nContext = createContext<I18nContextValue | null>(null)

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
