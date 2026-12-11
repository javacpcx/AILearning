import type { DetailPack } from '../types'
import { DE_UNITS_A } from './de_a'
import { DE_UNITS_B } from './de_b'
import { DE_UNITS_C } from './de_c'
import { DE_GLOSSARY } from './de_g'

const deDetail: DetailPack = {
  units: {
    ...DE_UNITS_A,
    ...DE_UNITS_B,
    ...DE_UNITS_C,
  },
  glossary: DE_GLOSSARY,
}

export default deDetail
