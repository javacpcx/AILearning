import type { CurriculumUnit } from '../types/curriculum'
import {
  UNIVERSITY_VOICE_SCRIPTS_PART_1,
  type UniversityVoiceScript,
} from './universityVoiceScriptsPart1'
import { UNIVERSITY_VOICE_SCRIPTS_PART_2 } from './universityVoiceScriptsPart2'

export type { UniversityVoiceScript } from './universityVoiceScriptsPart1'

export const UNIVERSITY_VOICE_SCRIPTS: Record<string, UniversityVoiceScript> = {
  ...UNIVERSITY_VOICE_SCRIPTS_PART_1,
  ...UNIVERSITY_VOICE_SCRIPTS_PART_2,
}

export function getUniversityVoiceScript(unit: CurriculumUnit): UniversityVoiceScript {
  const found = UNIVERSITY_VOICE_SCRIPTS[unit.id]
  if (found) return found
  return {
    headline: `${unit.titleZh} 的數學建模、推導關鍵與實務複雜度`,
    mathFocusLatex: unit.formulaLatex,
    segments: [
      { tag: '數學建模', text: unit.shortDesc },
      { tag: '實務選型', text: `核心優勢：${unit.pros.join('；')}。` },
    ],
  }
}
