import type { UniversityVoiceScript } from './universityVoiceScriptsPart1'

export const UNIVERSITY_VOICE_SCRIPTS_PART_2: Record<string, UniversityVoiceScript> = {
  '5.1': {
    headline: '複合仿射非線性映射、萬能近似定理與深寬表達效率差異',
    mathFocusLatex: String.raw`\mathbf{h}^{(l)} = \sigma\!\left(\mathbf{W}^{(l)}\mathbf{h}^{(l-1)} + \mathbf{b}^{(l)}\right),\quad \hat{\mathbf{y}} = \mathrm{Softmax}(\mathbf{W}^{(L)}\mathbf{h}^{(L-1)}+\mathbf{b}^{(L)})`,
    segments: [
      {
        tag: '數學建模',
        text: '多層感知器本質上是多個「仿射變換加上逐元素非線性映射」的複合函數。每層矩陣 W 負責線性基底轉換，非線性 σ 則將空間摺疊彎曲，使原本線性不可分的流形在最後一層變得線性可分。',
      },
      {
        tag: '推導關鍵',
        text: '根據 Cybenko 與 Hornik 的萬能近似定理，只要單一隱藏層寬度足夠且激活函數非常數非多項式，即可在緊緻集合上以任意精度逼近任何連續函數。然而深度分離定理指出，深度網路摺疊出的線性區域數量隨層數呈指數成長，比單層寬網路指數級節省參數！',
      },
      {
        tag: '數值與複雜度',
        text: '全連接層每層參數量與前向計算皆為 O(d_in × d_out)。若權重初始化過大或過小，深層訊號方差會呈指數爆炸或歸零，因此實務必須依據激活函數選用 Xavier（Sigmoid/Tanh）或 He/Kaiming（ReLU）方差保持初始化。',
      },
      {
        tag: '實務選型',
        text: 'MLP 本身缺乏平移或序列歸納偏置，直接處理高解析圖片效率不如 CNN／ViT，但作為 Transformer 內部的逐位置前饋網路 FFN 與特徵分類頭，它仍是所有現代深度架構不可或缺的核心元件。',
      },
    ],
  },
  '5.2': {
    headline: '非線性導數特性、梯度飽和／死亡 ReLU 與平滑門控 GELU/SwiGLU',
    mathFocusLatex: String.raw`\mathrm{ReLU}(x) = \max(0, x),\quad \mathrm{GELU}(x) = x\Phi(x),\quad \mathrm{SwiGLU}(x) = \mathrm{Swish}(xW_1)\odot(xW_2)`,
    segments: [
      {
        tag: '數學建模',
        text: '若缺乏非線性激活函數，任意 L 層線性矩陣相乘皆塌縮為單一矩陣 W_eq，表達力退化回線性模型。激活函數的核心職責是在提供足夠非線性曲率的同時，確保反向傳播的局部導數落在良好數值區間。',
      },
      {
        tag: '推導關鍵',
        text: 'Sigmoid 導數最大值僅為 0.25，深層連乘 L 次後梯度以 0.25 的 L 次方指數衰減造成梯度消失，且其輸出非零中心導致權重更新呈鋸齒狀。ReLU 在正半軸導數恆為 1，徹底緩解正區梯度消失，但負區導數恆零，若學習率過大可能導致神經元永久失活（Dying ReLU）。',
      },
      {
        tag: '數值與複雜度',
        text: 'GELU 將輸入乘上標準常態累積分佈 Φ(x)，在零點附近平滑可微且保留微弱負區梯度；當代大型語言模型（如 LLaMA、PaLM）進一步採用雙線性門控的 SwiGLU，將原本兩層矩陣改為三組較窄投影，在相同算力預算下經驗表現顯著優於 ReLU 與 GELU。',
      },
      {
        tag: '實務選型',
        text: '標準視覺 CNN 首選 ReLU 或 SiLU（Swish）；Transformer 與現代 LLM 隱藏層首選 GELU 或 SwiGLU；Sigmoid 與 Softmax 則保留於輸出層負責機率校準。',
      },
    ],
  },
  '5.3': {
    headline: '反向模式自動微分、雅可比向量積 VJP 與記憶體重算權衡',
    mathFocusLatex: String.raw`\frac{\partial \mathcal{L}}{\partial \mathbf{W}^{(l)}} = \boldsymbol{\delta}^{(l)} (\mathbf{h}^{(l-1)})^\top,\quad \boldsymbol{\delta}^{(l)} = \left((\mathbf{W}^{(l+1)})^\top \boldsymbol{\delta}^{(l+1)}\right) \odot \sigma'(\mathbf{z}^{(l)})`,
    segments: [
      {
        tag: '數學建模',
        text: '反向傳播在數值分析上即是計算圖上的「反向模式自動微分（Reverse-Mode AD）」。當輸入參數維度達數十億而輸出損失僅為純量 1 維時，反向模式遠比前向模式高效幾個數量級。',
      },
      {
        tag: '推導關鍵',
        text: '透過多變數連鎖律，我們不需顯式構造龐大的完整雅可比矩陣，而是從輸出純量損失反向逐層傳遞誤差敏感度向量 δ，每層只需執行一次「向量-雅可比乘積 VJP」即可同時算出所有權重梯度，時間複雜度僅約前向傳播的 2 倍。',
      },
      {
        tag: '數值與複雜度',
        text: '反向計算局部導數必須快取前向傳播時每一層的中間激活張量，因此顯存占用隨深度與批次線性成長，成為大模型訓練的主要瓶頸。實務上採用「梯度檢查點（Activation Checkpointing）」，以多花約 33% 計算重算換取顯存大幅下降。',
      },
      {
        tag: '實務選型',
        text: '理解 VJP 與計算圖生命週期是除錯梯度爆炸、斷裂梯度（如離散採樣不可微需用 Gumbel-Softmax 或直通估計器 STE）與撰寫自訂高速 CUDA 算子的關鍵基礎。',
      },
    ],
  },
  '5.4': {
    headline: '恆等映射梯度高速路、內部協變量平滑與 Pre-Norm Transformer 穩定性',
    mathFocusLatex: String.raw`\frac{\partial \mathbf{x}_L}{\partial \mathbf{x}_l} = \mathbf{I} + \frac{\partial}{\partial \mathbf{x}_l}\sum_{i=l}^{L-1} \mathcal{F}(\mathbf{x}_i),\quad \mathrm{RMSNorm}(\mathbf{x}) = \frac{\mathbf{x}}{\sqrt{\frac{1}{d}\sum x_j^2 + \epsilon}}\odot \boldsymbol{\gamma}`,
    segments: [
      {
        tag: '數學建模',
        text: '即使無梯度消失，純堆疊深層網路仍會出現「訓練誤差反而上升」的退化問題，因為非線性層難以精確擬合恆等映射。殘差學習改為讓子網路學習殘差增量 F(x) = H(x) - x，大幅降低優化難度。',
      },
      {
        tag: '推導關鍵',
        text: '對 L 層殘差網路求偏導可得關鍵恆等項 I 加上殘差導數總和，確保高層梯度能無衰減直接傳抵淺層，不會因權重小於 1 連乘歸零。正規化層則進一步平順損失地形的 Lipschitz 常數：BatchNorm 跨批次樣本統計，LayerNorm 與簡化版 RMSNorm 則沿單一 Token 特徵維度獨立正規化。',
      },
      {
        tag: '數值與複雜度',
        text: 'BatchNorm 依賴批次統計量，在小批次或變長序列推論時不穩定；因此 Transformer 一律採用 LayerNorm／RMSNorm。此外將正規化移至子層之前的 Pre-Norm 結構能確保主殘差幹道完全無阻，免去繁瑣的 Warmup 即可穩定訓練百層以上大模型。',
      },
      {
        tag: '實務選型',
        text: '影像固定尺寸批次訓練常用 BatchNorm 或 GroupNorm；現代語言與多模態大模型幾乎全面統一為「Pre-RMSNorm ＋ 殘差連接」黃金組合。',
      },
    ],
  },
  '6.1': {
    headline: '離散互相關算子、平移等變性、感受野疊加與深度可分離卷積',
    mathFocusLatex: String.raw`(I * K)_{i,j,c'} = \sum_{c}\sum_{u,v} I_{i\cdot s + u,\, j\cdot s + v,\, c}\, K_{u,v,c,c'}`,
    segments: [
      {
        tag: '數學建模',
        text: '深度學習框架中的卷積層在數學上嚴格來說是二維離散互相關運算，將空間平移等變性（Translation Equivariance）與局部連結性作為強歸納偏置直接寫入架構中，透過跨空間共享同一濾波器極度壓縮自由度。',
      },
      {
        tag: '推導關鍵',
        text: '兩個連續 3×3 卷積的等效感受野等同於單個 5×5 卷積，但參數量從 25 降至 18 且多了一層非線性；空洞卷積則在不損失解析度下指數級擴大感受野。實作上常以 im2col 將滑動窗口展開，轉為高度最佳化的矩陣乘法 GEMM 榨乾 GPU 算力。',
      },
      {
        tag: '數值與複雜度',
        text: '標準卷積運算量為 H·W·K²·C_in·C_out。行動端架構（如 MobileNet）將其因式分解為「逐通道空間卷積 ＋ 1×1 逐點通道混合」的深度可分離卷積，在幾乎不損精度下將 FLOPs 與參數量壓低約 8 到 9 倍。',
      },
      {
        tag: '實務選型',
        text: '中小規模影像資料集、邊緣裝置即時推論與高解析空間先驗任務（如醫療影像分割 U-Net、ConvNeXt）中，CNN 憑藉強平移偏置仍展現極高的樣本效率與硬體友善度。',
      },
    ],
  },
  '6.2': {
    headline: '隨時間反向傳播 BPTT、遞歸權重譜半徑與長程梯度指數病態',
    mathFocusLatex: String.raw`\frac{\partial \mathbf{h}_T}{\partial \mathbf{h}_t} = \prod_{k=t+1}^T \mathrm{diag}\!\left(\sigma'(\mathbf{z}_k)\right)\mathbf{W}_{hh}`,
    segments: [
      {
        tag: '數學建模',
        text: 'RNN 在時間軸上共享同一組參數矩陣，定義了一個離散時間非線性動力系統。推論時只需維護固定維度的隱藏狀態向量 h_t，單步空間複雜度為 O(1)，不受歷史長度影響。',
      },
      {
        tag: '推導關鍵',
        text: '展開計算圖執行隨時間反向傳播 BPTT 時，時刻 T 對時刻 t 的梯度包含長達 T-t 次的雅可比矩陣連乘。由矩陣譜半徑分析可知：若遞歸矩陣最大奇異值小於 1（加上 tanh 導數上限為 1），梯度必然隨時間呈指數消失；若大於 1 則指數爆炸。',
      },
      {
        tag: '數值與複雜度',
        text: '梯度爆炸可透過全域梯度範數裁剪（Gradient Clipping）有效壓制，但梯度消失無法單靠裁剪解決，會導致模型學不到數十步以前的長程依賴。此外時間步之間嚴格串行依賴，訓練時無法像 Transformer 跨序列平行運算。',
      },
      {
        tag: '實務選型',
        text: '實務中已極少使用基礎 Elman RNN，但透過 BPTT 的譜分析可直接透視為何需要加法狀態通道（LSTM）與線性對角狀態轉移（Mamba SSM）。',
      },
    ],
  },
  '6.3': {
    headline: '常數誤差傳送帶 CEC、遺忘門特徵值動態調節與長程梯度保存',
    mathFocusLatex: String.raw`\mathbf{c}_t = \mathbf{f}_t \odot \mathbf{c}_{t-1} + \mathbf{i}_t \odot \tilde{\mathbf{c}}_t,\quad \frac{\partial \mathbf{c}_T}{\partial \mathbf{c}_t} \approx \prod_{k=t+1}^T \mathrm{diag}(\mathbf{f}_k)`,
    segments: [
      {
        tag: '數學建模',
        text: 'LSTM 的核心數學突破在於分離出獨立的線性累加狀態 c_t（常數誤差傳送帶 CEC），並引入三個依賴當前輸入與舊狀態的 Sigmoid 門控向量，將原本固定的遞歸雅可比轉變為隨時間動態可調的對角門控。',
      },
      {
        tag: '推導關鍵',
        text: '對細胞狀態反向求導時，主導項變成了沿時間軸的遺忘門 f_k 逐元素連乘，不再夾雜密集矩陣 W_hh 的反覆相乘。當網路學會在關鍵記憶維度將遺忘門推近 1 時，梯度幾乎無損跨越長距離回傳；同時又能透過接近 0 的遺忘門隨時重設局部狀態。',
      },
      {
        tag: '數值與複雜度',
        text: '單層 LSTM 含 4 組輸入與隱藏矩陣，參數量約為基礎 RNN 的 4 倍（4(d_h² + d_h d_x + d_h)）。訓練初期實務技巧是將遺忘門偏置 b_f 初始化為正值（如 1.0），避免模型一開始過度遺忘導致早期梯度無法穿透。',
      },
      {
        tag: '實務選型',
        text: '雖然超長自然語言已被 Transformer 取代，但在連續物理量時序建模、低維感測器劣化預測（如熱交換器物理解耦融合 LSTM）與嵌入式低算力串流訊號中，LSTM 依然穩健高效。',
      },
    ],
  },
  '6.4': {
    headline: '凸組合狀態內插、單一隱狀態化簡與小樣本時序的偏差變異權衡',
    mathFocusLatex: String.raw`\mathbf{h}_t = (1 - \mathbf{z}_t) \odot \mathbf{h}_{t-1} + \mathbf{z}_t \odot \tilde{\mathbf{h}}_t`,
    segments: [
      {
        tag: '數學建模',
        text: 'GRU 將 LSTM 的細胞狀態與隱藏狀態合而為一，並將獨立的遺忘門與輸入門耦合為單一更新門 z_t，使每步狀態更新嚴格成為舊狀態 (1 - z_t) 與候選新狀態 z_t 的逐元素凸組合（係數和恆為 1）。',
      },
      {
        tag: '推導關鍵',
        text: '當更新門 z_t 趨近 0（即保留係數 1 - z_t 趨近 1）時，舊狀態直接複製跨越時間步，對角雅可比逼近單位矩陣以維持梯度；重置門 r_t 則控制計算候選狀態時要截斷多少歷史耦合，使模型能靈活捕捉短週期突變與長週期趨勢。',
      },
      {
        tag: '數值與複雜度',
        text: 'GRU 僅需 3 組門控矩陣而非 4 組，參數量與單步矩陣乘法量比同維度 LSTM 減少 25%，在中小規模資料上較不易過擬合且收斂略快。但理論表達力上，因缺少獨立輸出門，在嚴格計數類形式語言任務上略弱於 LSTM。',
      },
      {
        tag: '實務選型',
        text: '面對資源受限、樣本數偏少或序列長度適中的時序預測與語音前端任務，GRU 是性價比極高的輕量首選。',
      },
    ],
  },
  '6.5': {
    headline: '非線性流形壓縮、去噪分數估計與變分自編碼器 VAE 的 ELBO',
    mathFocusLatex: String.raw`\mathcal{L}_{\mathrm{VAE}} = -\mathbb{E}_{q_\phi(\mathbf{z}|\mathbf{x})}[\ln p_\theta(\mathbf{x}|\mathbf{z})] + D_{\mathrm{KL}}\!\left(q_\phi(\mathbf{z}|\mathbf{x}) \,\|\, \mathcal{N}(\mathbf{0}, \mathbf{I})\right)`,
    segments: [
      {
        tag: '數學建模',
        text: '確定性自編碼器最小化原輸入與經過瓶頸編碼再解碼後的重建誤差。若激活皆為線性且以 MSE 訓練，其張成的潛在子空間在數學上嚴格等價於 PCA 主成分子空間；導入非線性後即成為能學習彎曲資料流形的非線性降維器。',
      },
      {
        tag: '推導關鍵',
        text: '為了讓潛在空間連續可採樣以進行生成，VAE 將編碼器改為輸出高斯均值 μ 與標準差 σ，最大化變分下界 ELBO（重建似然減去與標準常態先驗的 KL 散度）。並發明關鍵「重參數化技巧」z = μ + σ⊙ε，把隨機性外移至無參數雜訊 ε，讓梯度得以穿過採樣節點正常反向傳播！',
      },
      {
        tag: '數值與複雜度',
        text: '訓練 VAE 常面臨「後驗塌陷」問題，即強大解碼器忽略潛在變數 z 導致 KL 項歸零，可透過 KL 退火或 β-VAE 權重調節改善。用於異常偵測時，僅以正常資料訓練，正常樣本位於低維流形上重建誤差小，偏離流形的異常樣本則誤差劇增。',
      },
      {
        tag: '實務選型',
        text: '除了工業無監督異常偵測外，現代潛在擴散模型（如 Stable Diffusion）皆先用高壓縮率 VAE 將像素壓縮至 8 倍小的潛在張量空間，再執行擴散生成，大幅省下數十倍計算成本。',
      },
    ],
  },
  '6.6': {
    headline: '極小極大鞍點賽局、最優判別器與 Jensen-Shannon 散度最小化',
    mathFocusLatex: String.raw`\min_G \max_D V(D, G) \;\Longrightarrow\; C(G) = -\ln 4 + 2\, D_{\mathrm{JS}}(p_{\mathrm{data}} \| p_g)`,
    segments: [
      {
        tag: '數學建模',
        text: 'GAN 避開了顯式定義高維資料密度函數的困難，改以隱式生成器 G(z) 映射先驗雜訊，並引入判別器 D 作為可學習的散度估計器，構成兩人零和極小極大優化問題。',
      },
      {
        tag: '推導關鍵',
        text: 'Goodfellow 證明：固定生成器 G 時，點對點最優判別器等於 p_data 除以 p_data 加 p_g。將此最優判別器代回目標函數，生成器最小化的對象精確等價於真實分佈與生成分佈之間的兩倍 Jensen-Shannon 散度減去 ln 4，當且僅當兩分佈完全一致時取得全域最優。',
      },
      {
        tag: '數值與複雜度',
        text: '高維空間中真實流形與生成流形幾乎不重疊，此時 JS 散度恆為常數 ln 2、梯度完全歸零，導致訓練極度不穩與「模式崩塌（只會生成少數幾張樣本）」。後續 WGAN 改用 Wasserstein-1 距離搭配 1-Lipschitz 約束（梯度懲罰 GP），大幅改善梯度平滑度。',
      },
      {
        tag: '實務選型',
        text: '雖然多樣性生成已被擴散與 Flow Matching 超越，但 GAN 具備「單步前向極速生成」與「超銳利感知對抗損失」兩大優勢，至今仍廣泛用於影像超解析度、風格轉換與 VAE 解碼器細節銳化。',
      },
    ],
  },
  '6.7': {
    headline: '馬可夫加噪閉式核、去噪分數匹配等價性與隨機微分方程 SDE',
    mathFocusLatex: String.raw`\mathbf{x}_t = \sqrt{\bar{\alpha}_t}\mathbf{x}_0 + \sqrt{1-\bar{\alpha}_t}\boldsymbol{\epsilon},\quad \mathcal{L}_{\mathrm{simple}} = \mathbb{E}_{t,\mathbf{x}_0,\boldsymbol{\epsilon}}\!\left[\|\boldsymbol{\epsilon} - \boldsymbol{\epsilon}_\theta(\mathbf{x}_t, t)\|_2^2\right]`,
    segments: [
      {
        tag: '數學建模',
        text: 'DDPM 定義了一條 T 步前向馬可夫高斯加噪鏈，將複雜資料分佈逐步破壞成各向同性標準常態分佈。利用高斯分佈的可加性，任意時刻 t 的加噪結果不需逐步疊代，可直接由原圖 x_0 閉式一步採樣。',
      },
      {
        tag: '推導關鍵',
        text: '由變分下界 ELBO 推導反向去噪條件分佈時，只要固定方差排程並重參數化均值為雜訊預測網路 ε_θ，複雜的 KL 散度總和便化簡為極其乾淨的雜訊均方誤差！在連續時間極限下，該目標在數學上嚴格等價於估計不同雜訊尺度下對數密度的梯度——分數函數 Score Matching。',
      },
      {
        tag: '數值與複雜度',
        text: 'DDPM 訓練極度穩定且幾乎無模式崩塌，最大代價是傳統隨機採樣需執行 500–1000 次網路前向推論。透過 DDIM 非馬可夫確定性採樣或高階 ODE 求解器（DPM-Solver），可將採樣步數壓低至 20 步內；並搭配無分類器引導 CFG 在條件保真度與多樣性間精準權衡。',
      },
      {
        tag: '實務選型',
        text: '結合潛在空間壓縮（LDM）與 Transformer 骨幹（DiT），擴散框架已成為高保真影像、音訊與分子 3D 結構生成的標準範式。',
      },
    ],
  },
  '7.1': {
    headline: '資訊壓縮視角的子詞分詞、詞表大小與輸出層 Softmax 算力權衡',
    mathFocusLatex: String.raw`V^* = \arg\min_{|V|=M} \sum_{s \in \mathcal{D}} \mathrm{len}_V(s),\quad \mathrm{Params}_{\mathrm{emb}} = |V| \times d_{\mathrm{model}}`,
    segments: [
      {
        tag: '數學建模',
        text: '分詞器決定了自然語言字串到離散整數序列的無損可逆雙射編碼。BPE 源自資料壓縮演算法，以貪婪頻率合併建構前綴樹；SentencePiece Unigram LM 則從大詞表出發，以 EM 演算法最大化語料對數似然逐步剪枝。',
      },
      {
        tag: '推導關鍵',
        text: '詞表大小 |V| 存在顯著的系統權衡：詞表越大，每句話切成的序列長度 N 越短，直接以平方比例省下 Transformer 注意力運算（特別對非拉丁語系如繁體中文壓縮率影響極大）；但同時嵌入矩陣與最後輸出層線性分類頭的參數與 Softmax 計算量會隨 |V| 線性暴增。',
      },
      {
        tag: '數值與複雜度',
        text: '採用位元組級 Byte-Level BPE 可確保 256 個基礎位元組涵蓋一切 Unicode 字元，徹底消滅未知詞 UNK。然而固定切分規則也造成 LLM 對「拼字倒數」、「字元計數」與「長整數算術」的先天盲點（例如將三位數切成不對齊的數字塊）。',
      },
      {
        tag: '實務選型',
        text: '現代多語系大模型（如 GPT-4o、Qwen、Gemma）已將詞表從早期的 32K 擴大至 128K–256K，以大幅改善中文、程式碼與數學符號的壓縮效率與推論吞吐量。',
      },
    ],
  },
  '7.2': {
    headline: '分佈假說 PMI 矩陣分解、靜態袋平均不可分辨性與動態語境流形',
    mathFocusLatex: String.raw`\mathbf{w}_i^\top \mathbf{c}_j \approx \mathrm{PMI}(i, j) - \ln k,\quad \mathbf{z}_{\mathrm{static}}(A) = \mathbf{z}_{\mathrm{static}}(B)\;\text{ vs }\;\mathbf{z}_{\mathrm{ctx}}(A) \ne \mathbf{z}_{\mathrm{ctx}}(B)`,
    segments: [
      {
        tag: '數學建模',
        text: '詞嵌入基於語言學分佈假說，將高維稀疏獨熱向量壓縮至低維稠密語意空間。Levy 與 Goldberg 證明，Skip-gram 搭配負採樣（Word2Vec）在數學上隱式地對「位移後的點互資訊矩陣 PMI」進行低秩矩陣分解。',
      },
      {
        tag: '推導關鍵',
        text: '靜態嵌入的根本數學缺陷在於它是無語境的固定查表函數，經過對稱聚合（如 Mean Pooling）後對詞序完全不變，導致「dog bites man」與「man bites dog」坍縮為完全相同的句向量。語境化嵌入透過多層位置感知的自注意力，使每個 Token 的最終表徵成為整句條件分佈的動態函數。',
      },
      {
        tag: '數值與複雜度',
        text: '深度預訓練模型的中高層嵌入空間常出現「各向異性（Anisotropy）」，即所有向量擠在一個狹窄圓錐內導致餘弦相似度普遍偏高。實務做語意檢索時，需透過對比微調（如 E5、BGE）拉平空間均勻度與對齊度。',
      },
      {
        tag: '實務選型',
        text: '現代 RAG、語意搜尋與跨模態檢索一律採用經過對比學習微調的語境句向量編碼器，而非靜態詞向量平均。',
      },
    ],
  },
  '7.3': {
    headline: '置換等變性打破、正弦線性平移與 RoPE 正交旋轉群相對內積',
    mathFocusLatex: String.raw`(\mathbf{R}_{\Theta, m}\mathbf{q})^\top (\mathbf{R}_{\Theta, n}\mathbf{k}) = \mathbf{q}^\top \mathbf{R}_{\Theta, n-m}\mathbf{k}`,
    segments: [
      {
        tag: '數學建模',
        text: '純粹的自注意力對輸入集合滿足置換等變性（Permutation Equivariance）：打亂輸入順序只會打亂輸出順序，模型本身無法感知前後位置。因此必須在幾何空間中顯式注入序列座標結構。',
      },
      {
        tag: '推導關鍵',
        text: '正弦位置編碼利用三角和差化積恆等式，使任意偏移 k 的位置向量皆可表示為固定線性矩陣變換。然而現代 LLM 全面採用的旋轉位置編碼 RoPE 更進一步：將 Q 與 K 向量兩兩分組乘上二維正交旋轉矩陣 R(mθ)，由正交矩陣乘法群性質可知，旋轉後的內積嚴格只取決於「相對距離 n 減 m」，同時完美保持向量範數不變！',
      },
      {
        tag: '數值與複雜度',
        text: 'RoPE 在訓練長度外推時會因低頻相位未見過而失真。透過對基底頻率 θ 做位置插值（PI）、NTK-Aware 縮放或 YaRN 分頻縮放，工程上只需少量微調即可將 4K 上下文模型無痛擴展至 128K 甚至百萬 Token。',
      },
      {
        tag: '實務選型',
        text: 'RoPE 具備零額外參數、完美相容 KV-Cache 與優異的長文本衰減特性，已成為 LLaMA、Mistral、Qwen、DeepSeek 與 Gemma 等幾乎所有當代開源大模型的統一標配。',
      },
    ],
  },
  '7.4': {
    headline: '縮放因子 √d_k 方差推導、核平滑器視角與 FlashAttention IO 感知',
    mathFocusLatex: String.raw`\mathrm{Var}(\mathbf{q}^\top \mathbf{k}) = d_k \;\Longrightarrow\; \mathrm{Attn}(\mathbf{Q},\mathbf{K},\mathbf{V}) = \mathrm{Softmax}\!\left(\frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{d_k}}\right)\mathbf{V}`,
    segments: [
      {
        tag: '數學建模',
        text: '縮放點積注意力可視為資料驅動的 Nadaraya-Watson 非參數核平滑器：以 Query 與 Key 的指數內積作為動態核權重，在整個序列支撐集上對 Value 進行加權條件期望估計。',
      },
      {
        tag: '推導關鍵',
        text: '為何必須除以根號 d_k？假設 q 與 k 的各分量獨立、均值 0、方差 1，則內積總和的方差正好等於維度 d_k、標準差為根號 d_k。若不縮放，高維內積幅值過大會把 Softmax 推入幾乎為 one-hot 的飽和區，導致反向傳播梯度接近於零；除以根號 d_k 恰好把方差壓回 1！',
      },
      {
        tag: '數值與複雜度',
        text: '標準注意力計算與顯存皆為 O(N²)，在長序列下瓶頸不在 GPU 算力而在 HBM 高頻寬記憶體讀寫。FlashAttention 利用線上 Safe-Softmax 分塊重標定技巧，在晶片內高速 SRAM 完成分塊融合運算，完全不落盤 N×N 注意力矩陣，將顯存降至 O(N) 並加速 2 到 4 倍且數學精確無損。',
      },
      {
        tag: '實務選型',
        text: '解碼推論時搭配分組查詢注意力 GQA（多組 Query 頭共享同一組 KV 頭），可大幅壓縮 KV-Cache 顯存占用而不顯著影響模型品質。',
      },
    ],
  },
  '7.5': {
    headline: '多頭低秩子空間投影、因果自回歸似然分解與 KV-Cache 推論動力學',
    mathFocusLatex: String.raw`P(\mathbf{x}_{1:T}) = \prod_{t=1}^T P(x_t \mid \mathbf{x}_{<t}),\quad \mathrm{MHA} = \mathrm{Concat}(\mathrm{head}_1,\dots,\mathrm{head}_h)\mathbf{W}^O`,
    segments: [
      {
        tag: '數學建模',
        text: '現代 Decoder-Only Transformer 以鏈式法則將聯合語言機率嚴格分解為自回歸條件機率乘積，透過對注意力分數上三角加上負無窮因果遮罩，使單次平行前向就能同時訓練序列中每一個位置的下一個 Token 預測。',
      },
      {
        tag: '推導關鍵',
        text: '多頭注意力將 d 維表徵投影至 h 個較低維的子空間獨立計算，使模型能同時在單一層內捕捉句法、指代與位置等多組不同類型的關聯。緊接其後的逐位置 FFN 則被研究證實扮演龐大的「鍵值記憶庫」，儲存了絕大部分的事實世界知識。',
      },
      {
        tag: '數值與複雜度',
        text: '生成階段可分為兩個截然不同的硬體瓶頸：Prefill（處理整段 Prompt）屬計算密集型（Compute-bound）；Decode（逐字吐出新 Token）在啟用 KV-Cache 避免重複計算後，每步僅讀入 1 個 Token 卻要搬運整顆模型權重，轉為嚴重的記憶體頻寬瓶頸（Memory-bandwidth bound）。',
      },
      {
        tag: '實務選型',
        text: '憑藉極佳的擴展律（Scaling Laws），純解碼器 Pre-Norm ＋ RoPE ＋ GQA ＋ SwiGLU 構成了當代大語言模型的黃金統一配方。',
      },
    ],
  },
  '7.6': {
    headline: '玻爾茲曼溫度縮放、機率分布截斷與期望熵／困惑度控制',
    mathFocusLatex: String.raw`P_T(w_i) = \frac{\exp(z_i / T)}{\sum_j \exp(z_j / T)},\quad \sum_{w \in V^{(p)}} P_T(w) \ge p`,
    segments: [
      {
        tag: '數學建模',
        text: '解碼策略決定如何將每步模型輸出的詞表對數機率（Logits）轉換成離散輸出序列。溫度參數 T 源自統計物理玻爾茲曼分佈，直接線性縮放 logits 差距以調節輸出分佈的香農熵。',
      },
      {
        tag: '推導關鍵',
        text: '當 T 趨近 0，分佈坍縮為確定性貪婪解碼（Argmax）；當 T 趨近無窮大，分佈趨於均勻隨機。為防止長尾低機率詞累積成不可忽略的雜訊（導致語意漂移），Top-P 核採樣動態選取累積機率剛超過 p 的最小詞彙子集重新正規化，能自適應高確定度（窄集合）與高創意度（寬集合）語境。',
      },
      {
        tag: '數值與複雜度',
        text: '純貪婪解碼與 Beam Search 在開放式長文生成中容易落入高機率重複迴圈（退化現象），因此實務常輔以重複懲罰係數或 Min-P 採樣（以最高機率乘上比例作為動態下界），兼顧流暢度與事實忠實度。',
      },
      {
        tag: '實務選型',
        text: '程式碼生成、JSON 結構化輸出與數學解答建議 T = 0 到 0.2（或搭配語法約束有限狀態機 Constrained Decoding）；創意寫作與發想建議 T = 0.7–0.9 搭配 Top-P = 0.9。',
      },
    ],
  },
  '7.7': {
    headline: 'Bradley-Terry 偏好模型、KL 約束策略閉式解與 DPO 損失推導',
    mathFocusLatex: String.raw`r^*(x, y) = \beta \ln\frac{\pi^*(y|x)}{\pi_{\mathrm{ref}}(y|x)} + \beta \ln Z(x),\quad \mathcal{L}_{\mathrm{DPO}} = -\mathbb{E}\!\left[\ln\sigma\!\left(\beta\ln\frac{\pi_\theta(y_w|x)}{\pi_{\mathrm{ref}}(y_w|x)} - \beta\ln\frac{\pi_\theta(y_l|x)}{\pi_{\mathrm{ref}}(y_l|x)}\right)\right]`,
    segments: [
      {
        tag: '數學建模',
        text: '傳統 RLHF 先以成對人類偏好資料依據 Bradley-Terry 模型訓練獎勵網路 r_φ，再用 PPO 最大化「期望獎勵減去 β 倍與參考模型 π_ref 的 KL 散度」，防止模型為了騙取獎勵分數而崩壞成亂碼（Reward Hacking）。',
      },
      {
        tag: '推導關鍵',
        text: 'DPO 的神來一筆在於先解析求得 KL 約束強化學習目標的閉式最優策略 π*，反解出「真實獎勵函數可由最優策略與參考策略的對數機率比表示」；再將此關係代回 Bradley-Terry 偏好模型，難算的歸一化配分函數 Z(x) 在好壞回答相減時奇蹟般完全消去！',
      },
      {
        tag: '數值與複雜度',
        text: 'DPO 省去了獨立獎勵模型與不穩定的 PPO 線上採樣，直接化簡成監督式二元交叉熵訓練，大幅降低顯存與調參難度。但因屬離線學習（Off-policy），若訓練資料分佈與當前策略偏差過大可能發生兩邊對數機率同時下降，實務需控制學習率與 β 值。',
      },
      {
        tag: '實務選型',
        text: '靜態對話風格與安全對齊優先選 DPO／ORPO（低成本、高穩定）；若擁有可線上自動驗證的客觀獎勵（數學、程式），則以線上強化學習 PPO／GRPO 天花板更高。',
      },
    ],
  },
  '7.8': {
    headline: '微調權重更新的低內在秩假設（LoRA）與稀疏門控路由負載均衡（MoE）',
    mathFocusLatex: String.raw`\mathbf{W}' = \mathbf{W}_0 + \frac{\alpha}{r}\mathbf{B}\mathbf{A}\;\;(r \ll d),\quad \mathbf{y} = \sum_{i \in \mathrm{TopK}(G(\mathbf{x}))} G(\mathbf{x})_i E_i(\mathbf{x})`,
    segments: [
      {
        tag: '數學建模',
        text: 'Aghajanyan 等人發現預訓練模型適應下游任務時，其權重變化量 ΔW 往往具有極低的「內在維度（Intrinsic Rank）」。LoRA 據此將 ΔW 強制參數化為兩個秩為 r 的瘦矩陣乘積 B·A，凍結主幹 W_0 僅優化這極小比例參數。',
      },
      {
        tag: '推導關鍵',
        text: 'LoRA 初始化時令 A 取高斯隨機、B 嚴格初始化為零，確保訓練第 0 步 ΔW = 0 不破壞預訓練權重，且推論部署時可直接把 B·A 加回 W_0，達成「零額外推論延遲」！而 MoE 透過稀疏 Softmax 路由器每步只激活 Top-K 專家，成功將「模型總參數量（知識容量）」與「單 Token 推論 FLOPs」完全解耦。',
      },
      {
        tag: '數值與複雜度',
        text: '結合 4-bit 主幹量化即成 QLoRA，單張消費級 24GB 顯卡即可微調 30B 以上大模型。MoE 訓練的核心痛點是「路由塌陷」（所有 Token 都湧向同一兩位專家），必須加上輔助負載均衡損失或無損失動態偏置（如 DeepSeek-V3）維持跨卡算力均衡。',
      },
      {
        tag: '實務選型',
        text: '領域知識微調與多租戶客製化優先採 LoRA（多套適配器熱切換）；超大規模基礎模型預訓練與低成本高吞吐 API 服務則全面轉向細粒度 MoE 架構。',
      },
    ],
  },
  '7.9': {
    headline: '雙編碼器向量檢索、非參數記憶邊際化與 ReAct 閉環工具規劃',
    mathFocusLatex: String.raw`P(y \mid x) \approx \sum_{d \in \mathrm{TopK}(x)} P_\eta(d \mid x)\, P_\theta(y \mid x, d)`,
    segments: [
      {
        tag: '數學建模',
        text: 'RAG 將外部檢索文件 d 視為潛在變數，把生成條件機率寫成對 Top-K 檢索段落的邊際加總，實現「參數化語言推理」與「非參數化可隨時更新知識庫」的徹底分離，無需重新微調模型即可注入最新專有知識。',
      },
      {
        tag: '推導關鍵',
        text: '工程系統中，單純稠密向量檢索容易漏掉專有名詞精確匹配，因此工業標準採「混合檢索（BM25 詞法稀疏檢索 ＋ Dense 向量檢索）」，以倒數排名融合 RRF 合併後，再由交叉編碼器 Reranker 做精細全交互重排，大幅拉高 Recall@K 與精準度。',
      },
      {
        tag: '數值與複雜度',
        text: 'AI Agent 將 LLM 嵌入「觀察 → 思維推理 → 結構化工具呼叫 → 環境回饋」的部分可觀測馬可夫決策迴圈。最大風險是長鏈條呼叫的「誤差累積」與提示詞注入（Prompt Injection），因此必須設計嚴格 Schema 驗證、權限沙箱與最大步數熔斷。',
      },
      {
        tag: '實務選型',
        text: '企業知識問答、法規醫療溯源必採混合 RAG ＋ 引用校驗；跨系統多步驟自動化工作流則以「確定性狀態圖編排（Workflow）」搭配局部自主 Agent 工具呼叫最穩定可靠。',
      },
    ],
  },
  '8.1': {
    headline: '馬可夫性質、貝爾曼最優算子與 Banach 壓縮映射不動點收斂證明',
    mathFocusLatex: String.raw`(\mathcal{T}^* V)(s) = \max_a \left[R(s, a) + \gamma \sum_{s'} P(s'|s, a) V(s')\right],\quad \|\mathcal{T}^* U - \mathcal{T}^* V\|_\infty \le \gamma \|U - V\|_\infty`,
    segments: [
      {
        tag: '數學建模',
        text: 'MDP 由五元組 (S, A, P, R, γ) 定義，核心假設是未來轉移機率僅取決於當前狀態與動作而與過去歷史無關。策略 π 的狀態價值函數即為折扣累積回報的期望值。',
      },
      {
        tag: '推導關鍵',
        text: '貝爾曼最優方程式將跨時域的複雜序列決策遞迴拆解為單步最佳化。在無窮範數空間下，貝爾曼最優算子 T* 嚴格滿足係數為 γ（0 ≤ γ < 1）的壓縮映射性質；根據 Banach 不動點定理，無論初始價值 V_0 怎麼亂填，反覆執行價值疊代必然以 γ^k 的幾何速率唯一收斂至全域最優價值 V*！',
      },
      {
        tag: '數值與複雜度',
        text: '動態規劃（價值疊代／策略疊代）要求已知完整轉移機率矩陣 P，單次掃描複雜度為 O(|S|²|A|)。當 γ 極接近 1 時，有效規劃視界 1/(1-γ) 變長且收斂變慢；真實世界常因狀態空間維度爆炸與模型未知而改用無模型時序差分法。',
      },
      {
        tag: '實務選型',
        text: '貝爾曼方程式是整座強化學習大廈的基石：明確掌握它就能一眼看懂 SARSA、Q-Learning、DQN 乃至 Actor-Critic 各自是在近似貝爾曼方程式的哪一塊。',
      },
    ],
  },
  '8.2': {
    headline: '同策略時序差分 TD(0)、GLIE 收斂條件與探索風險內生化',
    mathFocusLatex: String.raw`Q(s_t, a_t) \leftarrow Q(s_t, a_t) + \alpha \Big[\underbrace{r_t + \gamma Q(s_{t+1}, a_{t+1}) - Q(s_t, a_t)}_{\text{TD Error }\delta_t}\Big]`,
    segments: [
      {
        tag: '數學建模',
        text: 'SARSA 是無模型（Model-Free）的同策略時序差分控制演算法，不需預先知道環境轉移機率，而是透過直接與環境互動採樣五元組，用下一步估計值進行自舉（Bootstrapping）即時單步更新。',
      },
      {
        tag: '推導關鍵',
        text: '與蒙地卡羅法須等整局結束才更新（無偏但高變異）不同，SARSA 利用單步 TD 目標（微偏但低變異）大幅加速學習。因為目標使用的是「行為策略實際採出的下一動作 a_{t+1}」，它評估的是含 ε-貪婪探索風險在內的策略價值 Q^π。',
      },
      {
        tag: '數值與複雜度',
        text: '根據 Robbins-Monro 隨機逼近定理，只要探索策略滿足 GLIE 條件（每個狀態動作對無限次訪問，且 ε 隨時間衰減至 0）並配合適當衰減學習率，SARSA 保證以機率 1 收斂至最優動作價值 Q*。',
      },
      {
        tag: '實務選型',
        text: '當探索過程中犯錯會帶來真實重大代價（如實體機器人控制、無人機避障或金融實盤測試）時，同策略的 SARSA 因會主動避開高風險邊緣而更具線上安全性。',
      },
    ],
  },
  '8.3': {
    headline: '異策略最優貝爾曼隨機逼近、最大化正偏差與 Double Q-Learning',
    mathFocusLatex: String.raw`Q(s_t, a_t) \leftarrow Q(s_t, a_t) + \alpha \left[r_t + \gamma \max_{a'} Q(s_{t+1}, a') - Q(s_t, a_t)\right]`,
    segments: [
      {
        tag: '數學建模',
        text: 'Q-Learning 是異策略（Off-Policy）控制演算法：行為策略負責以 ε-貪婪充分探索環境，而目標策略則永遠指向貪婪最優策略，直接對貝爾曼最優算子執行樣本級隨機逼近。',
      },
      {
        tag: '推導關鍵',
        text: '由於更新目標直接取下一狀態所有動作之最大估計值 max Q，因此學習過程與探索策略解耦，甚至可直接從過往歷史軌跡資料離線學習！但依據琴生不等式，隨機估計值之最大值的期望嚴格大於期望的最大值，這會引發系統性的「過度估計偏差（Overestimation Bias）」。',
      },
      {
        tag: '數值與複雜度',
        text: '為消除最大化正偏差，Hasselt 提出 Double Q-Learning：維護兩張獨立 Q 表，一張負責挑選最優動作 argmax，另一張負責評估該動作的真實價值，將動作選擇與價值評估解耦，大幅提升隨機雜訊環境下的穩定性。',
      },
      {
        tag: '實務選型',
        text: '在模擬環境中尋找絕對最短最優策略（且允許線下重用歷史經驗池）時，Q-Learning 及其深度延伸版是高樣本效率的核心選擇。',
      },
    ],
  },
  '8.4': {
    headline: '致命三要素化解（DQN）與近端策略優化信任區域裁剪（PPO）',
    mathFocusLatex: String.raw`\mathcal{L}^{\mathrm{CLIP}}(\theta) = \mathbb{E}_t\!\left[\min\!\left(r_t(\theta)\hat{A}_t,\;\mathrm{clip}(r_t(\theta), 1-\varepsilon, 1+\varepsilon)\hat{A}_t\right)\right]`,
    segments: [
      {
        tag: '數學建模',
        text: '將非線性神經網路、自舉 TD 目標與異策略訓練結合時，會觸發強化學習著名的「致命三要素（Deadly Triad）」，導致參數發散。DQN 靠兩大機制破局：經驗回放打破時間序列相關性，以及凍結目標網路固定貝爾曼迴歸目標。',
      },
      {
        tag: '推導關鍵',
        text: '連續動作空間或大型詞表無法對 Q 取 max，需轉向策略梯度法。傳統策略梯度一步更新太大會導致策略不可逆崩潰；TRPO 引入嚴格 KL 散度二階約束（計算極慢），而 PPO 巧妙地以一階裁剪目標取代二階約束：透過對新舊策略機率比 r_t(θ) 加上 [1-ε, 1+ε] 上下限並取最小值，構造出悲觀下界安全區！',
      },
      {
        tag: '數值與複雜度',
        text: '實務中 PPO 搭配廣義優勢估計 GAE(λ) 平衡 TD 偏差與蒙地卡羅變異數，並加上策略熵獎勵防止過早收斂至次優決定性動作。這讓 PPO 在相同採樣批次上可安全執行多次小步梯度更新。',
      },
      {
        tag: '實務選型',
        text: '離散低維動作選 Double/Dueling DQN；機器人連續控制、遊戲 AI 與傳統 RLHF 對齊訓練則以穩定且好調參的 PPO 作為工業界萬用標準。',
      },
    ],
  },
  '9.1': {
    headline: '視覺 Patch 序列等價性、對稱 InfoNCE 互資訊下界與模態間隙',
    mathFocusLatex: String.raw`\mathcal{L}_{\mathrm{CLIP}} = -\frac{1}{2N}\sum_{i=1}^N \left[\ln\frac{\exp(\mathbf{u}_i^\top \mathbf{v}_i / \tau)}{\sum_j \exp(\mathbf{u}_i^\top \mathbf{v}_j / \tau)} + \ln\frac{\exp(\mathbf{u}_i^\top \mathbf{v}_i / \tau)}{\sum_j \exp(\mathbf{u}_j^\top \mathbf{v}_i / \tau)}\right]`,
    segments: [
      {
        tag: '數學建模',
        text: 'ViT 將尺寸 H×W 的三通道影像切成 N 個 P×P 影像塊並線性投影成向量序列，捨棄 CNN 局部平移歸納偏置，換取了跨全圖的全局自注意力與與文字完全一致的統一 Token 介面。',
      },
      {
        tag: '推導關鍵',
        text: 'CLIP 透過雙塔編碼器將圖文皆 L2 投影至單位超球面，並最小化批次內對稱交叉熵 InfoNCE。在資訊論上，最小化 InfoNCE 嚴格等價於最大化圖像與文字表徵之間的「互資訊（Mutual Information）變分下界」，且大 Batch Size N 能提供更緊密的下界估計！',
      },
      {
        tag: '數值與複雜度',
        text: '溫度參數 τ 設為可學習純量（並限制上限防止梯度爆炸），控制對「困難負樣本」的梯度集中強度。幾何研究亦發現圖文嵌入雖成對對齊，兩模態仍會分佈在超球面兩個略有距離的錐體上（Modality Gap），進階方法如 SigLIP 改用成對 Sigmoid 損失解除對超大 Batch 的依賴。',
      },
      {
        tag: '實務選型',
        text: '零樣本圖像檢索、開放詞彙目標偵測首選 CLIP／SigLIP；而建構多模態對話模型（VLM）則以 ViT 視覺編碼器搭配 MLP 投影橋接器（LLaVA 路線）或原生統一 Token 訓練為主流。',
      },
    ],
  },
  '9.2': {
    headline: '無 Critic 群組相對優勢估計（GRPO）與驗證式獎勵推理擴展律',
    mathFocusLatex: String.raw`\hat{A}_i = \frac{r_i - \mathrm{mean}(\{r_1,\dots,r_G\})}{\mathrm{std}(\{r_1,\dots,r_G\}) + \epsilon},\quad \mathcal{J}_{\mathrm{GRPO}} = \mathbb{E}\!\left[\frac{1}{G}\sum_{i=1}^G \min\!\left(\rho_i\hat{A}_i,\mathrm{clip}(\rho_i)\hat{A}_i\right) - \beta D_{\mathrm{KL}}(\pi_\theta\|\pi_{\mathrm{ref}})\right]`,
    segments: [
      {
        tag: '數學建模',
        text: '傳統 PPO 訓練大型推理模型時，必須額外維護一顆同等參數規模的 Critic 價值網路來估計狀態基線 V(s)，且在僅有結尾對錯的稀疏結果獎勵下，Critic 訓練極難收斂。GRPO 直接移除 Critic，改為對同一問題採樣 G 條思維鏈，以組內統計量構造無偏基線。',
      },
      {
        tag: '推導關鍵',
        text: '將組內獎勵做標準分數 Z-Score 正規化作為優勢估計 Â_i，不僅大幅降低策略梯度變異數，更對單調線性獎勵縮放具不變性。若組內 G 條回答全對或全錯，標準差為零導致優勢歸零、不浪費梯度；再搭配明確外顯的 KL 懲罰項防止推理語言崩壞成不可讀亂碼。',
      },
      {
        tag: '數值與複雜度',
        text: '移除 Critic 直接節省約 50% 訓練顯存與大量同步通訊。搭配確定性「可驗證獎勵（RLVR）」（如數學符號等價比對、程式碼單元測試），免去神經獎勵模型被鑽漏洞的風險，使準確率隨測試期思考 Token 數呈對數線性穩定擴展。',
      },
      {
        tag: '實務選型',
        text: '凡是具備明確客觀驗證器（數學、形式證明、軟體工程測試、SQL 查詢）的領域，RLVR 搭配 GRPO 已成為激發模型自主拆解、回溯與自我糾錯能力的標準配方。',
      },
    ],
  },
  '9.3': {
    headline: '譜圖卷積近似（GCN）、動態圖注意力（GAT）與過度平滑譜分析',
    mathFocusLatex: String.raw`\mathbf{H}^{(l+1)} = \sigma\!\left(\tilde{\mathbf{D}}^{-\frac{1}{2}}\tilde{\mathbf{A}}\tilde{\mathbf{D}}^{-\frac{1}{2}}\mathbf{H}^{(l)}\mathbf{W}^{(l)}\right),\quad \alpha_{ij} = \mathrm{Softmax}_j\!\left(\mathrm{LeakyReLU}(\mathbf{a}^\top[\mathbf{W}\mathbf{h}_i \| \mathbf{W}\mathbf{h}_j])\right)`,
    segments: [
      {
        tag: '數學建模',
        text: '圖結構不具備規則網格坐標，因此空間卷積須推廣至譜圖論：透過圖拉普拉斯矩陣的特徵分解定義圖傅立葉變換。Kipf 與 Welling 進一步對切比雪夫多項式取一階截斷並加自環對稱正規化，導出簡潔的空間訊息傳遞公式 GCN。',
      },
      {
        tag: '推導關鍵',
        text: '從譜濾波角度看，正規化鄰接矩陣本質上是一個「低通濾波器」，特徵值全落在負一到正一之間。反覆乘上 k 次後，高頻特徵分量呈指數衰減，全圖節點表徵最終坍縮至拉普拉斯矩陣的零特徵值平滑子空間——這正是深層 GNN 發生「過度平滑（Over-smoothing）」的嚴格數學根源！',
      },
      {
        tag: '數值與複雜度',
        text: 'GCN 僅依賴拓撲度數且對所有鄰居一視同仁，GAT 改以節點特徵計算異質邊注意力 α_{ij}，同時支援歸納式（Inductive）推論至未見過的新圖。理論上標準訊息傳遞 GNN 的圖同構辨別力受限於 1-WL 測試（Weisfeiler-Lehman），無法區分某些對稱正則圖。',
      },
      {
        tag: '實務選型',
        text: '實務上 GNN 通常僅疊 2–3 層，或引入殘差連接／Jumping Knowledge 緩解過度平滑；極適合推薦系統異質圖、金融洗錢環狀交易偵測與分子性質預測（結合 E(3)-等變幾何 GNN）。',
      },
    ],
  },
  '9.4': {
    headline: '條件流匹配連續性方程（ODE）與 Mamba 選擇性狀態空間硬體並行掃描',
    mathFocusLatex: String.raw`\mathcal{L}_{\mathrm{CFM}} = \mathbb{E}_{t,\mathbf{x}_0,\mathbf{x}_1}\!\left[\|v_\theta(\mathbf{x}_t, t) - (\mathbf{x}_1 - \mathbf{x}_0)\|_2^2\right],\quad \mathbf{h}_t = \bar{\mathbf{A}}(\Delta_t)\mathbf{h}_{t-1} + \bar{\mathbf{B}}(\Delta_t)\mathbf{x}_t`,
    segments: [
      {
        tag: '數學建模',
        text: 'Flow Matching 以連續正規化流常微分方程描述雜訊到資料的機率密度演化（滿足連續性偏微分方程）。透過條件流匹配定理，直接回歸兩端點間的最優傳輸直線插值速度場 u_t = x_1 - x_0，其梯度期望與難算的邊際流匹配完全一致！',
      },
      {
        tag: '推導關鍵',
        text: '直線軌跡的二階曲率為零，因此數值 Euler 積分局部截斷誤差極低，僅需 4–20 步即可達標。另一方面，Mamba 將傳統線性時不變系統（LTI）的離散步長 Δ 與投影矩陣 B、C 改為「輸入依賴函數」，打破時不變性以獲得內容選擇濾波能力，同時以對角狀態矩陣維持硬體友善的 O(N) 平行前綴掃描（Parallel Scan）。',
      },
      {
        tag: '數值與複雜度',
        text: 'Mamba 訓練為線性複雜度 O(N) 且推論單步為常數顯存 O(1)（無 KV-Cache 膨脹），徹底擺脫 Transformer O(N²) 瓶頸；但受限於固定大小壓縮隱狀態，在「大海撈針精確逐字抄寫」任務上仍略遜全注意力。',
      },
      {
        tag: '實務選型',
        text: '視覺與影片生成已全面擁抱 Flow Matching（SD3、Flux、Sora 類架構）；超長文本與高吞吐部署則興起「Mamba ＋ 少數層注意力」混合架構（如 Jamba、MiniMax），兼取線性效率與精準檢索力。',
      },
    ],
  },
  '9.5': {
    headline: '仿射量化誤差與異常激活保護（AWQ/GPTQ）及無損拒絕推測採樣',
    mathFocusLatex: String.raw`\hat{w} = s\cdot\mathrm{clip}\!\left(\mathrm{round}\!\left(\frac{w}{s}\right), -q_{\max}, q_{\max}\right),\quad P_{\mathrm{accept}}(x) = \min\!\left(1, \frac{p_{\mathrm{target}}(x)}{q_{\mathrm{draft}}(x)}\right)`,
    segments: [
      {
        tag: '數學建模',
        text: '均勻對稱量化將連續浮點權重對應至 b 位元離散格點，量化誤差近似均勻分佈於 [-s/2, s/2]，理論量化雜訊方差為 s²/12，每少 1 位元訊雜比 SQNR 約下降 6 dB。但 LLM 存在極少數數值巨大的「離群激活通道」，直接全局量化會導致嚴重精度崩跌。',
      },
      {
        tag: '推導關鍵',
        text: 'GPTQ 利用近似海森逆矩陣將量化誤差補償分配至同列未量化權重；AWQ 則透過等價縮放保護最關鍵的 1% 顯著權重通道。而推測解碼（Speculative Decoding）以小草稿模型先提出 K 步候選，大模型單次平行驗證並依拒絕採樣準則決定接受或從修正分佈 norm(max(0, p - q)) 重抽，嚴格證明最終輸出分佈與純跑大模型 100% 數學同分佈！',
      },
      {
        tag: '數值與複雜度',
        text: '因為 LLM 自回歸解碼受限於記憶體頻寬（算術強度極低），INT4 權重量化將搬運量砍為 1/4 直接近線性提速，且大模型驗證 K 個 Token 的耗時幾乎等於生成 1 個 Token，兩者疊加可帶來 4 到 8 倍的端到端延遲縮減。',
      },
      {
        tag: '實務選型',
        text: '生產環境高併發服務首選 FP8 或 W4A16（AWQ/GPTQ）量化搭配 vLLM PagedAttention；高確定度任務（程式碼補全、摘要）再疊加推測解碼或 Medusa 頭，零品質損失換取倍數級加速。',
      },
    ],
  },
  '9.6': {
    headline: '賽局論 Shapley 唯一性公理、TreeSHAP 多項式求解與 ROC-AUC 排序機率意義',
    mathFocusLatex: String.raw`\phi_i = \sum_{S \subseteq F \setminus \{i\}} \frac{|S|!(|F|-|S|-1)!}{|F|!}\left[f(S\cup\{i\}) - f(S)\right],\quad \mathrm{AUC} = P\!\left(\hat{y}_+ > \hat{y}_-\right)`,
    segments: [
      {
        tag: '數學建模',
        text: 'SHAP 將單筆模型預測視為所有特徵共同參與的合作賽局，求取每個特徵在所有可能特徵子集排列下的平均邊際貢獻。Shapley 值是賽局論中「唯一」同時滿足局部準確性（總和等於預測減基準）、缺失性與單調一致性三大公理的歸因解！',
      },
      {
        tag: '推導關鍵',
        text: '精確計算一般黑箱模型的 Shapley 值需枚舉 2^M 個特徵子集，呈指數複雜度；Lundberg 提出的 TreeSHAP 利用樹結構條件期望遞迴，將精確計算驟降至多項式時間 O(T L D²)。另一方面，ROC 曲線下面積 AUC 具備極為優雅的統計意義：它嚴格等於「隨機抽一正樣本與一負樣本，模型給正樣本打分高於負樣本的機率」，也與 Mann-Whitney U 檢定等價。',
      },
      {
        tag: '數值與複雜度',
        text: '重要實務陷阱：在極度類別不平衡任務（如正樣本僅佔 0.1% 的詐欺偵測）中，即使偽陽性數量遠超真陽性，因分母負樣本龐大，FPR 依然極低導致 ROC-AUC 看起來虛高（如 0.98）！此時務必同步檢視 PR-AUC（Precision-Recall 曲線）與校準曲線 Brier Score。',
      },
      {
        tag: '實務選型',
        text: '金融法規稽核與臨床決策輔助必配 TreeSHAP 提供單筆客製化拒絕理由；模型上線評估則依類別平衡度與誤報／漏報成本矩陣，結合 ROC-AUC、PR-AUC 與成本最佳閾值共同定案。',
      },
    ],
  },
}
