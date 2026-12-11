import type { DetailPack } from '../types'
import { KO_UNITS_A } from './ko_a'
import { KO_UNITS_B } from './ko_b'
import { KO_UNITS_C } from './ko_c'
import { KO_GLOSSARY } from './ko_g'

const koDetail: DetailPack = {
  units: { ...KO_UNITS_A, ...KO_UNITS_B, ...KO_UNITS_C },
  glossary: KO_GLOSSARY,
}

export default koDetail
