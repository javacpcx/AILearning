import type { DetailPack } from '../types'
import { JA_UNITS_A } from './ja_a'
import { JA_UNITS_B } from './ja_b'
import { JA_UNITS_C } from './ja_c'
import { JA_GLOSSARY } from './ja_g'

const jaDetail: DetailPack = {
  units: {
    ...JA_UNITS_A,
    ...JA_UNITS_B,
    ...JA_UNITS_C,
  },
  glossary: JA_GLOSSARY,
}

export default jaDetail
