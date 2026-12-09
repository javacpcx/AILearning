import type { CurriculumUnit } from '../types/curriculum'
import { VOICE_SCRIPTS_PART_1, type VoiceScript } from './voiceScriptsPart1'
import { VOICE_SCRIPTS_PART_2 } from './voiceScriptsPart2'

export type { VoiceScript, VoiceSegment } from './voiceScriptsPart1'

export const VOICE_SCRIPTS: Record<string, VoiceScript> = {
  ...VOICE_SCRIPTS_PART_1,
  ...VOICE_SCRIPTS_PART_2,
}

export function getVoiceScript(unit: CurriculumUnit): VoiceScript {
  const found = VOICE_SCRIPTS[unit.id]
  if (found) return found
  return {
    headline: unit.shortDesc,
    segments: [
      { tag: '直覺導讀', text: unit.intuition },
      { tag: '應用場景', text: `常見應用包含：${unit.useCases.join('、')}。` },
    ],
  }
}
