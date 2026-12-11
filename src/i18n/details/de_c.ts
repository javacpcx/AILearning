import type { LocalizedUnitDetail } from '../types'

export const DE_UNITS_C: Record<string, LocalizedUnitDetail> = {
  '7.3': {
    pros: [
      'RoPE vereint die schlichte Implementierung absoluter Positionen mit der Translationsinvarianz relativer Abstände',
      'Vollständig kompatibel mit KV-Cache und hervorragend geeignet für die Extrapolation auf sehr lange Kontexte',
    ],
    cons: [
      'Weit jenseits der Trainingslänge können hochfrequente Dimensionen Phasenalaising zeigen und erfordern Frequenzbasis-Skalierung',
    ],
    useCases: [
      'Standard-Positionskodierung moderner LLMs wie Llama, Gemma, Qwen, DeepSeek und Mistral',
    ],
    symbolMeanings: [
      'Absolute Positionsindizes der Tokens im Satz (0, 1, 2, …)',
      'Orthogonale 2D-Rotationsmatrix mit Drehwinkel mθ (Kern von RoPE)',
      'Relativer Abstand zweier Wörter, der die Kosinus-Dämpfung ihres rotierten Skalarprodukts bestimmt',
      'Rotationskreisfrequenz jedes Dimensionspaars: niedrige Dimensionen rotieren schnell für lokale Syntax, hohe Dimensionen langsam für globale Textstruktur',
    ],
    derivationSteps: [
      {
        title: 'Orthogonale Additivität von 2D-Rotationsmatrizen',
        note: 'Dank trigonometrischer Identitäten heben sich die absoluten Positionen m und n im Skalarprodukt gegenseitig auf – übrig bleibt allein der relative Abstand (n - m).',
      },
      {
        title: 'Direkte Anwendung auf Q und K ohne additive Eingabemodifikation',
        note: 'Die Vektornorm bleibt exakt erhalten, während in jeder Attention-Schicht ein klares relatives Abstandsgefühl bewahrt wird.',
      },
      {
        title: 'Mehrfrequenz-Kodierung (wie Zeiger einer Binäruhr)',
        note: 'Durch Skalierung der Basisfrequenz (z. B. YaRN oder NTK-Skalierung) lässt sich das Kontextfenster problemlos von 4K auf 128K bis 1M Tokens erweitern.',
      },
    ],
  },
  '7.4': {
    pros: [
      'Direkte Verbindung zwischen beliebigen Wörtern unabhängig vom Abstand (O(1)-Pfadlänge); beseitigt das Langzeitvergessen von RNNs und ist hochgradig GPU-parallelisierbar',
      'Aufmerksamkeitsgewichte bieten eine anschauliche visuelle Interpretierbarkeit',
    ],
    cons: [
      'Rechen- und Speicheraufwand voller Attention wachsen quadratisch O(N²) mit der Sequenzlänge N (in der Praxis optimiert durch FlashAttention und GQA)',
    ],
    useCases: [
      'Kernmechanismus sämtlicher moderner LLMs (GPT, Claude, Gemini), Vision-Transformer (ViT) und multimodaler Cross-Attention',
    ],
    symbolMeanings: [
      'Aus den Eingaben projizierte Query- (Anfrage), Key- (Schlüssel) und Value- (Wert) Matrizen',
      'Dimensionsskalierungsfaktor im Nenner: verhindert, dass große Skalarprodukt-Varianzen in hohen Dimensionen Softmax sättigen und Gradienten ersticken',
      'Kausale Maskenmatrix (Causal Mask): füllt zukünftige Positionen im Decoder mit -∞, um das Vorabspicken beim Generieren zu unterbinden',
      'Anzahl paralleler Aufmerksamkeitsköpfe (Multi-Head), damit das Modell in derselben Schicht mehrere sprachliche Beziehungen gleichzeitig erfasst',
    ],
    derivationSteps: [
      {
        title: 'Berechnung paarweiser Relevanzwerte mit Varianzskalierung',
        note: 'Besitzen alle Komponenten von q und k die Varianz 1, wächst die Varianz des Skalarprodukts auf dₖ; Division durch √dₖ normalisiert sie exakt auf 1 zurück.',
      },
      {
        title: 'Optionale kausale Maskierung und Softmax-Normierung',
        note: 'Mit aktivierter Causal Mask wird die obere rechte Dreiecksmatrix nullgesetzt – so entsteht die typische untere Dreiecksstruktur autoregressiver Sprachmodelle.',
      },
      {
        title: 'Gewichtete Aggregation der Value-Vektoren',
        note: 'Je stärker der Verbindungsbogen gewichtet ist, desto mehr Bedeutung fließt ein – so übernimmt etwa das Pronomen „es“ gezielt die Value-Merkmale von „Kätzchen“.',
      },
    ],
  },
  '7.5': {
    pros: [
      'Äußerst reguläre Matrixmultiplikationen passen optimal auf GPUs/TPUs und zeigen beeindruckende Skalierungsgesetze (Scaling Laws)',
      'Einheitliches universelles Rückgrat für Text, Bild, Audio und Programmcode',
    ],
    cons: [
      'Großskaliges Pre-Training und Langkontext-Inferenz verursachen enormen Verbrauch an Speicherbandbreite und Rechenleistung',
    ],
    useCases: [
      'Encoder-only (BERT für semantische Suche)',
      'Decoder-only (GPT, Gemini, Claude, Llama als generative LLMs)',
      'Multimodale Basismodelle (Foundation Models)',
    ],
    symbolMeanings: [
      'Residual-Abkürzung (Add): lässt Ausgangssemantik und tiefe Gradienten ungedämpft über hundert Schichten fließen',
      'Unabhängige Normierung entlang der Merkmalsdimension jedes einzelnen Tokens (moderne LLMs nutzen meist das noch leichtere RMSNorm)',
      'Positionsweise geteiltes Feed-Forward-Netz, typischerweise mit 4×-Aufprojektion und Rückkompression – fungiert als neuronaler Wissensspeicher',
      'Anzahl der gestapelten Transformer-Blöcke (z. B. 32 bis 128 Schichten)',
    ],
    derivationSteps: [
      {
        title: 'Phase 1: Wort-Embeddings plus Positionskodierung',
        note: 'Alle Token-Vektoren der Eingabe (z. B. „You / learn / fast“) treten synchron in die Pipeline ein.',
      },
      {
        title: 'Phase 2: Multi-Head-Attention für Kontextaustausch + Add & LayerNorm',
        note: 'Encoder sehen bidirektional den gesamten Satz (BERT), während Decoder mit kausaler Maske ausschließlich die Vergangenheit berücksichtigen (GPT / Gemini).',
      },
      {
        title: 'Phase 3: Positionsweise geteiltes FFN + Add & LayerNorm',
        note: 'Jedes Token durchläuft unabhängig dasselbe zweischichtige MLP bei unveränderter Ausgabe- und Eingabedimension, was nahtloses Stapeln über dutzende bis hundert Schichten erlaubt.',
      },
    ],
  },
  '7.6': {
    pros: [
      'Ohne erneutes Training sofortiges Umschalten zwischen präzisem Code-/Mathematik-Modus und kreativem Schreiben',
      'Top-P-Nucleus-Sampling balanciert sprachliche Flüssigkeit und Vielfalt besonders wirkungsvoll aus',
    ],
    cons: [
      'Beim rein unidirektionalen autoregressiven Generieren lassen sich frühe Fehlgriffe nicht nachträglich korrigieren (moderne Reasoning-Modelle mildern dies durch CoT-Selbstreflexion)',
    ],
    useCases: [
      'Inferenzkonfiguration sämtlicher LLM-APIs (Code-Generierung typisch T = 0–0,2; kreatives Schreiben T = 0,8–1,0 und Top-P = 0,9)',
    ],
    symbolMeanings: [
      'Roher, unnormierter Ausgabewert (Logit) der letzten Schicht für Kandidatenwort wᵢ',
      'Temperaturparameter: T → 0 nähert sich deterministischem Greedy Decoding; T > 1 flacht die Verteilung zugunsten kreativer Vielfalt ab',
      'Feste Beschränkung auf die K wahrscheinlichsten Kandidatenwörter mit anschließender Renormierung',
      'Dynamische Auswahl der kleinsten Kerngruppe mit kumulierter Wahrscheinlichkeit p (z. B. 0,9) – passt die Kandidatenzahl automatisch an die Kontextsicherheit an',
    ],
    derivationSteps: [
      {
        title: 'Temperaturskalierung formt die Schärfe der Softmax-Verteilung',
        note: 'Bei T = 0,1 vereint der Spitzenkandidat nahezu 99,9 % der Masse auf sich – praktisch identisch mit Greedy Decoding.',
      },
      {
        title: 'Abschneiden langer Rausch-Schwänze durch Top-K und Top-P',
        note: 'Der Vorteil von Top-P: bei eindeutigen Antworten (z. B. „1 + 1 =“) bleiben nur 1–2 Wörter übrig, während bei offenen Geschichten automatisch ein Dutzend Kandidaten zugelassen werden.',
      },
      {
        title: 'Token-für-Token-Schleife (Autoregressive Loop)',
        note: 'Jedes neu erzeugte Token wird ans Satzende angehängt und erneut durch das Modell geschickt, bis das Endsymbol <EOS> gezogen wird.',
      },
    ],
  },
  '7.7': {
    pros: [
      'DPO verzichtet auf ein separates Reward Model sowie die instabile PPO-Sampling-Schleife und ist dadurch deutlich einfacher und stabiler',
      'Reduziert Halluzinationen und schädliche Ausgaben erheblich und formt hilfreiche, wertekonforme Dialogassistenten',
    ],
    cons: [
      'Stark abhängig von hochwertigen menschlichen Präferenzdaten; übermäßiges Alignment („Alignment Tax“) kann die Antwortvielfalt leicht einengen',
    ],
    useCases: [
      'Dialog-Alignment von ChatGPT, Claude, Gemini und Llama-Instruct',
      'Training von Mathematik- und Code-Reasoning-Modellen mittels verifizierbarer Belohnungen (RLVR / GRPO)',
    ],
    symbolMeanings: [
      'Bevorzugte Antwort (Chosen / Winner) und abgelehnte Antwort (Rejected / Loser) aus paarweisen menschlichen Präferenzdaten',
      'Aktuell auszurichtendes Policy-Modell und eingefrorenes SFT-Referenzmodell',
      'KL-Regularisierungsstärke: begrenzt die Abweichung vom Referenzmodell und schützt vor Sprachverfall (Reward Hacking)',
      'Impliziter Belohnungsvorsprung: je deutlicher die gute Antwort bevorzugt wird, desto näher liegt Sigmoid bei 1 und der DPO-Verlust bei 0',
    ],
    derivationSteps: [
      {
        title: 'Dreistufige Trainingspipeline moderner LLMs',
        note: 'Über 90 % des Weltwissens stammen aus dem Pre-Training; Hilfsbereitschaft, Sicherheit und Instruktionsbefolgung entstehen jedoch im Post-Training-Alignment.',
      },
      {
        title: 'Geschlossene DPO-Herleitung: Implizite Darstellung des Belohnungsmodells',
        note: 'Beim Einsetzen in das Bradley-Terry-Präferenzmodell kürzt sich die ansonsten schwer berechenbare Zustandssumme Z(x) exakt heraus.',
      },
      {
        title: 'Der Gradient fokussiert automatisch auf falsch sortierte Problemfälle',
        note: 'Bewertet das Modell die schlechte Antwort noch höher als die gute, nähert sich der Faktor σ(r_l - r_w) der 1 und liefert einen kräftigen Korrekturimpuls.',
      },
    ],
  },
  '7.8': {
    pros: [
      'LoRA/QLoRA ermöglichen das Feintuning zig Milliarden schwerer Modelle auf einer einzelnen Consumer-GPU sowie den schnellen Hot-Swap domänenspezifischer Adapter',
      'MoE ist die zentrale spärliche Architektur, mit der heutige Spitzenmodelle die Rechenmauer durchbrechen',
    ],
    cons: [
      'MoE spart zwar Rechenoperationen, muss aber sämtliche Experten im VRAM vorhalten und benötigt im Training einen Load-Balancing-Verlust gegen Überlastung einzelner Experten',
    ],
    useCases: [
      'Branchenspezifisches LoRA-Feintuning für Unternehmen (Recht, Medizin, Softwareentwicklung)',
      'Moderne spärliche Mixture-of-Experts-LLMs (Mixtral, DeepSeek, Gemini)',
    ],
    symbolMeanings: [
      'Eingefrorene, riesige vortrainierte Gewichtsmatrix (Parameteranzahl d²)',
      'Niedrigrang-Dimension (Rank, typisch 4–32), die die trainierbaren Parameter von d² auf 2dr senkt',
      'MoE-Routing-Gating-Netz (Router), das für jedes Token die Top-k aktiven Experten auswählt',
      'Der i-te Experten-FFN-Block (spezialisiert auf Muster aus Programmierung, Mathematik, Naturwissenschaft oder Sprache)',
    ],
    derivationSteps: [
      {
        title: 'Berechnung der LoRA-Parameterkompression',
        note: 'Nach dem Training lässt sich der Adapter direkt in W\' = W₀ + BA einrechnen – die Inferenz erfolgt somit komplett ohne zusätzliche Latenz.',
      },
      {
        title: 'Null-Initialisierung in LoRA sichert einen reibungslosen Trainingsstart',
        note: 'Im Schritt 0 stimmt die Ausgabe zu 100 % mit dem Basismodell überein, ohne vortrainiertes Wissen zu zerstören.',
      },
      {
        title: 'Spärliche Aktivierung in MoE entkoppelt Parameterzahl und Rechenaufwand (FLOPs)',
        note: 'So verbinden Großmodelle die Wissensbreite von Billionen Parametern mit der hohen Ausgabegeschwindigkeit deutlich kleinerer Modelle.',
      },
    ],
  },
  '7.9': {
    pros: [
      'RAG verringert Halluzinationen markant und erlaubt aktuelle private Wissensbestände mit nachprüfbaren Quellenangaben',
      'KV-Cache und Agent-Schleifen bilden den ingenieurtechnischen Standard produktiver, reaktionsschneller KI-Systeme',
    ],
    cons: [
      'RAG hängt stark von Chunking-Strategie und Retrieval-Recall ab; langer Kontext bläht den KV-Cache-VRAM auf; Agenten erfordern strenge Rechte-Sandboxing-Kontrollen',
    ],
    useCases: [
      'Interne Unternehmens-Wissensdatenbanken und Q&A-Systeme',
      'Hochdurchsatz-LLM-Inferenzserver mit geringer Latenz (vLLM / PagedAttention)',
      'Autonome KI-Agenten für Softwareentwicklung und Datenanalyse',
    ],
    symbolMeanings: [
      'Durch einen Kontext-Encoder erzeugte Vektoren der Benutzeranfrage und der Dokumentabschnitte',
      'Im VRAM gehaltener Schlüssel-Wert-Zwischenspeicher vergangener Tokens, der bei Schritt t ohne Neuberechnung wiederverwendet wird',
      'Reasoning-+-Acting-Schleife: wechselt zwischen Gedankenkette, externem Werkzeugaufruf und Auswertung der Beobachtung',
    ],
    derivationSteps: [
      {
        title: 'Durchgängige Retrieval-Augmented-Generation-Pipeline',
        note: 'Ohne kostspieliges Nachtrainieren der Gewichte genügt das Aktualisieren der Vektordatenbank, damit die KI sofort tagesaktuelle interne Dokumente kennt.',
      },
      {
        title: 'KV-Cache beseitigt redundante Matrixmultiplikationen beim autoregressiven Dekodieren',
        note: 'Pro neuem Token wird lediglich das Skalarprodukt der einen neuen Anfragezeile qₜ mit allen zwischengespeicherten Schlüsseln K₁:ₜ berechnet – das beschleunigt die Ausgabe enorm.',
      },
      {
        title: 'Autonome Werkzeugschleife von KI-Agenten (ReAct-Zustandsautomat)',
        note: 'Erweitert ein reines Text-Chatmodell zu einem digitalen Assistenten, der Datenbanken abfragt, Code ausführt und Fehler selbstständig behebt.',
      },
    ],
  },
  '8.1': {
    pros: [
      'Liefert das strengste theoretische Fundament aus dynamischer Programmierung und Optimalität für alle Reinforcement-Learning-Verfahren',
      'Wertiteration (Value Iteration) garantiert bei bekanntem Umweltmodell die Konvergenz zur global optimalen Policy',
    ],
    cons: [
      'Erfordert vollständig bekannte Übergangswahrscheinlichkeiten P(s\'|s,a) und Belohnungen (in realen Umgebungen meist unbekannt – Auslöser für modellfreies SARSA und Q-Learning)',
    ],
    useCases: [
      'Pfadplanung von Robotern in Gitterumgebungen',
      'Bestandssteuerung in Lieferketten und dynamische Ablaufplanung',
    ],
    symbolMeanings: [
      'Menge der Umweltzustände (Labyrinthfelder) und Menge der ausführbaren Aktionen (oben, unten, links, rechts)',
      'Übergangswahrscheinlichkeit: eine Aktion a kann durch Gleitrauschen in unterschiedliche Folgezustände s\' führen',
      'Sofortige Belohnungsfunktion (z. B. Schrittkosten -0,2, Ziel +10, Falle -10)',
      'Diskontierungsfaktor γ ∈ [0, 1): je näher an 1, desto weitsichtiger gewichtet der Agent künftige Belohnungen',
    ],
    derivationSteps: [
      {
        title: 'Markov-Eigenschaft: Annahme der Gedächtnislosigkeit',
        note: 'Die Zukunft hängt ausschließlich vom gegenwärtigen Zustand und der aktuellen Aktion ab – erst dadurch wird sequenzielle Entscheidungsoptimierung mathematisch handhabbar.',
      },
      {
        title: 'Synchrone Bellman-Backups in der Wertiteration (Value Iteration)',
        note: 'Der Banachsche Fixpunktsatz garantiert für 0 ≤ γ < 1 von jedem Startwert aus die Konvergenz zum eindeutigen globalen Optimum V*.',
      },
      {
        title: 'Extraktion der optimalen deterministischen Policy π* aus der konvergierten Werttabelle',
        note: 'Erhöht man das Gleitrauschen p_slip, lässt sich direkt beobachten, wie Felder nahe der -10-Falle automatisch einen sicheren Umweg wählen.',
      },
    ],
  },
  '8.2': {
    pros: [
      'Berücksichtigt das Explorationsrisiko direkt während des Trainings und erzielt hohe Online-Sicherheit sowie starke kumulierte Rückflüsse',
      'Aktualisiert nach jedem einzelnen Schritt per Bootstrapping, ohne das Episodenende abwarten zu müssen',
    ],
    cons: [
      'Solange die Explorationsrate ε nicht auf 0 abklingt, bleibt die gelernte Policy konservativ und nicht zwingend der theoretisch kürzeste Weg',
      'Erfordert frische Daten aus der aktuellen Policy und kann historische Experience-Replay-Puffer nicht direkt wiederverwenden',
    ],
    useCases: [
      'Robotersteuerung mit hohen realen Sicherheitskosten während der Lernphase',
      'Online-Lernen für industrielle Fertigungslinien und Echtzeit-Ressourcensteuerung',
    ],
    symbolMeanings: [
      'Namensgebendes Fünftupel: nutzt die tatsächlich von der aktuellen Explorations-Policy gewählte Folgeaktion a\'',
      'Temporal-Difference-Lernrate ∈ (0, 1]; steuert, wie schnell neue Erfahrung alte Schätzungen überschreibt',
      'ε-greedy-Explorationswahrscheinlichkeit: probiert mit Wahrscheinlichkeit ε eine Zufallsaktion und wählt mit 1 - ε die beste bekannte Q-Aktion',
      'Temporal-Difference-Fehler (TD-Error): Differenz zwischen neu beobachtetem Ertrag und bisheriger Erwartung',
    ],
    derivationSteps: [
      {
        title: 'Modellfreies Ausprobieren (Model-Free) ersetzt bekannte Übergangswahrscheinlichkeiten',
        note: 'Anders als MDP-Dynamikprogrammierung kennt SARSA die Klippe anfangs nicht und lernt den Respekt erst durch schmerzhafte Stürze mit -100.',
      },
      {
        title: 'On-Policy-Update anhand der tatsächlich ausgeführten Folgeaktion a\'',
        note: 'Direkt an der Klippenkante führt ε-greedy gelegentlich zu einem Absturz, was die Q-Werte aller angrenzenden Felder nach unten drückt.',
      },
      {
        title: 'Internalisiertes Explorationsrisiko → automatische Wahl des sicheren oberen Korridors',
        note: 'Vergleichen Sie dies unmittelbar mit 8.3 Q-Learning, um die markanten Charakterunterschiede beider Verfahren im selben Klippenlabyrinth zu erleben.',
      },
    ],
  },
  '8.3': {
    pros: [
      'Benötigt kein Umweltmodell und garantiert Konvergenz zur global optimalen Aktionswertfunktion Q*',
      'Die Off-Policy-Eigenschaft erlaubt Experience Replay und die Wiederverwendung historischer Offline-RL-Daten',
    ],
    cons: [
      'Tabellengröße explodiert exponentiell mit der Zustandsdimension',
      'Der max-Operator erzeugt bei verrauschten Schätzungen eine systematische Überschätzungsverzerrung (abgemildert durch Double DQN)',
    ],
    useCases: [
      'Diskrete Regelung und Spielstrategie-Suche',
      'Theoretisches Fundament für Deep-RL-Verfahren wie DQN und Rainbow',
    ],
    symbolMeanings: [
      'Ignoriert Explorationsfehler und setzt stets den höchsten Q-Wert über alle Folgeaktionen als Lernziel an',
      'ε-greedy-Verhaltenspolitik zum aktiven Erkunden der Umgebung und Sammeln von Erfahrungen',
      'Angestrebte gierige Zielpolitik π*, die unmittelbar gegen die Bellman-Optimalität konvergiert',
    ],
    derivationSteps: [
      {
        title: 'Entkopplung von Verhaltens- und Zielpolitik (Off-Policy)',
        note: 'Diese Schlüsselidee ermöglicht die wiederholte Nutzung gespeicherter Übergänge im Experience Replay Buffer und legte den Grundstein für DQN.',
      },
      {
        title: 'Klassischer Klippenlauf-Vergleich (Cliff Walking)',
        note: 'Aktivieren Sie im Simulator die Überlagerung des sicheren SARSA-Pfads, um die Aufspaltung von Routen und Belohnungskurven unmittelbar zu vergleichen.',
      },
      {
        title: 'Konvergenzgarantie und Grenzen tabellarischer Methoden',
        note: 'Steigt der Zustandsraum von 28 Feldern auf Millionen Spielpixel, genügt keine Tabelle mehr – Q(s, a) muss durch ein tiefes neuronales Netz approximiert werden.',
      },
    ],
  },
  '8.4': {
    pros: [
      'DQN begründete die Ära des Deep Reinforcement Learning; PPO vereint einfache Implementierung, hohe Stabilität und breite Domänenfähigkeit',
      'PPO und GRPO schlagen die direkte Brücke vom Reinforcement Learning zum modernen Reasoning-Alignment großer Sprachmodelle',
    ],
    cons: [
      'Tiefes Reinforcement Learning bleibt stichprobenineffizient und reagiert äußerst empfindlich auf das Belohnungsdesign (Reward Hacking)',
    ],
    useCases: [
      'Atari-, Strategiespiel- und E-Sport-KI',
      'Bewegungssteuerung humanoider Roboter',
      'LLM-RLHF und Training von Lang-Ketten-Reasoning-Modellen (PPO / GRPO)',
    ],
    symbolMeanings: [
      'Experience Replay Buffer: zufällige Stichprobenziehung durchbricht die starke Korrelation aufeinanderfolgender Frames',
      'Laufend aktualisiertes Haupt-Q-Netz und nur alle C Schritte synchronisiertes eingefrorenes Zielnetz (Target Network)',
      'Wahrscheinlichkeitsverhältnis zwischen neuer und alter Policy in PPO: zu weite Abweichungen von 1 werden sicher gekappt',
      'Vorteilsfunktion (Advantage): quantifiziert, wie viel besser eine Aktion gegenüber dem Durchschnitt ist (positiv verstärkt, negativ gedämpft)',
    ],
    derivationSteps: [
      {
        title: 'Die zwei Stabilisatoren von DQN: Experience Replay + Target Network',
        note: 'Nutzt dasselbe Netz Ziel und Vorhersage, verschiebt sich das Ziel bei jedem Update und divergiert; eingefrorene Zielgewichte θ⁻ verwandeln das Lernen in stabile überwachte Regression.',
      },
      {
        title: 'Vom Wertlernen zum Policy-Gradienten (Policy Gradient → PPO)',
        note: 'Die direkte Ausgabe von Aktions- oder Token-Wahrscheinlichkeiten passt von Natur aus zu hochdimensionaler kontinuierlicher Steuerung und Sprachgenerierung.',
      },
      {
        title: 'Gekappte Vertrauensregion (Clipped Surrogate) in PPO als Bindeglied zum LLM-Alignment',
        note: 'Bei Politikänderungen jenseits von ±20 % wird der Gradient nullgesetzt, damit verrauschte Belohnungsbatches das Modell nicht zerstören (Basis moderner Reasoning-Verfahren wie DeepSeek GRPO).',
      },
    ],
  },
  '9.1': {
    pros: [
      'Überwindet Modalitätsgrenzen und erzielt außergewöhnlich starke Zero-Shot-Generalisierung',
      'ViT skaliert bei großen Datenmengen besser als klassische CNNs und gewinnt kontinuierlich an Leistungsfähigkeit',
    ],
    cons: [
      'Reinen ViTs fehlt der lokale Translations-Bias von CNNs, sodass Training von Grund auf bei kleinen Datensätzen leichter überanpasst',
      'Hochauflösende Bilder erzeugen sehr viele visuelle Tokens und treiben die Attention-Rechenkosten in die Höhe',
    ],
    useCases: [
      'Native multimodale KI-Assistenten (Diagramme lesen, Frontend-Code schreiben, PDFs analysieren)',
      'Text-zu-Bild- und Bild-zu-Bild-Suchmaschinen sowie Konditionierungs-Encoder für Bildgeneratoren',
    ],
    symbolMeanings: [
      'Der k-te aus dem Bild geschnittene Pixel-Patch, linear auf die gleiche Dimension wie Text-Tokens projiziert',
      'Kosinus-Ähnlichkeit zwischen dem i-ten Bildvektor und dem j-ten Textvektor im gemeinsamen Einbettungsraum',
      'Lernbarer Temperaturskalierungsparameter, der die Schärfe der Diagonale in der Kontrastmatrix regelt',
      'Symmetrischer Bild-Text-Kontrastverlust: maximiert positive Paare auf der Diagonalen und drückt negative Paare abseits der Diagonalen nach unten',
    ],
    derivationSteps: [
      {
        title: 'Bild-Patching in ViT beseitigt die Architekturgrenze zwischen Bild und Text',
        note: 'Sobald ein Bild in eine Token-Sequenz zerlegt ist, lässt es sich direkt mit Text-Tokens verketten und durch denselben Transformer verarbeiten.',
      },
      {
        title: 'Die symmetrische Kontrastmatrix von CLIP zieht positive Paare zusammen und stößt negative ab',
        note: 'Nach selbstüberwachtem Training auf 400 Millionen Bild-Text-Paaren gelingt Zero-Shot-Bildklassifikation selbst für nie gesehene Klassenbezeichnungen.',
      },
      {
        title: 'Native multimodale Modelle (VLM: Gemini / GPT-4o)',
        note: 'Durch visuelle Encoder oder native Tokenisierung versteht ein einziges Modell zugleich Dokument-Screenshots, handgeschriebene Formeln und Live-Videos.',
      },
    ],
  },
  '9.2': {
    pros: [
      'Ermöglicht Leistungssprünge bei Mathematikwettbewerben, algorithmischer Programmierung und wissenschaftlichem Schließen',
      'GRPO senkt den RL-Speicherbedarf und Implementierungsaufwand drastisch und erschwert Reward Hacking in objektiv prüfbaren Domänen',
    ],
    cons: [
      'Lange Gedankenketten erhöhen die Antwortlatenz sowie die Token-Kosten bei der Inferenz',
      'Offene Bereiche wie kreatives Schreiben sind schwer automatisch verifizierbar und benötigen weiterhin menschliches Präferenz-Alignment',
    ],
    useCases: [
      'Anspruchsvolles Code-Debugging und Software-Architekturentwurf',
      'Reasoning-Modelle für Mathematik-Olympiaden und wissenschaftliche Forschung (DeepSeek-R1, o-Serie, Gemini Thinking)',
    ],
    symbolMeanings: [
      'Gruppengröße der gleichzeitig für dieselbe Aufgabe gezogenen Reasoning-Trajektorien (Rollouts)',
      'Verifizierbare regelbasierte Belohnung (RLVR): z. B. +1 für korrektes mathematisches Endergebnis oder bestandene Unit-Tests',
      'Innerhalb der Gruppe standardisierter relativer Vorteil (schätzt die Baseline ganz ohne großes separates Value-/Critic-Netz)',
      'Test-Time Compute (Rechenbudget zur Inferenzzeit): mit wachsendem Denk-Token-Budget steigt die Lösungsgenauigkeit logarithmisch-linear',
    ],
    derivationSteps: [
      {
        title: 'Verifizierbare Belohnungen (RLVR) unterbinden Reward Hacking',
        note: 'Anstelle anfälliger subjektiver Belohnungsmodelle liefern Compiler und Mathematik-Prüfer zu 100 % objektive Rückmeldungen.',
      },
      {
        title: 'Gruppenrelative Normierung in GRPO spart 50 % Trainings-VRAM',
        note: 'Während PPO ein zweites, ebenso großes Critic-Netz zur Schätzung von V(s) benötigt, ersetzt GRPO den Critic elegant durch den Gruppenmittelwert.',
      },
      {
        title: 'Spontane Selbstreflexion („Aha-Moment“) und Test-Time-Scaling-Gesetz',
        note: 'Nach großskaligem GRPO-Training lernen Modelle von selbst, Fehler zu prüfen, zurückzuspringen und komplexe Teilprobleme systematisch zu zerlegen.',
      },
    ],
  },
  '9.3': {
    pros: [
      'Verarbeitet nativ beliebige Graphtopologien (Moleküle, Transaktionsnetze, Wissensgraphen) mit Permutationsäquivarianz',
      'Kombiniert mit Kantenmerkmalen und Graph Attention (GAT) lassen sich anomale Teilgraphen und zentrale Brückenknoten präzise aufspüren',
    ],
    cons: [
      'Zu tiefe Stapelung führt zu Überglättung (Over-Smoothing) sowie exponentiellem Nachbarschaftswachstum (Neighbor Explosion)',
    ],
    useCases: [
      'Eigenschaftsvorhersage neuer Wirkstoffmoleküle und Proteinstrukturmodellierung',
      'Geldwäsche- und Betrugserkennung in Finanztransaktionsgraphen',
      'Bipartite Nutzer-Produkt-Empfehlungssysteme im E-Commerce (PinSage)',
    ],
    symbolMeanings: [
      'Menge der Nachbarknoten, die im Graphen direkt über eine Kante mit Knoten v verbunden sind',
      'Merkmalsrepräsentation von Knoten v nach l Schichten des Message Passing',
      'Kanten-Aggregationsgewicht: bei GCN fest normiert über den Grad mit Selbstschleife d̃ᵥ = deg(v) + 1; bei GAT dynamisch per Attention gewichtet',
      'Überglättung: bei zu vielen Schichten (Hops) nähern sich alle Knotenmerkmale demselben Durchschnitt an und verlieren ihre Unterscheidbarkeit',
    ],
    derivationSteps: [
      {
        title: 'Schritt 1 (Message): Nachbarn transformieren ihre Merkmale und senden Nachrichten',
        note: 'Alle Knoten teilen dieselbe Gewichtsmatrix W, sodass das Modell auf beliebig große und neuartige Graphen generalisiert.',
      },
      {
        title: 'Schritt 2 (Aggregate & Update): Permutationsinvariante Aggregation und Aktualisierung',
        note: 'Die Reihenfolge der Nachbarn spielt keinerlei Rolle (Permutationsäquivarianz); GAT vergibt zudem höhere Gewichte an besonders relevante Nachbarn.',
      },
      {
        title: 'Schutz vor tiefer Überglättung (Over-Smoothing)',
        note: 'In der Praxis genügen meist 2 bis 4 GNN-Schichten (mit Residual-Verbindungen), um entscheidende lokale Strukturen ohne Merkmalsverwischung zu erfassen.',
      },
    ],
  },
  '9.4': {
    pros: [
      'Flow Matching erreicht in extrem wenigen Sampling-Schritten Spitzenqualität (Kern von Flux, SD3 und Sora)',
      'Mamba eliminiert O(N²)-Attention sowie gigantische KV-Caches und steigert den Durchsatz bei extrem langen Sequenzen enorm',
    ],
    cons: [
      'Reine SSMs liegen bei exakter Nadel-im-Heuhaufen-Wortkopie noch leicht hinter voller Attention – daher setzen Systeme häufig auf Hybridarchitekturen',
    ],
    useCases: [
      'Hochgeschwindigkeits-Text-zu-Bild- und Videomodelle der nächsten Generation (Flux, Stable Diffusion 3)',
      'Ultralange Genomsequenzen, Audiowellenformen und Hybrid-LLMs mit Millionen-Kontext',
    ],
    symbolMeanings: [
      'Geradliniger ODE-Transportpfad im Flow Matching von einem Rauschpunkt x₀ zum Zielbeispiel x₁',
      'Vom neuronalen Netz gelerntes Geschwindigkeitsfeld (Velocity Field), das idealerweise konstant entlang (x₁ - x₀) zeigt',
      'Eingabeabhängige selektive Schrittweite in Mamba: vergrößert Δₜ bei Schlüsselwörtern zum Speichern und verkleinert Δₜ bei Fülltext zum Überspringen',
      'Mamba hält während der Inferenz einen verborgenen Zustand hₜ fester Größe, ohne einen wachsenden KV-Cache anzulegen',
    ],
    derivationSteps: [
      {
        title: 'Geradlinige Interpolation in Rectified Flow vereinfacht die Trajektorie',
        note: 'Da die Krümmung zweiter Ordnung nahe 0 liegt, genügen bei großen Euler-Schritten bereits 4 bis 8 Schritte zur exakten Ankunft auf der Zielverteilung.',
      },
      {
        title: 'Selektive Zustandsräume (Mamba) durchbrechen die LTI-Beschränkung',
        note: 'Feste Übergangsmatrizen werden zu eingabeabhängigen selektiven Gates – das vereint konstanten O(1)-Inferenzspeicher eines RNN mit parallelem Scan-Training.',
      },
      {
        title: 'Hybridarchitekturen als neuer Trend für Langkontextmodelle',
        note: 'Hybride Modelle wie Jamba oder Nemotron-H verbinden präzisen Informationsabruf mit extrem speichereffizientem Durchsatz auf sehr langen Texten.',
      },
    ],
  },
  '9.5': {
    pros: [
      'INT4-Quantisierung macht leistungsfähige Open-Source-Großmodelle auf lokalen Laptops und Einzel-GPU-Servern flüssig lauffähig',
      'Speculative Decoding bietet eine mathematisch exakt verlustfreie 2–3×-Beschleunigung bei identischer Ausgabequalität',
    ],
    cons: [
      'Extrem niedrige Bitbreiten (≤ 2 Bit) oder unbehandelte Aktivierungsausreißer lassen die Schlussfolgerungsfähigkeit stark einbrechen',
      'Der Beschleunigungsfaktor von Speculative Decoding hängt von der Domänenübereinstimmung (Acceptance Rate) zwischen Entwurfs- und Zielmodell ab',
    ],
    useCases: [
      'Lokale Offline-Ausführung großer Sprachmodelle (Ollama, llama.cpp GGUF, MLX)',
      'Kostensenkung und Latenzoptimierung kommerzieller Hochdurchsatz-LLM-APIs',
    ],
    symbolMeanings: [
      'Quantisierungsbitbreite (FP16 → INT8 → INT4); symmetrisch im Bereich [-q_max, q_max] (im Simulator genutzt), asymmetrisches Zweierkomplement bis [-2^(b-1), 2^(b-1)-1]',
      'Skalierungsfaktor (Scale), der den kontinuierlichen Gewichtsbereich [-max|w|, +max|w|] gleichmäßig auf diskrete Ganzzahlstufen abbildet',
      'Vom schnellen kleinen Entwurfsmodell bzw. großen präzisen Zielmodell vorhergesagte Wahrscheinlichkeiten des nächsten Tokens',
      'Quantisierungsfehler-Metrik: bei INT4 meist sehr gering, während grobe INT2-Stufen das Modell rasch inkohärent werden lassen',
    ],
    derivationSteps: [
      {
        title: 'Symmetrische lineare Quantisierung und VRAM-Kompression',
        note: 'Moderne Verfahren wie AWQ und GPTQ schützen zusätzlich die wenigen besonders großen Schlüsselgewichte (Salient Outliers), sodass 4-Bit nahezu 16-Bit-Qualität erreicht.',
      },
      {
        title: 'Wissensdestillation überträgt feines „dunkles Wissen“ über weiche Labels',
        note: 'Das kleinere Schülermodell lernt nicht nur das richtige Endwort, sondern die gesamte fein abgestufte Wahrscheinlichkeitsrangfolge des großen Lehrermodells.',
      },
      {
        title: 'Speculative Decoding durchbricht die Speicherbandbreiten-Grenze (Memory-Bound Bottleneck)',
        note: 'Da die GPU-Rechenkraft den Speichertransfer weit übertrifft, kostet das parallele Prüfen mehrerer Entwurfs-Tokens kaum Mehrzeit – bei mathematisch exakt gleicher Zielverteilung.',
      },
    ],
  },
  '9.6': {
    pros: [
      'SHAP (insbesondere TreeSHAP) erklärt XGBoost und Random Forest exakt in polynomieller Zeit und erfüllt Compliance-Anforderungen in Finanz- und Gesundheitswesen',
      'ROC-AUC ist unempfindlich gegenüber Klassenungleichgewicht und Einzel-Schwellenwerten – der Goldstandard für den Modellvergleich',
    ],
    cons: [
      'Bei stark kollinearen Merkmalen kann SHAP Beiträge auf korrelierte Variablen verteilen und Fehlinterpretationen begünstigen',
      'Bei extrem seltenen positiven Fällen (< 0,1 %) sollte ergänzend stets die Precision-Recall-Kurve (PR-AUC) geprüft werden',
    ],
    useCases: [
      'Regulatorisch nachvollziehbare Begründung von Kreditablehnungen im Bankwesen',
      'Validierung und Schwellenkalibrierung medizinischer Diagnose-Assistenzmodelle',
      'Vorab-A/B-Bewertung von Klick- und Betrugserkennungsmodellen vor dem Produktivgang',
    ],
    symbolMeanings: [
      'Durchschnittliche Basisvorhersage des Modells über alle Stichproben (Base Value)',
      'SHAP-Beitrag des i-ten Merkmals: positive Werte (grün) erhöhen die Genehmigungschance, negative (rot) senken sie',
      'Richtig-Positiv-Rate (Recall / Sensitivität) und Falsch-Positiv-Rate (Fehlalarmquote)',
      'Fläche unter der ROC-Kurve ∈ [0,5, 1,0]: entspricht der Wahrscheinlichkeit, dass das Modell ein zufälliges positives Beispiel höher einstuft als ein zufälliges negatives',
    ],
    derivationSteps: [
      {
        title: 'Additive lokale Treue (Local Accuracy) von SHAP',
        note: 'Die einzige gerechte Zuordnungslösung, die sämtliche vier Axiome der kooperativen Spieltheorie (Effizienz, Symmetrie, Dummy, Additivität) erfüllt.',
      },
      {
        title: 'Variation der Entscheidungsschwelle τ zur Konstruktion der vollständigen ROC-Kurve',
        note: 'Bei stark unausgeglichenen Daten wie 1 % Betrugsfällen oder Krebsvorsorge täuscht eine 99 %-Accuracy – hier sind ROC-AUC und PR-AUC unverzichtbar.',
      },
      {
        title: 'Direkte Bewertung der Trennschärfe über den AUC-Wert',
        note: 'Da AUC unabhängig von einer einzelnen Schwelle ist, bildet er den Industriestandard zum fairen Gesamtvergleich verschiedener Klassifikatoren (z. B. logistische Regression vs. XGBoost).',
      },
    ],
  },
}
