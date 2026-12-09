import type { CurriculumUnit } from '../types/curriculum'

interface AlgorithmThumbnailProps {
  unit: CurriculumUnit
}

export function AlgorithmThumbnail({ unit }: AlgorithmThumbnailProps) {
  const accent = unit.accentColor

  switch (unit.id) {
    // 0.1 Vector Space & Linear Transform
    case '0.1':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <defs>
            <marker id="arr-b" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#3b5bdb" />
            </marker>
            <marker id="arr-r" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#d94848" />
            </marker>
          </defs>
          {/* Transformed subtle grid */}
          <g stroke="currentColor" strokeOpacity="0.14" strokeWidth="1">
            <line x1="26" y1="98" x2="196" y2="98" />
            <line x1="60" y1="16" x2="60" y2="112" />
            <line x1="40" y1="112" x2="178" y2="28" strokeDasharray="3 3" />
          </g>
          {/* Angle arc */}
          <path d="M 92 98 A 32 32 0 0 0 82 74" fill="rgba(59,91,219,0.16)" stroke="#3b5bdb" strokeWidth="1.2" />
          <text x="95" y="84" fontSize="10" fill="#3b5bdb" fontWeight="600">θ</text>
          {/* Vector a & b */}
          <line x1="60" y1="98" x2="152" y2="34" stroke="#3b5bdb" strokeWidth="2.4" markerEnd="url(#arr-b)" />
          <line x1="60" y1="98" x2="174" y2="82" stroke="#d94848" strokeWidth="2.4" markerEnd="url(#arr-r)" />
          <text x="156" y="34" fontSize="11" fontWeight="700" fill="#3b5bdb">a</text>
          <text x="178" y="86" fontSize="11" fontWeight="700" fill="#d94848">b</text>
        </svg>
      )

    // 0.2 Probability & Information Theory
    case '0.2':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <line x1="18" y1="104" x2="204" y2="104" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
          {/* Curve P */}
          <path
            d="M 22 104 C 46 104 58 24 88 24 C 118 24 130 104 156 104 Z"
            fill="rgba(59,91,219,0.22)"
            stroke="#3b5bdb"
            strokeWidth="2"
          />
          {/* Curve Q */}
          <path
            d="M 64 104 C 92 104 108 38 136 38 C 164 38 178 104 200 104 Z"
            fill="rgba(217,72,72,0.20)"
            stroke="#d94848"
            strokeWidth="2"
          />
          <text x="74" y="20" fontSize="10" fontWeight="700" fill="#3b5bdb">P(x)</text>
          <text x="134" y="32" fontSize="10" fontWeight="700" fill="#d94848">Q(x)</text>
          <text x="98" y="84" fontSize="9.5" fontWeight="600" fill="currentColor" fillOpacity="0.75">D_KL</text>
        </svg>
      )

    // 0.3 Gradient Descent (Figure 1 inspired contour + red trajectory)
    case '0.3':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <g fill="none" stroke="#4c6ef5" strokeOpacity="0.45">
            <ellipse cx="112" cy="64" rx="84" ry="44" transform="rotate(-18 112 64)" fill="rgba(76,110,245,0.05)" />
            <ellipse cx="112" cy="64" rx="64" ry="33" transform="rotate(-18 112 64)" fill="rgba(76,110,245,0.08)" />
            <ellipse cx="112" cy="64" rx="44" ry="22" transform="rotate(-18 112 64)" fill="rgba(76,110,245,0.12)" />
            <ellipse cx="112" cy="64" rx="24" ry="12" transform="rotate(-18 112 64)" fill="rgba(76,110,245,0.18)" />
          </g>
          {/* Zigzag GD path */}
          <polyline
            points="38,34 62,56 76,46 92,62 102,58 112,64"
            fill="none"
            stroke="#d94848"
            strokeWidth="2.2"
          />
          {/* Smooth Adam path */}
          <path d="M 38 34 Q 72 44 112 64" fill="none" stroke="#19946b" strokeWidth="2" strokeDasharray="4 2" />
          <circle cx="38" cy="34" r="4" fill="#d94848" />
          <circle cx="112" cy="64" r="3.5" fill="#19946b" />
        </svg>
      )

    // 1.1 Linear Regression (Figure 1 inspired scatter + residuals + red line)
    case '1.1':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <line x1="24" y1="106" x2="200" y2="106" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.2" />
          <line x1="24" y1="16" x2="24" y2="106" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.2" />
          {/* Residuals */}
          {[
            [42, 84, 92],
            [68, 86, 80],
            [92, 64, 70],
            [118, 66, 58],
            [144, 40, 46],
            [172, 42, 34],
            [188, 22, 26],
          ].map(([x, y, yhat], i) => (
            <g key={i}>
              <line x1={x} y1={y} x2={x} y2={yhat} stroke="#d94848" strokeOpacity="0.55" strokeWidth="1.4" strokeDasharray="2 2" />
              <circle cx={x} cy={y} r="3.6" fill="#2b4c8c" />
            </g>
          ))}
          <line x1="30" y1="98" x2="196" y2="23" stroke="#d94848" strokeWidth="2.3" />
        </svg>
      )

    // 1.2 Logistic Regression (Figure 1 inspired Sigmoid curve)
    case '1.2':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <line x1="20" y1="102" x2="202" y2="102" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
          <line x1="110" y1="14" x2="110" y2="106" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.2" />
          <line x1="20" y1="60" x2="202" y2="60" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="3 3" />
          <path d="M 24 100 C 80 100 94 94 110 60 C 126 26 140 20 198 20" fill="none" stroke="#2b4c8c" strokeWidth="2.5" />
          {[32, 48, 66, 84, 96].map((x, i) => (
            <circle key={`n-${i}`} cx={x} cy={100} r="3.2" fill="#d94848" />
          ))}
          {[126, 144, 160, 178, 192].map((x, i) => (
            <circle key={`p-${i}`} cx={x} cy={20} r="3.2" fill="#2b4c8c" />
          ))}
          <circle cx="110" cy="60" r="3.8" fill="#d97706" />
        </svg>
      )

    // 1.3 Perceptron (Figure 1 inspired half-planes + circled misclassified)
    case '1.3':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <polygon points="20,14 196,14 20,108" fill="rgba(217,72,72,0.14)" />
          <polygon points="196,14 196,108 20,108" fill="rgba(43,76,140,0.14)" />
          <line x1="20" y1="108" x2="196" y2="14" stroke="#1e293b" strokeWidth="2" />
          {/* Red points */}
          {[
            [48, 32],
            [72, 46],
            [92, 28],
            [62, 66],
            [110, 48],
          ].map(([x, y], i) => (
            <circle key={`r-${i}`} cx={x} cy={y} r="3.6" fill="#d94848" />
          ))}
          {/* Highlighted misclassified point */}
          <circle cx="106" cy="72" r="7.5" fill="none" stroke="#d94848" strokeWidth="1.6" strokeDasharray="2.5 2" />
          <circle cx="106" cy="72" r="3.6" fill="#d94848" />
          {/* Blue triangles */}
          {[
            [138, 86],
            [164, 64],
            [176, 92],
            [118, 94],
            [154, 96],
          ].map(([x, y], i) => (
            <polygon key={`b-${i}`} points={`${x},${y - 4} ${x - 4},${y + 3.5} ${x + 4},${y + 3.5}`} fill="#2b4c8c" />
          ))}
        </svg>
      )

    // 1.4 Naive Bayes (Figure 1 inspired DAG + class node)
    case '1.4':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <defs>
            <marker id="nb-arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#475569" />
            </marker>
          </defs>
          <line x1="102" y1="42" x2="54" y2="80" stroke="#475569" strokeWidth="1.8" markerEnd="url(#nb-arr)" />
          <line x1="110" y1="44" x2="110" y2="78" stroke="#475569" strokeWidth="1.8" markerEnd="url(#nb-arr)" />
          <line x1="118" y1="42" x2="166" y2="80" stroke="#475569" strokeWidth="1.8" markerEnd="url(#nb-arr)" />
          {/* Split red/blue Class C node */}
          <path d="M 110 14 A 15 15 0 0 0 110 44 Z" fill="#d94848" />
          <path d="M 110 14 A 15 15 0 0 1 110 44 Z" fill="#2b4c8c" />
          <circle cx="110" cy="29" r="15" fill="none" stroke="#1e293b" strokeWidth="1.4" />
          <text x="110" y="33" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">c</text>
          {/* Feature nodes */}
          <circle cx="48" cy="94" r="13" fill="#19946b" stroke="#0f5132" strokeWidth="1.4" />
          <text x="48" y="98" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">x₁</text>
          <circle cx="110" cy="94" r="13" fill="#7c3aed" stroke="#4c1d95" strokeWidth="1.4" />
          <text x="110" y="98" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">x₂</text>
          <circle cx="172" cy="94" r="13" fill="#d97706" stroke="#92400e" strokeWidth="1.4" />
          <text x="172" y="98" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">xₙ</text>
        </svg>
      )

    // 1.5 KNN (Figure 1 inspired non-linear region + neighbor circle)
    case '1.5':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <path d="M 48 92 C 36 42 84 22 128 42 C 154 54 146 80 120 76" fill="none" stroke="rgba(43,76,140,0.18)" strokeWidth="26" strokeLinecap="round" />
          <path d="M 108 98 C 142 98 182 88 184 56" fill="none" stroke="rgba(217,119,6,0.18)" strokeWidth="24" strokeLinecap="round" />
          {[
            [56, 76],
            [68, 48],
            [92, 38],
            [116, 46],
            [86, 66],
          ].map(([x, y], i) => (
            <circle key={`k1-${i}`} cx={x} cy={y} r="3.6" fill="#2b4c8c" />
          ))}
          {[
            [126, 94],
            [150, 88],
            [172, 74],
            [162, 58],
            [138, 72],
          ].map(([x, y], i) => (
            <circle key={`k2-${i}`} cx={x} cy={y} r="3.6" fill="#d97706" />
          ))}
          {/* Query point + K=3 circle */}
          <circle cx="108" cy="64" r="24" fill="rgba(124,58,237,0.09)" stroke="#7c3aed" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="108" cy="64" r="4.2" fill="#7c3aed" stroke="#fff" strokeWidth="1.4" />
        </svg>
      )

    // 1.6 SVM (Figure 1 inspired RBF curve + margin + support vectors)
    case '1.6':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <path d="M 16 14 L 116 14 C 130 58 106 86 154 110 L 16 110 Z" fill="rgba(217,72,72,0.14)" />
          <path d="M 116 14 L 204 14 L 204 110 L 154 110 C 106 86 130 58 116 14 Z" fill="rgba(43,76,140,0.14)" />
          <path d="M 116 14 C 130 58 106 86 154 110" fill="none" stroke="#1e293b" strokeWidth="2.2" />
          <path d="M 100 14 C 114 58 90 86 138 110" fill="none" stroke="#d94848" strokeWidth="1.3" strokeDasharray="4 3" />
          <path d="M 132 14 C 146 58 122 86 170 110" fill="none" stroke="#2b4c8c" strokeWidth="1.3" strokeDasharray="4 3" />
          {/* Support vectors with double ring */}
          <circle cx="106" cy="48" r="6.5" fill="none" stroke="#d94848" strokeWidth="1.6" />
          <circle cx="106" cy="48" r="3.4" fill="#d94848" />
          <circle cx="138" cy="70" r="6.5" fill="none" stroke="#2b4c8c" strokeWidth="1.6" />
          <polygon points="138,66 134,73 142,73" fill="#2b4c8c" />
          {/* Other points */}
          <circle cx="52" cy="40" r="3.4" fill="#d94848" />
          <circle cx="70" cy="84" r="3.4" fill="#d94848" />
          <polygon points="174,40 170,47 178,47" fill="#2b4c8c" />
          <polygon points="184,84 180,91 188,91" fill="#2b4c8c" />
        </svg>
      )

    // 2.1 Decision Tree (Axis-aligned cuts + mini tree)
    case '2.1':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {/* Left 2D axis-aligned splits */}
          <rect x="14" y="16" width="88" height="92" rx="4" fill="rgba(25,148,107,0.06)" stroke="currentColor" strokeOpacity="0.28" />
          <rect x="14" y="16" width="46" height="92" fill="rgba(217,72,72,0.14)" />
          <rect x="60" y="16" width="42" height="44" fill="rgba(43,76,140,0.16)" />
          <rect x="60" y="60" width="42" height="48" fill="rgba(25,148,107,0.18)" />
          <line x1="60" y1="16" x2="60" y2="108" stroke="#1e293b" strokeWidth="1.8" />
          <line x1="60" y1="60" x2="102" y2="60" stroke="#1e293b" strokeWidth="1.6" strokeDasharray="3 2" />
          {[[30, 38], [44, 72], [28, 86]].map(([x, y], i) => <circle key={`r${i}`} cx={x} cy={y} r="3" fill="#d94848" />)}
          {[[76, 32], [88, 46]].map(([x, y], i) => <circle key={`b${i}`} cx={x} cy={y} r="3" fill="#2b4c8c" />)}
          {[[76, 82], [90, 92]].map(([x, y], i) => <circle key={`g${i}`} cx={x} cy={y} r="3" fill="#19946b" />)}
          {/* Right tree */}
          <line x1="160" y1="28" x2="132" y2="62" stroke="#19946b" strokeWidth="1.6" />
          <line x1="160" y1="28" x2="188" y2="62" stroke="#19946b" strokeWidth="1.6" />
          <line x1="188" y1="62" x2="170" y2="96" stroke="#19946b" strokeWidth="1.5" />
          <line x1="188" y1="62" x2="204" y2="96" stroke="#19946b" strokeWidth="1.5" />
          <rect x="142" y="18" width="36" height="18" rx="4" fill="#19946b" />
          <text x="160" y="30" textAnchor="middle" fontSize="8.5" fill="#fff" fontWeight="700">x₁&lt;t</text>
          <circle cx="132" cy="64" r="9" fill="#d94848" />
          <rect x="172" y="54" width="32" height="17" rx="4" fill="#19946b" fillOpacity="0.85" />
          <text x="188" y="66" textAnchor="middle" fontSize="8" fill="#fff" fontWeight="700">x₂&lt;s</text>
          <circle cx="170" cy="96" r="8" fill="#2b4c8c" />
          <circle cx="204" cy="96" r="8" fill="#19946b" />
        </svg>
      )

    // 2.2 Random Forest (3 bootstrap mini trees -> majority vote)
    case '2.2':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {[36, 110, 184].map((cx, idx) => (
            <g key={idx}>
              <line x1={cx} y1="24" x2={cx - 18} y2="54" stroke="#19946b" strokeWidth="1.5" />
              <line x1={cx} y1="24" x2={cx + 18} y2="54" stroke="#19946b" strokeWidth="1.5" />
              <circle cx={cx} cy="22" r="8" fill="#19946b" />
              <circle cx={cx - 18} cy="56" r="6" fill={idx === 1 ? '#d94848' : '#2b4c8c'} />
              <circle cx={cx + 18} cy="56" r="6" fill={idx === 2 ? '#2b4c8c' : '#d94848'} />
              <line x1={cx} y1="64" x2="110" y2="92" stroke="#64748b" strokeWidth="1.3" strokeDasharray="3 2" />
            </g>
          ))}
          <rect x="66" y="90" width="88" height="22" rx="11" fill="#19946b" />
          <text x="110" y="104" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff">多數決投票 Vote</text>
        </svg>
      )

    // 2.3 AdaBoost (Enlarged misclassified weights + stump cuts)
    case '2.3':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <rect x="20" y="14" width="180" height="96" rx="6" fill="rgba(25,148,107,0.06)" stroke="currentColor" strokeOpacity="0.22" />
          <line x1="94" y1="14" x2="94" y2="110" stroke="#19946b" strokeWidth="2" />
          <line x1="20" y1="68" x2="200" y2="68" stroke="#d97706" strokeWidth="1.8" strokeDasharray="4 3" />
          <circle cx="52" cy="40" r="3.5" fill="#d94848" />
          <circle cx="68" cy="88" r="3.5" fill="#d94848" />
          <circle cx="118" cy="44" r="9.5" fill="#d94848" fillOpacity="0.25" stroke="#d94848" strokeWidth="1.8" />
          <circle cx="118" cy="44" r="5.2" fill="#d94848" />
          <circle cx="152" cy="84" r="3.5" fill="#2b4c8c" />
          <circle cx="174" cy="48" r="3.5" fill="#2b4c8c" />
          <circle cx="72" cy="52" r="8.5" fill="#2b4c8c" fillOpacity="0.24" stroke="#2b4c8c" strokeWidth="1.6" />
          <circle cx="72" cy="52" r="4.6" fill="#2b4c8c" />
          <text x="132" y="34" fontSize="9" fontWeight="700" fill="#d94848">wᵢ↑ 放大</text>
        </svg>
      )

    // 2.4 Gradient Boosting (Stepwise residual fitting curve)
    case '2.4':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <line x1="20" y1="104" x2="200" y2="104" stroke="currentColor" strokeOpacity="0.3" />
          {/* True wave */}
          <path d="M 24 84 Q 70 20 112 62 T 196 36" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 2" />
          {/* Boosted step function */}
          <polyline
            points="24,84 52,84 52,48 84,48 84,38 106,38 106,66 144,66 144,80 170,80 170,40 196,40"
            fill="none"
            stroke="#19946b"
            strokeWidth="2.4"
          />
          {[[34, 78], [64, 44], [94, 42], [122, 68], [156, 76], [184, 38]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.2" fill="#2b4c8c" />
          ))}
        </svg>
      )

    // 2.5 XGBoost (Pruned regularized curve vs unpruned jagged)
    case '2.5':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <line x1="20" y1="104" x2="200" y2="104" stroke="currentColor" strokeOpacity="0.3" />
          {/* Overfitted jagged */}
          <polyline points="24,88 46,56 60,92 84,36 108,76 130,24 152,62 178,42 196,74" fill="none" stroke="#d94848" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="3 2" />
          {/* XGBoost regularized smooth steps */}
          <polyline points="24,80 68,80 68,54 140,54 140,46 196,46" fill="none" stroke="#19946b" strokeWidth="2.6" />
          <text x="136" y="26" fontSize="9.5" fontWeight="700" fill="#19946b">γ, λ 剪枝正規化</text>
        </svg>
      )

    // 3.1 K-Means & K-Means++ (Voronoi + centroids)
    case '3.1':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <line x1="108" y1="14" x2="108" y2="110" stroke="currentColor" strokeOpacity="0.32" strokeDasharray="4 3" />
          <line x1="108" y1="62" x2="200" y2="86" stroke="currentColor" strokeOpacity="0.32" strokeDasharray="4 3" />
          {[[44, 40], [64, 52], [52, 74], [76, 36]].map(([x, y], i) => <circle key={`a${i}`} cx={x} cy={y} r="3.4" fill="#0284c7" />)}
          {[[148, 36], [166, 48], [154, 26], [178, 34]].map(([x, y], i) => <circle key={`b${i}`} cx={x} cy={y} r="3.4" fill="#d97706" />)}
          {[[142, 92], [166, 98], [154, 80], [176, 86]].map(([x, y], i) => <circle key={`c${i}`} cx={x} cy={y} r="3.4" fill="#19946b" />)}
          {/* Centroid crosses */}
          {[[59, 51, '#0284c7'], [161, 36, '#d97706'], [160, 89, '#19946b']].map(([x, y, col], i) => (
            <g key={i}>
              <circle cx={Number(x)} cy={Number(y)} r="6" fill="#fff" stroke={String(col)} strokeWidth="2" />
              <circle cx={Number(x)} cy={Number(y)} r="2" fill={String(col)} />
            </g>
          ))}
        </svg>
      )

    // 3.2 Hierarchical Clustering (Dendrogram with cut line)
    case '3.2':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {/* Dendrogram branches */}
          <polyline points="34,104 34,76 68,76 68,104" fill="none" stroke="#0284c7" strokeWidth="2" />
          <polyline points="51,76 51,50 102,50 102,104" fill="none" stroke="#0284c7" strokeWidth="2" />
          <polyline points="146,104 146,70 184,70 184,104" fill="none" stroke="#d97706" strokeWidth="2" />
          <polyline points="76,50 76,22 165,22 165,70" fill="none" stroke="#64748b" strokeWidth="2" />
          {/* Horizontal cut line */}
          <line x1="18" y1="38" x2="202" y2="38" stroke="#d94848" strokeWidth="1.8" strokeDasharray="5 3" />
          <text x="198" y="34" textAnchor="end" fontSize="9" fontWeight="700" fill="#d94848">切割高度 h</text>
        </svg>
      )

    // 3.3 DBSCAN (Non-convex moons + epsilon circle + noise cross)
    case '3.3':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <circle cx="84" cy="40" r="20" fill="rgba(2,132,199,0.12)" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="3 2" />
          {[[48, 72], [58, 52], [72, 42], [84, 40], [100, 44], [114, 56]].map(([x, y], i) => (
            <circle key={`m1-${i}`} cx={x} cy={y} r="3.6" fill="#0284c7" />
          ))}
          {[[102, 78], [118, 88], [136, 92], [154, 86], [168, 72], [176, 54]].map(([x, y], i) => (
            <circle key={`m2-${i}`} cx={x} cy={y} r="3.6" fill="#19946b" />
          ))}
          {/* Noise X */}
          <path d="M 186 24 L 194 32 M 194 24 L 186 32" stroke="#64748b" strokeWidth="2.2" />
          <text x="180" y="20" fontSize="8.5" fill="#64748b" fontWeight="600">Noise</text>
        </svg>
      )

    // 3.4 GMM / EM (Tilted covariance ellipses + soft pie point)
    case '3.4':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <ellipse cx="78" cy="54" rx="46" ry="20" transform="rotate(-24 78 54)" fill="rgba(2,132,199,0.14)" stroke="#0284c7" strokeWidth="1.8" />
          <ellipse cx="144" cy="70" rx="44" ry="22" transform="rotate(20 144 70)" fill="rgba(217,119,6,0.14)" stroke="#d97706" strokeWidth="1.8" />
          {/* Overlap soft-assignment pie point */}
          <path d="M 110 56 A 6 6 0 0 0 110 68 Z" fill="#0284c7" />
          <path d="M 110 56 A 6 6 0 0 1 110 68 Z" fill="#d97706" />
          <circle cx="110" cy="62" r="6" fill="none" stroke="#0f172a" strokeWidth="1.2" />
          {[[60, 62], [86, 48], [72, 54]].map(([x, y], i) => <circle key={`g1-${i}`} cx={x} cy={y} r="3.2" fill="#0284c7" />)}
          {[[136, 66], [158, 76], [148, 72]].map(([x, y], i) => <circle key={`g2-${i}`} cx={x} cy={y} r="3.2" fill="#d97706" />)}
        </svg>
      )

    // 4.1 PCA (Figure 1 inspired scatter + PC1 / PC2 orthogonal eigenvectors)
    case '4.1':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <defs>
            <marker id="pca-a1" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#d94848" />
            </marker>
            <marker id="pca-a2" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#19946b" />
            </marker>
          </defs>
          <line x1="30" y1="96" x2="190" y2="28" stroke="#d97706" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 3" />
          {[[56, 86], [74, 72], [88, 78], [102, 58], [116, 66], [134, 46], [150, 52], [168, 36]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.4" fill="#2b4c8c" />
          ))}
          <line x1="110" y1="62" x2="176" y2="34" stroke="#d94848" strokeWidth="2.4" markerEnd="url(#pca-a1)" />
          <line x1="110" y1="62" x2="96" y2="32" stroke="#19946b" strokeWidth="2" markerEnd="url(#pca-a2)" />
          <text x="174" y="28" fontSize="9.5" fontWeight="700" fill="#d94848">PC1</text>
          <text x="74" y="28" fontSize="9.5" fontWeight="700" fill="#19946b">PC2</text>
        </svg>
      )

    // 4.2 t-SNE (4 separated manifold islands)
    case '4.2':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {[
            { cx: 56, cy: 40, col: '#3b5bdb' },
            { cx: 162, cy: 38, col: '#d94848' },
            { cx: 64, cy: 88, col: '#19946b' },
            { cx: 158, cy: 86, col: '#d97706' },
          ].map((g, gi) => (
            <g key={gi}>
              <circle cx={g.cx} cy={g.cy} r="20" fill={g.col} fillOpacity="0.12" />
              {[[-7, -5], [6, -6], [-4, 7], [8, 5], [0, 0]].map(([dx, dy], pi) => (
                <circle key={pi} cx={g.cx + dx} cy={g.cy + dy} r="3.1" fill={g.col} />
              ))}
            </g>
          ))}
        </svg>
      )

    // 4.3 Isolation Forest (Random axis cuts isolating outlier in 2 cuts)
    case '4.3':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <rect x="22" y="14" width="176" height="96" rx="4" fill="rgba(217,119,6,0.05)" stroke="currentColor" strokeOpacity="0.28" />
          {/* Cut 1 isolates right outlier quickly! */}
          <line x1="146" y1="14" x2="146" y2="110" stroke="#d94848" strokeWidth="2" />
          <line x1="22" y1="54" x2="146" y2="54" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="78" y1="54" x2="78" y2="110" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="22" y1="80" x2="78" y2="80" stroke="#64748b" strokeWidth="1.1" strokeDasharray="2 2" />
          {[[56, 68], [66, 74], [48, 76], [62, 62], [72, 66], [52, 86], [68, 86]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.2" fill="#2b4c8c" />
          ))}
          {/* Isolated outlier */}
          <circle cx="174" cy="38" r="10" fill="rgba(217,72,72,0.16)" stroke="#d94848" strokeWidth="1.6" />
          <circle cx="174" cy="38" r="4.2" fill="#d94848" />
          <text x="174" y="60" textAnchor="middle" fontSize="9" fontWeight="700" fill="#d94848">h = 1 (異常)</text>
        </svg>
      )

    // 5.1 ANN / MLP (Figure 3 inspired Feedforward MLP)
    case '5.1':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {[32, 62, 92].map((y1, i) =>
            [24, 49, 75, 100].map((y2, j) => (
              <line key={`a${i}-${j}`} x1="42" y1={y1} x2="96" y2={y2} stroke={(i + j) % 2 === 0 ? '#19946b' : '#d94848'} strokeOpacity="0.45" strokeWidth="1.4" />
            )),
          )}
          {[24, 49, 75, 100].map((y1, i) =>
            [36, 62, 88].map((y2, j) => (
              <line key={`b${i}-${j}`} x1="96" y1={y1} x2="146" y2={y2} stroke="#7c3aed" strokeOpacity="0.38" strokeWidth="1.3" />
            )),
          )}
          {[36, 62, 88].map((y1, i) => (
            <line key={`c${i}`} x1="146" y1={y1} x2="188" y2="62" stroke="#3b5bdb" strokeOpacity="0.65" strokeWidth="1.8" />
          ))}
          {[32, 62, 92].map((y, i) => <circle key={`in${i}`} cx="42" cy={y} r="6.5" fill="#3b5bdb" />)}
          {[24, 49, 75, 100].map((y, i) => <circle key={`h1${i}`} cx="96" cy={y} r="6" fill="#7c3aed" />)}
          {[36, 62, 88].map((y, i) => <circle key={`h2${i}`} cx="146" cy={y} r="6" fill="#a855f7" />)}
          <circle cx="188" cy="62" r="7.5" fill="#19946b" />
        </svg>
      )

    // 5.2 Activation Functions (ReLU vs Sigmoid curves)
    case '5.2':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <line x1="22" y1="88" x2="200" y2="88" stroke="currentColor" strokeOpacity="0.3" />
          <line x1="110" y1="14" x2="110" y2="108" stroke="currentColor" strokeOpacity="0.3" />
          {/* ReLU */}
          <polyline points="26,88 110,88 188,20" fill="none" stroke="#7c3aed" strokeWidth="2.4" />
          {/* Sigmoid */}
          <path d="M 26 86 C 82 86 96 76 110 56 C 124 36 138 26 194 26" fill="none" stroke="#d94848" strokeWidth="2" strokeDasharray="4 2" />
          <text x="166" y="20" fontSize="9.5" fontWeight="700" fill="#7c3aed">ReLU</text>
          <text x="164" y="42" fontSize="9.5" fontWeight="700" fill="#d94848">Sigmoid</text>
        </svg>
      )

    // 5.3 Backpropagation (Forward green + Backward red chain rule)
    case '5.3':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <line x1="48" y1="54" x2="94" y2="54" stroke="#19946b" strokeWidth="2.2" />
          <line x1="126" y1="54" x2="172" y2="54" stroke="#19946b" strokeWidth="2.2" />
          <path d="M 172 78 C 148 94 134 94 126 78" fill="none" stroke="#d94848" strokeWidth="2" strokeDasharray="3 2" />
          <path d="M 94 78 C 72 94 58 94 48 78" fill="none" stroke="#d94848" strokeWidth="2" strokeDasharray="3 2" />
          <rect x="20" y="40" width="28" height="28" rx="6" fill="#3b5bdb" />
          <text x="34" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">×</text>
          <rect x="94" y="40" width="32" height="28" rx="6" fill="#7c3aed" />
          <text x="110" y="58" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">σ(z)</text>
          <rect x="172" y="40" width="28" height="28" rx="6" fill="#d94848" />
          <text x="186" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">L</text>
          <text x="110" y="106" textAnchor="middle" fontSize="9" fontWeight="700" fill="#d94848">← ∂L/∂w 鏈鎖律反傳</text>
        </svg>
      )

    // 5.4 Normalization & Residual Skip Connection
    case '5.4':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <line x1="26" y1="62" x2="194" y2="62" stroke="#64748b" strokeWidth="2" />
          {/* Residual skip arc */}
          <path d="M 46 62 C 46 22 156 22 156 52" fill="none" stroke="#19946b" strokeWidth="2.5" />
          <rect x="64" y="46" width="66" height="32" rx="6" fill="rgba(124,58,237,0.16)" stroke="#7c3aed" strokeWidth="1.6" />
          <text x="97" y="66" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7c3aed">F(x) + LN</text>
          <circle cx="156" cy="62" r="10" fill="#19946b" />
          <text x="156" y="66" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">+</text>
          <text x="102" y="22" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#19946b">Skip Highway (+x)</text>
        </svg>
      )

    // 6.1 CNN (Figure 3 inspired 5x5 input -> 3x3 filter -> 3x3 feature map)
    case '6.1':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {/* 5x5 input mini grid */}
          {Array.from({ length: 25 }, (_, i) => {
            const r = Math.floor(i / 5)
            const c = i % 5
            const lit = c === 2 || (r === 1 && c === 1) || r === 4
            return (
              <rect
                key={i}
                x={14 + c * 11}
                y={34 + r * 11}
                width="10"
                height="10"
                rx="1.5"
                fill={lit ? '#6384ff' : 'rgba(148,163,184,0.2)'}
              />
            )
          })}
          {/* Receptive field box */}
          <rect x="13" y="33" width="34" height="34" fill="none" stroke="#0f172a" strokeWidth="1.6" />
          {/* 3x3 filter */}
          {Array.from({ length: 9 }, (_, i) => {
            const r = Math.floor(i / 3)
            const c = i % 3
            return (
              <rect
                key={`k${i}`}
                x={92 + c * 12}
                y={45 + r * 12}
                width="11"
                height="11"
                rx="1.5"
                fill={c === 0 ? 'rgba(25,148,107,0.35)' : c === 2 ? 'rgba(217,72,72,0.35)' : 'rgba(148,163,184,0.2)'}
                stroke="currentColor"
                strokeOpacity="0.25"
              />
            )
          })}
          <text x="110" y="38" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--text-secondary)">3×3 Filter</text>
          {/* 3x3 feature map */}
          {Array.from({ length: 9 }, (_, i) => {
            const r = Math.floor(i / 3)
            const c = i % 3
            return (
              <rect
                key={`o${i}`}
                x={156 + c * 14}
                y={42 + r * 14}
                width="12"
                height="12"
                rx="2"
                fill={c === 1 ? '#c026d3' : 'rgba(192,38,211,0.18)'}
              />
            )
          })}
          <text x="176" y="34" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#c026d3">Feature Map</text>
        </svg>
      )

    // 6.2 RNN (Figure 3 inspired unrolled tanh cells)
    case '6.2':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {[46, 110, 174].map((cx, i) => (
            <g key={i}>
              {i < 2 && <line x1={cx + 20} y1="58" x2={cx + 44} y2="58" stroke="#c026d3" strokeWidth="1.8" />}
              <line x1={cx} y1="90" x2={cx} y2="72" stroke="#3b5bdb" strokeWidth="1.6" />
              <line x1={cx} y1="44" x2={cx} y2="28" stroke="#19946b" strokeWidth="1.6" />
              <rect x={cx - 20} y="44" width="40" height="28" rx="6" fill="var(--bg-surface)" stroke="#c026d3" strokeWidth="1.6" />
              <text x={cx} y="62" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-primary)">tanh</text>
              <rect x={cx - 14} y="90" width="28" height="16" rx="4" fill="rgba(59,91,219,0.18)" stroke="#3b5bdb" />
              <text x={cx} y="101" textAnchor="middle" fontSize="9" fontWeight="700" fill="#3b5bdb">x{i + 1}</text>
              <text x={cx} y="22" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#19946b">h{i + 1}</text>
            </g>
          ))}
        </svg>
      )

    // 6.3 LSTM (Figure 3 inspired Cell State highway + 3 gates)
    case '6.3':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {/* Top Cell state highway */}
          <line x1="22" y1="30" x2="198" y2="30" stroke="#19946b" strokeWidth="2.8" />
          <circle cx="74" cy="30" r="8" fill="#fff" stroke="#d94848" strokeWidth="1.8" />
          <text x="74" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#d94848">×</text>
          <circle cx="132" cy="30" r="8" fill="#fff" stroke="#19946b" strokeWidth="1.8" />
          <text x="132" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#19946b">+</text>
          {/* Gates */}
          <rect x="54" y="64" width="40" height="22" rx="5" fill="rgba(217,72,72,0.15)" stroke="#d94848" />
          <text x="74" y="78" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#d94848">Forget</text>
          <line x1="74" y1="64" x2="74" y2="38" stroke="#d94848" strokeWidth="1.5" />
          <rect x="112" y="64" width="40" height="22" rx="5" fill="rgba(59,91,219,0.15)" stroke="#3b5bdb" />
          <text x="132" y="78" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#3b5bdb">Input</text>
          <line x1="132" y1="64" x2="132" y2="38" stroke="#3b5bdb" strokeWidth="1.5" />
          <rect x="166" y="64" width="38" height="22" rx="5" fill="rgba(192,38,211,0.15)" stroke="#c026d3" />
          <text x="185" y="78" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#c026d3">Out</text>
          <text x="34" y="21" fontSize="8.5" fontWeight="700" fill="#19946b">C=0.96</text>
        </svg>
      )

    // 6.4 GRU (Figure 3 inspired Update / Reset interpolation)
    case '6.4':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <line x1="22" y1="36" x2="196" y2="36" stroke="#c026d3" strokeWidth="2.4" />
          <rect x="74" y="24" width="42" height="24" rx="5" fill="rgba(217,119,6,0.18)" stroke="#d97706" />
          <text x="95" y="39" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#d97706">×(1-z)</text>
          <rect x="74" y="72" width="42" height="24" rx="5" fill="rgba(25,148,107,0.18)" stroke="#19946b" />
          <text x="95" y="87" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#19946b">×z</text>
          <circle cx="154" cy="36" r="9" fill="#19946b" />
          <text x="154" y="40" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">+</text>
          <polyline points="116,84 154,84 154,45" fill="none" stroke="#19946b" strokeWidth="1.8" />
          <text x="32" y="26" fontSize="8.5" fontWeight="700" fill="var(--text-secondary)">h_t-1</text>
          <text x="186" y="26" fontSize="8.5" fontWeight="700" fill="#c026d3">h_t</text>
        </svg>
      )

    // 6.5 Autoencoder / VAE (Figure 3 inspired hourglass Encoder -> 2D Latent -> Decoder)
    case '6.5':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <polygon points="36,24 88,44 88,80 36,100" fill="rgba(59,91,219,0.18)" stroke="#3b5bdb" strokeWidth="1.6" />
          <polygon points="132,44 184,24 184,100 132,80" fill="rgba(192,38,211,0.18)" stroke="#c026d3" strokeWidth="1.6" />
          <circle cx="110" cy="52" r="7" fill="#19946b" />
          <circle cx="110" cy="72" r="7" fill="#d97706" />
          <text x="110" y="96" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--text-secondary)">2D Latent z</text>
          <text x="62" y="65" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#3b5bdb">Enc</text>
          <text x="158" y="65" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#c026d3">Dec</text>
        </svg>
      )

    // 6.6 GAN (Figure 3 inspired Noise -> G -> D(fake) + gradient back)
    case '6.6':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <rect x="16" y="54" width="22" height="22" rx="4" fill="rgba(148,163,184,0.22)" stroke="#64748b" />
          <text x="27" y="68" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-primary)">z</text>
          <rect x="52" y="50" width="48" height="30" rx="6" fill="rgba(25,148,107,0.18)" stroke="#19946b" strokeWidth="1.6" />
          <text x="76" y="69" textAnchor="middle" fontSize="9" fontWeight="700" fill="#19946b">Gen G</text>
          <rect x="122" y="34" width="54" height="32" rx="6" fill="rgba(59,91,219,0.18)" stroke="#3b5bdb" strokeWidth="1.6" />
          <text x="149" y="53" textAnchor="middle" fontSize="9" fontWeight="700" fill="#3b5bdb">Disc D</text>
          <circle cx="196" cy="50" r="11" fill="rgba(217,119,6,0.22)" stroke="#d97706" strokeWidth="1.6" />
          <text x="196" y="53" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#d97706">0.5</text>
          <line x1="38" y1="65" x2="52" y2="65" stroke="#64748b" strokeWidth="1.6" />
          <line x1="100" y1="65" x2="122" y2="54" stroke="#19946b" strokeWidth="1.6" />
          <polyline points="149,66 149,96 76,96 76,80" fill="none" stroke="#d94848" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="114" y="108" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#d94848">← gradient</text>
        </svg>
      )

    // 6.7 Diffusion (Clean spiral <-> Gaussian noise cloud)
    case '6.7':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {/* Left structured ring */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (2 * Math.PI * i) / 8
            return <circle key={`l${i}`} cx={52 + Math.cos(a) * 20} cy={62 + Math.sin(a) * 20} r="3.4" fill="#c026d3" />
          })}
          {/* Arrow between x0 and xT */}
          <line x1="86" y1="54" x2="130" y2="54" stroke="#d94848" strokeWidth="1.8" strokeDasharray="3 2" />
          <line x1="130" y1="70" x2="86" y2="70" stroke="#19946b" strokeWidth="2.2" />
          <text x="108" y="48" textAnchor="middle" fontSize="8" fill="#d94848" fontWeight="600">+ε 加噪</text>
          <text x="108" y="84" textAnchor="middle" fontSize="8" fill="#19946b" fontWeight="700">← 去噪</text>
          {/* Right Gaussian noise cloud */}
          {[[154, 38], [176, 48], [148, 66], [188, 62], [164, 84], [182, 86], [166, 56], [194, 42]].map(([x, y], i) => (
            <circle key={`r${i}`} cx={x} cy={y} r="3" fill="#64748b" fillOpacity="0.7" />
          ))}
        </svg>
      )

    // 7.1 BPE Tokenization (Colored subword chips merging)
    case '7.1':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {/* Top chars */}
          {['l', 'o', 'w', 'e', 's', 't'].map((ch, i) => (
            <g key={i}>
              <rect x={22 + i * 29} y="18" width="24" height="22" rx="4" fill="var(--bg-surface)" stroke="#0f766e" strokeOpacity="0.45" />
              <text x={34 + i * 29} y="33" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-primary)" className="mono">{ch}</text>
            </g>
          ))}
          <text x="110" y="60" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f766e">↓ 最高頻子詞合併 BPE</text>
          {/* Merged subword tokens */}
          <rect x="28" y="72" width="76" height="28" rx="6" fill="rgba(15,118,110,0.2)" stroke="#0f766e" strokeWidth="1.6" />
          <text x="66" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f766e" className="mono">low [41]</text>
          <rect x="114" y="72" width="76" height="28" rx="6" fill="rgba(217,119,6,0.2)" stroke="#d97706" strokeWidth="1.6" />
          <text x="152" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill="#d97706" className="mono">est [19]</text>
        </svg>
      )

    // 7.2 Static vs Contextual Embeddings (Figure 2 inspired split)
    case '7.2':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <line x1="110" y1="10" x2="110" y2="114" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 3" />
          <text x="55" y="18" textAnchor="middle" fontSize="9" fontWeight="700" fill="var(--text-secondary)">Static (zA = zB)</text>
          <text x="165" y="18" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f766e">Contextual (zA ≠ zB)</text>
          {/* Left static lookup */}
          <rect x="16" y="28" width="78" height="34" rx="5" fill="rgba(100,116,139,0.12)" stroke="#64748b" />
          <text x="55" y="48" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--text-primary)">Lookup Table</text>
          <circle cx="55" cy="84" r="11" fill="rgba(217,119,6,0.25)" stroke="#d97706" />
          <text x="55" y="87" textAnchor="middle" fontSize="8" fontWeight="700" fill="#d97706">avg</text>
          <text x="55" y="110" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#d94848">Same vector</text>
          {/* Right contextual attention */}
          <rect x="124" y="28" width="80" height="36" rx="5" fill="rgba(15,118,110,0.12)" stroke="#0f766e" strokeDasharray="3 2" />
          <path d="M 136 52 Q 164 34 192 52" fill="none" stroke="#0f766e" strokeWidth="1.6" />
          <path d="M 136 52 Q 150 40 164 52" fill="none" stroke="#d97706" strokeWidth="1.4" />
          <circle cx="164" cy="84" r="11" fill="rgba(25,148,107,0.22)" stroke="#19946b" />
          <text x="164" y="87" textAnchor="middle" fontSize="8" fontWeight="700" fill="#19946b">avg</text>
          <text x="164" y="110" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#19946b">Can differ ✓</text>
        </svg>
      )

    // 7.3 Positional Encoding & RoPE (Rotating 2D vector circle)
    case '7.3':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <circle cx="110" cy="64" r="40" fill="none" stroke="#0f766e" strokeOpacity="0.3" strokeDasharray="3 3" />
          <line x1="110" y1="64" x2="146" y2="48" stroke="#3b5bdb" strokeWidth="2.4" />
          <line x1="110" y1="64" x2="128" y2="28" stroke="#0f766e" strokeWidth="2.4" />
          <path d="M 132 54 A 24 24 0 0 0 121 43" fill="none" stroke="#d97706" strokeWidth="2" />
          <text x="152" y="48" fontSize="9.5" fontWeight="700" fill="#3b5bdb">Rₘq</text>
          <text x="132" y="26" fontSize="9.5" fontWeight="700" fill="#0f766e">Rₙk</text>
          <text x="38" y="68" fontSize="9" fontWeight="700" fill="#d97706">(n-m)θ</text>
        </svg>
      )

    // 7.4 Self-Attention & Multi-Head (Token arcs + weight matrix)
    case '7.4':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {['You', 'learn', 'fast'].map((w, i) => (
            <g key={w}>
              <rect x={22 + i * 64} y="20" width="48" height="22" rx="6" fill={['rgba(59,91,219,0.16)', 'rgba(15,118,110,0.18)', 'rgba(217,119,6,0.18)'][i]} stroke={['#3b5bdb', '#0f766e', '#d97706'][i]} />
              <text x={46 + i * 64} y="34" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--text-primary)">{w}</text>
            </g>
          ))}
          <path d="M 46 42 Q 110 92 174 42" fill="none" stroke="#0f766e" strokeWidth="2.6" />
          <path d="M 46 42 Q 78 72 110 42" fill="none" stroke="#3b5bdb" strokeWidth="1.8" />
          <path d="M 110 42 Q 142 78 174 42" fill="none" stroke="#d97706" strokeWidth="2.2" />
          <text x="110" y="106" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f766e">softmax(QKᵀ/√d)V</text>
        </svg>
      )

    // 7.5 Full Transformer Block (Figure 3 inspired vertical stack)
    case '7.5':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <rect x="44" y="14" width="132" height="20" rx="5" fill="rgba(59,91,219,0.15)" stroke="#3b5bdb" />
          <text x="110" y="27" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#3b5bdb">Multi-Head Attention</text>
          <rect x="44" y="42" width="132" height="17" rx="4" fill="rgba(15,118,110,0.15)" stroke="#0f766e" />
          <text x="110" y="54" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f766e">Add + LayerNorm</text>
          <rect x="44" y="67" width="132" height="20" rx="5" fill="rgba(124,58,237,0.15)" stroke="#7c3aed" />
          <text x="110" y="80" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#7c3aed">Shared Feed-Forward</text>
          <rect x="44" y="95" width="132" height="17" rx="4" fill="rgba(15,118,110,0.15)" stroke="#0f766e" />
          <text x="110" y="107" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f766e">Add + LayerNorm</text>
          {/* Residual bypass arcs */}
          <path d="M 44 22 C 22 22 22 50 44 50" fill="none" stroke="#19946b" strokeWidth="1.6" />
          <path d="M 176 76 C 198 76 198 104 176 104" fill="none" stroke="#19946b" strokeWidth="1.6" />
        </svg>
      )

    // 7.6 Decoding & Sampling (Probability bars + Top-P cutoff)
    case '7.6':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {[
            { y: 20, w: 130, col: '#0f766e', lbl: '改變 48%' },
            { y: 42, w: 86, col: '#0f766e', lbl: '重塑 31%' },
            { y: 64, w: 42, col: '#d97706', lbl: '超越 14%' },
            { y: 86, w: 18, col: '#94a3b8', lbl: '消失 7%' },
          ].map((b, i) => (
            <g key={i}>
              <rect x="24" y={b.y} width={b.w} height="15" rx="3" fill={b.col} fillOpacity="0.82" />
              <text x={30 + b.w} y={b.y + 11} fontSize="8.5" fontWeight="700" fill={b.col}>{b.lbl}</text>
            </g>
          ))}
          <line x1="20" y1="82" x2="200" y2="82" stroke="#d94848" strokeWidth="1.5" strokeDasharray="4 2" />
          <text x="196" y="78" textAnchor="end" fontSize="8" fontWeight="700" fill="#d94848">Top-P 截斷</text>
        </svg>
      )

    // 7.7 Alignment SFT / RLHF / DPO (Chosen vs Rejected push/pull)
    case '7.7':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <rect x="22" y="24" width="176" height="32" rx="7" fill="rgba(25,148,107,0.16)" stroke="#19946b" strokeWidth="1.6" />
          <text x="34" y="44" fontSize="9.5" fontWeight="700" fill="#19946b">✓ Chosen (y_w) ↑ 推高機率</text>
          <rect x="22" y="68" width="176" height="32" rx="7" fill="rgba(217,72,72,0.14)" stroke="#d94848" strokeWidth="1.6" />
          <text x="34" y="88" fontSize="9.5" fontWeight="700" fill="#d94848">✕ Rejected (y_l) ↓ 壓低機率</text>
        </svg>
      )

    // 7.8 LoRA & MoE (Frozen W0 + thin B*A adapter)
    case '7.8':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <rect x="22" y="22" width="68" height="76" rx="6" fill="rgba(59,91,219,0.16)" stroke="#3b5bdb" strokeWidth="1.6" />
          <text x="56" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3b5bdb">W₀ 凍結</text>
          <text x="56" y="70" textAnchor="middle" fontSize="8.5" fill="var(--text-secondary)">d × d</text>
          <text x="104" y="64" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text-primary)">+</text>
          <rect x="118" y="22" width="16" height="76" rx="3" fill="rgba(25,148,107,0.28)" stroke="#19946b" strokeWidth="1.6" />
          <text x="126" y="110" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#19946b">B</text>
          <rect x="142" y="52" width="58" height="16" rx="3" fill="rgba(217,119,6,0.28)" stroke="#d97706" strokeWidth="1.6" />
          <text x="171" y="82" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#d97706">A (r ≪ d)</text>
        </svg>
      )

    // 7.9 RAG + KV Cache + Agent (Vector search beam + ReAct loop)
    case '7.9':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <circle cx="44" cy="62" r="14" fill="#0f766e" />
          <text x="44" y="65" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fff">Query</text>
          <line x1="58" y1="56" x2="118" y2="34" stroke="#0f766e" strokeWidth="2" />
          <line x1="58" y1="68" x2="118" y2="90" stroke="#0f766e" strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="120" y="20" width="76" height="24" rx="5" fill="rgba(25,148,107,0.18)" stroke="#19946b" />
          <text x="158" y="35" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#19946b">Top-K Chunks</text>
          <rect x="120" y="78" width="76" height="24" rx="5" fill="rgba(124,58,237,0.16)" stroke="#7c3aed" />
          <text x="158" y="93" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#7c3aed">ReAct Agent</text>
        </svg>
      )

    // 8.1 MDP & Bellman Value Iteration (Heatmap Grid + Policy Arrows)
    case '8.1':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {[0, 1, 2, 3].map((c) =>
            [0, 1, 2].map((r) => {
              const isGoal = c === 3 && r === 0
              const isPit = c === 3 && r === 1
              const isWall = c === 1 && r === 1
              const heat = isGoal ? 0.65 : isPit ? 0 : Math.max(0.08, (c + (2 - r)) * 0.1)
              return (
                <g key={`${c}-${r}`}>
                  <rect
                    x={44 + c * 33}
                    y={16 + r * 30}
                    width="30"
                    height="27"
                    rx="4"
                    fill={
                      isWall
                        ? '#475569'
                        : isPit
                          ? 'rgba(217,72,72,0.34)'
                          : `rgba(25,148,107,${heat.toFixed(2)})`
                    }
                    stroke="currentColor"
                    strokeOpacity="0.22"
                  />
                  <text
                    x={59 + c * 33}
                    y={33 + r * 30}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill={isWall ? '#fff' : isPit ? '#d94848' : 'var(--text-primary)'}
                  >
                    {isGoal ? '+10' : isPit ? '-10' : isWall ? '■' : r === 0 ? '→' : c === 0 ? '↑' : '→'}
                  </text>
                </g>
              )
            }),
          )}
        </svg>
      )

    // 8.2 SARSA (Safe upper path away from cliff)
    case '8.2':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {[0, 1, 2, 3, 4].map((c) =>
            [0, 1, 2].map((r) => (
              <rect
                key={`${c}-${r}`}
                x={32 + c * 31}
                y={18 + r * 28}
                width="29"
                height="26"
                rx="3"
                fill={
                  r === 2 && c >= 1 && c <= 3
                    ? 'rgba(217,72,72,0.32)'
                    : r === 2 && c === 4
                      ? 'rgba(25,148,107,0.3)'
                      : 'rgba(180,83,9,0.08)'
                }
                stroke="currentColor"
                strokeOpacity="0.2"
              />
            )),
          )}
          {/* Safe upper route */}
          <polyline points="46,87 46,31 170,31 170,87" fill="none" stroke="#19946b" strokeWidth="2.8" />
          <text x="108" y="25" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#19946b">SARSA 安全繞路</text>
          <text x="108" y="92" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#d94848">懸崖 -100</text>
        </svg>
      )

    // 8.3 Q-Learning (Optimal cliff-edge shortest path vs SARSA)
    case '8.3':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {[0, 1, 2, 3, 4].map((c) =>
            [0, 1, 2].map((r) => (
              <rect
                key={`${c}-${r}`}
                x={32 + c * 31}
                y={18 + r * 28}
                width="29"
                height="26"
                rx="3"
                fill={
                  r === 2 && c >= 1 && c <= 3
                    ? 'rgba(217,72,72,0.32)'
                    : r === 2 && c === 4
                      ? 'rgba(25,148,107,0.3)'
                      : 'rgba(59,91,219,0.08)'
                }
                stroke="currentColor"
                strokeOpacity="0.2"
              />
            )),
          )}
          {/* Daring cliff-edge optimal path */}
          <polyline points="46,87 46,59 170,59 170,87" fill="none" stroke="#3b5bdb" strokeWidth="2.8" />
          <text x="108" y="52" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#3b5bdb">Q-Learning 懸崖捷徑</text>
          <text x="108" y="92" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#d94848">懸崖 -100</text>
        </svg>
      )

    // 8.4 DQN & PPO (Replay Buffer + Clipped Surrogate Curve)
    case '8.4':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <rect x="16" y="24" width="60" height="32" rx="6" fill="rgba(180,83,9,0.16)" stroke="#b45309" />
          <text x="46" y="43" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#b45309">Q_θ Net</text>
          <rect x="16" y="70" width="60" height="30" rx="6" fill="rgba(59,91,219,0.14)" stroke="#3b5bdb" strokeDasharray="3 2" />
          <text x="46" y="88" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#3b5bdb">Replay D</text>
          {/* Right PPO clipped curve */}
          <line x1="98" y1="96" x2="202" y2="96" stroke="currentColor" strokeOpacity="0.3" />
          <polyline points="104,90 162,36 198,36" fill="none" stroke="#19946b" strokeWidth="2.6" />
          <line x1="162" y1="22" x2="162" y2="96" stroke="#d94848" strokeDasharray="3 2" />
          <text x="162" y="18" textAnchor="middle" fontSize="8" fontWeight="700" fill="#d94848">PPO Clip 1+ε</text>
        </svg>
      )

    // 9.1 Multimodal ViT / CLIP (Contrastive diagonal similarity matrix)
    case '9.1':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={74 + c * 26}
                y={22 + r * 26}
                width="22"
                height="22"
                rx="4"
                fill={r === c ? '#e11d48' : 'rgba(148,163,184,0.2)'}
                fillOpacity={r === c ? 0.88 : 1}
              />
            )),
          )}
          <text x="64" y="37" textAnchor="end" fontSize="9.5" fontWeight="700" fill="var(--text-primary)">🖼 I₁</text>
          <text x="64" y="63" textAnchor="end" fontSize="9.5" fontWeight="700" fill="var(--text-primary)">🖼 I₂</text>
          <text x="64" y="89" textAnchor="end" fontSize="9.5" fontWeight="700" fill="var(--text-primary)">🖼 I₃</text>
          <text x="110" y="114" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#e11d48">CLIP 對角線圖文對齊</text>
        </svg>
      )

    // 9.2 Reasoning CoT & GRPO (Group rollouts + relative advantage)
    case '9.2':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <rect x="16" y="46" width="44" height="30" rx="6" fill="rgba(225,29,72,0.14)" stroke="#e11d48" />
          <text x="38" y="65" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e11d48">題目 q</text>
          {[22, 48, 74, 100].map((y, i) => {
            const ok = i === 0 || i === 2
            return (
              <g key={i}>
                <line x1="60" y1="61" x2="96" y2={y} stroke={ok ? '#19946b' : '#94a3b8'} strokeWidth="1.5" />
                <rect x="98" y={y - 9} width="104" height="18" rx="4" fill={ok ? 'rgba(25,148,107,0.18)' : 'rgba(217,72,72,0.12)'} stroke={ok ? '#19946b' : '#d94848'} />
                <text x="150" y={y + 3} textAnchor="middle" fontSize="8.5" fontWeight="700" fill={ok ? '#19946b' : '#d94848'}>
                  o{i + 1}: {ok ? '✓ A > 0 (推高)' : '✕ A < 0 (壓低)'}
                </text>
              </g>
            )
          })}
        </svg>
      )

    // 9.3 GNN (Graph Message Passing)
    case '9.3':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {[[110, 62, 54, 34], [110, 62, 166, 34], [110, 62, 54, 92], [110, 62, 166, 92], [54, 34, 54, 92]].map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e11d48" strokeOpacity="0.55" strokeWidth="2" />
          ))}
          {[[54, 34, '#3b5bdb'], [166, 34, '#19946b'], [54, 92, '#d97706'], [166, 92, '#7c3aed']].map(([x, y, col], i) => (
            <circle key={i} cx={Number(x)} cy={Number(y)} r="10" fill={String(col)} stroke="#fff" strokeWidth="1.6" />
          ))}
          <circle cx="110" cy="62" r="14" fill="#e11d48" stroke="#fff" strokeWidth="2" />
          <text x="110" y="66" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff">Σ鄰居</text>
        </svg>
      )

    // 9.4 Flow Matching vs DDPM (Straight ODE vs Curved SDE)
    case '9.4':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {/* Curved DDPM path */}
          <path d="M 36 92 C 56 18 128 114 184 32" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3" />
          {/* Straight Flow Matching path */}
          <line x1="36" y1="92" x2="184" y2="32" stroke="#e11d48" strokeWidth="2.8" />
          <circle cx="36" cy="92" r="6" fill="#64748b" />
          <circle cx="184" cy="32" r="6" fill="#19946b" />
          <text x="112" y="54" textAnchor="middle" fontSize="9" fontWeight="700" fill="#e11d48">Flow 直線傳輸</text>
          <text x="118" y="106" textAnchor="middle" fontSize="8.5" fill="#64748b">DDPM 彎曲多步</text>
        </svg>
      )

    // 9.5 Quantization & Speculative Decoding (FP16 -> INT4 bar)
    case '9.5':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <rect x="24" y="24" width="168" height="22" rx="5" fill="rgba(59,91,219,0.2)" stroke="#3b5bdb" />
          <text x="108" y="39" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#3b5bdb">FP16 · 140 GB</text>
          <rect x="24" y="56" width="84" height="22" rx="5" fill="rgba(217,119,6,0.2)" stroke="#d97706" />
          <text x="66" y="71" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#d97706">INT8 · 70GB</text>
          <rect x="24" y="88" width="44" height="22" rx="5" fill="rgba(225,29,72,0.22)" stroke="#e11d48" />
          <text x="120" y="103" fontSize="9.5" fontWeight="700" fill="#e11d48">INT4 · 35GB (4× 壓縮)</text>
        </svg>
      )

    // 9.6 SHAP Waterfall & ROC Curve
    case '9.6':
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          {/* Left SHAP bars */}
          <rect x="18" y="26" width="44" height="14" rx="3" fill="#19946b" />
          <rect x="44" y="46" width="32" height="14" rx="3" fill="#19946b" fillOpacity="0.8" />
          <rect x="48" y="66" width="28" height="14" rx="3" fill="#d94848" />
          <text x="52" y="102" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--text-secondary)">SHAP 瀑布</text>
          {/* Right ROC curve */}
          <rect x="116" y="22" width="84" height="68" fill="none" stroke="currentColor" strokeOpacity="0.28" />
          <line x1="116" y1="90" x2="200" y2="22" stroke="#94a3b8" strokeDasharray="3 2" />
          <path d="M 116 90 Q 124 28 200 22" fill="rgba(225,29,72,0.16)" stroke="#e11d48" strokeWidth="2.2" />
          <text x="158" y="102" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#e11d48">ROC-AUC</text>
        </svg>
      )

    default: {
      return (
        <svg viewBox="0 0 220 124" className="w-full h-32">
          <circle cx="110" cy="62" r="24" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2" />
        </svg>
      )
    }
  }
}
