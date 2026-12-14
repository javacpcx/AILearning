import type { Locale } from './types'

export interface HandCalcUiStrings {
  sectionTitle: string
  sectionBadgeFree: string
  sectionBadgePro: string
  sectionBadgeUnlocked: string
  posterFilter: string
  posterTagFree: string
  posterTagPro: string
  editHint: string
  resetBtn: string
  presetsLabel: string
  stepPrefix: string
  expandBtn: string
  collapseBtn: string
  loading: string
  gateTitle: string
  gateDesc: string
  gateFreeNote: string
  unlockBtn: string
}

export const HANDCALC_UI: Record<Locale, HandCalcUiStrings> = {
  'zh-TW': {
    sectionTitle: '從零手算 1 步｜可編輯數字範例板',
    sectionBadgeFree: '手算免費試玩',
    sectionBadgePro: 'Pro 手算板',
    sectionBadgeUnlocked: '手算已解鎖',
    posterFilter: '手算',
    posterTagFree: '手算免費',
    posterTagPro: '手算範例',
    editHint: '直接修改下方輸入格的數字，所有中間公式與答案即時重算！',
    resetBtn: '重設數字',
    presetsLabel: '教學情境：',
    stepPrefix: '步驟',
    expandBtn: '展開手算步驟',
    collapseBtn: '收合手算板',
    loading: '正在載入互動數字手算板…',
    gateTitle: '此單元的「從零手算數字範例板」屬於進階解鎖版',
    gateDesc: '與 3D 進階實驗室共用同一組通行碼！解鎖後立即開放全站 13 座可改數字的底層手算板與 12 座 3D 實驗室。',
    gateFreeNote: '想先體驗？這 3 座人氣手算板永久免費開放：',
    unlockBtn: '輸入通行碼解鎖',
  },
  en: {
    sectionTitle: 'Worked Numerical Walkthrough · Editable Scratchpad',
    sectionBadgeFree: 'Free Hand-Calc',
    sectionBadgePro: 'Pro Hand-Calc',
    sectionBadgeUnlocked: 'Hand-Calc Unlocked',
    posterFilter: 'Hand-Calc',
    posterTagFree: 'Free Calc',
    posterTagPro: 'Hand-Calc',
    editHint: 'Edit any input number below — every intermediate KaTeX step recalculates live!',
    resetBtn: 'Reset Numbers',
    presetsLabel: 'Scenarios:',
    stepPrefix: 'Step',
    expandBtn: 'Expand Walkthrough',
    collapseBtn: 'Collapse',
    loading: 'Loading interactive numerical scratchpad…',
    gateTitle: 'This Worked Numerical Walkthrough is part of the Pro Edition',
    gateDesc: 'Shares the same access code as our 3D Labs! Unlock all 13 editable hand-calculation boards plus all 12 3D interactive labs.',
    gateFreeNote: 'Try our 3 free flagship hand-calculation boards right now:',
    unlockBtn: 'Enter Access Code',
  },
  ja: {
    sectionTitle: 'ゼロから手計算 1 ステップ｜編集可能な数値演習ボード',
    sectionBadgeFree: '手計算 無料体験',
    sectionBadgePro: 'Pro 手計算',
    sectionBadgeUnlocked: '手計算 解放済み',
    posterFilter: '手計算',
    posterTagFree: '手計算 無料',
    posterTagPro: '手計算演習',
    editHint: '下の入力数値を自由に書き換えると、全ステップの数式と途中値が即座に再計算されます！',
    resetBtn: '数値をリセット',
    presetsLabel: '学習シナリオ：',
    stepPrefix: 'ステップ',
    expandBtn: '手計算を展開',
    collapseBtn: '折りたたむ',
    loading: '数値手計算ボードを読み込み中…',
    gateTitle: 'この手計算演習ボードは発展版（Pro）対象です',
    gateDesc: '3D ラボと共通のアクセスコードで、全 13 個の手計算ボードと全 12 個の 3D ラボがすべて解放されます。',
    gateFreeNote: 'まずは無料公開中の 3 つの人気手計算ボードをお試しください：',
    unlockBtn: 'コードで解放',
  },
  fr: {
    sectionTitle: 'Calcul pas à pas · Ardoise numérique interactive',
    sectionBadgeFree: 'Calcul Gratuit',
    sectionBadgePro: 'Pro Calcul',
    sectionBadgeUnlocked: 'Calcul Débloqué',
    posterFilter: 'Calcul',
    posterTagFree: 'Calcul Gratuit',
    posterTagPro: 'Calcul Pas-à-Pas',
    editHint: 'Modifiez n’importe quel nombre ci-dessous : chaque étape KaTeX se recalcule en direct !',
    resetBtn: 'Réinitialiser',
    presetsLabel: 'Scénarios :',
    stepPrefix: 'Étape',
    expandBtn: 'Afficher le calcul',
    collapseBtn: 'Réduire',
    loading: 'Chargement de l’ardoise numérique…',
    gateTitle: 'Cette ardoise de calcul pas à pas fait partie de l’édition Pro',
    gateDesc: 'Utilise le même code d’accès que les labos 3D ! Débloque les 13 ardoises de calcul éditables et les 12 labos 3D.',
    gateFreeNote: 'Essayez gratuitement nos 3 ardoises de calcul phares :',
    unlockBtn: 'Saisir un code d’accès',
  },
  de: {
    sectionTitle: 'Schritt-für-Schritt-Rechenbeispiel · Editierbares Rechenbrett',
    sectionBadgeFree: 'Gratis Rechnen',
    sectionBadgePro: 'Pro Rechnen',
    sectionBadgeUnlocked: 'Freigeschaltet',
    posterFilter: 'Rechnen',
    posterTagFree: 'Gratis Rechnen',
    posterTagPro: 'Rechenbeispiel',
    editHint: 'Ändern Sie beliebige Eingabezahlen – alle Zwischenschritte werden sofort neu berechnet!',
    resetBtn: 'Zurücksetzen',
    presetsLabel: 'Szenarien:',
    stepPrefix: 'Schritt',
    expandBtn: 'Rechenweg öffnen',
    collapseBtn: 'Einklappen',
    loading: 'Interaktives Rechenbrett wird geladen…',
    gateTitle: 'Dieses interaktive Rechenbrett gehört zur Pro-Edition',
    gateDesc: 'Nutzt denselben Zugangscode wie die 3D-Labore! Schaltet alle 13 Rechenbretter und alle 12 3D-Labore frei.',
    gateFreeNote: 'Testen Sie sofort unsere 3 kostenlosen Rechenbretter:',
    unlockBtn: 'Zugangscode eingeben',
  },
  ko: {
    sectionTitle: '기초부터 손계산 1스텝｜직접 수정하는 숫자 연습판',
    sectionBadgeFree: '손계산 무료 체험',
    sectionBadgePro: 'Pro 손계산',
    sectionBadgeUnlocked: '손계산 잠금 해제됨',
    posterFilter: '손계산',
    posterTagFree: '손계산 무료',
    posterTagPro: '손계산 예제',
    editHint: '아래 입력 숫자를 직접 바꿔 보세요 — 모든 중간 KaTeX 수식과 결과가 실시간으로 다시 계산됩니다!',
    resetBtn: '숫자 초기화',
    presetsLabel: '학습 시나리오:',
    stepPrefix: '단계',
    expandBtn: '손계산 펼치기',
    collapseBtn: '접기',
    loading: '인터랙티브 손계산 연습판 로딩 중…',
    gateTitle: '이 손계산 숫자 연습판은 심화(Pro) 에디션 전용입니다',
    gateDesc: '3D 실험실과 동일한 액세스 코드를 공유합니다! 한 번 잠금 해제하면 13개 손계산 연습판과 12개 3D 실험실이 모두 열립니다.',
    gateFreeNote: '먼저 무료로 공개된 인기 손계산 연습판 3곳을 체험해 보세요:',
    unlockBtn: '액세스 코드 입력',
  },
}
