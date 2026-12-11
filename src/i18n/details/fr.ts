import type { DetailPack } from '../types'
import { FR_UNITS_A } from './fr_a'
import { FR_UNITS_B } from './fr_b'
import { FR_UNITS_C } from './fr_c'
import { FR_GLOSSARY } from './fr_g'

const frDetail: DetailPack = {
  units: {
    ...FR_UNITS_A,
    ...FR_UNITS_B,
    ...FR_UNITS_C,
  },
  glossary: FR_GLOSSARY,
}

export default frDetail
