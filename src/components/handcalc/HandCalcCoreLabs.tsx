import { useState } from 'react'
import { fmt, signed } from './fmtUtils'
import { HandCalcFrame, NumInput } from './HandCalcFrame'

/* ============================================================================
 * 0.1 向量空間與線性變換（2×2 矩陣乘法、行列式面積與餘弦相似度）
 * ========================================================================== */
export function HandCalc01() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(1)
  const [c, setC] = useState(0)
  const [d, setD] = useState(1.5)
  const [x1, setX1] = useState(1)
  const [x2, setX2] = useState(2)

  const y1 = a * x1 + b * x2
  const y2 = c * x1 + d * x2
  const det = a * d - b * c
  const dot = x1 * y1 + x2 * y2
  const normX = Math.hypot(x1, x2)
  const normY = Math.hypot(y1, y2)
  const cosSim = normX * normY > 1e-8 ? dot / (normX * normY) : 0

  return (
    <HandCalcFrame
      subtitle="親手算一次 2×2 矩陣線性變換 A·x、空間面積縮放 |det(A)| 與前後向量夾角餘弦值。"
      onReset={() => {
        setA(2); setB(1); setC(0); setD(1.5); setX1(1); setX2(2)
      }}
      scenarios={[
        { label: '90° 逆時針旋轉', apply: () => { setA(0); setB(-1); setC(1); setD(0); setX1(2); setX2(1) } },
        { label: '奇異壓扁 (det=0)', apply: () => { setA(2); setB(1); setC(4); setD(2); setX1(1); setX2(1) } },
      ]}
      inputs={
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          <NumInput label="A₁₁ (a)" value={a} onChange={setA} step={0.5} />
          <NumInput label="A₁₂ (b)" value={b} onChange={setB} step={0.5} />
          <NumInput label="A₂₁ (c)" value={c} onChange={setC} step={0.5} />
          <NumInput label="A₂₂ (d)" value={d} onChange={setD} step={0.5} />
          <NumInput label="x₁" value={x1} onChange={setX1} step={0.5} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="x₂" value={x2} onChange={setX2} step={0.5} accentClass="text-emerald-700 dark:text-emerald-300" />
        </div>
      }
      steps={[
        {
          title: '矩陣乘向量（線性組合基底欄向量）',
          latex: String.raw`A\mathbf{x} = \begin{bmatrix}${fmt(a,2)} & ${fmt(b,2)} \\ ${fmt(c,2)} & ${fmt(d,2)}\end{bmatrix}\begin{bmatrix}${fmt(x1,2)} \\ ${fmt(x2,2)}\end{bmatrix} = \begin{bmatrix}(${fmt(a,2)})(${fmt(x1,2)}) + (${fmt(b,2)})(${fmt(x2,2)}) \\ (${fmt(c,2)})(${fmt(x1,2)}) + (${fmt(d,2)})(${fmt(x2,2)})\end{bmatrix} = \begin{bmatrix}\mathbf{${fmt(y1,2)}} \\ \mathbf{${fmt(y2,2)}}\end{bmatrix}`,
          note: '第一列與向量做內積得新 x 座標，第二列與向量做內積得新 y 座標。',
        },
        {
          title: '計算行列式 det(A)（空間面積縮放倍率）',
          latex: String.raw`\det(A) = ad - bc = (${fmt(a,2)})(${fmt(d,2)}) - (${fmt(b,2)})(${fmt(c,2)}) = \mathbf{${fmt(det,2)}}`,
          note: Math.abs(det) < 1e-6 ? 'det(A) = 0！矩陣不可逆，整個 2D 空間被壓扁成一條線！' : `單位正方形經變換後面積變為 ${fmt(Math.abs(det), 2)} 倍${det < 0 ? '（負號代表空間左右翻轉！）' : ''}。`,
          accent: Math.abs(det) < 1e-6 ? 'rose' : 'emerald',
        },
        {
          title: '原向量 x 與變換後 y 的餘弦相似度',
          latex: String.raw`\cos\theta = \frac{\mathbf{x}\cdot\mathbf{y}}{\|\mathbf{x}\|\|\mathbf{y}\|} = \frac{${fmt(dot,2)}}{${fmt(normX,2)}\times ${fmt(normY,2)}} = \mathbf{${fmt(cosSim,3)}}`,
          note: '若 cos θ = ±1，代表向量方向沒被轉歪，恭喜你正好撞見該矩陣的「特徵向量」！',
          accent: 'amber',
        },
      ]}
    />
  )
}

/* ============================================================================
 * 0.2 機率分佈與資訊理論（Entropy / Cross-Entropy / KL Divergence）
 * ========================================================================== */
export function HandCalc02() {
  const [p1, setP1] = useState(0.8)
  const [q1, setQ1] = useState(0.5)

  const p1c = Math.min(0.99, Math.max(0.01, p1))
  const q1c = Math.min(0.99, Math.max(0.01, q1))
  const p2 = 1 - p1c
  const q2 = 1 - q1c

  const H = -(p1c * Math.log2(p1c) + p2 * Math.log2(p2))
  const CE = -(p1c * Math.log2(q1c) + p2 * Math.log2(q2))
  const KL = CE - H

  return (
    <HandCalcFrame
      subtitle="用二元分類真實分佈 P = (p, 1−p) 與模型預測 Q = (q, 1−q)，一步步手算香農熵、交叉熵與 KL 散度（單位：bits）。"
      onReset={() => { setP1(0.8); setQ1(0.5) }}
      scenarios={[
        { label: '完美預測 (P = Q)', apply: () => { setP1(0.8); setQ1(0.8) } },
        { label: '自信猜錯（Loss 飆升）', apply: () => { setP1(0.95); setQ1(0.05) } },
      ]}
      inputs={
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <NumInput label="真實機率 p₁" value={p1c} onChange={setP1} step={0.05} min={0.01} max={0.99} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="預測機率 q₁" value={q1c} onChange={setQ1} step={0.05} min={0.01} max={0.99} />
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-mono-code flex flex-col justify-center">
            <span className="text-[10px] text-[var(--text-secondary)]">自動補齊 p₂ = 1−p₁</span>
            <strong>{fmt(p2, 2)}</strong>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-mono-code flex flex-col justify-center">
            <span className="text-[10px] text-[var(--text-secondary)]">自動補齊 q₂ = 1−q₁</span>
            <strong>{fmt(q2, 2)}</strong>
          </div>
        </div>
      }
      steps={[
        {
          title: '真實分佈的香農熵 H(P)（不可消除的底線不確定度）',
          latex: String.raw`H(P) = -\big(${fmt(p1c,2)}\log_2 ${fmt(p1c,2)} + ${fmt(p2,2)}\log_2 ${fmt(p2,2)}\big) = \mathbf{${fmt(H,3)}}\text{ bits}`,
          note: '當 p₁ = 0.5 時最難猜，熵達最大值 1.000 bit；當 p₁ 接近 1 時幾乎確定，熵趨近 0。',
        },
        {
          title: '交叉熵損失 H(P, Q)（分類模型實際最小化的 Loss）',
          latex: String.raw`H(P, Q) = -\big(${fmt(p1c,2)}\log_2 ${fmt(q1c,2)} + ${fmt(p2,2)}\log_2 ${fmt(q2,2)}\big) = \mathbf{${fmt(CE,3)}}\text{ bits}`,
          note: '拿模型預測 Q 去編碼真實世界 P 所需的平均位元數；猜越歪懲罰呈對數暴增！',
          accent: 'amber',
        },
        {
          title: 'KL 散度 D_KL(P ‖ Q) = H(P, Q) − H(P)（額外浪費的 bits）',
          latex: String.raw`D_{\text{KL}}(P \| Q) = ${fmt(CE,3)} - ${fmt(H,3)} = \mathbf{${fmt(KL,3)}}\text{ bits} \ge 0`,
          note: KL < 0.001 ? '完美！P = Q 時 KL 散度歸零，模型已達資訊論極限。' : `模型預測與真實分佈之間還有 ${fmt(KL, 3)} bits 的額外編碼浪費。`,
          accent: KL < 0.001 ? 'emerald' : 'rose',
        },
      ]}
    />
  )
}

/* ============================================================================
 * 0.3 梯度下降與最佳化器家族（免費試玩！SGD vs Momentum 1 步手算）
 * ========================================================================== */
export function HandCalc03() {
  const [w0, setW0] = useState(4.0)
  const [a, setA] = useState(1.0) // curvature in L(w) = a*(w-1)^2
  const [lr, setLr] = useState(0.25)
  const [vPrev, setVPrev] = useState(2.0)
  const [beta, setBeta] = useState(0.8)

  const loss0 = a * (w0 - 1) ** 2
  const grad0 = 2 * a * (w0 - 1)
  const w1Sgd = w0 - lr * grad0
  const loss1Sgd = a * (w1Sgd - 1) ** 2

  const v1 = beta * vPrev + grad0
  const w1Mom = w0 - lr * v1
  const loss1Mom = a * (w1Mom - 1) ** 2
  const diverged = loss1Sgd > loss0

  return (
    <HandCalcFrame
      subtitle="以拋物線損失 L(w) = a(w − 1)²（最佳解 w* = 1）為例，親手推演 1 步梯度更新，體驗「學習率太大為何會發散爆炸」！"
      onReset={() => { setW0(4); setA(1); setLr(0.25); setVPrev(2); setBeta(0.8) }}
      scenarios={[
        { label: '平穩收斂', apply: () => { setW0(4); setA(1); setLr(0.25); setVPrev(1); setBeta(0.8) } },
        { label: '學習率過大爆炸！', apply: () => { setW0(4); setA(1); setLr(1.2); setVPrev(0); setBeta(0.8) } },
      ]}
      inputs={
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <NumInput label="初始權重 w₀" value={w0} onChange={setW0} step={0.5} />
          <NumInput label="曲率係數 a" value={a} onChange={setA} step={0.2} min={0.1} max={5} />
          <NumInput label="學習率 α" value={lr} onChange={setLr} step={0.05} min={0.01} max={2} accentClass="text-rose-600 dark:text-rose-400" />
          <NumInput label="舊動量 v₀" value={vPrev} onChange={setVPrev} step={0.5} />
          <NumInput label="動量 β" value={beta} onChange={setBeta} step={0.1} min={0} max={0.99} />
        </div>
      }
      steps={[
        {
          title: '計算起點損失 L(w₀) 與一階導數（斜率）g₀',
          latex: String.raw`L(w_0) = ${fmt(a,2)}(${fmt(w0,2)} - 1)^2 = \mathbf{${fmt(loss0,2)}},\quad g_0 = \frac{dL}{dw} = 2a(w_0-1) = \mathbf{${fmt(grad0,2)}}`,
          note: grad0 > 0 ? '斜率為正（右側上坡），因此往負方向（向左）走才能下山！' : '斜率為負（左側下坡），往正方向（向右）走才能下山！',
        },
        {
          title: 'Vanilla SGD 權重更新（反梯度邁一步）',
          latex: String.raw`w_1^{\text{SGD}} = w_0 - \alpha g_0 = ${fmt(w0,2)} - (${fmt(lr,2)})(${fmt(grad0,2)}) = \mathbf{${fmt(w1Sgd,3)}} \implies L(w_1) = \mathbf{${fmt(loss1Sgd,3)}}`,
          note: diverged ? '⚠ 慘了！因為 α > 1/a，一步跨過谷底跳到對面更高的山坡（Loss 反而暴增）！' : `✓ 成功下山！Loss 從 ${fmt(loss0, 2)} 降至 ${fmt(loss1Sgd, 3)}。`,
          accent: diverged ? 'rose' : 'emerald',
        },
        {
          title: 'Momentum 動量更新（疊加歷史慣性速度）',
          latex: String.raw`v_1 = \beta v_0 + g_0 = (${fmt(beta,2)})(${fmt(vPrev,2)}) ${signed(grad0,2)} = ${fmt(v1,2)},\quad w_1^{\text{Mom}} = ${fmt(w0,2)} - (${fmt(lr,2)})(${fmt(v1,2)}) = \mathbf{${fmt(w1Mom,3)}}`,
          note: `Momentum 新損失 L = ${fmt(loss1Mom, 3)}；因為保有前一步慣性 v₀，在平緩山谷中衝得更快！`,
          accent: 'amber',
        },
      ]}
      summaryBadge={diverged ? '教學收穫：驗證了二階穩定條件 α < 1/a（此處需 α < ' + fmt(1 / a, 2) + '）！' : '教學收穫：單步梯度更新就能精準決定權重移動方向與步幅！'}
    />
  )
}

/* ============================================================================
 * 1.1 線性迴歸（3 筆樣本 MSE 與 ∂MSE/∂w 手算）
 * ========================================================================== */
export function HandCalc11() {
  const [w, setW] = useState(1.5)
  const [b, setB] = useState(0.5)
  const [y1, setY1] = useState(3.0)
  const [y2, setY2] = useState(5.0)
  const [y3, setY3] = useState(7.0)

  const xs = [1, 2, 3]
  const ys = [y1, y2, y3]
  const preds = xs.map((x) => w * x + b)
  const errs = preds.map((p, i) => p - ys[i])
  const mse = errs.reduce((acc, e) => acc + e * e, 0) / 3
  const gradW = (2 / 3) * errs.reduce((acc, e, i) => acc + e * xs[i], 0)
  const gradB = (2 / 3) * errs.reduce((acc, e) => acc + e, 0)

  return (
    <HandCalcFrame
      subtitle="給定 3 筆固定 x = (1, 2, 3) 的資料點，手算預測值 ŷᵢ、殘差平方平均 MSE 與權重梯度 ∂MSE/∂w。"
      onReset={() => { setW(1.5); setB(0.5); setY1(3); setY2(5); setY3(7) }}
      scenarios={[
        { label: '精準命中 (y = 2x+1)', apply: () => { setW(2); setB(1); setY1(3); setY2(5); setY3(7) } },
        { label: '加入異常大離群點', apply: () => { setW(2); setB(1); setY1(3); setY2(5); setY3(15) } },
      ]}
      inputs={
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <NumInput label="斜率 w" value={w} onChange={setW} step={0.25} />
          <NumInput label="截距 b" value={b} onChange={setB} step={0.25} />
          <NumInput label="y₁ (x=1)" value={y1} onChange={setY1} step={0.5} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="y₂ (x=2)" value={y2} onChange={setY2} step={0.5} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="y₃ (x=3)" value={y3} onChange={setY3} step={0.5} accentClass="text-emerald-700 dark:text-emerald-300" />
        </div>
      }
      steps={[
        {
          title: '逐筆帶入直線公式計算預測值 ŷᵢ 與殘差 eᵢ = ŷᵢ − yᵢ',
          latex: String.raw`\hat{y} = [${preds.map((p) => fmt(p,2)).join(',\\, ')}],\quad e = \hat{y} - y = [${errs.map((e) => fmt(e,2)).join(',\\, ')}]`,
          note: '每個殘差代表直線預測高估（正）或低估（負）了多少。',
        },
        {
          title: '計算均方誤差 MSE',
          latex: String.raw`\text{MSE} = \frac{1}{3}\big((${fmt(errs[0],2)})^2 + (${fmt(errs[1],2)})^2 + (${fmt(errs[2],2)})^2\big) = \mathbf{${fmt(mse,3)}}`,
          note: '平方放大了較大的誤差，因此對離群點非常敏感（試按右上「異常大離群點」體驗！）。',
          accent: mse < 0.01 ? 'emerald' : 'amber',
        },
        {
          title: '手算對 w 與 b 的偏微分（決定下一輪怎麼調整直線）',
          latex: String.raw`\frac{\partial \text{MSE}}{\partial w} = \frac{2}{3}\sum e_i x_i = \mathbf{${fmt(gradW,3)}},\quad \frac{\partial \text{MSE}}{\partial b} = \frac{2}{3}\sum e_i = \mathbf{${fmt(gradB,3)}}`,
          note: gradW < 0 ? '∂MSE/∂w < 0，代表應調大斜率 w 以降低誤差！' : gradW > 0 ? '∂MSE/∂w > 0，代表應調小斜率 w 以降低誤差！' : '梯度為 0，已抵達全域最小平方最佳解！',
          accent: 'indigo',
        },
      ]}
    />
  )
}

/* ============================================================================
 * 1.2 邏輯斯迴歸（Logit -> Sigmoid -> BCE -> 神奇消去的梯度）
 * ========================================================================== */
export function HandCalc12() {
  const [x, setX] = useState(2.0)
  const [w, setW] = useState(0.8)
  const [b, setB] = useState(-0.6)
  const [y, setY] = useState<0 | 1>(1)

  const z = w * x + b
  const p = 1 / (1 + Math.exp(-z))
  const bce = -(y * Math.log(Math.max(1e-9, p)) + (1 - y) * Math.log(Math.max(1e-9, 1 - p)))
  const gradW = (p - y) * x

  return (
    <HandCalcFrame
      subtitle="完整走一遍單樣本二元分類：z → σ(z) → BCE Loss → 導出簡潔如線性迴歸般的梯度 (ŷ − y)x！"
      onReset={() => { setX(2); setW(0.8); setB(-0.6); setY(1) }}
      scenarios={[
        { label: '高信心猜對 (y=1)', apply: () => { setX(2); setW(1.5); setB(0); setY(1) } },
        { label: '高信心猜錯 (y=0)', apply: () => { setX(2); setW(1.5); setB(0); setY(0) } },
      ]}
      inputs={
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <NumInput label="特徵輸入 x" value={x} onChange={setX} step={0.5} />
          <NumInput label="權重 w" value={w} onChange={setW} step={0.2} />
          <NumInput label="偏置 b" value={b} onChange={setB} step={0.2} />
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-mono-code font-bold text-emerald-700 dark:text-emerald-300">真實標籤 y</span>
            <div className="grid grid-cols-2 gap-1">
              {([0, 1] as const).map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setY(val)}
                  className={`py-1.5 rounded-lg text-xs font-mono-code font-bold cursor-pointer border ${
                    y === val
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  y = {val}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
      steps={[
        {
          title: '計算線性對數勝算（Logit）z 與 Sigmoid 機率 ŷ',
          latex: String.raw`z = wx + b = (${fmt(w,2)})(${fmt(x,2)}) ${signed(b,2)} = ${fmt(z,2)} \implies \hat{y} = \frac{1}{1+e^{-(${fmt(z,2)})}} = \mathbf{${fmt(p,4)}}`,
          note: `模型預測屬於正類 (y=1) 的機率為 ${fmt(p * 100, 1)}%。`,
        },
        {
          title: '計算二元交叉熵損失（Binary Cross-Entropy）',
          latex: String.raw`\mathcal{L}_{\text{BCE}} = -\big[${y}\ln(${fmt(p,4)}) + ${1 - y}\ln(${fmt(1 - p,4)})\big] = \mathbf{${fmt(bce,4)}}`,
          note: bce > 1.5 ? '猜錯又很自信時，−ln(機率) 會瞬間暴漲給予強力懲罰！' : '預測方向與真實標籤一致，損失保持在低檔。',
          accent: bce > 1.5 ? 'rose' : 'emerald',
        },
        {
          title: '連鎖律神奇消去 Sigmoid 導數，得到超簡潔梯度',
          latex: String.raw`\frac{\partial \mathcal{L}}{\partial w} = (\hat{y} - y)\,x = (${fmt(p,4)} - ${y})(${fmt(x,2)}) = \mathbf{${fmt(gradW,4)}}`,
          note: '這就是為什麼邏輯斯迴歸必配 BCE 而非 MSE：BCE 分母與 σ(z)(1−σ(z)) 剛好相消，避免梯度消失！',
          accent: 'amber',
        },
      ]}
    />
  )
}

/* ============================================================================
 * 1.4 單純貝氏分類器（垃圾信雙詞彙條件獨立手算）
 * ========================================================================== */
export function HandCalc14() {
  const [priorSpam, setPriorSpam] = useState(0.3)
  const [pFreeSpam, setPFreeSpam] = useState(0.8)
  const [pWinSpam, setPWinSpam] = useState(0.6)
  const [pFreeHam, setPFreeHam] = useState(0.1)
  const [pWinHam, setPWinHam] = useState(0.05)

  const ps = Math.min(0.95, Math.max(0.05, priorSpam))
  const ph = 1 - ps
  const numSpam = ps * pFreeSpam * pWinSpam
  const numHam = ph * pFreeHam * pWinHam
  const postSpam = numSpam / Math.max(1e-9, numSpam + numHam)

  return (
    <HandCalcFrame
      subtitle="收到一封同時含「免費 (x₁)」與「中獎 (x₂)」的郵件：用條件獨立假設手算垃圾信後驗機率！"
      onReset={() => { setPriorSpam(0.3); setPFreeSpam(0.8); setPWinSpam(0.6); setPFreeHam(0.1); setPWinHam(0.05) }}
      scenarios={[
        { label: '極罕見先驗 (基礎率謬誤)', apply: () => { setPriorSpam(0.02); setPFreeSpam(0.7); setPWinSpam(0.5); setPFreeHam(0.15); setPWinHam(0.1) } },
      ]}
      inputs={
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <NumInput label="P(Spam)" value={ps} onChange={setPriorSpam} step={0.05} min={0.01} max={0.99} />
          <NumInput label="P(免費|Spam)" value={pFreeSpam} onChange={setPFreeSpam} step={0.05} min={0.01} max={1} accentClass="text-rose-600 dark:text-rose-400" />
          <NumInput label="P(中獎|Spam)" value={pWinSpam} onChange={setPWinSpam} step={0.05} min={0.01} max={1} accentClass="text-rose-600 dark:text-rose-400" />
          <NumInput label="P(免費|正常)" value={pFreeHam} onChange={setPFreeHam} step={0.02} min={0.01} max={1} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="P(中獎|正常)" value={pWinHam} onChange={setPWinHam} step={0.02} min={0.01} max={1} accentClass="text-emerald-700 dark:text-emerald-300" />
        </div>
      }
      steps={[
        {
          title: '假設詞彙條件獨立，相乘得兩類別未歸一化聯合機率',
          latex: String.raw`S_{\text{Spam}} = (${fmt(ps,2)})(${fmt(pFreeSpam,2)})(${fmt(pWinSpam,2)}) = \mathbf{${fmt(numSpam,4)}},\quad S_{\text{Ham}} = (${fmt(ph,2)})(${fmt(pFreeHam,2)})(${fmt(pWinHam,2)}) = \mathbf{${fmt(numHam,4)}}`,
          note: '「單純（Naive）」二字正來自把 P(免費, 中獎 | C) 直接拆成兩個單詞機率相乘！',
        },
        {
          title: '歸一化求出精確貝氏後驗機率 P(Spam | 免費, 中獎)',
          latex: String.raw`P(\text{Spam}\mid x_1,x_2) = \frac{${fmt(numSpam,4)}}{${fmt(numSpam,4)} + ${fmt(numHam,4)}} = \mathbf{${fmt(postSpam * 100,1)}\%}`,
          note: postSpam >= 0.5 ? '判定結果：垃圾信（Spam）！' : '判定結果：正常信（Ham）— 即使出現關鍵字，若先驗極低仍可能不是垃圾信！',
          accent: postSpam >= 0.5 ? 'rose' : 'emerald',
        },
      ]}
    />
  )
}

/* ============================================================================
 * 2.1 決策樹（基尼不純度與分裂增益 ΔGini 手算）
 * ========================================================================== */
export function HandCalc21() {
  const [lPos, setLPos] = useState(8)
  const [lNeg, setLNeg] = useState(1)
  const [rPos, setRPos] = useState(2)
  const [rNeg, setRNeg] = useState(9)

  const nL = Math.max(1, lPos + lNeg)
  const nR = Math.max(1, rPos + rNeg)
  const nTot = nL + nR
  const totPos = lPos + rPos
  const totNeg = lNeg + rNeg

  const gini = (a: number, b: number) => {
    const s = a + b
    if (s <= 0) return 0
    return 1 - (a / s) ** 2 - (b / s) ** 2
  }
  const gParent = gini(totPos, totNeg)
  const gLeft = gini(lPos, lNeg)
  const gRight = gini(rPos, rNeg)
  const gWeighted = (nL / nTot) * gLeft + (nR / nTot) * gRight
  const gain = gParent - gWeighted

  return (
    <HandCalcFrame
      subtitle="修改分裂後左、右子節點的正負樣本數，親手算 CART 決策樹如何用 ΔGini 挑出「切得最純」的最佳分裂門檻！"
      onReset={() => { setLPos(8); setLNeg(1); setRPos(2); setRNeg(9) }}
      scenarios={[
        { label: '100% 完美純淨分裂', apply: () => { setLPos(10); setLNeg(0); setRPos(0); setRNeg(10) } },
        { label: '無效亂切（增益 = 0）', apply: () => { setLPos(5); setLNeg(5); setRPos(5); setRNeg(5) } },
      ]}
      inputs={
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <NumInput label="左子節點 正類 (+)" value={lPos} onChange={setLPos} step={1} min={0} max={50} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="左子節點 負類 (−)" value={lNeg} onChange={setLNeg} step={1} min={0} max={50} accentClass="text-rose-600 dark:text-rose-400" />
          <NumInput label="右子節點 正類 (+)" value={rPos} onChange={setRPos} step={1} min={0} max={50} accentClass="text-emerald-700 dark:text-emerald-300" />
          <NumInput label="右子節點 負類 (−)" value={rNeg} onChange={setRNeg} step={1} min={0} max={50} accentClass="text-rose-600 dark:text-rose-400" />
        </div>
      }
      steps={[
        {
          title: `分裂前父節點基尼不純度（共 ${nTot} 筆：${totPos}+ / ${totNeg}−）`,
          latex: String.raw`\text{Gini}_{\text{parent}} = 1 - \left(\frac{${totPos}}{${nTot}}\right)^2 - \left(\frac{${totNeg}}{${nTot}}\right)^2 = \mathbf{${fmt(gParent,4)}}`,
          note: '二分類最混雜（50/50）時 Gini = 0.500；全純淨（100/0）時 Gini = 0.000。',
        },
        {
          title: '計算左、右子節點不純度與樣本加權平均',
          latex: String.raw`\text{Gini}_L = ${fmt(gLeft,3)},\quad \text{Gini}_R = ${fmt(gRight,3)} \implies \text{Gini}_{\text{split}} = \frac{${nL}}{${nTot}}(${fmt(gLeft,3)}) + \frac{${nR}}{${nTot}}(${fmt(gRight,3)}) = \mathbf{${fmt(gWeighted,4)}}`,
          note: '樣本數越多的子節點在加權平均中佔的比重越高，防止樹為了切出 1 筆純節點而作弊。',
          accent: 'amber',
        },
        {
          title: '不純度下降量（基尼增益 ΔGini）',
          latex: String.raw`\Delta\text{Gini} = \text{Gini}_{\text{parent}} - \text{Gini}_{\text{split}} = ${fmt(gParent,4)} - ${fmt(gWeighted,4)} = \mathbf{${fmt(gain,4)}}`,
          note: gain > 0.25 ? '✓ 漂亮的一刀！子節點純度大幅提升。' : gain < 0.01 ? '✗ 幾乎零增益，決策樹會果斷放棄這個切分點！' : '中等增益，CART 會遍歷所有特徵與門檻找最大值。',
          accent: gain > 0.25 ? 'emerald' : 'rose',
        },
      ]}
    />
  )
}
