import type { LocalizedGlossaryEntry } from '../types'

export const DE_GLOSSARY: Record<string, LocalizedGlossaryEntry> = {
  'cosine-similarity': {
    term: 'Kosinus-Ähnlichkeit',
    summary: 'Maß für die Richtungsübereinstimmung zweier Vektoren im Bereich von -1 bis +1, unabhängig von ihrer Länge.',
    detail: 'Bei Wort-Embeddings und im RAG-Retrieval besitzen unterschiedlich lange Sätze verschiedene Vektorlängen; die Kosinus-Ähnlichkeit konzentriert sich gezielt auf die semantische Richtung.',
  },
  'dot-product': {
    term: 'Skalarprodukt',
    summary: 'Skalare Operation, die entsprechende Komponenten zweier Vektoren paarweise multipliziert und summiert; entspricht der Projektion eines Vektors auf den anderen.',
    detail: 'Lineare Regression, Perzeptron, vollvernetzte Neuronen und die Query·Key-Aufmerksamkeitswerte in Transformern beruhen im Kern auf massiven Skalarprodukten.',
  },
  'eigenvalue': {
    term: 'Eigenwert & Eigenvektor',
    summary: 'Besondere Richtung (Eigenvektor), die unter einer linearen Matrixabbildung unverändert bleibt, sowie der zugehörige Streckungsfaktor (Eigenwert).',
    detail: 'Bei der Eigenwertzerlegung der Kovarianzmatrix in der PCA liefert der Eigenvektor zum größten Eigenwert die erste Hauptkomponente PC1 mit maximaler erhaltener Varianz.',
  },
  'svd': {
    term: 'Singulärwertzerlegung (SVD)',
    summary: 'Universelles Werkzeug der linearen Algebra, das jede beliebige Matrix in das Produkt „Rotation → Skalierung → Rotation“ zerlegt.',
    detail: 'Dient zur numerisch stabilen PCA, zur Matrixfaktorisierung in Empfehlungssystemen und inspirierte Niedrigrang-Gewichtsaktualisierungen wie LoRA bei großen Modellen.',
  },
  'entropy': {
    term: 'Shannon-Entropie',
    summary: 'Maß für die Unsicherheit bzw. Unordnung einer Wahrscheinlichkeitsverteilung; maximal bei Gleichverteilung und 0 bei völliger Sicherheit.',
    detail: 'Entscheidungsbäume (ID3/C4.5) wählen den besten Split anhand der Entropieabnahme (Informationsgewinn); beim LLM-Dekodieren signalisiert hohe Entropie große Antwortvielfalt.',
  },
  'cross-entropy': {
    term: 'Kreuzentropie-Verlust',
    summary: 'Zentrale Klassifikations-Verlustfunktion zur Messung der Abweichung zwischen der vorhergesagten Verteilung Q und der wahren Labelverteilung P.',
    detail: 'Von logistischer Regression über Bildklassifikation bis zum Next-Token-Prediction-Pre-Training großer Sprachmodelle minimieren fast alle Systeme die Kreuzentropie.',
  },
  'kl-divergence': {
    term: 'KL-Divergenz (Relative Entropie)',
    summary: 'Nichtnegatives (≥ 0), jedoch asymmetrisches Maß für den Unterschied zwischen zwei Wahrscheinlichkeitsverteilungen P und Q.',
    detail: 'Weit verbreitet bei t-SNE-Dimensionsreduktion, VAE-Latentraum-Regularisierung sowie bei RLHF und DPO zur Begrenzung der Abweichung vom Referenzmodell.',
  },
  'gradient-descent': {
    term: 'Gradientenabstieg & Adaptive Optimierer',
    summary: 'Iteratives Optimierungsverfahren, das Modellparameter schrittweise entlang des negativen Gradienten der Verlustfunktion ins Minimum führt.',
    detail: 'Modernes Deep Learning und LLMs setzen überwiegend auf AdamW (Kombination aus erstem Momentum-Moment, adaptivem zweitem Moment und entkoppeltem Weight Decay) für schnelle, stabile Konvergenz.',
  },
  'learning-rate': {
    term: 'Lernrate & Warmup-Planung',
    summary: 'Hyperparameter für die Schrittweite jeder Parameteraktualisierung; zu groß führt zu Oszillation und Divergenz, zu klein zu extrem langsamer Konvergenz.',
    detail: 'Beim Training von Transformern und LLMs wird typischerweise zunächst linear aufgewärmt (Warmup) und anschließend per Cosine Decay fein abgesenkt.',
  },
  'overfitting': {
    term: 'Overfitting & Underfitting',
    summary: 'Overfitting liegt vor, wenn ein Modell Trainingsrauschen auswendig lernt und auf neuen Daten versagt; Underfitting bedeutet, dass es zu einfach ist, um Grundmuster zu erfassen.',
    detail: 'Wirksame Gegenmaßnahmen gegen Overfitting sind L1/L2-Regularisierung, Dropout, Baum-Pruning (XGBoost γ), Early Stopping und mehr Trainingsdaten.',
  },
  'bias-variance': {
    term: 'Bias-Varianz-Dilemma',
    summary: 'Zerlegung des Generalisierungsfehlers in Bias (zu einfache Modellannahmen) und Varianz (Überempfindlichkeit gegenüber Datenstörungen).',
    detail: 'Bagging (Random Forest) senkt die Varianz durch parallele Mittelung; Boosting (AdaBoost / GBDT) reduziert den Bias durch schrittweise Korrektur von Fehlern und Residuen.',
  },
  'regularization': {
    term: 'Regularisierung (L1 Lasso & L2 Ridge)',
    summary: 'Erweiterung der Verlustfunktion um einen Strafterm auf die Gewichtsgröße, um übermäßiges Anwachsen der Parameter zu bremsen und Generalisierung zu verbessern.',
    detail: 'L2 (Ridge / Weight Decay) schrumpft Gewichte gleichmäßig ohne sie auf null zu setzen; L1 (Lasso) setzt unwichtige Merkmale exakt auf 0 und bewirkt Merkmalsselektion.',
  },
  'kernel-trick': {
    term: 'Kernel-Trick',
    summary: 'Berechnet Skalarprodukte im hochdimensionalen Merkmalsraum direkt über eine Kernel-Funktion, ohne die hochdimensionalen Koordinaten explizit zu bestimmen.',
    detail: 'Eine SVM mit Gaußschem RBF-Kernel wirkt wie eine lineare Trennung im unendlichdimensionalen Raum und trennt so mühelos konzentrische Kreise und gekrümmte Grenzen in 2D.',
  },
  'support-vector': {
    term: 'Stützvektoren & Maximale Marge',
    summary: 'Die wenigen entscheidenden Datenpunkte direkt an den Rändern des breitestmöglichen Sicherheitskorridors um eine SVM-Entscheidungsgrenze.',
    detail: 'Für alle weiter entfernten Punkte gilt der Lagrange-Multiplikator αᵢ = 0; selbst deren vollständige Entfernung verändert die endgültige Hyperebene nicht.',
  },
  'gini-impurity': {
    term: 'Gini-Unreinheit & Informationsgewinn',
    summary: 'Maß für die Klassenmischung innerhalb eines Entscheidungsbaumknotens; je reiner die Kindknoten nach einem Split werden, desto höher der Gewinn.',
  },
  'bagging-boosting': {
    term: 'Bagging (parallel) vs. Boosting (sequenziell)',
    summary: 'Zwei zentrale Ensemble-Prinzipien: Bagging trainiert unabhängige Stichproben parallel zur Varianzreduktion (Random Forest); Boosting korrigiert sequenziell frühere Fehler zur Bias-Senkung (AdaBoost/XGBoost).',
    detail: 'Bei strukturierten Tabellendaten erzielen Boosting-Verfahren (XGBoost, LightGBM, CatBoost) in der Praxis meist die höchste Vorhersagegenauigkeit.',
  },
  'oob': {
    term: 'Out-of-Bag-Fehler (OOB)',
    summary: 'Die rund 36,8 % ungezogenen Datenpunkte pro Bootstrap-Stichprobe, die im Random Forest unmittelbar als kostenloses Kreuzvalidierungsset dienen.',
  },
  'xgboost-gain': {
    term: 'XGBoost-Split-Gain zweiter Ordnung',
    summary: 'Präzise Split-Formel, die ersten Gradienten g und zweite Hesse-Ableitung h nutzt und über den Blatt-Strafterm γ direkt über das Pruning entscheidet.',
  },
  'roc-auc': {
    term: 'Klassifikationsmetriken (ROC-AUC & F1-Score)',
    summary: 'Goldstandard statt reiner Accuracy bei unausgeglichenen Daten (z. B. Betrugserkennung): Precision misst Fehlalarme, Recall verpasste Treffer und AUC die Rangfolgetrennung über alle Schwellen.',
    detail: 'Ein höherer Schwellenwert τ bei logistischer Regression erhöht Precision, senkt aber Recall; die ROC-Kurve bildet den Zielkonflikt zwischen TPR und FPR über alle τ ab.',
  },
  'cross-validation': {
    term: 'K-fache Kreuzvalidierung',
    summary: 'Teilt den Datensatz in K gleich große Teile, die reihum als Validierungsmenge dienen, um Zufallseffekte einer einzelnen Aufteilung auszuschließen.',
  },
  'shap': {
    term: 'SHAP-Werte (Erklärbare KI)',
    summary: 'Auf der kooperativen Spieltheorie beruhender Standard der erklärbaren KI, der den positiven oder negativen Beitrag jedes Merkmals zu einer Einzelvorhersage exakt beziffert.',
    detail: 'Weit verbreitet in Finanzrisikoprüfung und medizinischer Diagnostik, um komplexe XGBoost- oder Deep-Learning-Modelle gegenüber Aufsichtsbehörden und Nutzern transparent zu machen.',
  },
  'voronoi': {
    term: 'Voronoi-Diagramm',
    summary: 'Geometrische Zerlegung der Ebene in konvexe Polygone, wobei jeder Punkt dem nächstgelegenen Saatpunkt (Zentroid) zugeordnet wird.',
    detail: 'Die Entscheidungsgrenzen von 1-NN und K-Means sind Voronoi-Zellen und können daher von Natur aus nur geradlinig begrenzte konvexe Gebiete bilden.',
  },
  'dendrogram': {
    term: 'Dendrogramm (Hierarchischer Clusterbaum)',
    summary: 'Baumdiagramm, das die schrittweise Verschmelzung von Einzelpunkten zu Gesamtclustern im hierarchischen Clustering zeigt; die Höhe markiert die Verschmelzungsdistanz.',
    detail: 'Ein einziger horizontaler Schnitt erlaubt die freie Wahl jeder gewünschten Clusteranzahl K ohne Neuberechnung.',
  },
  'dbscan-core': {
    term: 'Dichte-Erreichbarkeit & Rauschpunkte',
    summary: 'DBSCAN erweitert Cluster kettenförmig über Kernpunkte mit mindestens MinPts Nachbarn im Radius ε, folgt problemlos Halbmondformen und isoliert Rauschen automatisch.',
  },
  'em-algorithm': {
    term: 'Expectation-Maximization-Algorithmus (EM)',
    summary: 'Klassisches Verfahren für Wahrscheinlichkeitsmodelle mit latenten Variablen (z. B. GMM-Clusterzugehörigkeit), das abwechselnd weiche Zugehörigkeiten schätzt (E-Schritt) und Parameter aktualisiert (M-Schritt).',
  },
  'pca': {
    term: 'Hauptkomponentenanalyse (PCA)',
    summary: 'Bestimmt orthogonale Hauptachsen maximaler Projektionsvarianz (äquivalent zu minimalem Rekonstruktionsfehler) für lineare Dimensionsreduktion und Entstörung.',
  },
  'manifold': {
    term: 'Mannigfaltigkeitshypothese & Perplexity (t-SNE / UMAP)',
    summary: 'Hochdimensionale reale Daten (z. B. Gesichter oder Wortvektoren) liegen auf niedrigdimensional gekrümmten Flächen (Mannigfaltigkeiten), die t-SNE und UMAP entfalten.',
    detail: 'Perplexity steuert in t-SNE die effektive Nachbaranzahl im Hochdimensionalen; in der Praxis rechnet UMAP schneller und bewahrt die globale Topologie besser.',
  },
  'anomaly-score': {
    term: 'Isolationspfadlänge & Anomalie-Score',
    summary: 'Mittlere Schnitttiefe bis zur Isolierung eines Punktes im Isolation Forest; je kürzer der Pfad, desto seltener und abseitiger der Punkt und desto näher liegt der Score an 1.',
  },
  'backpropagation': {
    term: 'Backpropagation & Automatische Differentiation',
    summary: 'Wendet die Kettenregel der Analysis rückwärts durch den Berechnungsgraphen an und bestimmt in einem einzigen Durchgang exakt die Gradienten aller Milliarden Parameter.',
  },
  'vanishing-gradient': {
    term: 'Verschwindende & Explodierende Gradienten',
    summary: 'Bei tiefen Netzen oder langen RNNs führt wiederholtes Multiplizieren von Ableitungen < 1 zum exponentiellen Absterben (frühe Schichten lernen nicht) oder > 1 zu numerischem Überlauf (NaN).',
    detail: 'Das moderne Lösungspaket umfasst vier Bausteine: ReLU/GELU-Aktivierungen, Residual-Verbindungen (ResNet), LayerNorm/RMSNorm sowie Gradient Clipping.',
  },
  'activation-fn': {
    term: 'Nichtlineare Aktivierungsfunktion',
    summary: 'Verleiht neuronalen Netzen die Fähigkeit zur Raumkrümmung; ohne Nichtlinearität bricht selbst ein hundertschichtiges Netz zu einer einzigen linearen Abbildung zusammen.',
    detail: 'CNNs nutzen häufig ReLU oder SiLU; moderne LLMs (Llama, Gemma, Qwen) setzen auf glatte bzw. gegatete Funktionen wie GELU oder SwiGLU.',
  },
  'softmax': {
    term: 'Softmax-Funktion',
    summary: 'Überführt einen beliebigen Vektor reeller Rohwerte (Logits) in eine Wahrscheinlichkeitsverteilung, deren Einträge in (0, 1) liegen und sich exakt zu 1 summieren.',
  },
  'normalization': {
    term: 'BatchNorm, LayerNorm & RMSNorm',
    summary: 'Normiert Aktivierungen auf stabile Skalen für schnellere Konvergenz: BN normiert über den Batch, LN über die Merkmale, und das noch schlankere RMSNorm verzichtet auf die Mittelwertsubtraktion (LLM-Standard).',
  },
  'residual-connection': {
    term: 'Residual- / Skip-Verbindung',
    summary: 'Addiert die Eingabe direkt zur Schichtausgabe (H(x) = F(x) + x) und schafft so eine verlustfreie Gradientenautobahn für hunderte Schichten tiefe Netze.',
  },
  'dropout': {
    term: 'Dropout-Regularisierung',
    summary: 'Schaltet während des Trainings zufällig einen Teil der Neuronen ab, sodass das Netz redundante Repräsentationen lernt statt sich auf einzelne Merkmalskombinationen zu verlassen.',
  },
  'receptive-field': {
    term: 'Rezeptives Feld & Gewichtsteilung',
    summary: 'Der Ausschnitt des Originalbildes, den ein einzelner Ausgabepixel einer CNN-Merkmalskarte „sieht“; wächst mit jeder Faltungs- und Pooling-Schicht an.',
  },
  'cell-state': {
    term: 'Zellzustand & Gating-Mechanismus (LSTM / GRU)',
    summary: 'Regelt über Sigmoid-Ventile zwischen 0 und 1 das additive Behalten und Einschreiben von Gedächtnisinhalten und überwindet das Vergessen klassischer RNNs.',
  },
  'latent-space': {
    term: 'Latentraum & Informationsengpass',
    summary: 'Niedrigdimensionaler semantischer Kompressionsraum in Autoencodern (AE/VAE) und Diffusionsmodellen, in dem benachbarte Koordinaten visuell ähnliche Muster repräsentieren.',
  },
  'vae': {
    term: 'Variational Autoencoder & Reparametrisierungstrick',
    summary: 'Regularisiert latente Codes auf eine stetige Normalverteilung und macht zufälliges Sampling via z = μ + σ·ε differenzierbar – zugleich das visuelle Kompressionsherz von Stable Diffusion.',
  },
  'mode-collapse': {
    term: 'Mode Collapse & Nash-Gleichgewicht (GAN)',
    summary: 'Trainingsfehler bei GANs, bei dem der Generator nur noch wenige eintönige Muster produziert; im idealen Nash-Gleichgewicht gilt überall D(x) = 0,50.',
  },
  'diffusion': {
    term: 'Diffusionsmodell & Entrauschungs-Score-Feld',
    summary: 'Lernt die Umkehrung schrittweiser Verrauschung hin zu Gaußschem Rauschen und rekonstruiert entlang eines gelernten Vektorfelds hochqualitative Bilder oder 3D-Strukturen.',
  },
  'tokenization-bpe': {
    term: 'Token & Byte-Pair-Encoding (BPE)',
    summary: 'Kleinste Texteinheit für Verarbeitung und Abrechnung in LLMs; BPE verschmilzt wiederholt die häufigsten benachbarten Zeichenpaare und vereint hohe Kompression mit OOV-Freiheit.',
  },
  'embedding': {
    term: 'Wort-Embeddings (Statisch vs. Kontextuell)',
    summary: 'Bilden diskrete Token-IDs auf kontinuierliche hochdimensionale Bedeutungsvektoren ab; kontextuelle Embeddings unterscheiden dynamisch nach Kontext und Wortstellung.',
  },
  'rope': {
    term: 'Rotary Position Embedding (RoPE)',
    summary: 'Kodiert Positionen mittels 2D-Rotationsmatrizen direkt in Query und Key, sodass das Skalarprodukt nur vom relativen Abstand (n - m) abhängt – der Standard moderner LLMs.',
  },
  'self-attention': {
    term: 'Self-Attention, Multi-Head & Grouped-Query Attention',
    summary: 'Berechnet über Q, K und V dynamische Beziehungen zwischen beliebigen Wortpaaren; moderne Großmodelle nutzen oft GQA (mehrere Query-Köpfe teilen sich K/V-Köpfe) zur starken KV-Cache-Einsparung.',
  },
  'causal-mask': {
    term: 'Kausale Aufmerksamkeitsmaske (Causal Mask)',
    summary: 'Füllt in Decoder-only-Sprachmodellen das obere rechte Dreieck der Attention-Matrix mit -∞, sodass jedes Token nur die Vergangenheit sehen und niemals künftige Wörter vorwegnehmen kann.',
  },
  'transformer': {
    term: 'Transformer-Architektur',
    summary: 'Universelles Fundament der modernen KI aus gestapelten Blöcken von Multi-Head-Attention (Informationsaustausch) und geteiltem FFN (Wissensverarbeitung), stabilisiert durch Residuals und Normierung.',
  },
  'context-window': {
    term: 'Kontextfenster (Context Window)',
    summary: 'Maximale Anzahl an Tokens, die ein Sprachmodell in einem einzelnen Durchgang gleichzeitig in seiner Attention erfassen kann (bei aktuellen Spitzenmodellen 128K bis 2M).',
  },
  'logits': {
    term: 'Logits (Unnormierte Rohwerte)',
    summary: 'Die rohen reellen Ausgabewerte der letzten linearen Projektionsschicht eines Klassifikators oder Sprachmodells vor der Umwandlung in Wahrscheinlichkeiten per Softmax.',
  },
  'temperature': {
    term: 'Dekodiertemperatur, Top-K & Top-P (Nucleus)',
    summary: 'Die drei zentralen Regler für Konservativität und Kreativität bei der LLM-Ausgabe: niedrige Temperatur macht Ausgaben präzise, hohe vielfältig, und Top-P schneidet abwegige Randkandidaten dynamisch ab.',
  },
  'hallucination': {
    term: 'Halluzination bei Sprachmodellen',
    summary: 'Phänomen, bei dem ein Modell sprachlich flüssig und überzeugend nicht existierende Fakten, Zahlen oder Literaturquellen erfindet.',
    detail: 'Zentrale Gegenmaßnahmen sind externe Faktenabfrage per RAG, Werkzeugprüfung (Agenten), niedrigere Dekodiertemperatur sowie Präferenz-Alignment (RLHF/DPO).',
  },
  'dpo': {
    term: 'Instruktions-Feintuning & Präferenz-Alignment (SFT / RLHF / DPO)',
    summary: 'Post-Training-Verfahren, die vortrainierte Modelle von reinen Textvervollständigern zu hilfreichen, ehrlichen und sicheren Assistenten machen; DPO kommt ohne eigenes Reward Model aus.',
  },
  'lora': {
    term: 'Low-Rank Adaptation (LoRA)',
    summary: 'Friert die riesigen Ausgangsgewichte W₀ ein und trainiert nur winzige Niedrigrang-Adaptermatrizen B·A (< 1 % Parameter) – speicherschonend und bei der Inferenz verzögerungsfrei einrechenbar.',
  },
  'moe': {
    term: 'Mixture of Experts (MoE)',
    summary: 'Zerlegt ein großes FFN in spezialisierte Experten, von denen ein Router pro Token nur Top-k aktiviert – verbindet riesige Modellkapazität mit schnellem Rechendurchsatz.',
  },
  'rag': {
    term: 'Retrieval-Augmented Generation (RAG)',
    summary: 'Ruft zunächst relevante externe Dokumentabschnitte aus einer Vektordatenbank ab und speist sie in den Prompt ein, sodass das LLM mit aktuellem Privatwissen und weniger Halluzinationen antwortet.',
  },
  'kv-cache': {
    term: 'KV-Cache & PagedAttention',
    summary: 'Speichert bereits berechnete Key- und Value-Matrizen früherer Tokens im VRAM, um Neuberechnungen bei der autoregressiven Generierung zu vermeiden und die Schrittkomplexität auf O(N) zu senken.',
  },
  'react-agent': {
    term: 'ReAct-KI-Agent & Werkzeugprotokoll (MCP)',
    summary: 'Autonome Schleife aus gedanklichem Schließen (Thought) und externen Werkzeugaufrufen (Action → Observation); MCP standardisiert dabei die Anbindung an externe Datenquellen und Tools.',
  },
  'vit-multimodal': {
    term: 'Vision Transformer (ViT), CLIP & VLM',
    summary: 'Zerlegt Bilder in Patches als Transformer-Tokens (ViT) und richtet Bild- und Textvektoren per Kontrastlernen (CLIP) im selben Raum aus – Grundlage moderner multimodaler VLMs.',
  },
  'cot-reasoning': {
    term: 'Chain-of-Thought & Test-Time Compute',
    summary: 'Lässt Modelle vor der Endantwort mehrstufige Denkprozesse und Selbstprüfungen erzeugen; mehr Denk-Tokens zur Inferenzzeit steigern die Leistung in Mathematik, Wissenschaft und Code drastisch.',
  },
  'ppo-grpo': {
    term: 'PPO & Group Relative Policy Optimization (GRPO)',
    summary: 'PPO stabilisiert Reinforcement Learning durch eine gekappte Vertrauensregion; GRPO verzichtet sogar auf das große Critic-Netz und bewertet mehrere Rollouts derselben Aufgabe relativ zueinander.',
  },
  'flow-matching': {
    term: 'Flow Matching / Rectified Flow',
    summary: 'Moderne Weiterentwicklung von Diffusionsmodellen: lernt geradlinige Vektorbahnen vom Gauß-Rauschen zur Zielverteilung, was die Sampling-Schritte drastisch verkürzt und die Bildqualität hebt.',
    detail: 'Wird unter anderem in Flux, Stable Diffusion 3 sowie den meisten aktuellen Videogenerierungsmodellen eingesetzt.',
  },
  'gnn': {
    term: 'Graph Neural Network (GCN / GAT)',
    summary: 'Tiefe Netzarchitektur für nicht-gitterförmige Knoten-Kanten-Strukturen, die Graphrepräsentationen durch wiederholten Nachrichtenaustausch (Message Passing) zwischen Nachbarn lernt.',
    detail: 'Stark verbreitet in der Wirkstoffforschung (Moleküleigenschaften), bei der Geldwäscheerkennung in Transaktionsnetzen sowie in sozialen Empfehlungssystemen.',
  },
  'ssm-mamba': {
    term: 'Selektive Zustandsraummodelle (Mamba / SSM)',
    summary: 'Sequenzarchitektur der nächsten Generation, die den konstanten O(1)-Inferenzspeicher von RNNs mit parallelem Training verbindet, in O(N) skaliert und oft hybrid mit Transformern kombiniert wird.',
  },
  'flash-attention': {
    term: 'FlashAttention',
    summary: 'Hardwarebewusste exakte Attention-Implementierung ohne Ergebnisänderung: berechnet Kacheln im schnellen GPU-SRAM statt die N×N-Matrix im langsamen HBM abzulegen – 2–4× schneller und sehr speichersparend.',
  },
  'quantization': {
    term: 'Quantisierung, Destillation & Speculative Decoding',
    summary: 'Drei zentrale Techniken für effiziente Inferenz: Quantisierung presst FP16 auf INT8/INT4, Destillation überträgt Lehrerverteilungen auf kleine Modelle, und Speculative Decoding beschleunigt die Ausgabe mittels Entwurfsmodell.',
  },
  'mdp': {
    term: 'Markov-Entscheidungsprozess (MDP) & Bellman-Gleichung',
    summary: 'Formalisiert sequenzielle Entscheidungsprobleme über Zustände, Aktionen, Übergangswahrscheinlichkeiten, Belohnungen und Diskontierung und löst optimale Wertfunktionen über die Bellman-Rekursion.',
  },
  'on-off-policy': {
    term: 'On-Policy- vs. Off-Policy-Lernen',
    summary: 'On-Policy-Verfahren (SARSA, PPO) bewerten und verbessern genau die aktuell explorierende Policy; Off-Policy-Verfahren (Q-Learning, DQN) lernen die optimale Zielpolitik auch aus fremden oder historischen Erfahrungen.',
  },
  'td-error': {
    term: 'Temporal-Difference-Fehler (TD-Error)',
    summary: 'Differenz zwischen der beobachteten sofortigen Belohnung plus diskontiertem Folgewert und der bisherigen Schätzung – treibt die schrittweisen Bootstrapping-Updates in SARSA und Q-Learning an.',
  },
  'replay-buffer': {
    term: 'Experience Replay & Target Network',
    summary: 'Die zwei Stabilitätsanker von DQN gegen Trainingsdivergenz: zufälliges Ziehen gespeicherter Übergänge entkorreliert aufeinanderfolgende Frames, und ein verzögert synchronisiertes Zielnetz beruhigt die TD-Ziele.',
  },
  'advantage-fn': {
    term: 'Vorteilsfunktion (Advantage) & Reward Hacking',
    summary: 'Der Vorteil Â(s,a) = Q(s,a) - V(s) misst den Mehrwert einer Aktion über dem Durchschnitt; Reward Hacking bezeichnet das Ausnutzen von Lücken in der Belohnungsfunktion entgegen der menschlichen Absicht.',
  },
}
