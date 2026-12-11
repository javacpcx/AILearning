import type { LayerId } from '../types/curriculum'
import type { Locale } from './types'

export interface UiStrings {
  brandTitle: string
  brandSubtitle: string
  nav: {
    roadmap: string
    poster: string
    lab: string
    glossary: string
    author: string
    roadmapShort: string
    posterShort: string
    labShort: string
    glossaryShort: string
    authorShort: string
  }
  theme: {
    light: string
    dark: string
    toLightTitle: string
    toDarkTitle: string
  }
  fontScale: {
    sm: string
    md: string
    lg: string
    ariaLabel: string
  }
  footer: {
    prefix: string
    authorLabel: string
  }
  roadmap: {
    badge: string
    heroTitle: string
    heroDesc: string
    statLayers: string
    statLabs: string
    statSvg: string
    mapTitle: string
    mapSubtitle: string
    mobileSwipeHint: string
    indexTitle: string
    indexCount: string
  }
  poster: {
    quickView: string
    allUnits: string
    readyOnly: string
    fig1: string
    fig2: string
    fig3: string
    sixLayers: string
    searchPlaceholder: string
    allLayers: string
    showingPrefix: string
    showingSuffix: string
    svgRealtimeBadge: string
    badgeReady: string
    openLab: string
    viewOutline: string
  }
  lab: {
    backToPoster: string
    unitPrefix: string
    pros: string
    cons: string
    useCases: string
    intuition: string
    formulasTitle: string
    symbolsHeading: string
    derivationPrefix: string
    derivationSuffix: string
    prerequisites: string
  }
  voice: {
    hsLabel: string
    uniLabel: string
    hsSub: string
    uniSub: string
    speakingPrefix: string
    stop: string
    replayTitle: string
    speedSuffix: string
    expandHs: string
    expandUni: string
    collapse: string
    uniMathAnchor: string
    hsTags: [string, string, string, string]
    uniTags: [string, string, string, string]
    speakingNow: string
    clickToJump: string
    unsupportedNote: string
    loadingPack: string
  }
  glossary: {
    title: string
    subtitle: string
    searchPlaceholder: string
    allCategories: string
    initialLabel: string
    matchedPrefix: string
    matchedSuffix: string
    resetFilters: string
    noResult: string
    relatedTerms: string
    jumpToLab: string
  }
  author: {
    role: string
    bio: string
    websiteBtn: string
    courseBtn: string
    speakBtn: string
    stopSpeakBtn: string
    journeyTitle: string
    bookTitle: string
    bookName: string
    bookSub: string
    bookDesc: string
    moreWorksBtn: string
    pubsTitle: string
    allPubsLink: string
    paperLink: string
    tryLstmBtn: string
    notice: string
    journey: Array<{ period: string; org: string; role: string; desc: string }>
    speechSegments: [string, string, string]
  }
  tutor: {
    buttonLabel: string
    title: string
    noApiBadge: string
    contextLabPrefix: string
    contextAll: string
    apiSettings: string
    clearChat: string
    close: string
    providerHeading: string
    getGeminiKey: string
    providerGemini: string
    providerOpenAI: string
    providerCustom: string
    baseUrlLabel: string
    apiKeyLabel: string
    ollamaHint: string
    modelLabel: string
    storageLabel: string
    storageSession: string
    storageLocal: string
    privacyNote: string
    clearKey: string
    saveBtn: string
    savedFlash: string
    welcomeMsg: string
    thinking: string
    speakMsg: string
    stopSpeakMsg: string
    placeholderReady: string
    placeholderOffline: string
    quickPrompts: [string, string, string, string]
    offlineNoUnit: string
    offlineTip: string
  }
  layers: Record<LayerId, { title: string; subtitle: string }>
}

export const UI_STRINGS: Record<Locale, UiStrings> = {
  'zh-TW': {
    brandTitle: 'AI 向量知識學程',
    brandSubtitle: '10 Layers · 51/51 Labs Ready ✓',
    nav: {
      roadmap: '知識路線圖',
      poster: '海報卡片牆',
      lab: '互動實驗室',
      glossary: '專有名詞',
      author: '關於作者',
      roadmapShort: '路線',
      posterShort: '卡片',
      labShort: '實驗',
      glossaryShort: '名詞',
      authorShort: '作者',
    },
    theme: {
      light: '亮色方格',
      dark: '深色模式',
      toLightTitle: '切換至科研方格紙亮色模式',
      toDarkTitle: '切換至深色模式',
    },
    fontScale: { sm: '小', md: '中', lg: '大', ariaLabel: '調整顯示字體大小' },
    footer: {
      prefix: 'AI 全領域互動向量圖學程（10 層 51 單元 ＋ 6 國語系語音教學 ＋ AI 助教）｜作者：',
      authorLabel: '林岱銳 Dai-Rui Lin, Ph.D.',
    },
    roadmap: {
      badge: '整合「30 AI 演算法六層架構」× 三大參考附圖 × 當代 LLM 完整體系',
      heroTitle: 'AI 全領域向量圖互動學習學程',
      heroDesc:
        '從線性代數與梯度下降出發，依序建構經典監督式 ML、樹模型集成、分群、降維異常偵測、神經網路、深度生成架構、Transformer／LLM、強化學習，延伸至前沿多模態、GRPO 推理、GNN、Flow Matching／Mamba、量化加速與 SHAP 可解釋性。',
      statLayers: '學習層級',
      statLabs: '已上線實驗室',
      statSvg: '純向量可匯出',
      mapTitle: '全學程 10 層知識演進向量地圖（點擊任一層級節點快速檢視）',
      mapSubtitle: '實線為主要先修脈絡，虛線為跨層技術橋接（AE 異常偵測、DQN、RLHF/PPO、ViT/Flow、GRPO 推理）',
      mobileSwipeHint: '← 手機可左右滑動檢視完整 10 層路線圖，或直接點選下方單元清單 →',
      indexTitle: '全學程十層單元清單（點擊立即進入實驗室）',
      indexCount: '綠色勾選代表互動模擬器已全數上線',
    },
    poster: {
      quickView: '快速視角：',
      allUnits: '全部單元',
      readyOnly: '已上線互動',
      fig1: '附圖一｜經典 ML 數學牆',
      fig2: '附圖二｜詞嵌入與注意力',
      fig3: '附圖三｜8 大神經架構',
      sixLayers: '30 演算法六層核心',
      searchPlaceholder: '搜尋演算法、數學公式、關鍵字...',
      allLayers: '全部層級',
      showingPrefix: '顯示',
      showingSuffix: '個演算法卡片（點擊任一卡片進入互動實驗室）',
      svgRealtimeBadge: '純 SVG 向量圖 ＋ KaTeX 數學公式即時渲染',
      badgeReady: '互動模擬',
      openLab: '開啟實驗室',
      viewOutline: '檢視公式大綱',
    },
    lab: {
      backToPoster: '返回卡片牆',
      unitPrefix: '單元',
      pros: '核心優勢',
      cons: '限制與注意事項',
      useCases: '實務應用場景',
      intuition: '白話直覺核心',
      formulasTitle: '核心數學公式與符號對照',
      symbolsHeading: '符號意義表',
      derivationPrefix: '單步數學推導與關鍵算式（',
      derivationSuffix: ' 步）',
      prerequisites: '建議先修關聯單元',
    },
    voice: {
      hsLabel: '高中白話版',
      uniLabel: '大學數學進階版',
      hsSub: '生活比喻 · 核心原理 · 實驗室玩法 · 一句話總結',
      uniSub: '數學建模 · 關鍵推導 · 數值與複雜度 · 實務選型',
      speakingPrefix: '解說中',
      stop: '停止',
      replayTitle: '從頭重播',
      speedSuffix: '× 語速',
      expandHs: '展開白話講稿',
      expandUni: '展開數學講稿',
      collapse: '收合講稿',
      uniMathAnchor: '大學進階核心數學式',
      hsTags: ['生活比喻', '核心原理', '動手試試', '一句話總結'],
      uniTags: ['數學建模', '推導關鍵', '數值與複雜度', '實務選型'],
      speakingNow: '朗讀中…',
      clickToJump: '點此從這段開始聽',
      unsupportedNote: '目前瀏覽器未啟用語音合成 API，您仍可直接閱讀以上完整 4 段分級教學講稿。',
      loadingPack: '載入語系教材中…',
    },
    glossary: {
      title: 'AI 專有名詞互動字典（Glossary & Knowledge Links）',
      subtitle: '收錄核心中英文 AI 專有名詞與 2025–2026 前沿術語；點擊關聯詞條可交叉跳轉，點擊實驗室標籤可一鍵啟動對應模擬器！',
      searchPlaceholder: '搜尋中英文術語、縮寫（如 RoPE、過擬合、RAG）...',
      allCategories: '全部分類',
      initialLabel: '首字母：',
      matchedPrefix: '符合條件：',
      matchedSuffix: '個專有名詞',
      resetFilters: '重設所有篩選',
      noResult: '找不到符合條件的專有名詞，請嘗試其他關鍵字或重設篩選。',
      relatedTerms: '關聯詞條：',
      jumpToLab: '直達實驗室：',
    },
    author: {
      role: '產業實務工作者・大學教師・資安研究者',
      bio: '跨越石化場域、工業控制、密碼學研究與 AI 技術教學，致力將複雜的系統與演算法轉化為「可實踐、可教學、可驗證」的開放知識教材。',
      websiteBtn: '作者個人網站（完整履歷）',
      courseBtn: 'AI賦能與逆向工程(教學)',
      speakBtn: '語音聽取作者簡介',
      stopSpeakBtn: '停止語音簡介',
      journeyTitle: '教學與專業軌跡',
      bookTitle: '代表著作',
      bookName: '工控資安銳視角',
      bookSub: '石化場域 OT / ICS 學習筆記',
      bookDesc:
        '從煉化製程視角解析工業控制系統，涵蓋 Purdue 模型、PLC、DCS、SCADA、工控協定、真實攻擊案例與十個攻防實驗，串連場域知識與資安實作。',
      moreWorksBtn: '前往個人網站瀏覽更多著作與影音課程',
      pubsTitle: '研究選粹',
      allPubsLink: '完整著作列表見個人網站',
      paperLink: '論文',
      tryLstmBtn: '體驗本學程 6.3 LSTM 實驗室',
      notice: '內容與AI協作，若有錯誤，請各方先進來信斧正。末學也會持續更新。感謝大家。',
      journey: [
        { period: '現任', org: '國立高雄科技大學', role: '兼任助理教授', desc: '專長涵蓋密碼學、網路安全、資訊安全與工控安全。' },
        { period: '2019–2022', org: '國立雲林科技大學 資訊工程系', role: '兼任助理教授', desc: '於資訊工程系教授網頁程式設計等實務課程。' },
        { period: '歷任', org: '國立成功大學 計算機與網路中心', role: '「石化資安實務專題」兼任業師', desc: '將石化場域、OT／ICS 與資安攻防經驗帶入大學課堂。' },
      ],
      speechSegments: [
        '大家好，歡迎來到 AI 知識向量圖互動學程。本學程作者為林岱銳博士，Dai-Rui Lin，是一位橫跨產業實務、大學教學與資安研究的實務工作者與教師。',
        '林博士的專業領域涵蓋工控安全、密碼學、後量子密碼、網路安全以及 AI 賦能應用，曾任教於高雄科技大學、雲林科技大學與成功大學石化資安實務專題。',
        '他於 2024 年著有《工控資安銳視角：石化場域 OT 與 ICS 學習筆記》，並於 2025 年發表結合物理建模與長短期記憶網路 LSTM 的熱交換器劣化預測研究，致力將複雜技術轉化為可教學、可實作的互動知識。',
      ],
    },
    tutor: {
      buttonLabel: 'AI 學習助教',
      title: 'AI 學習助教',
      noApiBadge: '未設 API',
      contextLabPrefix: '連動中：單元',
      contextAll: '全學程 10 層 51 單元模式',
      apiSettings: 'API 設定',
      clearChat: '清空對話紀錄',
      close: '收合 AI 助教',
      providerHeading: 'API 供應商與金鑰設定',
      getGeminiKey: '免費申請 Gemini Key',
      providerGemini: 'Gemini（推薦）',
      providerOpenAI: 'OpenAI',
      providerCustom: '自訂相容 API',
      baseUrlLabel: 'Base URL（相容 OpenAI 格式：Groq / OpenRouter / DeepSeek / Ollama）',
      apiKeyLabel: 'API Key',
      ollamaHint: '（本機 Ollama 可留空）',
      modelLabel: '模型名稱 Model',
      storageLabel: '金鑰儲存方式：',
      storageSession: '關閉分頁即清除',
      storageLocal: '記住在此瀏覽器',
      privacyNote: '金鑰僅保存在您本機瀏覽器中，請求直接由瀏覽器送往所選 API 供應商，絕不經過第三方伺服器。',
      clearKey: '清除金鑰',
      saveBtn: '儲存設定',
      savedFlash: '✓ API 設定已儲存，可以直接開始提問！',
      welcomeMsg:
        '嗨！我是你的 **AI 學習助教** 👋\n不管看到哪一條數學公式或互動模擬器卡關，都可以直接在下面輸入問題，我會結合你目前正在看的單元，以你選擇的語系為你解答！',
      thinking: 'AI 助教正在思考解答中…',
      speakMsg: '朗讀這段回答',
      stopSpeakMsg: '停止朗讀',
      placeholderReady: '輸入任何看不懂的概念或公式（Enter 送出）…',
      placeholderOffline: '輸入問題體驗離線導讀，或點上方「API 設定」填入免費 Gemini Key…',
      quickPrompts: [
        '用高中生聽得懂的話再舉一個生活例子',
        '用大學數學角度講解推導、數值與複雜度',
        '逐一解釋這條公式的每個符號意思',
        '幫我出 2 題觀念選擇題考考我',
      ],
      offlineNoUnit: '目前尚未設定 AI API 金鑰。請點擊上方「⚙️ API 設定」輸入免費 Gemini API Key（或 OpenAI / 自訂端點）即可啟用即時 AI 助教！',
      offlineTip: '（💡 目前為離線教材導讀模式；點擊上方「⚙️ API 設定」輸入 API Key 即可無限追問！）',
    },
    layers: {
      L0: { title: '數學與最佳化地基', subtitle: '向量空間、資訊理論與梯度下降' },
      L1: { title: '經典監督式機器學習', subtitle: '線性、機率、距離與最大間隔分類器' },
      L2: { title: '決策樹與集成學習', subtitle: '從單棵樹到 Bagging 與 Boosting 王者' },
      L3: { title: '非監督式分群演算法', subtitle: '質心、階層、密度與機率混合分群' },
      L4: { title: '降維、壓縮與異常偵測', subtitle: '主成分分析、流形視覺化與孤立森林' },
      L5: { title: '神經網路核心基礎', subtitle: '多層感知器、激活函數、反向傳播與殘差' },
      L6: { title: '深度學習與生成式架構', subtitle: 'CNN、RNN、LSTM、GRU、AE、GAN 與擴散模型' },
      L7: { title: '詞嵌入、Transformer 與現代 LLM', subtitle: '分詞、語境嵌入、注意力、對齊、LoRA、MoE 與 RAG' },
      L8: { title: '強化學習與序列決策', subtitle: 'MDP、SARSA、Q-Learning、DQN 與 PPO' },
      L9: { title: '前沿主流與工程落地', subtitle: 'ViT/CLIP、GRPO 推理、GNN、Flow/Mamba、量化與 SHAP' },
    },
  },

  en: {
    brandTitle: 'AI Vector Curriculum',
    brandSubtitle: '10 Layers · 51/51 Labs Ready ✓',
    nav: {
      roadmap: 'Roadmap',
      poster: 'Card Wall',
      lab: 'Interactive Lab',
      glossary: 'Glossary',
      author: 'Author',
      roadmapShort: 'Map',
      posterShort: 'Cards',
      labShort: 'Lab',
      glossaryShort: 'Terms',
      authorShort: 'Author',
    },
    theme: {
      light: 'Light Grid',
      dark: 'Dark Mode',
      toLightTitle: 'Switch to light grid paper theme',
      toDarkTitle: 'Switch to dark theme',
    },
    fontScale: { sm: 'S', md: 'M', lg: 'L', ariaLabel: 'Adjust display font size' },
    footer: {
      prefix: 'Interactive Vector AI Curriculum (10 Layers · 51 Units · 6 Languages · AI Tutor) | Author: ',
      authorLabel: 'Dai-Rui Lin, Ph.D.',
    },
    roadmap: {
      badge: '6-Layer 30 AI Algorithms × Visual Posters × Modern LLM & Frontier AI',
      heroTitle: 'Interactive Vector-Diagram AI Curriculum',
      heroDesc:
        'Build AI intuition from linear algebra and gradient descent through classic ML, tree ensembles, clustering, dimensionality reduction, neural networks, generative architectures, Transformers/LLMs, RL, and 2025–2026 frontier topics (CLIP, GRPO, GNN, Flow Matching, Mamba, Quantization, SHAP).',
      statLayers: 'Layers',
      statLabs: 'Live Labs',
      statSvg: 'Exportable SVG',
      mapTitle: '10-Layer AI Knowledge Evolution Vector Map (Click any layer)',
      mapSubtitle: 'Solid lines show prerequisites; dashed arcs show cross-layer bridges (AE, DQN, RLHF/PPO, ViT/Flow, GRPO)',
      mobileSwipeHint: '← Swipe horizontally on mobile to explore the 10-layer map, or pick a unit below →',
      indexTitle: 'Complete 10-Layer Unit Directory (Click to launch lab)',
      indexCount: 'Green checks indicate live interactive simulators',
    },
    poster: {
      quickView: 'Quick View:',
      allUnits: 'All Units',
      readyOnly: 'Interactive Ready',
      fig1: 'Poster 1 | Classic ML Math',
      fig2: 'Poster 2 | Embeddings & Attn',
      fig3: 'Poster 3 | 8 Neural Nets',
      sixLayers: '30 Algorithms Core',
      searchPlaceholder: 'Search algorithms, formulas, keywords...',
      allLayers: 'All Layers',
      showingPrefix: 'Showing',
      showingSuffix: 'algorithm cards (click any card to open its interactive lab)',
      svgRealtimeBadge: 'Pure SVG Vector Diagrams + Live KaTeX Math',
      badgeReady: 'Live Lab',
      openLab: 'Open Lab',
      viewOutline: 'View Outline',
    },
    lab: {
      backToPoster: 'Back to Cards',
      unitPrefix: 'Unit',
      pros: 'Key Strengths',
      cons: 'Limitations & Trade-offs',
      useCases: 'Real-World Use Cases',
      intuition: 'Plain-Language Intuition',
      formulasTitle: 'Core Mathematical Formulas & Symbols',
      symbolsHeading: 'Symbol Reference',
      derivationPrefix: 'Step-by-Step Derivation (',
      derivationSuffix: ' steps)',
      prerequisites: 'Recommended Prerequisites',
    },
    voice: {
      hsLabel: 'High School Intuition',
      uniLabel: 'University Math',
      hsSub: 'Analogy · Core Idea · Try the Lab · Takeaway',
      uniSub: 'Formalization · Key Derivation · Numerics & Complexity · Practice',
      speakingPrefix: 'Speaking',
      stop: 'Stop',
      replayTitle: 'Replay from start',
      speedSuffix: '× Speed',
      expandHs: 'Show Script',
      expandUni: 'Show Math Notes',
      collapse: 'Hide Script',
      uniMathAnchor: 'University Core Equation',
      hsTags: ['Everyday Analogy', 'Core Idea', 'Try the Lab', 'Key Takeaway'],
      uniTags: ['Mathematical Model', 'Key Derivation', 'Numerics & Complexity', 'Practical Choice'],
      speakingNow: 'Speaking…',
      clickToJump: 'Click to play here',
      unsupportedNote: 'Speech synthesis is unavailable in this browser; you can still read the full 4-part guide above.',
      loadingPack: 'Loading language pack…',
    },
    glossary: {
      title: 'Interactive AI Glossary & Knowledge Links',
      subtitle: 'Core AI/ML and 2025–2026 frontier terminology with cross-term links and one-click simulator jumps.',
      searchPlaceholder: 'Search terms or abbreviations (e.g. RoPE, Overfitting, RAG)...',
      allCategories: 'All Categories',
      initialLabel: 'A–Z:',
      matchedPrefix: 'Matched:',
      matchedSuffix: 'terms',
      resetFilters: 'Reset filters',
      noResult: 'No matching glossary entries found. Try another keyword or reset filters.',
      relatedTerms: 'Related Terms:',
      jumpToLab: 'Open Lab:',
    },
    author: {
      role: 'Industry Practitioner · University Lecturer · Cybersecurity Researcher',
      bio: 'Bridging petrochemical industrial control systems (OT/ICS), cryptography research, and AI education—turning complex engineering and mathematical ideas into practical, teachable, verifiable open knowledge.',
      websiteBtn: 'Personal Website (Full Bio)',
      courseBtn: 'AI Enablement & Reverse Engineering',
      speakBtn: 'Listen to Author Intro',
      stopSpeakBtn: 'Stop Voice Intro',
      journeyTitle: 'Teaching & Professional Journey',
      bookTitle: 'Featured Book',
      bookName: 'Sharp Insights into ICS Security',
      bookSub: 'Petrochemical OT / ICS Study Notes (2024)',
      bookDesc:
        'Examines industrial control systems from a refining process perspective—covering the Purdue model, PLC, DCS, SCADA, industrial protocols, real-world attacks, and ten hands-on defense labs.',
      moreWorksBtn: 'Explore more publications & video courses',
      pubsTitle: 'Selected Publications',
      allPubsLink: 'Full publication list on website',
      paperLink: 'Paper',
      tryLstmBtn: 'Try Unit 6.3 LSTM Lab',
      notice:
        'This curriculum was created in collaboration with AI. If you spot any errors, feedback and corrections from peers are warmly welcomed. Continuous updates will follow. Thank you!',
      journey: [
        { period: 'Current', org: 'National Kaohsiung Univ. of Science and Technology', role: 'Adjunct Assistant Professor', desc: 'Specializing in cryptography, network security, cybersecurity, and OT/ICS security.' },
        { period: '2019–2022', org: 'National Yunlin Univ. of Science and Technology (CSIE)', role: 'Adjunct Assistant Professor', desc: 'Taught practical web programming and software engineering courses.' },
        { period: 'Past', org: 'National Cheng Kung University (Computer & Network Center)', role: 'Industry Lecturer', desc: 'Brought petrochemical OT/ICS defense practice into university capstone courses.' },
      ],
      speechSegments: [
        'Welcome to the Interactive Vector AI Curriculum. The author is Dr. Dai-Rui Lin, an industry practitioner, university lecturer, and cybersecurity researcher.',
        'Dr. Lin specializes in OT and ICS security, cryptography, post-quantum cryptography, network security, and AI enablement, having taught at NKUST, YunTech, and NCKU.',
        'He authored Sharp Insights into ICS Security in 2024 and published 2025 research integrating physics-based modeling with LSTM networks for heat-exchanger degradation prediction.',
      ],
    },
    tutor: {
      buttonLabel: 'AI Tutor',
      title: 'AI Study Tutor',
      noApiBadge: 'No API',
      contextLabPrefix: 'Linked: Unit',
      contextAll: 'Full 10-Layer 51-Unit Mode',
      apiSettings: 'API Setup',
      clearChat: 'Clear chat',
      close: 'Close AI Tutor',
      providerHeading: 'API Provider & Key Settings',
      getGeminiKey: 'Get Free Gemini Key',
      providerGemini: 'Gemini (Best)',
      providerOpenAI: 'OpenAI',
      providerCustom: 'Custom API',
      baseUrlLabel: 'Base URL (OpenAI-compatible: Groq / OpenRouter / DeepSeek / Ollama)',
      apiKeyLabel: 'API Key',
      ollamaHint: '(optional for local Ollama)',
      modelLabel: 'Model Name',
      storageLabel: 'Key Storage:',
      storageSession: 'Session only',
      storageLocal: 'Remember locally',
      privacyNote: 'Your API key stays strictly in your browser and connects directly to your chosen provider—never via a third-party server.',
      clearKey: 'Clear Key',
      saveBtn: 'Save Settings',
      savedFlash: '✓ API settings saved! Start asking questions below.',
      welcomeMsg:
        'Hi! I am your **AI Study Tutor** 👋\nAsk me about any formula, intuition, or interactive diagram—I automatically see the unit you are studying and respond in your selected language!',
      thinking: 'AI Tutor is thinking…',
      speakMsg: 'Read aloud',
      stopSpeakMsg: 'Stop reading',
      placeholderReady: 'Ask anything about this algorithm or formula (Enter to send)…',
      placeholderOffline: 'Try a quick prompt offline, or click "API Setup" to add a free Gemini key…',
      quickPrompts: [
        'Give me another high-school everyday analogy',
        'Explain the university math derivation & complexity',
        'Break down every symbol in this formula',
        'Quiz me with 2 conceptual multiple-choice questions',
      ],
      offlineNoUnit: 'No API key configured yet. Click "API Setup" above to enter a free Google Gemini API key (or OpenAI / custom endpoint).',
      offlineTip: '(💡 Offline preview mode—add your API key in "API Setup" for unlimited live Q&A!)',
    },
    layers: {
      L0: { title: 'Math & Optimization Foundations', subtitle: 'Vector spaces, information theory, and gradient descent' },
      L1: { title: 'Classic Supervised ML', subtitle: 'Linear, probabilistic, distance, and max-margin models' },
      L2: { title: 'Trees & Ensembles', subtitle: 'Decision trees, Random Forest, AdaBoost, GBDT, and XGBoost' },
      L3: { title: 'Unsupervised Clustering', subtitle: 'Centroid, hierarchical, density, and mixture clustering' },
      L4: { title: 'Compression & Anomaly Detection', subtitle: 'PCA, t-SNE manifold visualization, and Isolation Forest' },
      L5: { title: 'Neural Network Fundamentals', subtitle: 'MLP, activations, backpropagation, normalization & residuals' },
      L6: { title: 'Deep & Generative Architectures', subtitle: 'CNN, RNN, LSTM, GRU, Autoencoder, GAN, and Diffusion' },
      L7: { title: 'Embeddings, Transformer & LLMs', subtitle: 'BPE, contextual embeddings, RoPE, attention, DPO, LoRA, MoE & RAG' },
      L8: { title: 'Reinforcement Learning', subtitle: 'MDP, Bellman optimality, SARSA, Q-Learning, DQN & PPO' },
      L9: { title: 'Frontier & Production AI', subtitle: 'ViT/CLIP, GRPO reasoning, GNN, Flow/Mamba, quantization & SHAP' },
    },
  },

  ja: {
    brandTitle: 'AI ベクトル知識講座',
    brandSubtitle: '10 層 · 51/51 実験室公開中 ✓',
    nav: {
      roadmap: '学習マップ',
      poster: 'カード一覧',
      lab: '体験ラボ',
      glossary: '用語辞典',
      author: '著者紹介',
      roadmapShort: 'マップ',
      posterShort: '一覧',
      labShort: 'ラボ',
      glossaryShort: '用語',
      authorShort: '著者',
    },
    theme: {
      light: 'ライト方眼',
      dark: 'ダークモード',
      toLightTitle: 'ライト方眼紙テーマへ切替',
      toDarkTitle: 'ダークモードへ切替',
    },
    fontScale: { sm: '小', md: '中', lg: '大', ariaLabel: '文字サイズを変更' },
    footer: {
      prefix: 'AI ベクトル図解インタラクティブ講座（10 層 51 単元・6 言語音声解説・AI チューター）｜著者：',
      authorLabel: '林岱銳（Dai-Rui Lin, Ph.D.）',
    },
    roadmap: {
      badge: '30 AI アルゴリズム 6 層体系 × 図解ポスター × 最新 LLM・最先端 AI',
      heroTitle: 'AI 全領域ベクトル図解インタラクティブ講座',
      heroDesc:
        '線形代数と勾配降下法から始まり、古典的機械学習、決定木アンサンブル、クラスタリング、次元削減、深層生成モデル、Transformer／LLM、強化学習、さらに ViT/CLIP・GRPO・GNN・Flow Matching/Mamba・量子化・SHAP までを純粋な SVG 実験室で体験できます。',
      statLayers: '学習レイヤー',
      statLabs: '公開ラボ数',
      statSvg: 'SVG 出力対応',
      mapTitle: '全 10 層 AI 知識進化ベクトルマップ（ノードをクリック）',
      mapSubtitle: '実線は前提関係、破線は層をまたぐ技術連携（AE、DQN、RLHF/PPO、ViT/Flow、GRPO）',
      mobileSwipeHint: '← 横スクロールで 10 層マップ全体を表示、または下の一覧から選択 →',
      indexTitle: '全 10 層・51 単元リスト（クリックで実験室へ）',
      indexCount: '緑のチェックはインタラクティブ体験可能を示します',
    },
    poster: {
      quickView: 'クイック表示：',
      allUnits: '全単元',
      readyOnly: '体験可能のみ',
      fig1: '図1｜古典ML数式ウォール',
      fig2: '図2｜分散表現と注意機構',
      fig3: '図3｜8大ニューラル構造',
      sixLayers: '30アルゴリズム中核',
      searchPlaceholder: 'アルゴリズム・数式・キーワードを検索...',
      allLayers: '全レイヤー',
      showingPrefix: '表示中：',
      showingSuffix: '件のカード（クリックして体験ラボを開く）',
      svgRealtimeBadge: '純 SVG ベクトル図 ＋ KaTeX 数式レンダリング',
      badgeReady: '体験ラボ',
      openLab: 'ラボを開く',
      viewOutline: '概要を見る',
    },
    lab: {
      backToPoster: 'カード一覧へ',
      unitPrefix: '単元',
      pros: '主な強み',
      cons: '制約と注意点',
      useCases: '実務での活用例',
      intuition: '直感的なイメージ',
      formulasTitle: '中核数式と記号一覧',
      symbolsHeading: '記号の意味',
      derivationPrefix: 'ステップ別数式導出（全 ',
      derivationSuffix: ' 段階）',
      prerequisites: '推奨される前提単元',
    },
    voice: {
      hsLabel: '高校生向け直感解説',
      uniLabel: '大学数学・理論解説',
      hsSub: '身近な例え · 仕組み · ラボの操作 · 一言まとめ',
      uniSub: '数理モデル · 導出の鍵 · 数値と計算量 · 実務選定',
      speakingPrefix: '音声解説中',
      stop: '停止',
      replayTitle: '最初から再生',
      speedSuffix: '× 速度',
      expandHs: '台本を表示',
      expandUni: '数学ノートを表示',
      collapse: '閉じる',
      uniMathAnchor: '大学レベル中核数式',
      hsTags: ['身近な例え', '仕組みの直感', 'ラボで試そう', '一言まとめ'],
      uniTags: ['数理モデル', '導出の鍵', '数値安定性と計算量', '実務での選定'],
      speakingNow: '再生中…',
      clickToJump: 'ここから再生',
      unsupportedNote: 'このブラウザは音声合成に未対応ですが、上の4部構成ガイドをそのままお読みいただけます。',
      loadingPack: '言語パックを読み込み中…',
    },
    glossary: {
      title: 'AI 専門用語インタラクティブ辞典',
      subtitle: '基礎から 2025–2026 最先端 AI 用語までを収録。関連語リンクと体験ラボへのワンクリック移動に対応しています。',
      searchPlaceholder: '用語や略語を検索（例：RoPE、過学習、RAG）...',
      allCategories: '全カテゴリ',
      initialLabel: '頭文字：',
      matchedPrefix: '一致：',
      matchedSuffix: '件の用語',
      resetFilters: '条件をリセット',
      noResult: '一致する用語が見つかりません。別のキーワードをお試しください。',
      relatedTerms: '関連用語：',
      jumpToLab: '実験室へ：',
    },
    author: {
      role: '産業実務家・大学教員・セキュリティ研究者',
      bio: '石油化学プラントの制御セキュリティ（OT/ICS）、暗号理論研究、AI 教育を横断し、複雑な技術を「実践でき、教えられ、検証できる」オープン教材へと昇華しています。',
      websiteBtn: '個人公式サイト（詳細経歴）',
      courseBtn: 'AI 活用とリバースエンジニアリング講座',
      speakBtn: '著者紹介を音声で聴く',
      stopSpeakBtn: '音声を停止',
      journeyTitle: '教育・専門経歴',
      bookTitle: '代表著書',
      bookName: '工控資安銳視角（ICS セキュリティの視点）',
      bookSub: '石油化学プラント OT / ICS 学習ノート（2024）',
      bookDesc:
        '精製プロセスの視点から産業制御システムを解説。Purdue モデル、PLC、DCS、SCADA、産業プロトコル、実攻撃事例と 10 の攻防演習を体系化しています。',
      moreWorksBtn: '公式サイトで著作・動画講座を見る',
      pubsTitle: '主な研究論文',
      allPubsLink: '全論文リストは公式サイトへ',
      paperLink: '論文',
      tryLstmBtn: '単元 6.3 LSTM ラボを体験',
      notice:
        '本サイトは AI と協働して制作しています。誤りや改善点があれば、ぜひご指摘ください。今後も継続的に更新してまいります。ありがとうございます。',
      journey: [
        { period: '現職', org: '国立高雄科技大学', role: '非常勤助教授', desc: '暗号理論、ネットワークセキュリティ、情報・制御システムセキュリティを担当。' },
        { period: '2019–2022', org: '国立雲林科技大学 情報工学科', role: '非常勤助教授', desc: 'Web プログラミング等の実践科目を担当。' },
        { period: '歴任', org: '国立成功大学 計算機・ネットワークセンター', role: '産業講師', desc: '石油化学分野の OT/ICS セキュリティ実務を大学講義へ導入。' },
      ],
      speechSegments: [
        'AI ベクトル知識講座へようこそ。著者の林岱銳（ダイ・ルイ・リン）博士は、産業実務、大学教育、サイバーセキュリティ研究を横断する専門家です。',
        '制御システムセキュリティ、暗号理論、耐量子暗号、そして AI 活用教育を専門とし、高雄科技大学、雲林科技大学、成功大学で教鞭を執ってきました。',
        '2024 年に制御セキュリティの著書を刊行し、2025 年には物理モデルと LSTM を融合した熱交換器劣化予測研究を発表するなど、実践的な教育教材づくりに取り組んでいます。',
      ],
    },
    tutor: {
      buttonLabel: 'AI チューター',
      title: 'AI 学習チューター',
      noApiBadge: 'API未設定',
      contextLabPrefix: '連動中：単元',
      contextAll: '全 10 層 51 単元モード',
      apiSettings: 'API 設定',
      clearChat: '履歴をクリア',
      close: '閉じる',
      providerHeading: 'API プロバイダとキー設定',
      getGeminiKey: '無料 Gemini Key を取得',
      providerGemini: 'Gemini（推奨）',
      providerOpenAI: 'OpenAI',
      providerCustom: 'カスタム互換 API',
      baseUrlLabel: 'Base URL（OpenAI 互換：Groq / OpenRouter / DeepSeek / Ollama）',
      apiKeyLabel: 'API キー',
      ollamaHint: '（ローカル Ollama は空欄可）',
      modelLabel: 'モデル名',
      storageLabel: 'キー保存先：',
      storageSession: 'タブを閉じたら消去',
      storageLocal: 'ブラウザに記憶',
      privacyNote: 'API キーはお使いのブラウザ内にのみ保存され、第三者サーバーを経由せず直接プロバイダへ送信されます。',
      clearKey: 'キーを削除',
      saveBtn: '設定を保存',
      savedFlash: '✓ API 設定を保存しました。そのまま質問できます！',
      welcomeMsg:
        'こんにちは！**AI 学習チューター**です 👋\n数式や実験室でわからない点があれば何でも聞いてください。現在学習中の単元に合わせて日本語で分かりやすく解説します！',
      thinking: '回答を作成しています…',
      speakMsg: 'この回答を音声再生',
      stopSpeakMsg: '再生を停止',
      placeholderReady: '数式や仕組みについて質問を入力（Enter で送信）…',
      placeholderOffline: 'オフライン体験、または上の「API 設定」から無料 Gemini キーを設定…',
      quickPrompts: [
        '高校生でもわかる身近な例で説明して',
        '大学数学の視点で導出と計算量を解説して',
        'この数式の記号を1つずつ説明して',
        '理解度チェックの選択問題を2問出して',
      ],
      offlineNoUnit: 'API キーが未設定です。右上の「API 設定」から無料の Google Gemini API キーを入力すると自由に質問できます。',
      offlineTip: '（💡 オフライン簡易ガイドです。「API 設定」にキーを入れると自由に質問できます！）',
    },
    layers: {
      L0: { title: '数学と最適化の基礎', subtitle: 'ベクトル空間、情報理論、勾配降下法' },
      L1: { title: '古典的教師あり機械学習', subtitle: '線形・確率・距離・最大マージン分類器' },
      L2: { title: '決定木とアンサンブル学習', subtitle: '決定木、ランダムフォレスト、AdaBoost、GBDT、XGBoost' },
      L3: { title: '教師なしクラスタリング', subtitle: '重心、階層、密度、混合ガウスモデル' },
      L4: { title: '次元削減・圧縮と異常検知', subtitle: 'PCA、t-SNE 可視化、Isolation Forest' },
      L5: { title: 'ニューラルネットワーク基礎', subtitle: 'MLP、活性化関数、誤差逆伝播、正規化と残差結合' },
      L6: { title: '深層学習と生成モデル構造', subtitle: 'CNN、RNN、LSTM、GRU、AE、GAN、拡散モデル' },
      L7: { title: '埋め込み・Transformer・最新LLM', subtitle: 'BPE、文脈埋め込み、RoPE、注意機構、DPO、LoRA、MoE、RAG' },
      L8: { title: '強化学習と逐次意思決定', subtitle: 'MDP、ベルマン方程式、SARSA、Q学習、DQN、PPO' },
      L9: { title: '最先端AIと実務エンジニアリング', subtitle: 'ViT/CLIP、GRPO推論、GNN、Flow/Mamba、量子化、SHAP' },
    },
  },

  fr: {
    brandTitle: 'Cours IA Vectoriel',
    brandSubtitle: '10 Couches · 51/51 Labos ✓',
    nav: {
      roadmap: 'Parcours',
      poster: 'Cartes',
      lab: 'Laboratoire',
      glossary: 'Glossaire',
      author: 'Auteur',
      roadmapShort: 'Carte',
      posterShort: 'Fiches',
      labShort: 'Labo',
      glossaryShort: 'Termes',
      authorShort: 'Auteur',
    },
    theme: {
      light: 'Grille claire',
      dark: 'Mode sombre',
      toLightTitle: 'Passer au thème clair',
      toDarkTitle: 'Passer au thème sombre',
    },
    fontScale: { sm: 'P', md: 'M', lg: 'G', ariaLabel: 'Ajuster la taille du texte' },
    footer: {
      prefix: 'Cours IA Vectoriel Interactif (10 Couches · 51 Unités · 6 Langues · Tuteur IA) | Auteur : ',
      authorLabel: 'Dai-Rui Lin, Ph.D.',
    },
    roadmap: {
      badge: '30 Algorithmes en 6 Couches × Posters × LLM & IA de Pointe',
      heroTitle: 'Parcours Interactif d’IA par Schémas Vectoriels',
      heroDesc:
        'Explorez toute l’IA de l’algèbre linéaire et de la descente de gradient jusqu’aux Transformers, LLM, RL et avancées 2025–2026 (CLIP, GRPO, GNN, Flow Matching, Mamba, Quantification, SHAP) en SVG pur.',
      statLayers: 'Couches',
      statLabs: 'Labos actifs',
      statSvg: 'SVG exportable',
      mapTitle: 'Carte Vectorielle d’Évolution IA en 10 Couches (Cliquez un nœud)',
      mapSubtitle: 'Traits pleins : prérequis ; pointillés : passerelles inter-couches (AE, DQN, RLHF/PPO, ViT/Flow, GRPO)',
      mobileSwipeHint: '← Faites glisser horizontalement pour voir la carte, ou choisissez une unité ci-dessous →',
      indexTitle: 'Index Complet des 10 Couches (Cliquez pour lancer le labo)',
      indexCount: 'Les coches vertes indiquent un simulateur actif',
    },
    poster: {
      quickView: 'Vue rapide :',
      allUnits: 'Toutes',
      readyOnly: 'Interactifs',
      fig1: 'Poster 1 | Maths ML',
      fig2: 'Poster 2 | Embeddings',
      fig3: 'Poster 3 | 8 Réseaux',
      sixLayers: '30 Algos Clés',
      searchPlaceholder: 'Rechercher algorithmes, formules, mots-clés...',
      allLayers: 'Toutes couches',
      showingPrefix: 'Affichage de',
      showingSuffix: 'fiches (cliquez pour ouvrir le laboratoire)',
      svgRealtimeBadge: 'SVG Vectoriel Pur + Formules KaTeX en direct',
      badgeReady: 'Interactif',
      openLab: 'Ouvrir le labo',
      viewOutline: 'Voir le plan',
    },
    lab: {
      backToPoster: 'Retour aux fiches',
      unitPrefix: 'Unité',
      pros: 'Points forts',
      cons: 'Limites et compromis',
      useCases: 'Cas d’usage réels',
      intuition: 'Intuition claire',
      formulasTitle: 'Formules Mathématiques & Symboles',
      symbolsHeading: 'Table des symboles',
      derivationPrefix: 'Dérivation étape par étape (',
      derivationSuffix: ' étapes)',
      prerequisites: 'Prérequis recommandés',
    },
    voice: {
      hsLabel: 'Version Lycée',
      uniLabel: 'Maths Université',
      hsSub: 'Analogie · Principe · Essayer le labo · Résumé',
      uniSub: 'Modèle · Dérivation clé · Numérique & Complexité · Pratique',
      speakingPrefix: 'Lecture',
      stop: 'Arrêter',
      replayTitle: 'Rejouer depuis le début',
      speedSuffix: '× Vitesse',
      expandHs: 'Voir le script',
      expandUni: 'Notes maths',
      collapse: 'Masquer',
      uniMathAnchor: 'Équation Clé Universitaire',
      hsTags: ['Analogie concrète', 'Idée centrale', 'Essayez le labo', 'En une phrase'],
      uniTags: ['Modélisation', 'Dérivation clé', 'Numérique & Complexité', 'Choix pratique'],
      speakingNow: 'Lecture…',
      clickToJump: 'Écouter dès ici',
      unsupportedNote: 'La synthèse vocale n’est pas disponible sur ce navigateur, mais vous pouvez lire le script ci-dessus.',
      loadingPack: 'Chargement du pack de langue…',
    },
    glossary: {
      title: 'Glossaire IA Interactif & Liens',
      subtitle: 'Termes essentiels d’IA/ML et concepts 2025–2026 avec liens croisés et accès direct aux simulateurs.',
      searchPlaceholder: 'Rechercher un terme ou acronyme (ex. RoPE, RAG)...',
      allCategories: 'Toutes catégories',
      initialLabel: 'A–Z :',
      matchedPrefix: 'Résultats :',
      matchedSuffix: 'termes',
      resetFilters: 'Réinitialiser',
      noResult: 'Aucun terme trouvé. Essayez un autre mot-clé.',
      relatedTerms: 'Termes liés :',
      jumpToLab: 'Labo direct :',
    },
    author: {
      role: 'Praticien Industriel · Enseignant Universitaire · Chercheur en Cybersécurité',
      bio: 'À la croisée des systèmes de contrôle industriel (OT/ICS), de la cryptographie et de l’enseignement de l’IA, pour transformer des concepts complexes en savoirs ouverts, pratiques et vérifiables.',
      websiteBtn: 'Site personnel (Biographie)',
      courseBtn: 'IA & Rétro-ingénierie (Cours)',
      speakBtn: 'Écouter la présentation',
      stopSpeakBtn: 'Arrêter la lecture',
      journeyTitle: 'Parcours académique et professionnel',
      bookTitle: 'Ouvrage de référence',
      bookName: 'Perspectives sur la sécurité ICS',
      bookSub: 'Notes OT / ICS en pétrochimie (2024)',
      bookDesc:
        'Analyse les systèmes industriels (modèle de Purdue, PLC, DCS, SCADA, protocoles, études d’attaques et dix travaux pratiques défensifs).',
      moreWorksBtn: 'Voir plus d’ouvrages et vidéos sur le site',
      pubsTitle: 'Publications sélectionnées',
      allPubsLink: 'Liste complète sur le site',
      paperLink: 'Article',
      tryLstmBtn: 'Tester le labo 6.3 LSTM',
      notice:
        'Ce contenu a été élaboré en collaboration avec l’IA. Toute correction ou remarque constructive est la bienvenue. Des mises à jour continues suivront. Merci à tous !',
      journey: [
        { period: 'Actuel', org: 'National Kaohsiung Univ. of Science and Technology', role: 'Professeur adjoint vacataire', desc: 'Cryptographie, sécurité réseau et sécurité des systèmes industriels OT/ICS.' },
        { period: '2019–2022', org: 'National Yunlin Univ. of Science and Technology', role: 'Professeur adjoint vacataire', desc: 'Enseignement de la programmation web en génie informatique.' },
        { period: 'Passé', org: 'National Cheng Kung University', role: 'Intervenant industriel', desc: 'Partage d’expérience terrain OT/ICS et cybersécurité pétrochimique.' },
      ],
      speechSegments: [
        'Bienvenue dans ce cours interactif d’intelligence artificielle. Son auteur est le docteur Dai-Rui Lin, praticien industriel, enseignant universitaire et chercheur en cybersécurité.',
        'Ses domaines d’expertise couvrent la sécurité des systèmes industriels OT et ICS, la cryptographie post-quantique, la sécurité réseau et l’enseignement de l’IA.',
        'Auteur d’un ouvrage de référence en sécurité industrielle en 2024 et d’une étude 2025 combinant modélisation physique et LSTM, il rend les technologies complexes concrètes et accessibles.',
      ],
    },
    tutor: {
      buttonLabel: 'Tuteur IA',
      title: 'Tuteur d’Apprentissage IA',
      noApiBadge: 'Sans API',
      contextLabPrefix: 'Unité active :',
      contextAll: 'Mode complet (10 couches · 51 unités)',
      apiSettings: 'Config API',
      clearChat: 'Effacer',
      close: 'Fermer',
      providerHeading: 'Fournisseur & Clé API',
      getGeminiKey: 'Clé Gemini gratuite',
      providerGemini: 'Gemini (Reco)',
      providerOpenAI: 'OpenAI',
      providerCustom: 'API compatible',
      baseUrlLabel: 'Base URL (Groq / OpenRouter / DeepSeek / Ollama)',
      apiKeyLabel: 'Clé API',
      ollamaHint: '(optionnel pour Ollama local)',
      modelLabel: 'Nom du modèle',
      storageLabel: 'Stockage clé :',
      storageSession: 'Session seule',
      storageLocal: 'Mémoriser',
      privacyNote: 'Votre clé reste strictement dans votre navigateur et appelle directement le fournisseur choisi, sans serveur intermédiaire.',
      clearKey: 'Effacer clé',
      saveBtn: 'Enregistrer',
      savedFlash: '✓ Paramètres API enregistrés !',
      welcomeMsg:
        'Bonjour ! Je suis votre **Tuteur IA** 👋\nPosez vos questions sur les formules ou simulateurs : je connais l’unité affichée et réponds en français !',
      thinking: 'Réflexion en cours…',
      speakMsg: 'Lire à voix haute',
      stopSpeakMsg: 'Arrêter la lecture',
      placeholderReady: 'Posez une question sur cet algorithme (Entrée pour envoyer)…',
      placeholderOffline: 'Essayez hors-ligne ou cliquez sur « Config API » pour ajouter une clé Gemini…',
      quickPrompts: [
        'Donne un autre exemple simple niveau lycée',
        'Explique la dérivation mathématique et la complexité',
        'Explique chaque symbole de cette formule',
        'Pose-moi 2 QCM pour tester ma compréhension',
      ],
      offlineNoUnit: 'Aucune clé API configurée. Cliquez sur « Config API » pour saisir une clé Gemini gratuite.',
      offlineTip: '(💡 Mode aperçu hors-ligne — ajoutez votre clé dans « Config API » pour des échanges illimités !)',
    },
    layers: {
      L0: { title: 'Bases Mathématiques & Optimisation', subtitle: 'Espaces vectoriels, théorie de l’information, descente de gradient' },
      L1: { title: 'ML Supervisé Classique', subtitle: 'Modèles linéaires, probabilistes, distance et marge maximale' },
      L2: { title: 'Arbres & Ensembles', subtitle: 'Arbre de décision, Random Forest, AdaBoost, GBDT et XGBoost' },
      L3: { title: 'Clustering Non Supervisé', subtitle: 'K-Means, hiérarchique, densité DBSCAN et GMM' },
      L4: { title: 'Compression & Détection d’Anomalies', subtitle: 'ACP (PCA), visualisation t-SNE et Isolation Forest' },
      L5: { title: 'Fondamentaux des Réseaux Neuronaux', subtitle: 'MLP, activations, rétropropagation, normalisation et résidus' },
      L6: { title: 'Architectures Profondes & Génératives', subtitle: 'CNN, RNN, LSTM, GRU, Auto-encodeur, GAN et Diffusion' },
      L7: { title: 'Embeddings, Transformer & LLM', subtitle: 'BPE, embeddings contextuels, RoPE, attention, DPO, LoRA, MoE & RAG' },
      L8: { title: 'Apprentissage par Renforcement', subtitle: 'MDP, Bellman, SARSA, Q-Learning, DQN et PPO' },
      L9: { title: 'IA de Pointe & Production', subtitle: 'ViT/CLIP, raisonnement GRPO, GNN, Flow/Mamba, quantification & SHAP' },
    },
  },

  de: {
    brandTitle: 'KI-Vektor-Kurs',
    brandSubtitle: '10 Ebenen · 51/51 Labore ✓',
    nav: {
      roadmap: 'Lernpfad',
      poster: 'Kartenwand',
      lab: 'Labor',
      glossary: 'Glossar',
      author: 'Autor',
      roadmapShort: 'Pfad',
      posterShort: 'Karten',
      labShort: 'Labor',
      glossaryShort: 'Glossar',
      authorShort: 'Autor',
    },
    theme: {
      light: 'Helles Raster',
      dark: 'Dunkelmodus',
      toLightTitle: 'Zum hellen Raster wechseln',
      toDarkTitle: 'Zum Dunkelmodus wechseln',
    },
    fontScale: { sm: 'K', md: 'M', lg: 'G', ariaLabel: 'Schriftgröße anpassen' },
    footer: {
      prefix: 'Interaktiver KI-Vektorkurs (10 Ebenen · 51 Einheiten · 6 Sprachen · KI-Tutor) | Autor: ',
      authorLabel: 'Dai-Rui Lin, Ph.D.',
    },
    roadmap: {
      badge: '30 KI-Algorithmen in 6 Ebenen × Poster × Moderne LLMs & Frontier-KI',
      heroTitle: 'Interaktiver KI-Lehrplan mit Vektordiagrammen',
      heroDesc:
        'Von Linearer Algebra und Gradientenabstieg über klassisches ML, Baummethoden, Clustering, Neuronale Netze, Transformer/LLMs und RL bis zu CLIP, GRPO, GNN, Flow Matching, Mamba, Quantisierung und SHAP.',
      statLayers: 'Ebenen',
      statLabs: 'Aktive Labore',
      statSvg: 'Exportierbares SVG',
      mapTitle: '10-Ebenen-Vektorkarte der KI-Entwicklung (Knoten anklicken)',
      mapSubtitle: 'Durchgezogene Linien: Voraussetzungen; gestrichelt: Querverbindungen (AE, DQN, RLHF/PPO, ViT/Flow, GRPO)',
      mobileSwipeHint: '← Horizontal wischen für die gesamte Karte oder Einheit unten wählen →',
      indexTitle: 'Vollständiges 10-Ebenen-Verzeichnis (Zum Starten klicken)',
      indexCount: 'Grüne Haken zeigen aktive interaktive Simulatoren',
    },
    poster: {
      quickView: 'Schnellansicht:',
      allUnits: 'Alle',
      readyOnly: 'Interaktiv',
      fig1: 'Poster 1 | Klass. ML-Mathe',
      fig2: 'Poster 2 | Embeddings',
      fig3: 'Poster 3 | 8 Netzwerke',
      sixLayers: '30 Kern-Algos',
      searchPlaceholder: 'Algorithmen, Formeln, Stichworte suchen...',
      allLayers: 'Alle Ebenen',
      showingPrefix: 'Angezeigt:',
      showingSuffix: 'Karten (klicken zum Öffnen des Labors)',
      svgRealtimeBadge: 'Reines SVG-Vektorgrafik + Live-KaTeX-Formeln',
      badgeReady: 'Interaktiv',
      openLab: 'Labor öffnen',
      viewOutline: 'Übersicht',
    },
    lab: {
      backToPoster: 'Zur Kartenwand',
      unitPrefix: 'Einheit',
      pros: 'Kernstärken',
      cons: 'Grenzen & Hinweise',
      useCases: 'Praxisanwendungen',
      intuition: 'Intuitive Erklärung',
      formulasTitle: 'Kernformeln & Symboltabelle',
      symbolsHeading: 'Symbolverzeichnis',
      derivationPrefix: 'Schrittweise Herleitung (',
      derivationSuffix: ' Schritte)',
      prerequisites: 'Empfohlene Vorkenntnisse',
    },
    voice: {
      hsLabel: 'Schüler-Intuition',
      uniLabel: 'Uni-Mathematik',
      hsSub: 'Alltagsbeispiel · Kernidee · Labor testen · Fazit',
      uniSub: 'Modellierung · Herleitung · Numerik & Komplexität · Praxis',
      speakingPrefix: 'Spricht',
      stop: 'Stopp',
      replayTitle: 'Von vorn abspielen',
      speedSuffix: '× Tempo',
      expandHs: 'Skript anzeigen',
      expandUni: 'Mathe-Skript',
      collapse: 'Ausblenden',
      uniMathAnchor: 'Universitäre Kernformel',
      hsTags: ['Alltagsvergleich', 'Kernprinzip', 'Im Labor testen', 'Kurzfassung'],
      uniTags: ['Mathematisches Modell', 'Schlüsselherleitung', 'Numerik & Komplexität', 'Praxiswahl'],
      speakingNow: 'Wird vorgelesen…',
      clickToJump: 'Ab hier anhören',
      unsupportedNote: 'Sprachausgabe wird in diesem Browser nicht unterstützt; Sie können das 4-teilige Skript oben lesen.',
      loadingPack: 'Sprachpaket wird geladen…',
    },
    glossary: {
      title: 'Interaktives KI-Glossar & Querverweise',
      subtitle: 'Zentrale KI-/ML-Begriffe und 2025–2026 Frontier-Konzepte mit Querverweisen und direkten Labor-Links.',
      searchPlaceholder: 'Begriffe oder Kürzel suchen (z. B. RoPE, RAG)...',
      allCategories: 'Alle Kategorien',
      initialLabel: 'A–Z:',
      matchedPrefix: 'Treffer:',
      matchedSuffix: 'Begriffe',
      resetFilters: 'Filter zurücksetzen',
      noResult: 'Keine passenden Begriffe gefunden.',
      relatedTerms: 'Verwandte Begriffe:',
      jumpToLab: 'Direkt ins Labor:',
    },
    author: {
      role: 'Industriepraktiker · Hochschuldozent · Cybersicherheitsforscher',
      bio: 'Verbindet petrochemische OT/ICS-Sicherheit, Kryptografieforschung und KI-Lehre – mit dem Ziel, komplexe Technik praxisnah, lehrbar und überprüfbar zu vermitteln.',
      websiteBtn: 'Persönliche Website (Profil)',
      courseBtn: 'KI & Reverse Engineering (Kurs)',
      speakBtn: 'Autorenprofil anhören',
      stopSpeakBtn: 'Ausgabe stoppen',
      journeyTitle: 'Lehre & Werdegang',
      bookTitle: 'Ausgewähltes Buch',
      bookName: 'Scharfe Einblicke in ICS-Sicherheit',
      bookSub: 'OT/ICS-Studiennotizen aus der Petrochemie (2024)',
      bookDesc:
        'Beleuchtet industrielle Steuerungssysteme (Purdue-Modell, PLC, DCS, SCADA, Industrieprotokolle, reale Angriffe und zehn praxisnahe Sicherheitslabore).',
      moreWorksBtn: 'Weitere Werke & Videokurse auf der Website',
      pubsTitle: 'Ausgewählte Publikationen',
      allPubsLink: 'Vollständige Liste auf der Website',
      paperLink: 'Paper',
      tryLstmBtn: 'Einheit 6.3 LSTM-Labor testen',
      notice:
        'Diese Inhalte entstanden in Zusammenarbeit mit KI. Bei Fehlern sind fachliche Hinweise und Korrekturen herzlich willkommen. Die Inhalte werden laufend aktualisiert. Vielen Dank!',
      journey: [
        { period: 'Aktuell', org: 'National Kaohsiung Univ. of Science and Technology', role: 'Lehrbeauftragter (Adjunct Asst. Prof.)', desc: 'Kryptografie, Netzwerksicherheit und industrielle OT/ICS-Sicherheit.' },
        { period: '2019–2022', org: 'National Yunlin Univ. of Science and Technology', role: 'Lehrbeauftragter (CSIE)', desc: 'Praxisorientierte Lehre in Webprogrammierung.' },
        { period: 'Früher', org: 'National Cheng Kung University', role: 'Industriedozent', desc: 'Praxiskurse zu petrochemischer OT/ICS-Verteidigung.' },
      ],
      speechSegments: [
        'Willkommen zum interaktiven KI-Vektorkurs. Autor ist Doktor Dai-Rui Lin, Industriepraktiker, Hochschuldozent und Cybersicherheitsforscher.',
        'Seine Schwerpunkte umfassen OT- und ICS-Sicherheit, Post-Quanten-Kryptografie, Netzwerksicherheit sowie KI-Bildung an führenden Universitäten in Taiwan.',
        'Er veröffentlichte 2024 ein Fachbuch zur industriellen Sicherheit und 2025 eine Studie, die physikalische Modellierung mit LSTM-Netzen kombiniert.',
      ],
    },
    tutor: {
      buttonLabel: 'KI-Tutor',
      title: 'KI-Lernassistent',
      noApiBadge: 'Kein API',
      contextLabPrefix: 'Aktiv: Einheit',
      contextAll: 'Gesamtmodus (10 Ebenen · 51 Einheiten)',
      apiSettings: 'API-Setup',
      clearChat: 'Verlauf löschen',
      close: 'Schließen',
      providerHeading: 'API-Anbieter & Schlüssel',
      getGeminiKey: 'Kostenloser Gemini Key',
      providerGemini: 'Gemini (Empf.)',
      providerOpenAI: 'OpenAI',
      providerCustom: 'Eigene API',
      baseUrlLabel: 'Base URL (Groq / OpenRouter / DeepSeek / Ollama)',
      apiKeyLabel: 'API-Schlüssel',
      ollamaHint: '(optional für lokales Ollama)',
      modelLabel: 'Modellname',
      storageLabel: 'Speicherung:',
      storageSession: 'Nur diese Sitzung',
      storageLocal: 'Lokal merken',
      privacyNote: 'Ihr Schlüssel bleibt ausschließlich in Ihrem Browser und wird direkt an den gewählten Anbieter gesendet.',
      clearKey: 'Schlüssel löschen',
      saveBtn: 'Speichern',
      savedFlash: '✓ API-Einstellungen gespeichert!',
      welcomeMsg:
        'Hallo! Ich bin dein **KI-Lernassistent** 👋\nStell mir jederzeit Fragen zu Formeln oder Simulatoren – ich kenne deine aktuelle Einheit und antworte auf Deutsch!',
      thinking: 'KI-Tutor denkt nach…',
      speakMsg: 'Antwort vorlesen',
      stopSpeakMsg: 'Vorlesen stoppen',
      placeholderReady: 'Frage zu Formel oder Algorithmus eingeben (Enter)…',
      placeholderOffline: 'Offline testen oder oben unter „API-Setup“ einen kostenlosen Gemini-Key eintragen…',
      quickPrompts: [
        'Erkläre es mit einem weiteren Alltagsbeispiel',
        'Erkläre Uni-Herleitung, Numerik und Komplexität',
        'Erkläre jedes Symbol in dieser Formel',
        'Stelle mir 2 Verständnisfragen als Quiz',
      ],
      offlineNoUnit: 'Noch kein API-Schlüssel hinterlegt. Klicken Sie oben auf „API-Setup“, um einen kostenlosen Gemini-Key einzutragen.',
      offlineTip: '(💡 Offline-Vorschau – fügen Sie unter „API-Setup“ Ihren Schlüssel für freies Chatten hinzu!)',
    },
    layers: {
      L0: { title: 'Mathematik & Optimierung', subtitle: 'Vektorräume, Informationstheorie und Gradientenabstieg' },
      L1: { title: 'Klassisches Überwachtes ML', subtitle: 'Lineare, probabilistische, Distanz- und Max-Margin-Modelle' },
      L2: { title: 'Entscheidungsbäume & Ensembles', subtitle: 'Decision Tree, Random Forest, AdaBoost, GBDT und XGBoost' },
      L3: { title: 'Unüberwachtes Clustering', subtitle: 'K-Means, Hierarchisch, DBSCAN-Dichte und GMM' },
      L4: { title: 'Kompression & Anomalieerkennung', subtitle: 'PCA, t-SNE-Visualisierung und Isolation Forest' },
      L5: { title: 'Grundlagen Neuronaler Netze', subtitle: 'MLP, Aktivierungen, Backpropagation, Norm & Residuen' },
      L6: { title: 'Deep Learning & Generative Netze', subtitle: 'CNN, RNN, LSTM, GRU, Autoencoder, GAN und Diffusion' },
      L7: { title: 'Embeddings, Transformer & LLMs', subtitle: 'BPE, Kontext-Embeddings, RoPE, Attention, DPO, LoRA, MoE & RAG' },
      L8: { title: 'Reinforcement Learning', subtitle: 'MDP, Bellman, SARSA, Q-Learning, DQN und PPO' },
      L9: { title: 'Frontier-KI & Produktion', subtitle: 'ViT/CLIP, GRPO-Reasoning, GNN, Flow/Mamba, Quantisierung & SHAP' },
    },
  },

  ko: {
    brandTitle: 'AI 벡터 지식 과정',
    brandSubtitle: '10계층 · 51/51 실습실 ✓',
    nav: {
      roadmap: '학습 로드맵',
      poster: '카드 월',
      lab: '실습실',
      glossary: '용어 사전',
      author: '저자 소개',
      roadmapShort: '로드맵',
      posterShort: '카드',
      labShort: '실습',
      glossaryShort: '용어',
      authorShort: '저자',
    },
    theme: {
      light: '라이트 모눈',
      dark: '다크 모드',
      toLightTitle: '라이트 모눈 테마로 전환',
      toDarkTitle: '다크 모드로 전환',
    },
    fontScale: { sm: '소', md: '중', lg: '대', ariaLabel: '글꼴 크기 조절' },
    footer: {
      prefix: 'AI 벡터 도식 인터랙티브 과정 (10계층 51단원 · 6개국어 음성 해설 · AI 튜터) | 저자: ',
      authorLabel: '임대예 (Dai-Rui Lin, Ph.D.)',
    },
    roadmap: {
      badge: '30개 AI 알고리즘 6계층 × 시각 포스터 × 최신 LLM & 프론티어 AI',
      heroTitle: 'AI 전 영역 벡터 도식 인터랙티브 학습 과정',
      heroDesc:
        '선형대수와 경사하강법에서 시작해 고전 머신러닝, 트리 앙상블, 군집화, 차원 축소, 신경망, 생성 모델, Transformer/LLM, 강화학습, 그리고 ViT/CLIP·GRPO·GNN·Flow Matching/Mamba·양자화·SHAP까지 순수 SVG 실습으로 학습합니다.',
      statLayers: '학습 계층',
      statLabs: '실습실 수',
      statSvg: 'SVG 내보내기',
      mapTitle: '전체 10계층 AI 지식 진화 벡터 맵 (노드 클릭)',
      mapSubtitle: '실선: 선수 관계 / 점선: 계층 간 연결 (AE, DQN, RLHF/PPO, ViT/Flow, GRPO)',
      mobileSwipeHint: '← 모바일에서는 좌우로 스와이프하거나 아래 단원 목록을 선택하세요 →',
      indexTitle: '전체 10계층 51단원 목록 (클릭하여 실습실 열기)',
      indexCount: '녹색 체크는 실시간 시뮬레이터 지원 단원입니다',
    },
    poster: {
      quickView: '빠른 보기:',
      allUnits: '전체 단원',
      readyOnly: '실습 가능',
      fig1: '포스터 1 | 고전 ML 수학',
      fig2: '포스터 2 | 임베딩 & 어텐션',
      fig3: '포스터 3 | 8대 신경망 구조',
      sixLayers: '30 알고리즘 핵심',
      searchPlaceholder: '알고리즘, 수식, 키워드 검색...',
      allLayers: '전체 계층',
      showingPrefix: '표시 중:',
      showingSuffix: '개 카드 (클릭하여 실습실 이동)',
      svgRealtimeBadge: '순수 SVG 벡터 도식 + 실시간 KaTeX 수식',
      badgeReady: '실습 가능',
      openLab: '실습실 열기',
      viewOutline: '개요 보기',
    },
    lab: {
      backToPoster: '카드 월로',
      unitPrefix: '단원',
      pros: '핵심 강점',
      cons: '한계 및 주의점',
      useCases: '실무 활용 사례',
      intuition: '직관적 핵심 이해',
      formulasTitle: '핵심 수학 공식 및 기호 표',
      symbolsHeading: '기호 설명',
      derivationPrefix: '단계별 수식 유도 (',
      derivationSuffix: '단계)',
      prerequisites: '추천 선수 단원',
    },
    voice: {
      hsLabel: '고등학생 직관 해설',
      uniLabel: '대학 수학 심화 해설',
      hsSub: '일상 비유 · 핵심 원리 · 실습 팁 · 한 줄 요약',
      uniSub: '수학 모델링 · 핵심 유도 · 수치와 복잡도 · 실무 선택',
      speakingPrefix: '해설 중',
      stop: '정지',
      replayTitle: '처음부터 다시 듣기',
      speedSuffix: '× 배속',
      expandHs: '해설 대본 보기',
      expandUni: '수학 노트 보기',
      collapse: '접기',
      uniMathAnchor: '대학 심화 핵심 수식',
      hsTags: ['일상 비유', '핵심 원리', '직접 해보기', '한 줄 요약'],
      uniTags: ['수학적 모델링', '유도의 핵심', '수치 안정성과 복잡도', '실무 선택 기준'],
      speakingNow: '재생 중…',
      clickToJump: '여기서부터 듣기',
      unsupportedNote: '이 브라우저에서는 음성 합성이 지원되지 않지만 위 4단계 해설을 바로 읽을 수 있습니다.',
      loadingPack: '언어 팩 불러오는 중…',
    },
    glossary: {
      title: 'AI 전문 용어 인터랙티브 사전',
      subtitle: '핵심 AI/ML 용어와 2025–2026 최신 개념을 수록하며 연관 용어 점프와 실습실 바로가기를 지원합니다.',
      searchPlaceholder: '용어 또는 약어 검색 (예: RoPE, 과적합, RAG)...',
      allCategories: '전체 분류',
      initialLabel: '첫 글자:',
      matchedPrefix: '검색 결과:',
      matchedSuffix: '개 용어',
      resetFilters: '필터 초기화',
      noResult: '일치하는 용어가 없습니다. 다른 키워드를 입력해 주세요.',
      relatedTerms: '연관 용어:',
      jumpToLab: '실습실 바로가기:',
    },
    author: {
      role: '산업 실무자 · 대학 교수 · 사이버보안 연구자',
      bio: '석유화학 제어시스템 보안(OT/ICS), 암호학 연구, AI 교육을 넘나들며 복잡한 기술을 실천 가능하고 가르칠 수 있는 오픈 교재로 만들어가고 있습니다.',
      websiteBtn: '개인 웹사이트 (전체 이력)',
      courseBtn: 'AI 활용 및 리버스 엔지니어링 강의',
      speakBtn: '저자 소개 음성 듣기',
      stopSpeakBtn: '음성 정지',
      journeyTitle: '교육 및 경력',
      bookTitle: '대표 저서',
      bookName: '산업제어 보안의 날카로운 시선',
      bookSub: '석유화학 OT / ICS 학습 노트 (2024)',
      bookDesc:
        '정유 공정 관점에서 산업 제어 시스템(Purdue 모델, PLC, DCS, SCADA, 산업 프로토콜, 공격 사례 및 10개 공방 실습)을 체계적으로 해설합니다.',
      moreWorksBtn: '공식 사이트에서 더 많은 저작 및 강의 보기',
      pubsTitle: '주요 연구 논문',
      allPubsLink: '전체 논문 목록 보기',
      paperLink: '논문',
      tryLstmBtn: '단원 6.3 LSTM 실습실 체험',
      notice:
        '본 콘텐츠는 AI와 협업하여 제작되었습니다. 오류가 있다면 언제든 편하게 알려주시기 바라며, 앞으로도 꾸준히 업데이트하겠습니다. 감사합니다.',
      journey: [
        { period: '현재', org: '국립가오슝과학기술대학교', role: '겸임 조교수', desc: '암호학, 네트워크 보안, 정보 및 산업제어(OT/ICS) 보안 강의.' },
        { period: '2019–2022', org: '국립윈린과학기술대학교 컴퓨터공학과', role: '겸임 조교수', desc: '웹 프로그래밍 등 실무 중심 소프트웨어 강의.' },
        { period: '전임', org: '국립성공대학교 전산네트워크센터', role: '산업 강사', desc: '석유화학 현장 OT/ICS 보안 실무 특강.' },
      ],
      speechSegments: [
        'AI 벡터 지식 인터랙티브 과정에 오신 것을 환영합니다. 저자 임대예 박사는 산업 실무, 대학 교육, 사이버보안 연구를 아우르는 전문가입니다.',
        '산업 제어 보안, 양자 내성 암호, 네트워크 보안 및 AI 교육에 전문성을 두고 가오슝과기대, 윈린과기대, 성공대에서 강의해 왔습니다.',
        '2024년 제어 보안 저서를 출간했고, 2025년에는 물리 모델과 LSTM을 결합한 열교환기 열화 예측 논문을 발표하며 실용적 교육 자료를 만들고 있습니다.',
      ],
    },
    tutor: {
      buttonLabel: 'AI 튜터',
      title: 'AI 학습 튜터',
      noApiBadge: 'API 미설정',
      contextLabPrefix: '연동 중: 단원',
      contextAll: '전체 10계층 51단원 모드',
      apiSettings: 'API 설정',
      clearChat: '대화 지우기',
      close: '닫기',
      providerHeading: 'API 제공사 및 키 설정',
      getGeminiKey: '무료 Gemini 키 발급',
      providerGemini: 'Gemini (추천)',
      providerOpenAI: 'OpenAI',
      providerCustom: '사용자 지정 API',
      baseUrlLabel: 'Base URL (Groq / OpenRouter / DeepSeek / Ollama)',
      apiKeyLabel: 'API 키',
      ollamaHint: '(로컬 Ollama는 비워도 됨)',
      modelLabel: '모델명',
      storageLabel: '키 저장 방식:',
      storageSession: '탭 닫으면 삭제',
      storageLocal: '브라우저에 저장',
      privacyNote: 'API 키는 사용자 브라우저에만 저장되며 제3자 서버를 거치지 않고 선택한 제공사로 직접 전송됩니다.',
      clearKey: '키 삭제',
      saveBtn: '설정 저장',
      savedFlash: '✓ API 설정이 저장되었습니다!',
      welcomeMsg:
        '안녕하세요! **AI 학습 튜터**입니다 👋\n수식이나 실습 중 궁금한 점을 편하게 물어보세요. 현재 보고 있는 단원에 맞춰 한국어로 친절하게 설명해 드립니다!',
      thinking: '답변을 생성하는 중…',
      speakMsg: '이 답변 음성으로 듣기',
      stopSpeakMsg: '읽기 중지',
      placeholderReady: '궁금한 개념이나 수식을 입력하세요 (Enter 전송)…',
      placeholderOffline: '오프라인 미리보기 또는 상단 "API 설정"에서 무료 Gemini 키 입력…',
      quickPrompts: [
        '고등학생도 이해할 일상 비유로 다시 설명해줘',
        '대학 수학 관점에서 유도 과정과 복잡도를 설명해줘',
        '이 공식의 기호를 하나씩 풀어 설명해줘',
        '이해도 확인용 객관식 퀴즈 2문제 내줘',
      ],
      offlineNoUnit: 'API 키가 설정되지 않았습니다. 상단 "API 설정"에서 무료 Gemini API 키를 입력하면 자유롭게 질문할 수 있습니다.',
      offlineTip: '(💡 오프라인 미리보기 모드입니다. "API 설정"에 키를 입력하면 무제한 질의응답이 가능합니다!)',
    },
    layers: {
      L0: { title: '수학 및 최적화 기초', subtitle: '벡터 공간, 정보 이론, 경사하강법' },
      L1: { title: '고전 지도학습 머신러닝', subtitle: '선형, 확률, 거리, 최대 마진 분류기' },
      L2: { title: '결정 트리와 앙상블 학습', subtitle: '결정 트리, 랜덤 포레스트, AdaBoost, GBDT, XGBoost' },
      L3: { title: '비지도 군집화 알고리즘', subtitle: 'K-Means, 계층적 군집화, DBSCAN, GMM' },
      L4: { title: '차원 축소 및 이상 탐지', subtitle: 'PCA, t-SNE 시각화, Isolation Forest' },
      L5: { title: '신경망 핵심 기초', subtitle: 'MLP, 활성화 함수, 역전파, 정규화와 잔차 연결' },
      L6: { title: '딥러닝 및 생성형 아키텍처', subtitle: 'CNN, RNN, LSTM, GRU, 오토인코더, GAN, 확산 모델' },
      L7: { title: '임베딩, Transformer & 최신 LLM', subtitle: 'BPE, 문맥 임베딩, RoPE, 어텐션, DPO, LoRA, MoE, RAG' },
      L8: { title: '강화학습과 순차 의사결정', subtitle: 'MDP, 벨만 방정식, SARSA, Q-러닝, DQN, PPO' },
      L9: { title: '최신 프론티어 AI 및 실무 배포', subtitle: 'ViT/CLIP, GRPO 추론, GNN, Flow/Mamba, 양자화, SHAP' },
    },
  },
}
