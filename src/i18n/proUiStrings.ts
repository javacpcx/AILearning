import type { Locale } from './types'

export interface ProUiStrings {
  mode2d: string
  mode3d: string
  free3dBadge: string
  pro3dBadge: string
  unlockedBadge: string
  poster3dTag: string
  viewport: {
    dragHint: string
    resetCamera: string
    exportPng: string
    cameraViewsLabel: string
    loading3d: string
    webglFallback: string
  }
  gate: {
    title: string
    subtitle: string
    freeTryNote: string
    unlockBtn: string
    freeTryBtn03: string
    freeTryBtn16: string
  }
  modal: {
    title: string
    desc: string
    inputLabel: string
    inputPlaceholder: string
    submitBtn: string
    invalidCode: string
    unlockedSuccess: string
    unlockedStatusTitle: string
    unlockedStatusDesc: string
    lockAgainBtn: string
    waysTitle: string
    wayStudent: string
    wayReader: string
    waySponsor: string
    coffeeBtn: string
    courseBtn: string
    closeBtn: string
    tierLabels: {
      student: string
      reader: string
      sponsor: string
    }
  }
}

export const PRO_UI: Record<Locale, ProUiStrings> = {
  'zh-TW': {
    mode2d: '2D 向量模式',
    mode3d: '3D 進階視圖',
    free3dBadge: '3D 免費試玩',
    pro3dBadge: 'Pro 3D',
    unlockedBadge: '3D 已解鎖',
    poster3dTag: '3D 視圖',
    viewport: {
      dragHint: '左鍵拖曳旋轉 · 滾輪縮放 · 右鍵平移（手機可雙指縮放）',
      resetCamera: '重設視角',
      exportPng: '匯出 PNG',
      cameraViewsLabel: '教學視角：',
      loading3d: '正在載入 3D WebGL 實驗室引擎…',
      webglFallback: '您的瀏覽器目前未啟用 WebGL 3D 加速，請切換回「2D 向量模式」操作。',
    },
    gate: {
      title: '此單元的 3D 互動實驗室屬於「進階解鎖版」',
      subtitle: '輸入課堂學員、著作讀友或贊助通行碼，即可永久解鎖全站 12 座 S 級 3D 互動實驗室（含線性變換、GMM、PCA、t-SNE、MLP 空間摺疊、3D CNN、詞嵌入、Transformer 管線、GNN 與 Flow Matching）。',
      freeTryNote: '還沒拿通行碼？以下兩座旗艦 3D 實驗室永久免費開放試玩：',
      unlockBtn: '輸入通行碼解鎖',
      freeTryBtn03: '免費試玩 0.3 梯度下降 3D 地形',
      freeTryBtn16: '免費試玩 1.6 SVM 3D 核抬升',
    },
    modal: {
      title: '解鎖 3D 進階互動實驗室',
      desc: '基礎 51 座 2D 實驗室、6 國雙軌語音與 2 座旗艦 3D 永久免費。輸入通行碼即可解鎖全部進階 3D 實驗室。',
      inputLabel: '通行碼（不分大小寫）',
      inputPlaceholder: '例如：AI2026STUDENT',
      submitBtn: '驗證並解鎖',
      invalidCode: '通行碼不正確，請確認後再試。',
      unlockedSuccess: '解鎖成功！您現在可以暢遊全站所有 3D 進階實驗室。',
      unlockedStatusTitle: '已啟用 3D 進階解鎖權限',
      unlockedStatusDesc: '本瀏覽器已解鎖全站 12 座 S 級 3D 實驗室（0.1、0.3、1.6、3.4、4.1、4.2、5.1、6.1、7.2、7.5、9.3、9.4）。',
      lockAgainBtn: '重新鎖定（測試用）',
      waysTitle: '如何取得通行碼？',
      wayStudent: '修課學生與講座聽眾：於課堂或演講現場免費領取學員代碼。',
      wayReader: '《工控資安銳視角》書友與逆向工程教學學員：隨書／課程公告免費取得。',
      waySponsor: '支持本站持續開發：透過 Buy Me a Coffee 贊助支持作者，即可獲得贊助通行碼。',
      coffeeBtn: 'Buy Me a Coffee 支持作者',
      courseBtn: 'AI 賦能與逆向工程（教學）',
      closeBtn: '關閉',
      tierLabels: {
        student: '課堂學員版',
        reader: '書友讀友版',
        sponsor: '贊助支持版',
      },
    },
  },
  en: {
    mode2d: '2D Vector Mode',
    mode3d: '3D Advanced View',
    free3dBadge: 'Free 3D Preview',
    pro3dBadge: 'Pro 3D',
    unlockedBadge: '3D Unlocked',
    poster3dTag: '3D Lab',
    viewport: {
      dragHint: 'Drag to orbit · Scroll/pinch to zoom · Right-drag to pan',
      resetCamera: 'Reset View',
      exportPng: 'Export PNG',
      cameraViewsLabel: 'Camera:',
      loading3d: 'Loading 3D WebGL lab engine…',
      webglFallback: 'WebGL 3D rendering is unavailable in this browser. Switch back to 2D Vector Mode.',
    },
    gate: {
      title: 'This 3D Interactive Lab is part of the Advanced Edition',
      subtitle: 'Enter a student, reader, or supporter access code to unlock all 12 flagship 3D labs (Linear Transforms, GMM, PCA, Swiss Roll t-SNE, MLP Topology, 3D CNN, Embeddings, Transformer Pipeline, 3D GNN & Flow Matching).',
      freeTryNote: 'No code yet? Try our 2 free flagship 3D labs right now:',
      unlockBtn: 'Enter Access Code',
      freeTryBtn03: 'Try 0.3 Gradient Descent 3D Terrain',
      freeTryBtn16: 'Try 1.6 SVM 3D Kernel Lift',
    },
    modal: {
      title: 'Unlock 3D Advanced Interactive Labs',
      desc: 'All 51 2D vector labs, 6-language voice guides, and 2 flagship 3D previews are free forever. Enter an access code to unlock every 3D lab.',
      inputLabel: 'Access Code (case-insensitive)',
      inputPlaceholder: 'e.g. AI2026STUDENT',
      submitBtn: 'Verify & Unlock',
      invalidCode: 'Invalid access code. Please check and try again.',
      unlockedSuccess: 'Unlocked! You now have full access to all 3D Advanced Labs.',
      unlockedStatusTitle: '3D Advanced Access Active',
      unlockedStatusDesc: 'All 12 S-tier 3D interactive labs (0.1, 0.3, 1.6, 3.4, 4.1, 4.2, 5.1, 6.1, 7.2, 7.5, 9.3, 9.4) are unlocked in this browser.',
      lockAgainBtn: 'Re-lock (for testing)',
      waysTitle: 'How to get an access code?',
      wayStudent: 'Students & workshop attendees: free code distributed in class or talks.',
      wayReader: 'Book readers & course learners: included via course/book announcements.',
      waySponsor: 'Supporters: support ongoing 3D development via Buy Me a Coffee.',
      coffeeBtn: 'Support on Buy Me a Coffee',
      courseBtn: 'AI & Reverse Engineering Course',
      closeBtn: 'Close',
      tierLabels: {
        student: 'Student Access',
        reader: 'Reader Access',
        sponsor: 'Supporter Access',
      },
    },
  },
  ja: {
    mode2d: '2D ベクター表示',
    mode3d: '3D 発展ビュー',
    free3dBadge: '3D 無料体験',
    pro3dBadge: 'Pro 3D',
    unlockedBadge: '3D 解放済み',
    poster3dTag: '3D 対応',
    viewport: {
      dragHint: 'ドラッグで回転・ホイール/ピンチで拡大縮小・右ドラッグで移動',
      resetCamera: '視点リセット',
      exportPng: 'PNG保存',
      cameraViewsLabel: '視点：',
      loading3d: '3D WebGL エンジンを読み込み中…',
      webglFallback: 'WebGL が利用できないため、2D ベクター表示をご利用ください。',
    },
    gate: {
      title: 'この 3D インタラクティブラボは発展版（Pro）対象です',
      subtitle: '受講生・読者・サポーター用コードを入力すると、全 12 個の 3D 発展ラボ（線形変換、GMM、PCA、t-SNE、MLP 空間折畳、3D CNN、単語埋め込み、Transformer パイプライン、GNN、Flow Matching）が解放されます。',
      freeTryNote: 'コードをお持ちでない方も、以下の 2 つの 3D 代表ラボを無料体験できます：',
      unlockBtn: 'コードで解放',
      freeTryBtn03: '0.3 勾配降下法 3D 地形を無料体験',
      freeTryBtn16: '1.6 SVM 3D カーネル昇次元を無料体験',
    },
    modal: {
      title: '3D 発展インタラクティブラボを解放',
      desc: '51 単元の 2D ラボ、6 言語音声解説、代表 3D ラボ 2 種は永久無料です。コード入力で全 3D ラボを利用できます。',
      inputLabel: 'アクセスコード（大文字・小文字区別なし）',
      inputPlaceholder: '例：AI2026STUDENT',
      submitBtn: '認証して解放',
      invalidCode: 'コードが正しくありません。再度ご確認ください。',
      unlockedSuccess: '解放されました！すべての 3D 発展ラボをお楽しみください。',
      unlockedStatusTitle: '3D 発展版が解放済みです',
      unlockedStatusDesc: 'このブラウザでは全 12 個の 3D ラボ（0.1, 0.3, 1.6, 3.4, 4.1, 4.2, 5.1, 6.1, 7.2, 7.5, 9.3, 9.4）が利用可能です。',
      lockAgainBtn: 'ロックに戻す（確認用）',
      waysTitle: 'アクセスコードの入手方法',
      wayStudent: '講義受講生・講演参加者：講義やイベントにて無料配布。',
      wayReader: '著書読者・講座受講者：書籍および講座案内より無料取得。',
      waySponsor: 'サポーター：Buy Me a Coffee での応援により取得可能。',
      coffeeBtn: 'Buy Me a Coffee で応援',
      courseBtn: 'AI・リバースエンジニアリング講座',
      closeBtn: '閉じる',
      tierLabels: {
        student: '受講生版',
        reader: '読者版',
        sponsor: 'サポーター版',
      },
    },
  },
  fr: {
    mode2d: 'Mode 2D Vecteur',
    mode3d: 'Vue 3D Avancée',
    free3dBadge: 'Aperçu 3D Gratuit',
    pro3dBadge: 'Pro 3D',
    unlockedBadge: '3D Débloqué',
    poster3dTag: 'Lab 3D',
    viewport: {
      dragHint: 'Glisser pour pivoter · Molette/pincer pour zoomer · Clic droit pour déplacer',
      resetCamera: 'Réinit. vue',
      exportPng: 'Exporter PNG',
      cameraViewsLabel: 'Vues :',
      loading3d: 'Chargement du moteur 3D WebGL…',
      webglFallback: 'WebGL 3D indisponible sur ce navigateur. Veuillez revenir en mode 2D.',
    },
    gate: {
      title: 'Ce laboratoire 3D fait partie de l’édition Avancée',
      subtitle: 'Saisissez un code étudiant, lecteur ou mécène pour débloquer les 12 labos 3D phares (Transformations linéaires, GMM, PCA, t-SNE, Topologie MLP, CNN 3D, Embeddings, Pipeline Transformer, GNN & Flow Matching).',
      freeTryNote: 'Pas encore de code ? Essayez gratuitement nos 2 labos 3D phares :',
      unlockBtn: 'Saisir un code d’accès',
      freeTryBtn03: 'Essayer 0.3 Descente de gradient 3D',
      freeTryBtn16: 'Essayer 1.6 Noyau SVM 3D',
    },
    modal: {
      title: 'Débloquer les laboratoires 3D avancés',
      desc: 'Les 51 labos 2D, les guides vocaux en 6 langues et 2 aperçus 3D restent gratuits à vie. Entrez un code pour tout débloquer.',
      inputLabel: 'Code d’accès (insensible à la casse)',
      inputPlaceholder: 'ex. AI2026STUDENT',
      submitBtn: 'Vérifier et débloquer',
      invalidCode: 'Code invalide. Veuillez vérifier et réessayer.',
      unlockedSuccess: 'Débloqué ! Tous les laboratoires 3D avancés sont désormais accessibles.',
      unlockedStatusTitle: 'Accès 3D Avancé actif',
      unlockedStatusDesc: 'Les 12 labos 3D (0.1, 0.3, 1.6, 3.4, 4.1, 4.2, 5.1, 6.1, 7.2, 7.5, 9.3, 9.4) sont débloqués dans ce navigateur.',
      lockAgainBtn: 'Reverrouiller (test)',
      waysTitle: 'Comment obtenir un code ?',
      wayStudent: 'Étudiants & conférences : code gratuit distribué en cours.',
      wayReader: 'Lecteurs & inscrits au cours : fourni avec les annonces du livre/cours.',
      waySponsor: 'Soutiens : soutenez le projet via Buy Me a Coffee.',
      coffeeBtn: 'Soutenir sur Buy Me a Coffee',
      courseBtn: 'Cours IA & Rétro-ingénierie',
      closeBtn: 'Fermer',
      tierLabels: {
        student: 'Accès Étudiant',
        reader: 'Accès Lecteur',
        sponsor: 'Accès Mécène',
      },
    },
  },
  de: {
    mode2d: '2D-Vektormodus',
    mode3d: '3D-Profi-Ansicht',
    free3dBadge: 'Gratis 3D-Vorschau',
    pro3dBadge: 'Pro 3D',
    unlockedBadge: '3D Freigeschaltet',
    poster3dTag: '3D-Labor',
    viewport: {
      dragHint: 'Ziehen zum Drehen · Scrollen/Pinch zum Zoomen · Rechtsklick zum Verschieben',
      resetCamera: 'Ansicht reset',
      exportPng: 'PNG export.',
      cameraViewsLabel: 'Ansicht:',
      loading3d: '3D-WebGL-Labor wird geladen…',
      webglFallback: 'WebGL 3D ist in diesem Browser nicht verfügbar. Bitte in den 2D-Modus wechseln.',
    },
    gate: {
      title: 'Dieses 3D-Labor gehört zur erweiterten Pro-Edition',
      subtitle: 'Geben Sie einen Studierenden-, Leser- oder Unterstützer-Code ein, um alle 12 3D-Labore freizuschalten (Lineare Abb., GMM, PCA, t-SNE, MLP-Topologie, 3D-CNN, Embeddings, Transformer-Pipeline, GNN & Flow Matching).',
      freeTryNote: 'Noch kein Code? Testen Sie unsere 2 kostenlosen Flaggschiff-3D-Labore:',
      unlockBtn: 'Zugangscode eingeben',
      freeTryBtn03: '0.3 Gradientenabstieg 3D testen',
      freeTryBtn16: '1.6 SVM 3D-Kernel-Lift testen',
    },
    modal: {
      title: 'Erweiterte 3D-Labore freischalten',
      desc: 'Alle 51 2D-Labore, 6-sprachige Audio-Guides und 2 Flaggschiff-3D-Labore sind dauerhaft kostenlos. Mit Code werden alle 3D-Labore freigeschaltet.',
      inputLabel: 'Zugangscode (Groß-/Kleinschreibung egal)',
      inputPlaceholder: 'z. B. AI2026STUDENT',
      submitBtn: 'Prüfen & freischalten',
      invalidCode: 'Ungültiger Code. Bitte prüfen und erneut versuchen.',
      unlockedSuccess: 'Freigeschaltet! Alle 3D-Labore stehen nun vollständig bereit.',
      unlockedStatusTitle: '3D-Profi-Zugang aktiv',
      unlockedStatusDesc: 'Alle 12 3D-Labore (0.1, 0.3, 1.6, 3.4, 4.1, 4.2, 5.1, 6.1, 7.2, 7.5, 9.3, 9.4) sind in diesem Browser freigeschaltet.',
      lockAgainBtn: 'Wieder sperren (Test)',
      waysTitle: 'Wie erhalten Sie einen Code?',
      wayStudent: 'Studierende & Vorträge: kostenloser Code im Kurs.',
      wayReader: 'Buchleser & Kursteilnehmer: über Buch- oder Kursankündigungen.',
      waySponsor: 'Unterstützer: über Buy Me a Coffee das Projekt fördern.',
      coffeeBtn: 'Auf Buy Me a Coffee unterstützen',
      courseBtn: 'KI & Reverse Engineering Kurs',
      closeBtn: 'Schließen',
      tierLabels: {
        student: 'Studierenden-Zugang',
        reader: 'Leser-Zugang',
        sponsor: 'Unterstützer-Zugang',
      },
    },
  },
  ko: {
    mode2d: '2D 벡터 모드',
    mode3d: '3D 심화 뷰',
    free3dBadge: '3D 무료 체험',
    pro3dBadge: 'Pro 3D',
    unlockedBadge: '3D 잠금 해제됨',
    poster3dTag: '3D 지원',
    viewport: {
      dragHint: '드래그로 회전 · 휠/핀치로 확대/축소 · 우클릭 드래그로 이동',
      resetCamera: '시점 초기화',
      exportPng: 'PNG 저장',
      cameraViewsLabel: '시점:',
      loading3d: '3D WebGL 실험실 엔진 로딩 중…',
      webglFallback: '이 브라우저에서는 WebGL 3D가 지원되지 않습니다. 2D 벡터 모드를 이용해 주세요.',
    },
    gate: {
      title: '이 3D 인터랙티브 실험실은 심화(Pro) 에디션 전용입니다',
      subtitle: '수강생·독자·후원자 코드를 입력하면 전체 12개 S급 3D 실험실(선형 변환, GMM, PCA, t-SNE, MLP 공간 접기, 3D CNN, 임베딩, Transformer 파이프라인, GNN, Flow Matching)을 모두 이용할 수 있습니다.',
      freeTryNote: '아직 코드가 없으신가요? 대표 3D 실험실 2곳을 무료로 체험해 보세요:',
      unlockBtn: '액세스 코드 입력',
      freeTryBtn03: '0.3 경사하강법 3D 지형 무료 체험',
      freeTryBtn16: '1.6 SVM 3D 커널 승차원 무료 체험',
    },
    modal: {
      title: '3D 심화 인터랙티브 실험실 잠금 해제',
      desc: '51개 2D 실험실, 6개 국어 음성 해설, 대표 3D 실험실 2곳은 영구 무료입니다. 코드를 입력해 전체 3D 실험실을 열어 보세요.',
      inputLabel: '액세스 코드 (대소문자 구분 없음)',
      inputPlaceholder: '예: AI2026STUDENT',
      submitBtn: '확인 및 잠금 해제',
      invalidCode: '유효하지 않은 코드입니다. 다시 확인해 주세요.',
      unlockedSuccess: '잠금 해제 완료! 이제 모든 3D 심화 실험실을 자유롭게 이용할 수 있습니다.',
      unlockedStatusTitle: '3D 심화 권한 활성화됨',
      unlockedStatusDesc: '이 브라우저에서 전체 12개 3D 실험실(0.1, 0.3, 1.6, 3.4, 4.1, 4.2, 5.1, 6.1, 7.2, 7.5, 9.3, 9.4)이 열려 있습니다.',
      lockAgainBtn: '다시 잠그기 (테스트용)',
      waysTitle: '코드는 어떻게 받나요?',
      wayStudent: '수강생 및 강연 참석자: 수업 또는 강연 현장에서 무료 배포.',
      wayReader: '도서 독자 및 강의 수강생: 도서/강의 공지를 통해 무료 제공.',
      waySponsor: '후원자: Buy Me a Coffee 후원으로 프로젝트 응원 시 제공.',
      coffeeBtn: 'Buy Me a Coffee로 후원하기',
      courseBtn: 'AI 및 리버스 엔지니어링 강의',
      closeBtn: '닫기',
      tierLabels: {
        student: '수강생 에디션',
        reader: '독자 에디션',
        sponsor: '후원자 에디션',
      },
    },
  },
}
