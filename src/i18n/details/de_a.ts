import type { LocalizedUnitDetail } from '../types'

export const DE_UNITS_A: Record<string, LocalizedUnitDetail> = {
  '0.1': {
    pros: [
      'Gemeinsame geometrische Intuition für sämtliche Tensoroperationen im maschinellen Lernen und Deep Learning',
      'Die Kosinus-Ähnlichkeit ist die zentrale Metrik für RAG-Systeme und Wortvektor-Retrieval',
    ],
    cons: [
      'Rein lineare Abbildungen können keine gekrümmten Entscheidungsgrenzen darstellen; neuronale Netze benötigen daher nichtlineare Aktivierungsfunktionen',
    ],
    useCases: [
      'Ähnlichkeitsberechnung von Wort-Embeddings',
      'Dimensionsreduktion mittels PCA-Eigenwertzerlegung',
      'Q·K-Skalarprodukt-Aufmerksamkeitswerte in Transformern',
    ],
    symbolMeanings: [
      'Zwei Merkmalsvektoren im Raum (z. B. Wort-Embeddings oder Datenpunkt-Merkmale)',
      'Kosinus-Ähnlichkeit im Intervall [-1, 1]; misst die Richtungsübereinstimmung zweier Vektoren',
      'Lineare Transformationsmatrix, die bestimmt, wie das Koordinatengitter gestreckt oder rotiert wird',
      'Eigenvektor (richtungsinvariante Achse) und zugehöriger Eigenwert (Skalierungsfaktor entlang dieser Achse)',
    ],
    derivationSteps: [
      {
        title: 'Algebraische und geometrische Äquivalenz des Skalarprodukts',
        note: 'Stehen zwei Vektoren orthogonal (90°) zueinander, ist ihr Skalarprodukt 0; die Kosinus-Ähnlichkeit eliminiert den Längeneinfluss und vergleicht rein die Richtung.',
      },
      {
        title: 'Basiswechsel-Perspektive der Matrixmultiplikation',
        note: 'Die beiden Spalten der Matrix geben die Bildpunkte der ursprünglichen Einheitsbasisvektoren (1, 0) und (0, 1) an; die Determinante det(A) entspricht dem Flächenskalierungsfaktor.',
      },
      {
        title: 'Lösung der Eigenwertgleichung',
        note: 'Vektoren zu reellen Eigenwerten verbleiben nach der Abbildung auf derselben Geraden – genau das bildet den mathematischen Kern der Hauptachsensuche in der PCA.',
      },
    ],
  },
  '0.2': {
    pros: [
      'Liefert das zentrale verlusttheoretische Fundament für probabilistische Klassifikationsmodelle und das LLM-Pre-Training',
      'Die KL-Divergenz wird zudem breit als Regularisierungsbedingung in VAEs sowie bei RLHF/DPO eingesetzt',
    ],
    cons: [
      'Die KL-Divergenz ist nicht symmetrisch (D_KL(P||Q) ≠ D_KL(Q||P)); die Wahl der Richtung entscheidet darüber, ob ein generatives Modell alle Modi abdeckt oder sich auf einen einzelnen Modus fokussiert',
    ],
    useCases: [
      'Klassifikationsverlust für logistische Regression und neuronale Netze',
      'Kreuzentropie-Training für Next-Token-Prediction in LLMs',
      'Latentraum-Regularisierung in VAEs und Alignment-Beschränkung bei DPO',
    ],
    symbolMeanings: [
      'Wahre Datenverteilung (Ground Truth)',
      'Vom KI-Modell vorhergesagte Wahrscheinlichkeitsverteilung',
      'Shannon-Entropie; misst den minimalen mittleren Informationsgehalt der wahren Verteilung (in Bit)',
      'KL-Divergenz (relative Entropie); stets nichtnegativ (≥ 0) und genau dann 0, wenn P = Q',
    ],
    derivationSteps: [
      {
        title: 'Definition des Informationsgehalts (Surprisal)',
        note: 'Je unwahrscheinlicher (seltener) ein Ereignis ist, desto größer sind Überraschungswert und Informationsgehalt bei seinem Eintreten.',
      },
      {
        title: 'Entropie als Erwartungswert des Informationsgehalts',
        note: 'Bei vollständig gleichverteilten Klassen erreicht die Entropie ihr Maximum; liegt eine Klasse bei 100 % Wahrscheinlichkeit, beträgt die Entropie 0.',
      },
      {
        title: 'Minimierung der Kreuzentropie entspricht Minimierung der KL-Divergenz',
        note: 'Da die wahre Datenentropie H(P) konstant ist, zwingt das Minimieren der Kreuzentropie beim Training von Klassifikatoren und LLMs die Vorhersageverteilung Q an die wahre Verteilung P heran.',
      },
    ],
  },
  '0.3': {
    pros: [
      'Skaliert auf große neuronale Netze und LLMs mit Milliarden von Parametern',
      'Adam ist robust gegenüber Hyperparametern und konvergiert in den meisten Verlustlandschaften sehr schnell',
    ],
    cons: [
      'In nichtkonvexen Landschaften kann die Optimierung in lokalen Minima oder an Sattelpunkten stecken bleiben',
      'Eine ungeeignete Lernrate führt zu Divergenz oder Stagnation',
    ],
    useCases: [
      'Training nahezu aller parametrisierten ML- und Deep-Learning-Modelle',
      'Pre-Training großer Sprachmodelle (AdamW)',
    ],
    symbolMeanings: [
      'Modellparametervektor im Optimierungsschritt t',
      'Lernrate (Learning Rate); zu groß verursacht Oszillation und Divergenz, zu klein bremst die Konvergenz',
      'Gradientenvektor der Verlustfunktion bezüglich der Parameter an der aktuellen Position',
      'Bias-korrigierte Schätzungen des ersten Moments (Momentum) und des zweiten Moments (quadrierte Gradienten) in Adam',
    ],
    derivationSteps: [
      {
        title: 'Taylor-Entwicklung erster Ordnung garantiert lokalen Abstieg',
        note: 'Solange die Lernrate α hinreichend klein und der Gradient ungleich null ist, verringert ein Schritt in negativer Gradientenrichtung zwingend den Verlust.',
      },
      {
        title: 'Momentum dämpft Oszillationen in engen Tälern',
        note: 'In langgestreckten Schluchten heben sich entgegengesetzte Gradienten senkrecht zu den Talwänden auf, während sich konsistente Komponenten entlang der Talsohle akkumulieren und beschleunigen.',
      },
      {
        title: 'Adaptive Schrittweitenanpassung durch Adam',
        note: 'In steilen Dimensionen bremst der größere Nenner √v_t den Schritt automatisch ab, während flache Dimensionen vergrößert werden – daher ist Adam der Standardoptimierer im modernen Deep Learning.',
      },
    ],
  },
  '1.1': {
    pros: [
      'Höchst interpretierbares Modell, dessen Gewichte den Einfluss einzelner Merkmale direkt quantifizieren',
      'Strikt konvexes Optimierungsproblem mit extrem schneller Inferenz',
    ],
    cons: [
      'Erfasst ausschließlich lineare Zusammenhänge und reagiert durch die Quadratur im MSE empfindlich auf extreme Ausreißer',
    ],
    useCases: [
      'Immobilienpreis- und Umsatztrendprognosen',
      'Finanz-Faktormodelle und experimentelle Baselines',
    ],
    symbolMeanings: [
      'Gewicht jedes Merkmals (im 1D-Fall die Geradensteigung)',
      'Achsenabschnitt (Bias), der die vertikale Verschiebung der Geraden bestimmt',
      'Residuum des j-ten Datenpunkts (tatsächlicher Wert minus Vorhersagewert)',
      'Regularisierungsstärken für L1 (Lasso-Sparsity-Strafe) und L2 (Ridge-Glättungsschrumpfung)',
    ],
    derivationSteps: [
      {
        title: 'Nullsetzen der partiellen Ableitungen bei 1D-OLS',
        note: 'Ohne Regularisierung existiert eine exakte geschlossene Lösung (Normalengleichung), die das eindeutige globale Minimum garantiert.',
      },
      {
        title: 'Ridge (L2)-Strafe schrumpft die Steigung gleichmäßig',
        note: 'Der positive Strafterm mλ₂ im Nenner zieht die Steigung stabil Richtung 0, setzt sie jedoch nicht exakt auf 0.',
      },
      {
        title: 'Lasso (L1)-Soft-Thresholding erzeugt dünnbesetzte Lösungen',
        note: 'Bei schwacher Korrelation setzt die L1-Strafe Gewichte exakt auf 0 und bietet damit eine integrierte Merkmalsselektion.',
      },
    ],
  },
  '1.2': {
    pros: [
      'Gibt kalibrierte Wahrscheinlichkeiten statt bloßer harter Klassenentscheidungen aus',
      'Rechenleicht und gut interpretierbar – ein Grundpfeiler für Kredit-Scoring und medizinische Risikomodelle',
    ],
    cons: [
      'In der Grundform nur lineare Hyperebenen als Entscheidungsgrenzen; nichtlineare Daten erfordern manuelles Feature Engineering',
    ],
    useCases: [
      'Vorhersage von Anzeigen-Klickraten (CTR)',
      'Abschätzung von Kreditausfallrisiken und Erkrankungswahrscheinlichkeiten',
    ],
    symbolMeanings: [
      'Linearer Kombinationswert z (Logit / Log-Odds)',
      'Sigmoid-Funktion; bildet (-∞, +∞) glatt auf das Intervall (0, 1) ab',
      'Chancenverhältnis (Odds): Verhältnis von positiver zu negativer Klassenwahrscheinlichkeit',
      'Entscheidungsschwelle (Standard: 0,5), flexibel anpassbar zur Steuerung von Precision und Recall je nach Risikoprofil',
    ],
    derivationSteps: [
      {
        title: 'Herleitung der Sigmoid-Wahrscheinlichkeit aus den Log-Odds',
        note: 'Bei θᵀx = 0 gilt p = 0,5 – genau dort verläuft die Entscheidungsgrenze der Klassifikation.',
      },
      {
        title: 'Maximum-Likelihood-Schätzung führt zur binären Kreuzentropie',
        note: 'Diese Verlustfunktion ist strikt konvex, sodass der Gradientenabstieg nicht in lokalen Minima hängen bleibt.',
      },
      {
        title: 'Bemerkenswert schlichte Gradientenform',
        note: 'Erstaunlicherweise hat der Gradient der logistischen Regression dieselbe Struktur wie bei der linearen Regression – lediglich der Vorhersagewert wird durch die Sigmoid-Wahrscheinlichkeit ersetzt.',
      },
    ],
  },
  '1.3': {
    pros: [
      'Äußerst einfacher Algorithmus mit unmittelbar einsichtiger geometrischer Bedeutung jedes Updates',
      'Sehr geringer Speicherbedarf durch zeilenweises Online-Learning',
    ],
    cons: [
      'Kann linear nicht trennbare Probleme wie XOR nicht lösen',
      'Stoppt sofort bei fehlerfreier Trennung ohne Suche nach der maximalen Sicherheitsmarge (Verbesserung durch SVM)',
    ],
    useCases: [
      'Historischer Ausgangspunkt zum Verständnis künstlicher Neuronen und mehrschichtiger Perzeptrone (MLP)',
      'Schnelle Vorfilterung hochdimensionaler, dünnbesetzter und linear trennbarer Textdaten',
    ],
    symbolMeanings: [
      'Vorzeichenfunktion: gibt +1 für Werte ≥ 0 und -1 für Werte < 0 aus',
      'Gewichtsvektor, geometrisch orthogonal zur Trenngeraden und in Richtung des +1-Bereichs weisend',
      'Bias-Term, der den Abstand der Trenngeraden zum Koordinatenursprung steuert',
      'Update-Schrittweite (Lernrate); wird nur bei fehlklassifizierten Beispielen (yᵢ·f(xᵢ) ≤ 0) angewendet',
    ],
    derivationSteps: [
      {
        title: 'Prüfung der Fehlklassifikationsbedingung',
        note: 'Haben Label yᵢ ∈ {+1, -1} und linearer Score dasselbe Vorzeichen, ist das Produkt positiv (korrekt klassifiziert); bei ≤ 0 liegt ein Fehler vor.',
      },
      {
        title: 'Korrektur durch Ziehen und Schieben an fehlklassifizierten Punkten',
        note: 'Nach dem Update verschiebt sich der neue Score des Punktes zwingend um η‖xᵢ‖² in Richtung des wahren Labels yᵢ und baut den Fehler schrittweise ab.',
      },
      {
        title: 'Konvergenzsatz und das historische XOR-Dilemma',
        note: 'Der Satz von Novikoff beweist endliche Konvergenz bei linearer Trennbarkeit; bei überkreuzten XOR-Daten scheitert jedoch jede einzelne Gerade – der direkte Auslöser für mehrschichtige neuronale Netze (MLP).',
      },
    ],
  },
  '1.4': {
    pros: [
      'Extrem schnelles Training und Inferenz; überraschend stark bei kleinen Stichproben und hochdimensionalen Textmerkmalen',
      'Liefert von Natur aus eine generative Wahrscheinlichkeitsperspektive und ist robust gegen irrelevante Rauschmerkmale',
    ],
    cons: [
      'Bei stark korrelierten Merkmalen wird die Unabhängigkeitsannahme verletzt, wodurch Wahrscheinlichkeitsschätzungen oft übermäßig extrem (nahe 0 oder 1) ausfallen',
    ],
    useCases: [
      'Spam-E-Mail-Filter',
      'Hochgeschwindigkeits-Textklassifikation für Nachrichten und Sentimentanalyse',
      'Echtzeit-Baseline-Klassifikator für Datenströme',
    ],
    symbolMeanings: [
      'A-posteriori-Wahrscheinlichkeit: Wahrscheinlichkeit der Klasse c nach Beobachtung der Merkmale x',
      'A-priori-Wahrscheinlichkeit: Grundanteil der Klasse c im Datensatz',
      'Likelihood: Wahrscheinlichkeitsdichte des i-ten Merkmalswerts xᵢ gegeben Klasse c',
      'Evidenz-Normierungskonstante, die sicherstellt, dass alle A-posteriori-Wahrscheinlichkeiten in Summe 1 ergeben',
    ],
    derivationSteps: [
      {
        title: 'Anwendung des Satzes von Bayes zur Umkehrung bedingter Wahrscheinlichkeiten',
        note: 'Da der Nenner P(x) für alle Klassen identisch ist, genügt zum Größenvergleich allein der Zähler.',
      },
      {
        title: 'Bedingte Unabhängigkeit faktorisiert hochdimensionale gemeinsame Verteilungen',
        note: 'Dadurch sinkt die Anzahl zu schätzender Parameter drastisch, was selbst bei wenigen Datenpunkten ein stabiles Training erlaubt.',
      },
      {
        title: 'Gaußsche Naive-Bayes-Dichtefunktion',
        note: 'Für stetige Merkmale ergeben klassenweise Mittelwerte μ und Standardabweichungen σ achsenparallele Gauß-Ellipsen auf der 2D-Fläche.',
      },
    ],
  },
  '1.5': {
    pros: [
      'Keine Trainingszeit und vollständig nichtparametrisch; bildet komplexe nichtlineare Grenzen wie Halbmonde oder konzentrische Kreise mühelos ab',
      'Sehr intuitives Konzept, das sich direkt auf Empfehlungssysteme und Vektorsuche (ANN) erweitern lässt',
    ],
    cons: [
      'Die Inferenz erfordert zahlreiche Distanzberechnungen sowie die Speicherung aller Trainingsdaten; in hohen Dimensionen droht der „Fluch der Dimensionalität“',
    ],
    useCases: [
      'Nichtlineare Klassifikations-Baseline für kleine bis mittlere Datensätze',
      'Kollaborative Filterung in Empfehlungssystemen',
      'Weiterentwicklung zu Approximate Nearest Neighbors (HNSW) in RAG-Vektordatenbanken',
    ],
    symbolMeanings: [
      'Abstand zwischen Anfragepunkt x und dem j-ten Trainingsbeispiel (euklidische L2- oder Manhattan-L1-Distanz)',
      'Anzahl der abstimmenden nächsten Nachbarn (oft ungerade gewählt, um Gleichstände bei binärer Klassifikation zu vermeiden)',
      'Menge der K Trainingsbeispiele mit dem geringsten Abstand zum Anfragepunkt',
      'Indikatorfunktion: ergibt 1 bei erfüllter Bedingung, sonst 0',
    ],
    derivationSteps: [
      {
        title: 'Wahl der Distanzmetrik (L2 euklidisch vs. L1 Manhattan)',
        note: 'Die Höhenlinien gleichen Abstands sind bei L2 Kreise und bei L1 Rauten, was die Form lokaler Nachbarschaften unmittelbar verändert.',
      },
      {
        title: 'Sortierung nach Top-K und Mehrheitsentscheidung',
        note: 'Eine distanzgewichtete Variante (1/d) verleiht näher gelegenen Nachbarn ein höheres Stimmengewicht.',
      },
      {
        title: 'Bias-Varianz-Abwägung (Bias-Variance Tradeoff)',
        note: 'Durch Verschieben des K-Reglers lässt sich direkt beobachten, wie zersplitterte Inseln zu einer glatten Trennlinie verschmelzen.',
      },
    ],
  },
  '1.6': {
    pros: [
      'Hervorragende Generalisierung bei hochdimensionalen sowie kleinen bis mittleren Datensätzen',
      'Konvexe quadratische Programmierung garantiert das globale Optimum und stützt sich auf nur wenige Stützvektoren',
    ],
    cons: [
      'Hoher Rechenaufwand der Kernel-Matrix bei sehr großen Datensätzen (Millionen von Punkten)',
      'Erfordert sorgfältige Abstimmung der Hyperparameter C und σ',
    ],
    useCases: [
      'Genklassifikation in der Bioinformatik',
      'Handschrifterkennung und hochdimensionale Klassifikation bei moderater Stichprobengröße',
      'Stärkster nichtlinearer Klassifikator vor dem Aufstieg des Deep Learning',
    ],
    symbolMeanings: [
      'Lagrange-Multiplikator; nur „Stützvektoren“ erfüllen αᵢ > 0, für alle übrigen Punkte gilt αᵢ = 0',
      'Kernel-Funktion; berechnet Skalarprodukte im hochdimensionalen Merkmalsraum implizit ohne explizite Koordinatentransformation',
      'Soft-Margin-Strafparameter: größeres C toleriert weniger Fehlklassifikationen (engere Grenze), kleineres C erlaubt eine breitere Fehlertoleranzzone',
      'Breite des Gaußschen RBF-Kernels: kleines σ erzeugt spitze lokale Inseln, großes σ liefert glattere Entscheidungsgrenzen',
    ],
    derivationSteps: [
      {
        title: 'Primales Max-Margin-Optimierungsproblem (Soft-Margin Primal)',
        note: 'Die Gesamtbreite des Sicherheitskorridors beträgt 2/‖w‖; das Minimieren von ½‖w‖² entspricht somit exakt der Maximierung der Klassifikationsmarge.',
      },
      {
        title: 'Duales Problem und Dünnbesetztheit der Stützvektoren',
        note: 'Durch Lösung der dualen Multiplikatoren αᵢ (z. B. mittels SMO) wird die Entscheidungsgrenze ausschließlich von den wenigen Stützvektoren mit αᵢ > 0 festgelegt.',
      },
      {
        title: 'Nichtlineare Abbildung mittels Kernel-Trick',
        note: 'Der Gaußsche RBF-Kernel entspricht einer linearen Trennung in einem unendlichdimensionalen Raum, die bei Rückprojektion in 2D beliebig glatte geschlossene Grenzen formt.',
      },
    ],
  },
  '2.1': {
    pros: [
      'Vollständig transparentes White-Box-Regelwerk, direkt in if-else-Geschäftslogik überführbar',
      'Keine Merkmalsstandardisierung erforderlich und natürliche Modellierung nichtlinearer Interaktionen',
    ],
    cons: [
      'Ein einzelner tiefer Baum neigt stark zu Overfitting und reagiert sehr instabil auf kleine Datenänderungen (hohe Varianz)',
      'Achsenparallele Schnitte müssen schräge Trenngrenzen durch viele Treppenstufen annähern',
    ],
    useCases: [
      'Erklärbare Regelbäume für Kreditprüfung und medizinische Triage',
      'Zentraler schwacher Lerner (Weak Learner) für Random Forest und GBDT/XGBoost',
    ],
    symbolMeanings: [
      'Anteil der Klasse k im betrachteten Knoten; bei 100 % einer Klasse beträgt die Unreinheit 0',
      'Von CART verwendete Gini-Unreinheit; misst die Wahrscheinlichkeit, zwei zufällig gezogene Punkte unterschiedlichen Klassen zuzuordnen',
      'Von ID3/C4.5 verwendete Shannon-Entropie zur Messung der Klassenunordnung im Knoten',
      'Informationsgewinn (Information Gain): Abnahme der gewichteten Unreinheit durch einen Split (je größer, desto besser)',
    ],
    derivationSteps: [
      {
        title: 'Berechnung der Elternknoten-Unreinheit',
        note: 'Bei binärer Klassifikation erreicht die Gini-Unreinheit ihr Maximum von 0,5 bei einer 50/50-Mischung und sinkt bei voller Reinheit auf 0.',
      },
      {
        title: 'Prüfung aller Split-Kandidaten zur Minimierung der gewichteten Kind-Unreinheit',
        note: 'Über alle Merkmalsachsen j und Schwellenwerte t wird genau der Schnitt gewählt, der die gewichtete Unreinheit der beiden Kindknoten minimiert.',
      },
      {
        title: 'Rekursives Stoppen und Pruning gegen Overfitting',
        note: 'Ohne Begrenzung der Maximaltiefe zerlegt der Baum die Fläche in winzige Fragmente und lernt Rauschen auswendig – daher ist Pre- oder Post-Pruning unerlässlich.',
      },
    ],
  },
  '2.2': {
    pros: [
      'Hervorragende Resistenz gegen Overfitting und nahezu ohne aufwendiges Tuning sofort einsatzbereit',
      'Alle Bäume sind voneinander unabhängig und von Natur aus hochgradig parallelisierbar',
    ],
    cons: [
      'Der Speicherbedarf wächst linear mit der Baumzahl, und die Inferenzlatenz liegt über der eines einzelnen linearen Modells',
      'Schwache lineare Extrapolation außerhalb des beobachteten Trainingsbereichs',
    ],
    useCases: [
      'Zuverlässigstes Baseline-Modell für wirtschaftliche und industrielle Tabellendaten',
      'Rangfolge und Selektion über Merkmalswichtigkeit (Feature Importance)',
    ],
    symbolMeanings: [
      'Gesamtanzahl der parallel im Wald trainierten unabhängigen Entscheidungsbäume',
      'Der b-te Entscheidungsbaum, trainiert auf einer Bootstrap-Stichprobe des Datensatzes',
      'Paarweise Korrelation zwischen den Vorhersagen zweier Bäume (wird durch zufällige Merkmalsunterräume gesenkt)',
      'Hohe Ausgangsvarianz eines einzelnen tiefen Entscheidungsbaums',
    ],
    derivationSteps: [
      {
        title: 'Bootstrap-Ziehen mit Zurücklegen (Bagging)',
        note: 'Jeder Baum sieht nur rund 63,2 % eindeutige Datenpunkte; die restlichen 36,8 % (Out-of-Bag, OOB) dienen unmittelbar als kostenloses Validierungsset.',
      },
      {
        title: 'Dekorrelation durch zufällige Merkmalsauswahl (Feature Subsampling)',
        note: 'Bei jedem Split steht nur eine zufällige Teilmenge der Merkmale zur Wahl, damit nicht alle Bäume denselben dominanten Schnitt wählen und sich zu sehr ähneln (Reduktion von ρ).',
      },
      {
        title: 'Ensemble-Mittelung drückt die Varianz',
        note: 'Mit wachsender Baumzahl wird die Entscheidungsgrenze immer glatter und robuster, ohne wie beim Boosting mit steigender Baumzahl zu überanpassen.',
      },
    ],
  },
  '2.3': {
    pros: [
      'Verkettet extrem einfache einstufige Entscheidungsstümpfe zu einem hochpräzisen nichtlinearen Klassifikator mit stark reduziertem Bias',
      'Erzielt ohne komplexe Architektur eine hervorragende Margen-Generalisierung',
    ],
    cons: [
      'Empfindlich gegenüber Fehlbeschriftungen (Label Noise) und Ausreißern, da der exponentielle Verlust deren Gewichte fortwährend aufbläht',
    ],
    useCases: [
      'Klassische Echtzeit-Gesichtserkennung (Viola-Jones-Kaskadenklassifikator)',
      'Theoretisches und didaktisches Fundament des binären Boosting',
    ],
    symbolMeanings: [
      'Gewichtete Fehlerrate des schwachen Klassifikators hₜ in Runde t (muss < 0,5 sein, um besser als Raten zu liegen)',
      'Stimmgewicht des t-ten Entscheidungsstumpfs: je geringer die Fehlerrate, desto größer αₜ',
      'Bedeutungsgewicht des i-ten Datenpunkts in Runde t (in der Grafik direkt als Punktradius dargestellt)',
      'Normierungskonstante, die sicherstellt, dass die Summe aller Stichprobengewichte stets 1 beträgt',
    ],
    derivationSteps: [
      {
        title: 'Suche nach dem Entscheidungsstumpf (Decision Stump) mit minimalem gewichteten Fehler',
        note: 'Ein einstufiger Stumpf setzt nur einen einzigen horizontalen oder vertikalen Schnitt – allein schwach, fokussiert er dank der Gewichtsverteilung gezielt auf schwierige Fehlerpunkte.',
      },
      {
        title: 'Herleitung des Klassifikatorgewichts αₜ durch Minimierung des exponentiellen Verlusts',
        note: 'Bei εₜ = 0,5 gilt αₜ = 0 (kein Stimmgewicht); je näher εₜ an 0 liegt, desto größer wird αₜ.',
      },
      {
        title: 'Hochgewichten falsch klassifizierter und Abwerten korrekt klassifizierter Punkte',
        note: 'In der nächsten Runde wachsen die Kreise der schwierigen Beispiele an, lenken den neuen Stumpf gezielt dorthin und fügen sich zu einer starken nichtlinearen Grenze zusammen.',
      },
    ],
  },
  '2.4': {
    pros: [
      'Frei kombinierbar mit jeder differenzierbaren Verlustfunktion (MSE, Huber, Log-Loss, Ranking-Loss)',
      'Sehr geringer Bias; auf Tabellendaten deutlich genauer als Einzelbäume und die meisten klassischen Modelle',
    ],
    cons: [
      'Sequenzielle Abhängigkeit erzwingt rundenweisen Baumaufbau; zu viele Runden ohne Regularisierung führen zu Overfitting an Rauschen',
    ],
    useCases: [
      'Ranking von Suchmaschinenergebnissen (LambdaMART)',
      'Finanzrisikosteuerung, E-Commerce-Konversionsraten und Bedarfsprognosen',
    ],
    symbolMeanings: [
      'Bis Runde m kumulierte Ensemble-Vorhersagefunktion',
      'Pseudoresiduum; bei quadratischem Verlust exakt gleich yᵢ - Fₘ₋₁(xᵢ)',
      'Der m-te flache Regressionsbaum, der gezielt auf die Residuen rᵢₘ angepasst wird',
      'Lernrate (Shrinkage ∈ (0, 1]); kleine Aktualisierungsschritte beugen Overfitting wirksam vor',
    ],
    derivationSteps: [
      {
        title: 'Initialisierung in Runde 0 mit einem konstanten Mittelwert',
        note: 'Das Modell startet mit der einfachsten möglichen Basislinie: einer horizontalen Durchschnittslinie.',
      },
      {
        title: 'Berechnung des negativen Gradienten (Residuums) der aktuellen Vorhersage',
        note: 'Genau hierin liegt der „Gradientenabstieg im Funktionenraum“: jeder neue Baum hₘ approximiert die negative Gradientenrichtung.',
      },
      {
        title: 'Skaliertes Aufaddieren in das Gesamtmodell',
        note: 'Nach M Runden sinkt der MSE rapide; bei zu vielen Bäumen oder zu großem η beginnt das Modell jedoch im späten Verlauf Rauschen nachzuzeichnen.',
      },
    ],
  },
  '2.5': {
    pros: [
      'Integriert L1/L2- sowie Blattanzahl-Regularisierung direkt in die Zielfunktion – Spitzenreiter bei Generalisierung und Genauigkeit',
      'Unterstützt gelernte Standardrichtungen für fehlende Werte, Histogramm-Beschleunigung und verteiltes paralleles Splitting',
    ],
    cons: [
      'Viele abzustimmende Hyperparameter (γ, λ, max_depth, subsample usw.)',
      'Für unstrukturierte Rohdaten wie Bilder, Sprache oder Text bleibt Deep Learning überlegen',
    ],
    useCases: [
      'Seriensieger bei Kaggle-Wettbewerben auf Tabellendaten',
      'Finanz-Betrugserkennung, Echtzeit-Risikobepreisung und Klickratenprognose',
    ],
    symbolMeanings: [
      'Gradient erster Ordnung und Hesse-Ableitung zweiter Ordnung der Verlustfunktion bezüglich der aktuellen Vorhersage (bei MSE gilt hᵢ = 1)',
      'Summe der Gradienten bzw. Hesse-Terme aller Datenpunkte im j-ten Blattknoten',
      'Mindest-Gewinnschwelle je zusätzlichem Blatt – steuert direkt das Pruning',
      'L2-Regularisierung auf das Blattgewicht wⱼ; dämpft extreme Ausreißerspitzen zuverlässig',
    ],
    derivationSteps: [
      {
        title: 'Taylor-Entwicklung zweiter Ordnung der Zielfunktion (Newton-Perspektive)',
        note: 'Die Krümmungsinformation zweiter Ordnung erfasst gekrümmte Verluste (z. B. Log-Loss) präziser als ein reiner GBDT erster Ordnung.',
      },
      {
        title: 'Analytische Bestimmung des optimalen Blattgewichts wⱼ*',
        note: 'Wird λ im Nenner erhöht, schrumpfen Gewichte dünn besetzter Blätter kräftig Richtung 0 und widerstehen einzelnen Ausreißern.',
      },
      {
        title: 'Pruning-Entscheidung anhand des regularisierten Split-Gains',
        note: 'Erhöht man γ, lässt sich live beobachten, wie kleinteilige Verzweigungen sauber beschnitten werden und ein glatter Haupttrend verbleibt.',
      },
    ],
  },
  '3.1': {
    pros: [
      'Sehr schnelle Zeitkomplexität O(nKdT), problemlos skalierbar auf zig Millionen Punkte und Vektorquantisierung',
      'K-Means++ verbessert Konvergenzstabilität und finale SSE-Qualität spürbar',
    ],
    cons: [
      'Die Clusteranzahl K muss vorab festgelegt werden (häufig mittels Ellbogenmethode oder Silhouettenkoeffizient)',
      'Setzt kugelförmige, konvexe Cluster voraus und zerlegt Halbmonde oder konzentrische Ringe fehlerhaft',
    ],
    useCases: [
      'RFM-Kundensegmentierung im E-Commerce',
      'Farbquantisierung und Bildkompression',
      'Invertierte Datei-Buckets (IVF) in großen Vektordatenbanken',
    ],
    symbolMeanings: [
      'Zentroid des k-ten Clusters (arithmetisches Mittel aller Koordinaten dieser Gruppe)',
      'Menge der dem k-ten Zentroid zugeordneten Punkte (bildet eine konvexe Voronoi-Zelle)',
      'Abstand des Punktes x zum nächstgelegenen bisher ausgewählten Startzentroid',
      'Intra-Cluster-Fehlerquadratsumme (Inertia); nimmt in jeder Iteration monoton nicht zu bis zur Konvergenz',
    ],
    derivationSteps: [
      {
        title: 'Intelligente Initialisierung mit K-Means++ gegen schlechte lokale Optima',
        note: 'Weiter entfernt liegende isolierte Gruppen werden mit höherer Wahrscheinlichkeit als nächster Startzentroid gewählt – mit theoretischer O(log K)-Approximationsgarantie.',
      },
      {
        title: 'Schritt 1 (Zuordnung / Assignment): Partitionierung in Voronoi-Regionen',
        note: 'Jeder Punkt wird seinem nächsten Zentroid zugeordnet; Mittelsenkrechten zerlegen den Raum automatisch in K konvexe Zellen.',
      },
      {
        title: 'Schritt 2 (Aktualisierung / Update): Verschiebung der Zentroide zum Gruppenmittelpunkt',
        note: 'Schritt 1 und Schritt 2 wechseln sich ab, bis sich kein Zentroid mehr bewegt und lokale Konvergenz erreicht ist.',
      },
    ],
  },
  '3.2': {
    pros: [
      'Keine Vorabfestlegung von K nötig; ein einziges Dendrogramm bewahrt die gesamte mehrskalige Cluster-Historie',
      'Vollständig deterministisches Ergebnis ohne Zufallsinitialisierung',
    ],
    cons: [
      'Hoher Rechen- und Speicheraufwand für die Distanzmatrix (O(n² log n) bis O(n³)); ungeeignet für Millionen-Datensätze',
      'Einmal vorgenommene Fehlverschmelzungen lassen sich später nicht rückgängig machen',
    ],
    useCases: [
      'Heatmap-Clustering von Genexpressionsprofilen in der Bioinformatik',
      'Aufbau hierarchischer Themenbäume für Nachrichten und Dokumente',
    ],
    symbolMeanings: [
      'Single Linkage (kürzester Abstand): erkennt langgezogene Kettenstrukturen, ist jedoch anfällig für einzelne Rauschbrücken',
      'Complete Linkage (größter Abstand): bevorzugt kompakte, kugelförmige Cluster mit gleichmäßigem Durchmesser',
      'Average Linkage (UPGMA): robuster Kompromiss zwischen Single und Complete Linkage',
      'Horizontale Schnitthöhe im Dendrogramm: die Anzahl geschnittener vertikaler Äste bestimmt die Clusteranzahl',
    ],
    derivationSteps: [
      {
        title: 'Berechnung der paarweisen Distanzmatrix',
        note: 'Zu Beginn bildet jeder der n Datenpunkte einen eigenen Einzelcluster als Ausgangspunkt der agglomerativen Bottom-up-Verschmelzung.',
      },
      {
        title: 'Iteratives Verschmelzen des nächstgelegenen Clusterpaars (A, B)',
        note: 'Auf der Höhe h = d(A*, B*) verbindet eine horizontale Brücke im Dendrogramm beide Gruppen; insgesamt erfolgen n - 1 Verschmelzungen.',
      },
      {
        title: 'Horizontalschnitt im Dendrogramm für beliebige Granularität',
        note: 'Durch Verschieben der Schnittlinie lässt sich sofort zwischen grober und feiner Gruppierung wechseln, ohne den Algorithmus neu zu berechnen.',
      },
    ],
  },
  '3.3': {
    pros: [
      'Benötigt keine Vorgabe der Clusteranzahl K und trennt problemlos beliebige nichtkonvexe Formen wie Halbmonde oder Ringe',
      'Integrierte Erkennung von Ausreißern und Rauschen mit hoher Störungsresistenz',
    ],
    cons: [
      'Bei stark variierender Dichte zwischen Clustern stößt ein einzelnes globales ε an Grenzen (Verbesserung durch HDBSCAN)',
      'In hohen Dimensionen verliert die euklidische Distanz an Trennschärfe, was die Wahl von ε erschwert',
    ],
    useCases: [
      'Georäumliche GPS-Hotspots und Erkennung anomaler Bewegungsbahnen',
      'Objektsegmentierung und Rauschfilterung in 3D-LiDAR-Punktwolken',
    ],
    symbolMeanings: [
      'Nachbarschaftsradius (Epsilon); legt fest, wie nahe zwei Punkte beieinanderliegen müssen, um als direkt verbunden zu gelten',
      'Mindestanzahl an Nachbarn (inkl. des Punktes selbst), um als Kernpunkt (Core Point) zu gelten',
      'Randpunkt (Border Point): besitzt selbst weniger als MinPts Nachbarn, liegt aber im ε-Kreis eines Kernpunkts',
      'Rauschpunkt (Noise): weder Kernpunkt noch in der Nachbarschaft eines Kernpunkts; wird automatisch als Ausreißer grau markiert',
    ],
    derivationSteps: [
      {
        title: 'Identifikation der Kernpunkte (Core Points)',
        note: 'Kernpunkte in dichten Regionen fungieren als Keimzellen für das Wachstum einzelner Cluster.',
      },
      {
        title: 'Kettenexpansion durch Dichte-Erreichbarkeit (Density-Reachability per BFS)',
        note: 'Solange Kernpunkte entlang des Weges ineinandergreifen, verfolgt der Algorithmus beliebig gekrümmte Mannigfaltigkeiten (z. B. Halbmonde oder Ringe) lückenlos.',
      },
      {
        title: 'Automatische Markierung von Ausreißern',
        note: 'Anders als K-Means, das Rauschen gewaltsam einem Cluster zuordnet und dessen Zentroid verzerrt, bleibt DBSCAN von Ausreißern unbeeinflusst.',
      },
    ],
  },
}
