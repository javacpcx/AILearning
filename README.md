# AI 知識向量圖互動學習學程（10 層 · 51 單元）

一套以**純前端 SVG 向量圖 ＋ KaTeX 數學公式 ＋ 即時演算法數據模擬**打造的繁體中文 AI 全領域互動教材，涵蓋從線性代數、經典機器學習、樹模型集成、分群與降維、深度神經網路、Transformer／LLM、強化學習，一路延伸至 2025–2026 前沿多模態、GRPO 推理、GNN、Flow Matching／Mamba、量化加速與 SHAP 可解釋性。

## 特色亮點

- **10 層 51 座即時互動實驗室（51/51 Ready）**：所有演算法皆於瀏覽器端即時演算（零後端依賴），支援參數調整、動畫步進與互動點擊。
- **純向量 SVG 一鍵匯出**：每個知識路線圖與演算法實驗室皆支援一鍵下載 `.svg` 向量素材，可直接放進簡報或筆記。
- **雙軌數學解析**：嚴謹 KaTeX 公式 ＋ 白話符號對照表 ＋ 可展開逐步推導。
- **69 則專有名詞字典**：支援中英文搜尋、跨名詞跳轉，以及一鍵直達對應互動實驗室。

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
