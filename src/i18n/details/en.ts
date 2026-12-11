import type { DetailPack } from '../types'
import { EN_UNITS_A } from './en_a'
import { EN_UNITS_B } from './en_b'
import { EN_UNITS_C } from './en_c'
import { EN_GLOSSARY } from './en_g'

const enDetail: DetailPack = {
  units: {
    ...EN_UNITS_A,
    ...EN_UNITS_B,
    ...EN_UNITS_C,
  },
  glossary: EN_GLOSSARY,
}

export default enDetail
