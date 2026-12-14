import { useState } from 'react'
import { fmt } from './fmtUtils'
import { HandCalcFrame, NumInput } from './HandCalcFrame'

/* ============================================================================
 * 5.3 反向傳播（免費試玩！2 層網路完整前向 ＋ 鏈鎖律反向 ＋ 權重更新）
 * ========================================================================== */
export function HandCalc53() {
  const [x, setX] = useState(2.0)
  const [w1, setW1] = useState(0.5)
  const [w2, setW2] = useState(1.5)
  const [y, setY] = useState(3.0)
  const [lr, setLr] = useState(0.1)

  const z1 = w1 * x
  const a1 = Math.max(0, z1)
  const reluGrad = z1 > 0 ? 1 : 0
  const yHat = w2 * a1
  const loss = 0.5 * (yHat - y) ** 2

  const dLdyHat = yHat - y
  const dLdw2 = dLdyHat * a1
  const dLda1 = dLdyHat * w2
  const dLdz1 = dLda1 * reluGrad
  const dLdw1 = dLdz1 * x

  const w1New = w1 - lr * dLdw1
  const w2New = w2 - lr * dLdw2
  const deadRelu = z1 <= 0

  return (
    <HandCalcFrame
      subtitle="親手算一次 2 層神經網路（x → w₁ → ReLU → w₂ → ŷ）完整前向傳播、反向鏈鎖律與 1 步權重更新！"
      onReset={() => { setX(2); setW1(0.5); setW2(1.5); setY(3); setLr(0.1) }}
      scenarios={[
        { label: 'ReLU 正常導通', apply: () => { setX(2); setW1(0.5); setW2(1.5); setY(3); setLr(0.1) } },
        { label: 'Dying ReLU（梯度全死！）', apply: () => { setX(2); setW1(-0.5); setW2(1.5); setY(3); setLr(0.1) } },
      ]}
      inputs={
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <NumInput label="輸入 x" value={x} onChange={setX} step={0.5} />
          <NumInput label="第一層 w₁" value={w1} onChange={setW1} step={0.25} />
          <NumInput label="第二層 w₂" value={w2} onChange={setW2} step={0.25} />
          <NumInput label="目標值 y" value={y} onChange={setY} step={0.5} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="學習率 α" value={lr} onChange={setLr} step={0.05} min={0.01} max={1} accentClass="text-rose-600 dark:text-rose-400" />
        </div>
      }
      steps={[
        {
          title: '前向傳播（Forward）：一路算出隱藏啟動值與預測輸出',
          latex: String.raw`z_1 = w_1 x = ${fmt(z1,2)} \;\xrightarrow{\text{ReLU}}\; a_1 = \max(0, z_1) = \mathbf{${fmt(a1,2)}} \;\longrightarrow\; \hat{y} = w_2 a_1 = \mathbf{${fmt(yHat,2)}}`,
          note: `平方誤差損失 L = ½(ŷ − y)² = ½(${fmt(yHat, 2)} − ${fmt(y, 2)})² = ${fmt(loss, 3)}。`,
        },
        {
          title: '反向傳播第一段（輸出層到 w₂）：局部誤差 × 上游輸入',
          latex: String.raw`\frac{\partial L}{\partial \hat{y}} = \hat{y} - y = \mathbf{${fmt(dLdyHat,2)}},\quad \frac{\partial L}{\partial w_2} = \frac{\partial L}{\partial \hat{y}}\cdot a_1 = (${fmt(dLdyHat,2)})(${fmt(a1,2)}) = \mathbf{${fmt(dLdw2,3)}}`,
          note: '反向傳播最核心直覺：任何權重的梯度 ＝「下游傳回來的誤差」×「自己收到的輸入」。',
          accent: 'amber',
        },
        {
          title: '反向傳播第二段（穿過 ReLU 閘門到 w₁）：鏈鎖律連乘',
          latex: String.raw`\frac{\partial L}{\partial w_1} = \underbrace{(\hat{y}-y)}_{${fmt(dLdyHat,2)}} \cdot \underbrace{w_2}_{${fmt(w2,2)}} \cdot \underbrace{\mathbf{1}_{z_1>0}}_{${reluGrad}} \cdot \underbrace{x}_{${fmt(x,2)}} = \mathbf{${fmt(dLdw1,3)}}`,
          note: deadRelu ? '⚠ 觸發 Dying ReLU！因為 z₁ ≤ 0，ReLU 導數為 0，把整條反向梯度鏈瞬間截斷，w₁ 與 w₂ 都無法更新！' : '✓ ReLU 導數為 1，梯度無衰減直接穿透回第一層權重 w₁！',
          accent: deadRelu ? 'rose' : 'emerald',
        },
        {
          title: '套用梯度下降更新兩層權重',
          latex: String.raw`w_1' = ${fmt(w1,2)} - (${fmt(lr,2)})(${fmt(dLdw1,3)}) = \mathbf{${fmt(w1New,3)}},\quad w_2' = ${fmt(w2,2)} - (${fmt(lr,2)})(${fmt(dLdw2,3)}) = \mathbf{${fmt(w2New,3)}}`,
          note: '更新完畢！下一輪前向預測將更貼近目標值 y。',
          accent: 'indigo',
        },
      ]}
    />
  )
}

/* ============================================================================
 * 6.1 CNN 2D 卷積單窗 3×3 互相關乘加手算
 * ========================================================================== */
export function HandCalc61() {
  const [p, setP] = useState<number[]>([1, 1, 0, 1, 1, 0, 1, 1, 0])
  const [bias, setBias] = useState(0)
  const kernel = [1, 0, -1, 1, 0, -1, 1, 0, -1] // Classic vertical edge detector

  const updateCell = (idx: number, val: number) => {
    setP((prev) => prev.map((v, i) => (i === idx ? val : v)))
  }

  const prods = p.map((val, i) => val * kernel[i])
  const sum = prods.reduce((a, b) => a + b, 0) + bias
  const reluOut = Math.max(0, sum)

  return (
    <HandCalcFrame
      subtitle="修改左側 3×3 像素亮度，對固定的「垂直邊緣濾波器 [1, 0, −1]」手算全部 9 項乘加 ＋ 偏置 b ＋ ReLU！"
      onReset={() => { setP([1, 1, 0, 1, 1, 0, 1, 1, 0]); setBias(0) }}
      scenarios={[
        { label: '左亮右暗（強烈正邊緣）', apply: () => { setP([1, 1, 0, 1, 1, 0, 1, 1, 0]); setBias(0) } },
        { label: '全圖純白（無邊緣 = 0）', apply: () => { setP([1, 1, 1, 1, 1, 1, 1, 1, 1]); setBias(0) } },
        { label: '左暗右亮（負值被 ReLU 歸 0）', apply: () => { setP([0, 0, 1, 0, 0, 1, 0, 0, 1]); setBias(0) } },
      ]}
      inputs={
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <div className="space-y-1">
            <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">可編輯 3×3 輸入像素區塊 I</div>
            <div className="grid grid-cols-3 gap-1.5">
              {p.map((v, i) => (
                <NumInput key={i} label={`I[${Math.floor(i / 3)},${i % 3}]`} value={v} onChange={(nv) => updateCell(i, nv)} step={0.5} min={0} max={2} />
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">固定 3×3 垂直邊緣卷積核 K 與偏置 b</div>
            <div className="grid grid-cols-3 gap-1 text-center font-mono-code text-xs">
              {kernel.map((kv, i) => (
                <div key={i} className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1.5 font-bold">
                  {kv > 0 ? `+${kv}` : kv}
                </div>
              ))}
            </div>
            <NumInput label="偏置項 b" value={bias} onChange={setBias} step={0.5} accentClass="text-amber-700 dark:text-amber-300" />
          </div>
        </div>
      }
      steps={[
        {
          title: '逐格對應相乘（離散互相關 9 項乘積）',
          latex: String.raw`\text{Row1: }${fmt(prods[0],1)}{+}${fmt(prods[1],1)}{+}(${fmt(prods[2],1)}) \quad|\quad \text{Row2: }${fmt(prods[3],1)}{+}${fmt(prods[4],1)}{+}(${fmt(prods[5],1)}) \quad|\quad \text{Row3: }${fmt(prods[6],1)}{+}${fmt(prods[7],1)}{+}(${fmt(prods[8],1)})`,
          note: '中間那行權重都是 0，所以卷積核專心計算「左欄亮度 − 右欄亮度」的水平梯度差！',
        },
        {
          title: '全部加總 ＋ 偏置 b，再經過 ReLU 活化',
          latex: String.raw`z = \sum I \odot K + b = \mathbf{${fmt(sum,2)}} \;\xrightarrow{\text{ReLU}}\; y = \max(0, ${fmt(sum,2)}) = \mathbf{${fmt(reluOut,2)}}`,
          note: reluOut > 0 ? '✓ 偵測到強烈的「左亮右暗」垂直邊緣，特徵圖該格被點亮！' : '輸出歸零（無左亮右暗邊緣，或反向邊緣被 ReLU 濾除）。',
          accent: reluOut > 0 ? 'emerald' : 'amber',
        },
      ]}
    />
  )
}

/* ============================================================================
 * 7.4 Transformer 自注意力（免費試玩！2×2 完整 Q, K, V 矩陣手算！）
 * ========================================================================== */
export function HandCalc74() {
  // 2 tokens, d_k = 2: Query for Token 1 (q1), Key for Token 1 & 2 (k1, k2), Value scalars/2D (v1, v2)
  const [q10, setQ10] = useState(1.0)
  const [q11, setQ11] = useState(0.0)
  const [k10, setK10] = useState(1.0)
  const [k11, setK11] = useState(0.5)
  const [k20, setK20] = useState(0.0)
  const [k21, setK21] = useState(1.0)
  const [v1, setV1] = useState(2.0)
  const [v2, setV2] = useState(-1.0)

  const sqrtDk = Math.SQRT2
  const score1 = q10 * k10 + q11 * k11
  const score2 = q10 * k20 + q11 * k21
  const scaled1 = score1 / sqrtDk
  const scaled2 = score2 / sqrtDk

  const maxS = Math.max(scaled1, scaled2)
  const e1 = Math.exp(scaled1 - maxS)
  const e2 = Math.exp(scaled2 - maxS)
  const w1 = e1 / (e1 + e2)
  const w2 = e2 / (e1 + e2)
  const out = w1 * v1 + w2 * v2

  return (
    <HandCalcFrame
      subtitle="拿 d_k = 2 的 2 個 Token 實際數字，從頭手算 LLM 最核心引擎：內積分數 → 除以 √d_k → Softmax 權重 → 加權融合 V！"
      onReset={() => { setQ10(1); setQ11(0); setK10(1); setK11(0.5); setK20(0); setK21(1); setV1(2); setV2(-1) }}
      scenarios={[
        { label: '完全鎖定 Token 2', apply: () => { setQ10(0); setQ11(3); setK10(1); setK11(0); setK20(0); setK21(2); setV1(2); setV2(-1) } },
        { label: '平分注意力 (50% / 50%)', apply: () => { setQ10(1); setQ11(1); setK10(1); setK11(0); setK20(0); setK21(1); setV1(2); setV2(-1) } },
      ]}
      inputs={
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <NumInput label="Query q₁[0]" value={q10} onChange={setQ10} step={0.5} />
          <NumInput label="Query q₁[1]" value={q11} onChange={setQ11} step={0.5} />
          <NumInput label="Key k₁[0]" value={k10} onChange={setK10} step={0.5} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="Key k₁[1]" value={k11} onChange={setK11} step={0.5} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="Key k₂[0]" value={k20} onChange={setK20} step={0.5} accentClass="text-amber-700 dark:text-amber-300" />
          <NumInput label="Key k₂[1]" value={k21} onChange={setK21} step={0.5} accentClass="text-amber-700 dark:text-amber-300" />
          <NumInput label="Value v₁" value={v1} onChange={setV1} step={0.5} accentClass="text-violet-700 dark:text-violet-300" />
          <NumInput label="Value v₂" value={v2} onChange={setV2} step={0.5} accentClass="text-violet-700 dark:text-violet-300" />
        </div>
      }
      steps={[
        {
          title: '計算原始相似度內積（q₁·k₁ 與 q₁·k₂）',
          latex: String.raw`s_1 = \mathbf{q}_1\cdot\mathbf{k}_1 = (${fmt(q10,1)})(${fmt(k10,1)})+(${fmt(q11,1)})(${fmt(k11,1)}) = \mathbf{${fmt(score1,2)}},\quad s_2 = \mathbf{q}_1\cdot\mathbf{k}_2 = \mathbf{${fmt(score2,2)}}`,
          note: '內積衡量查詢向量 q₁ 與每個鑰匙向量 kⱼ 在語意空間的對齊程度。',
        },
        {
          title: '除以 √d_k = √2 ≈ 1.414 進行尺度縮放（避免 Softmax 飽和）',
          latex: String.raw`\tilde{s}_1 = \frac{${fmt(score1,2)}}{\sqrt{2}} = \mathbf{${fmt(scaled1,3)}},\quad \tilde{s}_2 = \frac{${fmt(score2,2)}}{\sqrt{2}} = \mathbf{${fmt(scaled2,3)}}`,
          note: '若維度 d_k 很大時不除 √d_k，內積值動輒破百會讓 Softmax 梯度趨近 0！',
          accent: 'amber',
        },
        {
          title: '套用 Softmax 轉為總和 100% 的注意力權重',
          latex: String.raw`\alpha_1 = \frac{e^{${fmt(scaled1,2)}}}{e^{${fmt(scaled1,2)}} + e^{${fmt(scaled2,2)}}} = \mathbf{${fmt(w1 * 100,1)}\%},\quad \alpha_2 = \mathbf{${fmt(w2 * 100,1)}\%}`,
          note: `Token 1 決定把 ${fmt(w1 * 100, 1)}% 的注意力放在自己 (k₁)，${fmt(w2 * 100, 1)}% 放在 Token 2 (k₂)。`,
          accent: 'indigo',
        },
        {
          title: '依注意力權重加權混合 Value 向量，產出上下文表徵',
          latex: String.raw`\text{Output} = \alpha_1 v_1 + \alpha_2 v_2 = (${fmt(w1,3)})(${fmt(v1,1)}) + (${fmt(w2,3)})(${fmt(v2,1)}) = \mathbf{${fmt(out,3)}}`,
          note: '這就是單一 Attention Head 對該 Token 算出的全新上下文融合向量！',
          accent: 'emerald',
        },
      ]}
    />
  )
}

/* ============================================================================
 * 7.8 LoRA 低秩適應（2×1 × 1×2 具體增量矩陣與參數壓縮比手算）
 * ========================================================================== */
export function HandCalc78() {
  const [dModel, setDModel] = useState(4096)
  const [rank, setRank] = useState(8)
  const [alpha, setAlpha] = useState(16)
  const [b1, setB1] = useState(1.0)
  const [b2, setB2] = useState(-0.5)
  const [a1, setA1] = useState(0.5)
  const [a2, setA2] = useState(2.0)

  const scale = alpha / Math.max(1, rank)
  const fullParams = dModel * dModel
  const loraParams = 2 * dModel * rank
  const ratioPct = (loraParams / Math.max(1, fullParams)) * 100

  const dw11 = scale * b1 * a1
  const dw12 = scale * b1 * a2
  const dw21 = scale * b2 * a1
  const dw22 = scale * b2 * a2

  return (
    <HandCalcFrame
      subtitle="親手算一次 LoRA 如何用極小低秩矩陣 B·A 還原完整 ΔW 更新，並計算真實 4096 維模型的省參倍率！"
      onReset={() => { setDModel(4096); setRank(8); setAlpha(16); setB1(1); setB2(-0.5); setA1(0.5); setA2(2) }}
      scenarios={[
        { label: '初始化狀態 (B = 0 → ΔW = 0)', apply: () => { setB1(0); setB2(0); setA1(0.5); setA2(2) } },
        { label: '高秩微調 (r = 64)', apply: () => { setDModel(4096); setRank(64); setAlpha(64); setB1(1); setB2(-0.5); setA1(0.5); setA2(2) } },
      ]}
      inputs={
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <NumInput label="隱藏維度 d" value={dModel} onChange={setDModel} step={512} min={64} max={16384} />
          <NumInput label="低秩 r" value={rank} onChange={setRank} step={4} min={1} max={256} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="縮放 α" value={alpha} onChange={setAlpha} step={4} min={1} max={128} />
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-mono-code flex flex-col justify-center">
            <span className="text-[10px] text-[var(--text-secondary)]">縮放係數 α / r</span>
            <strong>{fmt(scale, 2)}</strong>
          </div>
          <NumInput label="B[0] (2×1)" value={b1} onChange={setB1} step={0.5} />
          <NumInput label="B[1] (2×1)" value={b2} onChange={setB2} step={0.5} />
          <NumInput label="A[0] (1×2)" value={a1} onChange={setA1} step={0.5} accentClass="text-amber-700 dark:text-amber-300" />
          <NumInput label="A[1] (1×2)" value={a2} onChange={setA2} step={0.5} accentClass="text-amber-700 dark:text-amber-300" />
        </div>
      }
      steps={[
        {
          title: '計算可訓練參數量壓縮比（凍結 W₀，只練 B 與 A）',
          latex: String.raw`\frac{\text{LoRA 參數}}{\text{全量參數}} = \frac{2\cdot d \cdot r}{d^2} = \frac{${loraParams.toLocaleString()}}{${fullParams.toLocaleString()}} = \mathbf{${fmt(ratioPct, 2)}\%}`,
          note: `在 d = ${dModel}、r = ${rank} 時，只需訓練原本 ${fmt(ratioPct, 2)}% 的參數（節省 ${(100 - ratioPct).toFixed(2)}% 顯存）！`,
          accent: 'emerald',
        },
        {
          title: '手算 2×2 範例低秩增量矩陣 ΔW = (α/r) B·A',
          latex: String.raw`\Delta W = ${fmt(scale,2)}\begin{bmatrix}${fmt(b1,1)} \\ ${fmt(b2,1)}\end{bmatrix}\begin{bmatrix}${fmt(a1,1)} & ${fmt(a2,1)}\end{bmatrix} = \begin{bmatrix}\mathbf{${fmt(dw11,2)}} & \mathbf{${fmt(dw12,2)}} \\ \mathbf{${fmt(dw21,2)}} & \mathbf{${fmt(dw22,2)}}\end{bmatrix}`,
          note: '推論部署時直接把 W_merged = W₀ + ΔW 相加合併，享有「零額外推論延遲」！',
          accent: 'indigo',
        },
      ]}
    />
  )
}

/* ============================================================================
 * 8.3 Q-Learning 時序差分貝爾曼更新 1 步手算
 * ========================================================================== */
export function HandCalc83() {
  const [qOld, setQOld] = useState(1.0)
  const [reward, setReward] = useState(5.0)
  const [gamma, setGamma] = useState(0.9)
  const [maxQNext, setMaxQNext] = useState(4.0)
  const [alpha, setAlpha] = useState(0.5)

  const tdTarget = reward + gamma * maxQNext
  const tdError = tdTarget - qOld
  const qNew = qOld + alpha * tdError

  return (
    <HandCalcFrame
      subtitle="親手算一次經典 Q-Learning 表格更新：從舊估計 Q(s,a) 與新觀測 (r, s') 算出 TD Target、驚訝度 δ 與新 Q 值！"
      onReset={() => { setQOld(1); setReward(5); setGamma(0.9); setMaxQNext(4); setAlpha(0.5) }}
      scenarios={[
        { label: '踩到陷阱大負分 (r = −10)', apply: () => { setQOld(3); setReward(-10); setGamma(0.9); setMaxQNext(0); setAlpha(0.5) } },
        { label: '短視近利 (γ = 0)', apply: () => { setQOld(1); setReward(5); setGamma(0); setMaxQNext(10); setAlpha(0.5) } },
      ]}
      inputs={
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <NumInput label="舊估計 Q(s,a)" value={qOld} onChange={setQOld} step={0.5} />
          <NumInput label="即時獎勵 r" value={reward} onChange={setReward} step={1} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="折扣因子 γ" value={gamma} onChange={setGamma} step={0.1} min={0} max={1} />
          <NumInput label="下步 max Q(s',a')" value={maxQNext} onChange={setMaxQNext} step={0.5} accentClass="text-amber-700 dark:text-amber-300" />
          <NumInput label="學習率 α" value={alpha} onChange={setAlpha} step={0.1} min={0.05} max={1} />
        </div>
      }
      steps={[
        {
          title: '計算貝爾曼目標值（TD Target = 即時獎勵 ＋ 折現未來最佳期望）',
          latex: String.raw`\text{TD Target} = r + \gamma \max_{a'} Q(s',a') = ${fmt(reward,2)} + (${fmt(gamma,2)})(${fmt(maxQNext,2)}) = \mathbf{${fmt(tdTarget,3)}}`,
          note: '這裡取 max 而不看實際下一步怎麼走，就是 Q-Learning 屬於 Off-Policy（樂觀學最佳）的數學根源！',
        },
        {
          title: '計算時序差分誤差（TD Error δ = 現實目標 − 原本預期）',
          latex: String.raw`\delta = \text{TD Target} - Q_{\text{old}}(s,a) = ${fmt(tdTarget,3)} - (${fmt(qOld,2)}) = \mathbf{${fmt(tdError,3)}}`,
          note: tdError > 0 ? '正驚喜（比預期更好）！接下來要調高該動作的評分。' : '負驚喜（比預期更差）！接下來要下修該動作的評分。',
          accent: tdError >= 0 ? 'emerald' : 'rose',
        },
        {
          title: '以學習率 α 朝目標平滑更新 Q 表',
          latex: String.raw`Q_{\text{new}}(s,a) = ${fmt(qOld,2)} + (${fmt(alpha,2)})(${fmt(tdError,3)}) = \mathbf{${fmt(qNew,3)}}`,
          note: `新 Q 值從 ${fmt(qOld, 2)} 移動至 ${fmt(qNew, 3)}，逐漸逼近真實最優動作價值 Q*！`,
          accent: 'indigo',
        },
      ]}
    />
  )
}

/* ============================================================================
 * 9.5 INT4 對稱線性量化與反量化 MSE 手算
 * ========================================================================== */
export function HandCalc95() {
  const [bits, setBits] = useState<8 | 4 | 2>(4)
  const [w1, setW1] = useState(-1.4)
  const [w2, setW2] = useState(-0.32)
  const [w3, setW3] = useState(0.58)
  const [w4, setW4] = useState(1.25)

  const ws = [w1, w2, w3, w4]
  const qMax = Math.max(1, 2 ** (bits - 1) - 1)
  const maxAbs = Math.max(1e-6, ...ws.map((v) => Math.abs(v)))
  const scale = maxAbs / qMax
  const qs = ws.map((w) => Math.max(-qMax, Math.min(qMax, Math.round(w / scale))))
  const wHats = qs.map((q) => q * scale)
  const errs = ws.map((w, i) => Math.abs(w - wHats[i]))
  const mse = errs.reduce((a, e) => a + e * e, 0) / ws.length

  return (
    <HandCalcFrame
      subtitle="輸入 4 個 FP16 權重值並切換 INT8 / INT4 / INT2，一步步手算縮放因子 s、整數格點 q、還原值 ŵ 與量化誤差！"
      onReset={() => { setBits(4); setW1(-1.4); setW2(-0.32); setW3(0.58); setW4(1.25) }}
      scenarios={[
        { label: 'INT4 正常分佈', apply: () => { setBits(4); setW1(-1.4); setW2(-0.32); setW3(0.58); setW4(1.25) } },
        { label: '出現極端離群大權重 (w₄ = 12)！', apply: () => { setBits(4); setW1(-1.4); setW2(-0.32); setW3(0.58); setW4(12.0) } },
      ]}
      inputs={
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">量化位元寬度 b：</span>
            {([8, 4, 2] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBits(b)}
                className={`px-2.5 py-1 rounded-lg font-mono-code font-bold cursor-pointer border ${
                  bits === b
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                INT{b} (q_max = {2 ** (b - 1) - 1})
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <NumInput label="w₁ (FP16)" value={w1} onChange={setW1} step={0.1} />
            <NumInput label="w₂ (FP16)" value={w2} onChange={setW2} step={0.1} />
            <NumInput label="w₃ (FP16)" value={w3} onChange={setW3} step={0.1} />
            <NumInput label="w₄ (FP16)" value={w4} onChange={setW4} step={0.2} accentClass="text-rose-600 dark:text-rose-400" />
          </div>
        </div>
      }
      steps={[
        {
          title: `計算對稱量化縮放因子 s（INT${bits} 整數格點範圍 [−${qMax}, +${qMax}]）`,
          latex: String.raw`\max|w| = ${fmt(maxAbs,3)},\quad s = \frac{\max|w|}{2^{${bits}-1}-1} = \frac{${fmt(maxAbs,3)}}{${qMax}} = \mathbf{${fmt(scale,4)}}`,
          note: '試按右上「極端離群大權重」：單一巨大權重會把 s 撐大 10 倍，害其他正常小權重全被壓成 0！（這就是 AWQ/GPTQ 要保護離群值的原因）',
        },
        {
          title: '壓縮為整數 q = round(w / s) 並反量化還原 ŵ = s · q',
          latex: String.raw`q = [${qs.join(',\\, ')}] \;\xrightarrow{\times s}\; \hat{w} = [${wHats.map((v) => fmt(v,3)).join(',\\, ')}]`,
          note: `儲存時只需記住這 4 個 ${bits}-bit 小整數 + 1 個共用縮放因子 s，顯存直接壓為 FP16 的 ${bits}/16！`,
          accent: 'indigo',
        },
        {
          title: '計算逐點還原誤差與均方量化誤差（MSE）',
          latex: String.raw`|w - \hat{w}| = [${errs.map((e) => fmt(e,3)).join(',\\, ')}],\quad \text{MSE} = \mathbf{${fmt(mse,5)}}`,
          note: mse < 0.02 ? '✓ INT 還原精度極高，幾乎無損！' : '⚠ 量化格子過粗（或遭離群值撐爆 s），精度已明顯折損！',
          accent: mse < 0.02 ? 'emerald' : 'rose',
        },
      ]}
    />
  )
}
