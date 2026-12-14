# AI 知識向量圖互動學習學程（10 層 · 51 單元）

一套以**純前端 SVG 向量圖 ＋ KaTeX 數學公式 ＋ 即時演算法數據模擬**打造的繁體中文 AI 全領域互動教材，涵蓋從線性代數、經典機器學習、樹模型集成、分群與降維、深度神經網路、Transformer／LLM、強化學習，一路延伸至 2025–2026 前沿多模態、GRPO 推理、GNN、Flow Matching／Mamba、量化加速與 SHAP 可解釋性。

## 特色亮點

- **10 層 51 座即時互動實驗室（51/51 Ready）＋ 完整 12 座 S 級 3D WebGL 實驗室**：所有演算法皆於瀏覽器端即時演算（零後端依賴），並在 `0.3 梯度地形`、`1.6 SVM 核抬升`（免費公開試玩）與 `0.1 線性變換`、`3.4 GMM 機率山峰`、`4.1 PCA 橢球投影`、`4.2 t-SNE 瑞士捲`、`5.1 MLP 空間摺疊`、`6.1 3D CNN 張量`、`7.2 3D 詞嵌入星雲`、`7.5 Transformer 3D 管線`、`9.3 GNN 3D 訊息傳遞`、`9.4 Flow Matching 3D 速度場`（雙軌通行碼解鎖）提供 2D／3D 一鍵切換與教學預設視角。
- **純向量 SVG 一鍵匯出**：每個知識路線圖與演算法實驗室皆支援一鍵下載 `.svg` 向量素材，可直接放進簡報或筆記。
- **雙軌數學解析 ＋ 13 座「從零手算 1 步」可編輯數字範例板**：嚴謹 KaTeX 公式 ＋ 白話符號對照表 ＋ 可展開逐步推導；並在 13 個核心演算法（含免費試玩 `0.3 梯度下降`、`5.3 反向傳播`、`7.4 自注意力 QKV` 等）提供可即時修改輸入數字、所有中間數值與公式同步重算的底層手算板。
- **70 則專有名詞字典**：支援中英文搜尋、跨名詞跳轉，以及一鍵直達對應互動實驗室。
- **全 51 單元 6 國語系雙軌語音教學（繁中／英／日／法／德／韓 × 高中白話／大學進階）**：內建 Web Speech API 多國語音同步朗讀，按語系懶載入不拖慢首頁，並支援大螢幕流體自動放大與「小／中／大」字體切換。
- **情境感知 AI 學習助教**：支援使用者自訂 Google Gemini / OpenAI / OpenAI 相容端點 API Key（僅存於本機瀏覽器），自動連動當前學習單元、支援 KaTeX 公式排版與語音朗讀回覆。
- **關於作者頁**：收錄林岱銳博士（Dai-Rui Lin, Ph.D.）公開經歷、代表著作《工控資安銳視角》與研究選粹。

## 本地啟動

```bash
npm install
npm run dev
```

開啟瀏覽器訪問 `http://localhost:5173`。

## 部署至 GitHub Pages

本專案已內建 GitHub Actions 自動部署流程（`.github/workflows/deploy-pages.yml`）：

1. 在 GitHub 建立新 Repository（建議公開 Public）。
2. 將本地 `main` 分支推送至遠端：
   ```bash
   git remote add origin https://github.com/<你的帳號>/<你的專案名稱>.git
   git push -u origin main
   ```
3. 前往 GitHub 專案頁面的 **Settings → Pages → Build and deployment → Source**，選擇 **GitHub Actions**。
4. 推送後等待約 1–2 分鐘，即可在 **Actions** 頁籤取得正式上線網址（`https://<你的帳號>.github.io/<你的專案名稱>/`）。
