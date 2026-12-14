/**
 * 雙軌輕量進階版通行碼設定（Dual-Track Lightweight Pro Access Config）
 *
 * - 若未來想將所有 3D 進階實驗室改為「全面免費公開」，只需將 PRO_LOCK_ENABLED 改為 false 即可一鍵全開。
 * - 通行碼以大寫去空白後的 SHA-256 雜湊值比對（不直接在程式碼明文暴露密碼）。
 * - 新增自訂代碼時，可用下列指令產生 SHA-256 並加入 VALID_ACCESS_CODE_HASHES：
 *     node -e "console.log(require('crypto').createHash('sha256').update('YOURCODE').digest('hex'))"
 */

export const PRO_LOCK_ENABLED = true

/** 永久免費公開試玩的旗艦 3D 實驗室（口碑展示代表作） */
export const FREE_PREVIEW_3D_UNITS: readonly string[] = ['0.3', '1.6']

/** 需憑課堂／書友／贊助通行碼解鎖的進階 3D 實驗室（共 10 座，合共全站 12 座 S 級 3D） */
export const PRO_3D_UNITS: readonly string[] = [
  '0.1',
  '3.4',
  '4.1',
  '4.2',
  '5.1',
  '6.1',
  '7.2',
  '7.5',
  '9.3',
  '9.4',
]

/** 目前已上線的所有 3D 互動實驗室單元 ID */
export const ALL_3D_UNITS: readonly string[] = [...FREE_PREVIEW_3D_UNITS, ...PRO_3D_UNITS]

export function has3DLab(unitId: string): boolean {
  return ALL_3D_UNITS.includes(unitId)
}

export function isFreePreview3D(unitId: string): boolean {
  return !PRO_LOCK_ENABLED || FREE_PREVIEW_3D_UNITS.includes(unitId)
}

/** 永久免費公開試玩的「從零手算數字範例板」（3 座超高人氣代表作） */
export const FREE_PREVIEW_HANDCALC_UNITS: readonly string[] = ['0.3', '5.3', '7.4']

/** 需憑通行碼解鎖的「從零手算數字範例板」（10 座，合共 13 座核心數學手算板） */
export const PRO_HANDCALC_UNITS: readonly string[] = [
  '0.1',
  '0.2',
  '1.1',
  '1.2',
  '1.4',
  '2.1',
  '6.1',
  '7.8',
  '8.3',
  '9.5',
]

/** 全站已上線的所有「從零手算數字範例板」單元 ID */
export const ALL_HANDCALC_UNITS: readonly string[] = [
  ...FREE_PREVIEW_HANDCALC_UNITS,
  ...PRO_HANDCALC_UNITS,
]

export function hasHandCalc(unitId: string): boolean {
  return ALL_HANDCALC_UNITS.includes(unitId)
}

export function isFreePreviewHandCalc(unitId: string): boolean {
  return !PRO_LOCK_ENABLED || FREE_PREVIEW_HANDCALC_UNITS.includes(unitId)
}

export interface AccessCodeMeta {
  hash: string
  tier: 'student' | 'reader' | 'sponsor'
}

/**
 * 預設有效通行碼 SHA-256 雜湊（正規化為大寫去空白）：
 * - 課堂學員示範碼：AI2026STUDENT
 * - 著作讀友示範碼：DAIRUILINPRO
 * - 贊助支持示範碼：COFFEE3DPRO
 */
const VALID_ACCESS_CODE_HASHES: readonly AccessCodeMeta[] = [
  {
    hash: '2fc22a29049b1ca8d2dc3256a4061345a7adcbd84780649984879c82c8e724cc',
    tier: 'student',
  },
  {
    hash: 'b9997d8168f0d54b72c39f88f92859f63a930894c686bc9e695687635b24fbd8',
    tier: 'reader',
  },
  {
    hash: '06fd25036feaec01b042c1bbb39dae9bd01bb9e9d96430b63a0433980e6416ed',
    tier: 'sponsor',
  },
]

// Pure-JS SHA-256 fallback for insecure HTTP contexts where crypto.subtle is unavailable
function sha256Fallback(ascii: string): string {
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount))
  const mathPow = Math.pow
  const maxWord = mathPow(2, 32)
  let result = ''
  const words: number[] = []
  const asciiBitLength = ascii.length * 8
  const hash: number[] = []
  const k: number[] = []
  let primeCounter = 0
  const isComposite: Record<number, number> = {}
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = candidate
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0
    }
  }
  const msg = ascii + '\x80'
  let padded = msg
  while ((padded.length % 64) - 56) padded += '\x00'
  for (let i = 0; i < padded.length; i++) {
    const j = padded.charCodeAt(i)
    words[i >> 2] |= j << (((3 - i) % 4) * 8)
  }
  words[words.length] = (asciiBitLength / maxWord) | 0
  words[words.length] = asciiBitLength
  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16))
    const oldHash = hash.slice(0)
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15]
      const w2 = w[i - 2]
      const a = hash[0]
      const e = hash[4]
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0)
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]))
      hash.unshift((temp1 + temp2) | 0)
      hash[4] = (hash[4] + temp1) | 0
      hash.pop()
    }
    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0
    }
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255
      result += (b < 16 ? '0' : '') + b.toString(16)
    }
  }
  return result
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input)
    const buf = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  return sha256Fallback(input)
}

export async function verifyAccessCode(
  rawCode: string,
): Promise<{ valid: boolean; tier?: AccessCodeMeta['tier'] }> {
  const normalized = rawCode.trim().toUpperCase().replace(/\s+/g, '')
  if (!normalized) return { valid: false }
  const hash = await sha256Hex(normalized)
  const matched = VALID_ACCESS_CODE_HASHES.find((item) => item.hash === hash)
  if (!matched) return { valid: false }
  return { valid: true, tier: matched.tier }
}
