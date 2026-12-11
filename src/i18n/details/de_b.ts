import type { LocalizedUnitDetail } from '../types'

export const DE_UNITS_B: Record<string, LocalizedUnitDetail> = {
  '3.4': {
    pros: [
      'Liefert vollständige Wahrscheinlichkeitsdichten sowie weiche Cluster-Zugehörigkeiten und passt sich schräg gestreckten Ellipsen und überlappenden Gruppen optimal an',
      'Als generatives Wahrscheinlichkeitsmodell direkt für Dichteschätzung und dichte-basierte Anomalieerkennung nutzbar',
    ],
    cons: [
      'Der EM-Algorithmus reagiert empfindlich auf Startwerte und benötigt eine leichte Regularisierung, um singuläre Kovarianzkollapse zu vermeiden',
    ],
    useCases: [
      'Akustische Modellierung in der Sprach- und Sprechererkennung',
      'Erkennung von Marktregimen in der Finanzwelt (Regime Detection)',
      'Weiche Kundensegmentierung mit überlappenden Profilen',
    ],
    symbolMeanings: [
      'A-priori-Mischungsgewicht der k-ten Gauß-Komponente (Summe über alle Komponenten gleich 1)',
      'Mittelwertvektor und 2×2-Kovarianzmatrix der k-ten Gruppe (bestimmen Lage, Neigung und Streckung der Ellipse)',
      'Verantwortlichkeit (Responsibility): weiche A-posteriori-Wahrscheinlichkeit, dass Punkt i zur k-ten Gauß-Komponente gehört',
      'Gesamt-Log-Likelihood; der EM-Algorithmus garantiert eine monotone Steigerung in jeder Iteration',
    ],
    derivationSteps: [
      {
        title: 'E-Schritt (Expectation): Berechnung der weichen Verantwortlichkeiten γᵢₖ',
        note: 'Anhand der aktuellen Dichtewerte aller Ellipsen wird jeder Punkt anteilig und probabilistisch den Gruppen zugeordnet.',
      },
      {
        title: 'M-Schritt (Maximization): Gewichtete Aktualisierung von Mittelwerten, Kovarianzen und Gewichten',
        note: 'Jeder Datenpunkt trägt entsprechend seiner Verantwortlichkeit zur neuen Position, Rotation und Streckung jeder Ellipse bei.',
      },
      {
        title: 'Monotone Konvergenz zu einem Maximum der Log-Likelihood',
        note: 'Über die Jensensche Ungleichung lässt sich beweisen, dass EM den Wert nie verringert – nach dem Training können zudem direkt neue Stichproben aus den Gauß-Komponenten generiert werden.',
      },
    ],
  },
  '4.1': {
    pros: [
      'Besitzt eine exakte analytische Lösung, rechnet sehr schnell und entfernt lineare Korrelationen zwischen Merkmalen vollständig',
      'Filtert bei der Dimensionsreduktion zugleich hochfrequentes Rauschen in Nebenrichtungen heraus',
    ],
    cons: [
      'Auf lineare Orthogonalprojektionen beschränkt; kann gekrümmte nichtlineare Mannigfaltigkeiten (wie die Swiss Roll) nicht entfalten',
      'Empfindlich gegenüber unterschiedlichen Merkmalsskalen – erfordert in der Praxis meist vorherige Standardisierung',
    ],
    useCases: [
      'Dimensionsreduktion und Entstörung hochdimensionaler Sensor- und Gendaten',
      'Merkmalskompression zur Beschleunigung nachgelagerten ML-Trainings',
      'Eigenfaces für die Gesichtsbildanalyse',
    ],
    symbolMeanings: [
      'Kovarianzmatrix der zentrierten Daten (symmetrisch und positiv semidefinit)',
      'Zueinander orthogonale Eigenvektoren: Richtungen der ersten (PC1) und zweiten Hauptkomponente (PC2)',
      'Zugehörige Eigenwerte; entsprechen exakt der Varianz der Daten nach Projektion auf die jeweilige Hauptachse (im 2D-Simulator gilt d = 2)',
      'Anteil erklärter Varianz (Explained Variance Ratio); misst, wie viel Originalinformation nach der Kompression erhalten bleibt',
    ],
    derivationSteps: [
      {
        title: 'Zentrierung auf Mittelwert null und Aufbau der Kovarianzmatrix',
        note: 'Zunächst wird der Schwerpunkt der Punktwolke in den Ursprung verschoben, damit die Rotationsachsen durch das Datenzentrum verlaufen.',
      },
      {
        title: 'Maximierung der Projektionsvarianz ⇔ Minimierung des Rekonstruktionsfehlers',
        note: 'Nach dem Satz des Pythagoras bleibt die Gesamtvarianz konstant: je größer das Quadrat der Projektionslänge, desto kleiner zwingend das Quadrat des senkrechten Fehlerabstands.',
      },
      {
        title: 'Lagrange-Multiplikatoren führen auf das Eigenwertproblem',
        note: 'Der Eigenvektor zum größten Eigenwert λ₁ liefert die global optimale Kompressionsachse PC1.',
      },
    ],
  },
  '4.2': {
    pros: [
      'Exzellent geeignet zur Visualisierung hochdimensionaler Wort-Embeddings und verborgener Merkmale tiefer Netze als klare Cluster-Karten',
      'Entfaltet nichtlineare Mannigfaltigkeiten, an denen lineare PCA scheitert',
    ],
    cons: [
      'Absolute Abstände zwischen Clustern sowie Clustergrößen hängen von der Perplexity ab und dürfen nicht direkt als reale Distanzen gedeutet werden',
      'Nichtparametrische Abbildung (neue Punkte lassen sich nicht direkt projizieren) mit deutlich höherem Rechenaufwand als PCA',
    ],
    useCases: [
      'Zelltyp-Atlanten in der Einzelzell-RNA-Sequenzierung',
      'Visualisierung von LLM-Wortvektoren sowie versteckten Merkmalen aus CNNs und Transformern',
    ],
    symbolMeanings: [
      'Symmetrische paarweise Nachbarschaftswahrscheinlichkeit im hochdimensionalen Raum mittels Gauß-Kernel',
      'Ähnlichkeit im 2D-Zielraum auf Basis einer schwerschwänzigen Student-t-Verteilung (Cauchy) mit 1 Freiheitsgrad',
      'Perplexity (effektive Nachbarzahl, typisch 5–50); steuert die lokale Sichtweite des hochdimensionalen Gauß-Kernels',
      'Eingebettete 2D-Koordinaten des i-ten Datenpunkts auf der Visualisierungsebene',
    ],
    derivationSteps: [
      {
        title: 'Kalibrierung bedingter Nachbarschaftswahrscheinlichkeiten im Hochdimensionalen über die Perplexity',
        note: 'Niedrige Perplexity fokussiert auf nächste Nachbarn (fragmentierte Gruppen); höhere Perplexity berücksichtigt größere übergeordnete Strukturen.',
      },
      {
        title: 'Schwerschwänzige Student-t-Verteilung im Zielraum löst das Crowding-Problem',
        note: 'Durch die schweren Ränder rücken mittel- bis weit entfernte Punkte in 2D stärker auseinander, um kleine hochdimensionale Wahrscheinlichkeiten abzubilden – die Clustergrenzen werden gestochen scharf.',
      },
      {
        title: 'Kraftgerichteter Gradientenabstieg (Gleichgewicht aus Anziehung und Abstoßung)',
        note: 'Bei pᵢⱼ > qᵢⱼ (hochdimensional nah, in 2D fern) wirkt eine anziehende Kraft, im umgekehrten Fall eine abstoßende Kraft, bis eine geringe KL-Divergenz erreicht ist.',
      },
    ],
  },
  '4.3': {
    pros: [
      'Lineare Zeitkomplexität O(T·ψ log ψ) und minimaler Speicherbedarf – ideal für Echtzeit-Streaming-Überwachung',
      'Vollständig unüberwacht und distanzfrei; unempfindlich gegenüber Skalierungen oder mehrgipfligen Normalclustern',
    ],
    cons: [
      'Gelegentliche Artefakte entlang von Koordinatenachsen („Geistercluster“, verbesserbar durch schräge Schnitte im Extended Isolation Forest)',
      'In sehr hohen Dimensionen verwässern viele irrelevante Rauschachsen die Wahrscheinlichkeit wirksamer Schnitte',
    ],
    useCases: [
      'Echtzeit-Erkennung von Kreditkartenbetrug und anomalen Transaktionen',
      'Fehler- und Störungsdiagnose an Industrieanlagen und Sensoren',
      'Identifikation verdächtigen Netzwerkverkehrs in der IT-Sicherheit',
    ],
    symbolMeanings: [
      'Schnitt-Tiefe von der Wurzel bis zum Blatt, um Punkt x in einem einzelnen zufälligen Isolationsbaum (iTree) zu isolieren',
      'Durchschnittliche Isolationspfadlänge von Punkt x über alle iTrees im Wald',
      'Theoretische mittlere Pfadlänge eines binären Suchbaums mit n Knoten (Normierungsreferenz)',
      'Anomalie-Score ∈ (0, 1]: Werte nahe 1 stehen für extrem kurze Pfade (hohe Anomalie), Werte unter 0,5 für Normalpunkte',
    ],
    derivationSteps: [
      {
        title: 'Vollständig zufälliger Aufbau der Isolationsbäume (iTrees)',
        note: 'Es werden weder Labels noch Distanzen oder Dichten benötigt – lediglich blitzschnelle zufällige Intervallschnitte.',
      },
      {
        title: 'Mittelung der Pfadlänge E(h(x)) über viele Bäume',
        note: 'Der Durchschnitt über den Wald eliminiert Zufallsschwankungen einzelner Bäume: Ausreißer werden fast immer schon in sehr geringer Tiefe isoliert.',
      },
      {
        title: 'Abbildung auf den normierten Anomalie-Score s(x, n)',
        note: 'Der Score liegt intuitiv zwischen 0 und 1; ein einfacher Schwellenwert (z. B. s > 0,62) genügt zur sofortigen Alarmauslösung.',
      },
    ],
    crossLinkNote: 'Für tiefe nichtlineare Kompression und Anomalieerkennung über Rekonstruktionsfehler siehe ergänzend „6.5 Autoencoder & Variational Autoencoder (AE / VAE)“.',
  },
  '5.1': {
    pros: [
      'Universelle Approximationsfähigkeit; löst mühelos XOR, konzentrische Kreise und komplexe nichtlineare Grenzen',
      'Grundbaustein sämtlicher tiefer Architekturen sowie der FFN-Teilschichten in Transformern',
    ],
    cons: [
      'Die Parameterzahl vollvernetzter Schichten wächst quadratisch mit der Eingabedimension; für Bilder und lange Sequenzen fehlt der passende induktive Bias (hierfür CNNs / Transformer)',
    ],
    useCases: [
      'Tiefe Klassifikation und Regression auf Tabellendaten',
      'Positionsweise Feed-Forward-Schichten (FFN) in jedem Transformer-Block',
    ],
    symbolMeanings: [
      'Aktivierungsvektor der Neuronen in Schicht l (h⁽⁰⁾ entspricht den ursprünglichen Eingabemerkmalen x)',
      'Lernbare Gewichtsmatrix und Bias-Vektor der Schicht l (Strichstärke und Farbe der Verbindungen zeigen Betrag und Vorzeichen)',
      'Elementweise angewandte nichtlineare Aktivierungsfunktion (z. B. Tanh, ReLU), die dem Netz die Raumkrümmung ermöglicht',
      'Vorhergesagte Wahrscheinlichkeit oder Zielgröße der Ausgabeschicht, optimiert per Backpropagation',
    ],
    derivationSteps: [
      {
        title: 'Verborgene Repräsentationstransformation einer einzelnen Schicht',
        note: 'Jedes verborgene Neuron wirkt als eigener Merkmalsdetektor und spannt gemeinsam einen neuen hochdimensionalen Repräsentationsraum auf.',
      },
      {
        title: 'Warum nichtlineare Aktivierungsfunktionen unverzichtbar sind',
        note: 'Ohne nichtlineares σ kollabieren selbst hundert gestapelte lineare Schichten mathematisch zu einem einzigen linearen Klassifikator und scheitern an XOR.',
      },
      {
        title: 'Universelles Approximationstheorem',
        note: 'Mit hinreichend breiter verborgener Schicht und nichtlinearer Aktivierung kann bereits ein Netz mit einer Hidden Layer jede stetige Funktion auf kompakten Mengen beliebig genau annähern.',
      },
    ],
  },
  '5.2': {
    pros: [
      'ReLU und GELU sind rechnerisch sehr schnell und verhindern das Verschwinden der Gradienten in tiefen Netzen wirksam',
      'Leaky ReLU und GELU beheben das Problem toter Neuronen mit Null-Gradient im negativen Bereich',
    ],
    cons: [
      'Sigmoid und Tanh sättigen in tiefen verborgenen Schichten rasch; heute werden sie meist nur noch für Ausgabewahrscheinlichkeiten oder Gating-Ventile (z. B. LSTM/GRU) genutzt',
    ],
    useCases: [
      'CNNs (ReLU / SiLU)',
      'Transformer und große Sprachmodelle (GELU / SwiGLU)',
      'Gating-Mechanismen in rekurrenten Netzen und Wahrscheinlichkeitsausgaben (Sigmoid / Softmax)',
    ],
    symbolMeanings: [
      'Linear gewichtete Eingabe eines Neurons (Pre-Activation)',
      'Erste Ableitung der Aktivierungsfunktion; bestimmt, welcher Anteil des Gradienten bei Backpropagation an die vorherige Schicht durchgereicht wird',
      'Kumulative Verteilungsfunktion (CDF) der Standardnormalverteilung – macht GELU rund um den Ursprung glatt differenzierbar',
      'Multiplikativer Gradientenskalierungsfaktor nach Rückwärtsmultiplikation über L tiefe Schichten',
    ],
    derivationSteps: [
      {
        title: 'Sigmoid-Sättigung und Ableitungsobergrenze 0,25',
        note: 'Selbst am günstigsten Punkt z = 0 schrumpft der Gradient pro Schicht auf höchstens 25 %; in der Sättigungszone |z| > 4 fällt die Ableitung praktisch auf 0.',
      },
      {
        title: 'ReLU durchbricht den Fluch verschwindender Gradienten',
        note: 'Im positiven Bereich beträgt die Steigung konstant 1, sodass mehrfache Produkte nicht abklingen; geraten Gewichte dauerhaft ins Negative, droht jedoch „Dead ReLU“ (Abhilfe durch Leaky ReLU).',
      },
      {
        title: 'Standard moderner Transformer: GELU / SwiGLU',
        note: 'Statt eines harten Knicks bleibt im negativen Bereich eine sanfte Krümmung erhalten – heute Standard in GPT, BERT und modernen LLMs.',
      },
    ],
  },
  '5.3': {
    pros: [
      'Reverse-Mode Automatic Differentiation berechnet in einem einzigen Rückwärtsdurchlauf alle Parametergradienten mit gleicher Komplexitätsordnung wie der Vorwärtspass',
      'Bildet den zentralen Differenzierungskern von PyTorch, JAX und TensorFlow',
    ],
    cons: [
      'Zwischenaktivierungen des Vorwärtspasses müssen zwischengespeichert werden (Activation Memory); sehr tiefe Netze benötigen Gradient Checkpointing zur Speicherreduktion',
    ],
    useCases: [
      'Zentrale Trainings-Engine aller modernen neuronalen Netze, CNNs, Transformer und LLMs',
    ],
    symbolMeanings: [
      'Vorwärtsausgabe (Vorhersage) des Berechnungsgraphen und wahrer Zielwert',
      'Quadratischer Fehlerverlust mit besonders einfacher partieller Ableitung (ŷ - y) nach ŷ',
      'Von nachgelagerten Knoten zurückgeführter Gradient (Upstream Gradient)',
      'Lokale Ableitung eines einzelnen Rechenknotens (Local Gradient), die per Produkt an die Eingänge weitergereicht wird',
    ],
    derivationSteps: [
      {
        title: 'Vorwärtspass (Forward Pass) speichert Zwischenwerte',
        note: 'Jeder Knoten hält sein Zwischenergebnis im Speicher bereit (Hauptursache des hohen VRAM-Bedarfs großer Modelle), um es im Rückwärtspass für die Ableitung zu nutzen.',
      },
      {
        title: 'Rückwärtspass (Backward Pass) wendet Knoten für Knoten die Kettenregel an',
        note: 'Die klassische Merkregel am Multiplikationsknoten (×) lautet: „Gradient kreuzweise mit dem jeweils anderen Eingabewert multiplizieren.“',
      },
      {
        title: 'Rückführung durch die Aktivierungsfunktion bis zur ersten Gewichtsschicht',
        note: 'Abschließend rücken alle Gewichte synchron einen kleinen Schritt in negativer Gradientenrichtung nach, wodurch der Verlust L sofort sinkt.',
      },
    ],
  },
  '5.4': {
    pros: [
      'Stabilisiert die Aktivierungsverteilungen deutlich, erlaubt höhere Lernraten und erschließt hunderte Schichten tiefe Architekturen',
      'LayerNorm/RMSNorm in Kombination mit Residual-Verbindungen sind die beiden tragenden Säulen moderner Transformer',
    ],
    cons: [
      'BatchNorm wird bei sehr kleinen Batch-Größen statistisch instabil und erfordert laufende Mittelwerte für das unterschiedliche Verhalten in Training und Inferenz',
    ],
    useCases: [
      'Visuelle Backbones wie ResNet und ConvNeXt',
      'Pre-Norm-Residual-Blöcke in GPT, Llama und Gemini',
    ],
    symbolMeanings: [
      'Statistischer Mittelwert und Varianz (BN über Stichproben eines Batches; LN über die Merkmale einer einzelnen Stichprobe)',
      'Lernbare Skalierungs- und Verschiebungsparameter, damit das Netz bei Bedarf die Originalverteilung wiederherstellen kann',
      'Dropout-Wahrscheinlichkeit für zufälliges Nullsetzen; aktive Neuronen werden durch (1 - p) geteilt, um den Erwartungswert konstant zu halten',
      'Identitätsmatrix-Term der Residual-Abkürzung in der Backpropagation, der verlustfreien Gradientenfluss bis in frühe Schichten sichert',
    ],
    derivationSteps: [
      {
        title: 'Unterschiedliche Statistikachsen bei BatchNorm vs. LayerNorm',
        note: 'BatchNorm normiert pro Kanal über den gesamten Batch; LayerNorm normiert für jeden Datenpunkt (oder jedes Token) unabhängig und verhält sich bei variablen Sequenzlängen und in der Inferenz völlig konsistent.',
      },
      {
        title: 'Inverted Dropout verhindert Koadaptation von Neuronen',
        note: 'Durch zufälliges Deaktivieren einzelner Neuronen und Hochskalieren der verbleibenden Werte wird das Netz zu redundanten, robusten Repräsentationen gezwungen.',
      },
      {
        title: 'Residual-Verbindungen öffnen die Gradientenautobahn in der Tiefe',
        note: 'Beim Ausmultiplizieren bleibt stets der konstante Summand 1 erhalten – selbst bei sehr kleinen Schichtgradienten strömt das Fehlersignal ungehindert über die Abkürzung.',
      },
    ],
  },
  '6.1': {
    pros: [
      'Gewichtsteilung verkleinert die Parameterzahl drastisch und verleiht räumliche Lokalität sowie Translationsäquivarianz',
      'Hervorragend hardwareoptimiert für Bilderkennung und Echtzeit-Inferenz auf Edge-Geräten',
    ],
    cons: [
      'Das rezeptive Feld einer einzelnen Schicht ist auf die Kernel-Größe begrenzt; globale Fernabhängigkeiten erfordern sehr tiefe Stapelung oder Kombination mit ViT-Attention',
    ],
    useCases: [
      'Bildklassifikation, Objekterkennung (YOLO) und semantische Segmentierung',
      'Medizinische CT/MRT-Befundung und visuelle Wahrnehmung im autonomen Fahren',
    ],
    symbolMeanings: [
      'Eingabebild oder Merkmalskarte der vorherigen Schicht (im Labor eine interaktiv zeichenbare 5×5-Pixelmatrix)',
      'Geteilter 3×3-Faltungskern (z. B. vertikaler Kantendetektor [1, 0, -1]) samt Bias-Term b',
      'Schrittweite (Stride) und Randauffüllung mit Nullen (Padding), die gemeinsam die Ausgabegröße O bestimmen',
      'Nach linearer Kreuzkorrelation und Bias-Addition angewandte ReLU-Funktion: blendet negative Antworten aus und betont positive Merkmalsreaktionen',
    ],
    derivationSteps: [
      {
        title: 'Diskrete Kreuzkorrelation im lokalen rezeptiven Feld',
        note: 'Deep-Learning-Frameworks implementieren meist eine diskrete Kreuzkorrelation ohne Kernel-Spiegelung: pro Fensterposition erfolgen 9 Multiplikationen und Additionen plus ReLU unter vollem Erhalt der 2D-Nachbarschaft.',
      },
      {
        title: 'Gewichtsteilung bewirkt Translationsäquivarianz',
        note: 'Das gesamte Bild teilt sich nur 9 Filtergewichte statt hunderter vollvernetzter Verbindungen, was Overfitting drastisch reduziert.',
      },
      {
        title: 'Ausgabedimension (5×5-Eingabe, 3×3-Filter, Stride = 1)',
        note: 'Durch mehrfache Faltung und Pooling wächst das rezeptive Feld schichtweise an – von einfachen Kanten über Augen und Räder bis zur vollständigen Objektsemantik.',
      },
    ],
  },
  '6.2': {
    pros: [
      'Verarbeitet Sequenzen beliebiger Länge mit konstanter, längenunabhängiger Parameteranzahl',
      'Online-Streaming-Inferenz benötigt nur konstanten O(1)-Speicher für den verborgenen Zustand hₜ',
    ],
    cons: [
      'Langfristige Abhängigkeiten leiden unter verschwindenden Gradienten, und die zeitliche Verkettung verhindert vollparalleles Training',
    ],
    useCases: [
      'Modellierung kurzer Zeitreihen und Sensorsignale',
      'Zentrale konzeptionelle Brücke zu modernen Zustandsraummodellen (Mamba / SSM)',
    ],
    symbolMeanings: [
      'Eingabesignal zum Zeitschritt t (z. B. Wortvektor, Börsenkurs oder Sprachframe)',
      'Verborgener Gedächtniszustand im Schritt t, der die gesamte Historie von t = 1 bis t komprimiert',
      'Über alle Zeitschritte hinweg identisch geteilte rekurrente Gewichtsmatrix und Eingabegewichtsmatrix',
      'Langes Gradientenprodukt bei Backpropagation Through Time (BPTT), das zu Verschwinden oder Explosion neigt',
    ],
    derivationSteps: [
      {
        title: 'Zeitliches Entrollen (Unrolling in Time) und Gewichtsteilung',
        note: 'Entrollt entspricht ein RNN einem tiefen Netz, das in jeder Schicht exakt dieselben Gewichte nutzt – dadurch lassen sich beliebig lange Sequenzen verarbeiten.',
      },
      {
        title: 'Exponentieller Zerfall oder Explosion bei Backpropagation Through Time (BPTT)',
        note: 'Für |Wₕₕ| < 1 schrumpft der Gradient exponentiell (Vergessen entfernten Kontexts); für |Wₕₕ| > 1 explodiert er zu NaN und erfordert Gradient Clipping.',
      },
      {
        title: 'Motivation für gegatete rekurrente Architekturen (LSTM / GRU)',
        note: 'Dieses Defizit motivierte direkt die nachfolgenden Einheiten 6.3 LSTM und 6.4 GRU zum Schutz des Langzeitgedächtnisses über Steuerventile.',
      },
    ],
  },
  '6.3': {
    pros: [
      'Der additive Zellzustandskanal mildert das Verschwinden langfristiger Gradienten drastisch ab',
      'Intuitives und leistungsstarkes Gating-Design, das NLP, Spracherkennung und Zeitreihen fast ein Jahrzehnt lang dominierte',
    ],
    cons: [
      'Vier Gewichtsmatrizen pro Zeitschritt bedeuten viele Parameter; die sequenzielle Berechnung verhindert satzweises paralleles Training wie beim Transformer',
    ],
    useCases: [
      'Multivariate Zeitreihenprognosen in Finanz- und Industrieanwendungen',
      'Spracherkennung, Sensor-Anomalieüberwachung und Steuerungssequenzen',
    ],
    symbolMeanings: [
      'Zeitübergreifendes Langzeit-Zellzustands-Förderband (Cell State), das linear-additiv aktualisiert wird',
      'Vergessens-Gate (Forget Gate ∈ [0, 1]): nahe 1 bewahrt alte Erinnerungen fast vollständig, nahe 0 löscht sie konsequent',
      'Eingabe-Gate (Schreibanteil) und per tanh erzeugter Kandidat für neue Gedächtnisinhalte',
      'Ausgabe-Gate und der nach außen gegebene kurzfristige verborgene Zustand hₜ',
    ],
    derivationSteps: [
      {
        title: 'Schritt 1: Das Forget Gate filtert den bisherigen Zellzustand',
        note: 'Bei fₜ = 0,96 fließen 96 % des Langzeitgedächtnisses unverändert weiter; bei einem Themenwechsel kann fₜ auf 0,1 sinken und Platz für Neues schaffen.',
      },
      {
        title: 'Schritt 2: Das Input Gate schreibt neue Kandidateninformation ein',
        note: 'Entscheidend ist das additive Update (+): Bei Backpropagation gilt ∂Cₜ/∂Cₜ₋₁ ≈ fₜ – bei geöffnetem Forget Gate fließt der Gradient über dutzende Schritte ohne zu verschwinden.',
      },
      {
        title: 'Schritt 3: Das Output Gate wählt den aktuellen verborgenen Zustand aus',
        note: 'Der langfristige Zellzustand wird in (-1, 1) komprimiert und vom Output Gate gezielt auf den im aktuellen Schritt benötigten Anteil gefiltert.',
      },
    ],
  },
  '6.4': {
    pros: [
      'Kommt im Vergleich zum LSTM mit einem Zustandsvektor und einem Gate weniger aus – rechnet schneller und neigt bei kleinen Datensätzen weniger zu Overfitting',
      'Komplementäre Gewichte (1 - z) und z halten Erhalt und Überschreiben numerisch stabil',
    ],
    cons: [
      'Bei sehr langen und komplexen Sequenzen etwas geringere Feinsteuerung als beim LSTM mit getrenntem Zell- und verborgenem Zustand',
      'Bleibt durch die sequenzielle Rekursion ebenso nicht zeitschrittübergreifend parallelisierbar',
    ],
    useCases: [
      'Echtzeit-Sprachaktivierung auf Edge-Geräten',
      'Leichtgewichtige Sensor- und Finanzzeitreihenprognosen',
    ],
    symbolMeanings: [
      'Update-Gate (zₜ ∈ [0, 1]): vereint Vergessen und Einschreiben in einem komplementären Regler',
      'Reset-Gate (rₜ ∈ [0, 1]): steuert, wie viel Vergangenheit bei der Bildung des neuen Kandidatenzustands ausgeblendet wird',
      'Durch das Reset-Gate gefilterter und mit der neuen Eingabe xₜ verschmolzener Gedächtniskandidat',
      'Vorheriger und aktualisierter vereinheitlichter verborgener Zustand',
    ],
    derivationSteps: [
      {
        title: 'Das Reset Gate steuert das Ausblenden der Vergangenheit für die aktuelle Eingabe',
        note: 'Strebt rₜ → 0, hängt der Kandidatenzustand allein von der aktuellen Eingabe xₜ ab – gleichbedeutend mit einem Zurücksetzen des Kurzzeitkontexts.',
      },
      {
        title: 'Das Update Gate führt eine komplementäre Konvexkombination aus',
        note: 'Bei zₜ = 0 wird der alte Zustand exakt kopiert (Gradientendurchgang 1,0); bei zₜ = 1 wird er vollständig durch den neuen Zustand ersetzt.',
      },
      {
        title: 'Effizienzvergleich gegenüber dem LSTM',
        note: 'Auf kleinen bis mittleren Zeitreihendatensätzen konvergiert das GRU häufig schneller und erreicht eine dem LSTM ebenbürtige Güte.',
      },
    ],
  },
  '6.5': {
    pros: [
      'Leistungsstarke nichtlineare Dimensionsreduktion und zugleich effektives Werkzeug für unüberwachte Anomalieerkennung',
      'VAEs bilden den unverzichtbaren visuellen Kompressionskern moderner latenter Diffusionsmodelle (Stable Diffusion / Sora)',
    ],
    cons: [
      'Unter reinem pixelweisem MSE-Verlust wirken direkt von einem VAE generierte Naturfotos häufig etwas weich oder unscharf',
    ],
    useCases: [
      'Industrielle AOI-Fehlererkennung mittels Rekonstruktionsfehler',
      'Bildkompressions-Encoder/Decoder für Latent-Diffusion-Modelle',
      'Merkmalskompression für Wirkstoffmoleküle und anomale Audiosignale',
    ],
    symbolMeanings: [
      'Ursprüngliches 5×5-Eingabemuster und vom Decoder rekonstruiertes Ausgabemuster',
      'Komprimierte 2D-Latentraum-Koordinaten im Engpass (Bottleneck)',
      'Mittlerer quadratischer Rekonstruktionsfehler (MSE): niedrig bei gelernten Normalmustern, stark erhöht bei Anomalien',
      'VAE-Reparametrisierungstrick, der trotz zufälliger Stichprobenziehung die Gradientenrückführung per Backpropagation ermöglicht',
    ],
    derivationSteps: [
      {
        title: 'Der Encoder komprimiert in einen niedrigdimensionalen Informationsengpass',
        note: 'Da die Engpassdimension deutlich kleiner als die Eingabe ist, verwirft das Netz Rauschen und bewahrt nur die wesentlichen geometrischen Formfaktoren.',
      },
      {
        title: 'Der Decoder rekonstruiert und erkennt Anomalien über den Fehler (Verbindung zu Layer 4)',
        note: 'Ein ausschließlich auf Gutteilen trainiertes Modell kann unbekannte Defektmuster nicht treu komprimieren – der MSE dient daher als erstklassiger unüberwachter Anomalie-Score.',
      },
      {
        title: 'KL-Regularisierung im VAE schafft einen stetigen, interpolierbaren Generierungsraum',
        note: 'Sie verhindert isolierte Inseln im Latentraum, sodass gleitende Übergänge zwischen beliebigen 2D-Punkten fließend neue, plausible Muster dekodieren.',
      },
    ],
    crossLinkNote: 'Diese Einheit liefert zugleich die tiefe nichtlineare Umsetzung zu Layer 4 („Kompression & Anomalieerkennung“) – testen Sie „Anomales Rauschen einspeisen“ und beobachten Sie den sprunghaften Anstieg des MSE!',
  },
  '6.6': {
    pros: [
      'Erzeugt äußerst scharfe synthetische Beispiele in nur einem einzigen Vorwärtspass (wesentlich schneller als mehrstufige Diffusion)',
      'Benötigt keine explizite parametrische Annahme über die Wahrscheinlichkeitsdichte der Daten',
    ],
    cons: [
      'Das gleichzeitige Minimax-Training zweier Netze neigt zu Oszillation, Divergenz oder „Mode Collapse“ (der Generator erzeugt nur noch ein einziges einförmiges Muster)',
    ],
    useCases: [
      'Hochauflösende Gesichtssynthese (StyleGAN) und Bild-Super-Resolution',
      'Bild-zu-Bild-Stilübertragung (CycleGAN / Pix2Pix)',
    ],
    symbolMeanings: [
      'Zufälliger latenter Rauschvektor als Eingabe des Generators (z. B. Gauß- oder Gleichverteilung)',
      'Generatornetz, das einfaches Rauschen in eine realistische künstliche Verteilung p_G überführt',
      'Vom Diskriminator geschätzte Wahrscheinlichkeit ∈ (0, 1), dass x aus den echten Daten stammt',
      'Nash-Gleichgewicht: Deckt sich p_G perfekt mit der wahren Verteilung, kann der optimale Diskriminator nur noch wie beim Münzwurf 50 % raten',
    ],
    derivationSteps: [
      {
        title: 'Bei festem G: Diskriminator D auf maximale Trennschärfe trainieren',
        note: 'Echte Datenbereiche werden gegen 1,0 und Fälschungen gegen 0,0 gedrückt, wodurch ein klares Wahrscheinlichkeitsgefälle entsteht.',
      },
      {
        title: 'Bei festem D: Generator G entlang des Gradienten zur Täuschung aktualisieren',
        note: 'Die Steigung des Diskriminators D wirkt als automatischer Lehrmeister, der G genau anzeigt, wohin Mittelwert und Streuung wandern müssen.',
      },
      {
        title: 'Äquivalenz zur Minimierung der Jensen-Shannon-Divergenz',
        note: 'Bei vollständiger Deckung beider Verteilungen fällt die JS-Divergenz auf 0, D(x) flacht überall auf 0,5 ab und das Spiel konvergiert.',
      },
    ],
  },
  '6.7': {
    pros: [
      'Stabiles, einfaches Trainingsziel mit deutlich besserer Bildqualität und Vielfalt als klassische GANs',
      'In Kombination mit Classifier-Free Guidance präzise über Textprompts steuerbar',
    ],
    cons: [
      'Standard-DDPM benötigt dutzende bis tausend iterative Sampling-Schritte (in modernen Verfahren per DDIM, Flow Matching und Destillation auf 4–20 Schritte verkürzt)',
    ],
    useCases: [
      'Moderne Flaggschiff-Modelle für Text-zu-Bild und Text-zu-Video (Imagen / Stable Diffusion / Flux / Sora)',
      'Generierung dreidimensionaler Proteinstrukturen (AlphaFold 3 / RFdiffusion)',
    ],
    symbolMeanings: [
      'Diffusionszeitschritt: t = 0 entspricht reiner Datenstruktur, t = T vollständigem Standard-Gauß-Rauschen',
      'Kumulierte Signalerhaltungsrate; fällt mit t gegen 0 und bestimmt das Signal-Rausch-Verhältnis (SNR)',
      'Eingespeistes standardnormalverteiltes Zufallsrauschen',
      'Vom neuronalen Netz (U-Net / DiT) zum Zeitschritt t vorhergesagtes Rauschen (äquivalent zum negativen Score-Feld -∇ log p(xₜ))',
    ],
    derivationSteps: [
      {
        title: 'Geschlossene Ein-Schritt-Formel für das Vorwärtsverrauschen',
        note: 'Im Training müssen nicht T Einzelschritte simuliert werden – für ein zufällig gezogenes t entsteht die verrauschte Probe xₜ in einem einzigen Rechenschritt.',
      },
      {
        title: 'Schlichtes, stabiles Trainingsziel der Rauschvorhersage',
        note: 'An die Stelle instabiler GAN-Spiele tritt eine reine MSE-Regression, die sich hervorragend auf Milliarden Parameter skalieren lässt.',
      },
      {
        title: 'Rückwärts-Entrauschung: schrittweise Rückführung entlang des Score-Felds auf die Mannigfaltigkeit',
        note: 'Ausgehend von reinem weißen Rauschen bei t = T formt die wiederholte Entrauschung eine vielfältige, detailreiche Zielverteilung.',
      },
    ],
  },
  '7.1': {
    pros: [
      'Beseitigt das Problem unbekannter Wörter (OOV) vollständig und verkürzt zugleich die Sequenzlänge erheblich',
      'Geteilte Wortstämme ermöglichen ein natürliches Verständnis verwandter Wortformen (z. B. learn / learning / learner)',
    ],
    cons: [
      'Die Kompressionseffizienz verschiedener Sprachen hängt stark von deren Anteil im Trainingskorpus ab',
      'Zerlegt Zahlen oder Buchstabenfolgen gelegentlich an unintuitiven Grenzen, was reine zeichenbasierte Arithmetik erschwert',
    ],
    useCases: [
      'Text-Kodierung und -Dekodierung sämtlicher großer Sprachmodelle (GPT, Claude, Gemini, Llama)',
    ],
    symbolMeanings: [
      'Gesamthäufigkeit, mit der das benachbarte Teilwortpaar (a, b) im Trainingskorpus zusammen auftritt',
      'Häufigstes benachbartes Paar der aktuellen Runde; wird zu einem neuen Teilwort verschmolzen und ins Vokabular aufgenommen',
      'Teilwortvokabular nach t Verschmelzungsrunden (bei modernen LLMs ca. 32K bis 256K Tokens)',
      'Sequenz-Kompressionsverhältnis: je mehr Verschmelzungen, desto weniger Tokens je Satz und desto schneller die Inferenz',
    ],
    derivationSteps: [
      {
        title: 'Initialisierung als Folge kleinster Zeichen (oder UTF-8-Bytes)',
        note: 'Startet man mit Byte-Level BPE, genügen 256 Basis-Bytes – so entsteht für keine Sprache der Welt und kein Emoji jemals ein [UNK]-Token.',
      },
      {
        title: 'Gieriges Zählen und Verschmelzen des häufigsten Nachbarpaars',
        note: 'Häufige Wortstämme und gängige Wörter verschmelzen rasch zu Einzel-Tokens, während seltene Begriffe aus kombinierbaren Fragmenten zusammengesetzt bleiben.',
      },
      {
        title: 'Sequenzielles Abspielen der Verschmelzungsregeln (Merge Rules) bei der Inferenz',
        note: 'Die entstehenden Ganzzahl-IDs werden unmittelbar in der nächsten Einheit (7.2) in der Embedding-Tabelle in kontinuierliche hochdimensionale Vektoren übersetzt.',
      },
    ],
  },
  '7.2': {
    pros: [
      'Kontextuelle Embeddings lösen Mehrdeutigkeit (Polysemie) und Wortstellungsrollen grundlegend',
      'Gepoolte Satzvektoren steigern die Präzision von RAG und semantischer Suche erheblich',
    ],
    cons: [
      'Erfordert einen vollständigen Transformer-Vorwärtspass und ist damit deutlich rechenintensiver als ein statischer O(1)-Tabellenzugriff',
    ],
    useCases: [
      'Moderne semantische Suchmaschinen',
      'Vektorisierung von Dokumentabschnitten für RAG und Vektordatenbank-Retrieval',
      'Sprachübergreifender Textähnlichkeitsvergleich',
    ],
    symbolMeanings: [
      'Statischer Nachschlagevektor (Learned Lookup Table); für dasselbe Wort in jedem Satz unverändert identisch',
      'Kontextueller Vektor nach Einbindung von Positionskodierung und Transformer-Attention',
      'Satzvektor (Mean Pooling): dimensionsweiser Durchschnitt aller Token-Vektoren eines Satzes zur Speicherung in Vektordatenbanken',
      'Kosinus-Ähnlichkeit zweier Satzvektoren: im statischen Modus ergibt vertauschte Wortstellung weiterhin exakt 1,000',
    ],
    derivationSteps: [
      {
        title: 'Kommutativitätsfalle statischer Embeddings',
        note: 'Da die Vektoraddition kommutativ ist, verliert statisches Mean Pooling den Unterschied zwischen Subjekt und Objekt bei umgekehrter Wortstellung völlig.',
      },
      {
        title: 'Positionskodierung und Self-Attention brechen die Kommutativität auf',
        note: 'Die Positionskodierung markiert die Reihenfolge, und Attention verschiebt etwa den Vektor von „Apple“ je nach Kontext („essen“ vs. „kaufen“) dynamisch im Raum.',
      },
      {
        title: 'Erzeugung echt bedeutungs- und reihenfolgesensitiver Satzvektoren für Retrieval',
        note: 'Genau deshalb haben moderne Embedding-Modelle (z. B. Gemini Embedding, E5, BGE) klassisches Word2Vec abgelöst.',
      },
    ],
  },
}
