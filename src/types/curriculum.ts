export type LayerId =
  | 'L0'
  | 'L1'
  | 'L2'
  | 'L3'
  | 'L4'
  | 'L5'
  | 'L6'
  | 'L7'
  | 'L8'
  | 'L9'

export type ViewMode = 'roadmap' | 'poster' | 'lab' | 'glossary' | 'author'

export type SixLayerTag =
  | '六層 L1｜Classic ML'
  | '六層 L2｜Trees & Ensembles'
  | '六層 L3｜Clustering'
  | '六層 L4｜Compress & Detect'
  | '六層 L5｜Deep Learning'
  | '六層 L6｜Reinforcement Learning'

export type RefImageTag = '附圖一｜經典 ML 數學' | '附圖二｜詞嵌入對比' | '附圖三｜8 大神經架構'

export interface SymbolExplanation {
  symbol: string // LaTeX
  meaning: string
}

export interface DerivationStep {
  title: string
  formula: string // LaTeX
  note: string
}

export interface CurriculumUnit {
  id: string // e.g. '0.1', '1.6'
  slug: string
  layerId: LayerId
  titleZh: string
  titleEn: string
  shortDesc: string
  intuition: string
  formulaLatex: string
  secondaryFormulaLatex?: string
  symbols: SymbolExplanation[]
  derivationSteps: DerivationStep[]
  pros: string[]
  cons: string[]
  useCases: string[]
  sixLayerTag?: SixLayerTag
  refImageTag?: RefImageTag
  prerequisites: string[]
  crossLinkNote?: string
  milestone: 1 | 2 | 3 | 4 | 5 | 6
  status: 'ready' | 'upcoming'
  accentColor: string
}

export interface CurriculumLayer {
  id: LayerId
  order: number
  titleZh: string
  titleEn: string
  subtitle: string
  badgeColor: string
  sixLayerMapping: string
  milestone: 1 | 2 | 3 | 4 | 5 | 6
}
