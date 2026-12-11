import type { LocalizedUnitDetail } from '../types'

export const FR_UNITS_B: Record<string, LocalizedUnitDetail> = {
  '3.4': {
    pros: [
      "Fournit une densité probabiliste complète et des appartenances souples, épousant parfaitement les groupes elliptiques obliques et chevauchants",
      "En tant que modèle génératif probabiliste, il permet l'estimation de densité et la détection d'anomalies en zones de faible densité",
    ],
    cons: [
      "L'algorithme EM est sensible à l'initialisation et exige une légère régularisation pour éviter la dégénérescence singulière des matrices de covariance",
    ],
    useCases: [
      "Modélisation acoustique pour la reconnaissance vocale et du locuteur",
      "Détection de changements de régime de marché en finance",
      "Segmentation probabiliste souple de profils clients",
    ],
    symbolMeanings: [
      "Poids a priori de mélange de la k-ième composante gaussienne (somme égale à 1)",
      "Vecteur moyenne et matrice de covariance 2×2 du k-ième groupe (déterminant l'inclinaison et l'aplatissement de l'ellipse)",
      "Responsabilité : probabilité a posteriori souple que l'échantillon i provienne de la k-ième gaussienne",
      "Log-vraisemblance totale, dont l'algorithme EM garantit la croissance monotone à chaque itération",
    ],
    derivationSteps: [
      {
        title: "Étape E (Espérance) : calcul des responsabilités souples γᵢₖ",
        note: "Selon la densité courante de chaque ellipse, chaque point est réparti proportionnellement en probabilité entre les différents groupes.",
      },
      {
        title: "Étape M (Maximisation) : mise à jour pondérée des moyennes, covariances et poids",
        note: "Chaque point contribue proportionnellement à sa responsabilité à la position, à l'orientation et à l'étirement de la nouvelle ellipse.",
      },
      {
        title: "Convergence monotone vers un maximum de log-vraisemblance",
        note: "L'inégalité de Jensen prouve que EM ne diminue jamais la log-vraisemblance ; une fois entraîné, le modèle permet aussi d'échantillonner de nouvelles données !",
      },
    ],
  },
  '4.1': {
    pros: [
      "Possède une solution analytique exacte, rapide à calculer, qui élimine totalement les corrélations linéaires entre variables",
      "Filtre le bruit haute fréquence porté par les dimensions secondaires tout en réduisant la dimension",
    ],
    cons: [
      "Limité aux projections orthogonales linéaires : incapable de dérouler une variété non linéaire courbée (comme le rouleau suisse)",
      "Sensible aux échelles des variables, nécessitant généralement une standardisation préalable",
    ],
    useCases: [
      "Réduction de dimension et débruitage de données de capteurs et de données génomiques",
      "Compression de caractéristiques pour accélérer l'entraînement de modèles en aval",
      "Extraction de visages propres (Eigenfaces) en reconnaissance faciale",
    ],
    symbolMeanings: [
      "Matrice de covariance des données centrées (symétrique semi-définie positive)",
      "Vecteurs propres mutuellement orthogonaux définissant les directions de la première (PC1) et de la deuxième (PC2) composante principale",
      "Valeurs propres associées, exactement égales à la variance des données projetées sur chaque axe principal (d = 2 dans le simulateur 2D)",
      "Ratio de variance expliquée (EVR), mesurant la fraction d'information initiale conservée après réduction",
    ],
    derivationSteps: [
      {
        title: "Centrage à moyenne nulle et construction de la matrice de covariance",
        note: "Le centre de gravité du nuage de points est ramené à l'origine afin que les axes de rotation passent par le centre des données.",
      },
      {
        title: "Maximiser la variance projetée ⇔ minimiser l'erreur de reconstruction",
        note: "Le théorème de Pythagore garantit que la variance totale est constante : plus le carré de la longueur projetée est grand, plus le carré des erreurs perpendiculaires rouges est petit !",
      },
      {
        title: "Décomposition spectrale obtenue par multiplicateur de Lagrange",
        note: "Le vecteur propre associé à la plus grande valeur propre λ₁ donne l'axe optimal global de compression PC1.",
      },
    ],
  },
  '4.2': {
    pros: [
      "Remarquablement efficace pour visualiser des plongements lexicaux ou des représentations internes de réseaux profonds en cartes de groupes bien séparés",
      "Déroule efficacement des variétés non linéaires hors de portée de l'ACP",
    ],
    cons: [
      "Les distances absolues entre groupes et leur surface dépendent de la perplexité et ne doivent pas être interprétées littéralement",
      "Projection non paramétrique (les nouveaux points ne se projettent pas directement) et coût de calcul supérieur à l'ACP",
    ],
    useCases: [
      "Cartographie de types cellulaires en séquençage ARN unicellulaire (scRNA-seq)",
      "Visualisation des plongements de LLM et des couches cachées de CNN/Transformers",
    ],
    symbolMeanings: [
      "Probabilité symétrique de similarité de voisinage définie par noyau gaussien dans l'espace haute dimension",
      "Similarité en 2D définie par une loi de Student à queues lourdes à 1 degré de liberté (loi de Cauchy)",
      "Perplexité (nombre effectif de voisins, typiquement 5 à 50), contrôlant l'ouverture locale du noyau gaussien en haute dimension",
      "Coordonnées de plongement du i-ième échantillon dans le plan de visualisation 2D",
    ],
    derivationSteps: [
      {
        title: "Calibration des probabilités conditionnelles de voisinage selon la perplexité",
        note: "Une faible perplexité privilégie les voisins immédiats (groupes fragmentés) ; une perplexité élevée intègre une structure inter-groupes plus large.",
      },
      {
        title: "Loi de Student à queues lourdes en basse dimension contre le problème d'entassement",
        note: "Les queues lourdes obligent les points modérément éloignés à s'écarter davantage en 2D pour reproduire les faibles probabilités haute dimension, rendant les frontières entre groupes nettes.",
      },
      {
        title: "Descente de gradient par forces d'attraction et de répulsion",
        note: "Lorsque pᵢⱼ > qᵢⱼ (proches en haute dimension mais éloignés en 2D), une force attractive rapproche les points ; dans le cas inverse, une répulsion les sépare jusqu'à une faible divergence KL.",
      },
    ],
  },
  '4.3': {
    pros: [
      "Complexité linéaire O(T·ψ log ψ) et empreinte mémoire minime, idéal pour la surveillance de flux en temps réel",
      "Totalement non supervisé et indépendant des calculs de distance, peu sensible aux changements d'échelle ou aux modes normaux multiples",
    ],
    cons: [
      "Peut introduire des biais fantômes alignés sur les axes de coordonnées (corrigé par Extended Isolation Forest à coupes obliques)",
      "En très haute dimension, de nombreux axes de bruit diluent la probabilité de réaliser des coupures pertinentes",
    ],
    useCases: [
      "Détection en temps réel de fraudes à la carte bancaire et de transactions suspectes",
      "Détection de pannes d'équipements industriels et de capteurs",
      "Identification de trafic réseau malveillant en cybersécurité",
    ],
    symbolMeanings: [
      "Profondeur de partitionnement nécessaire pour isoler l'échantillon x de la racine à une feuille dans un arbre d'isolation aléatoire (iTree)",
      "Longueur moyenne du chemin d'isolation de l'échantillon x sur l'ensemble des iTrees de la forêt",
      "Longueur moyenne théorique d'un chemin dans un arbre binaire de recherche à n nœuds (référence de normalisation)",
      "Score d'anomalie ∈ (0, 1] : proche de 1 pour un chemin très court (anomalie forte), inférieur à 0,5 pour un point normal",
    ],
    derivationSteps: [
      {
        title: "Construction entièrement aléatoire d'arbres d'isolation (iTrees)",
        note: "Aucune étiquette, distance ni densité n'est calculée : seules des coupures d'intervalles aléatoires ultra-rapides sont effectuées !",
      },
      {
        title: "Moyenne de la longueur de chemin E(h(x)) sur la forêt",
        note: "Le moyennage sur de nombreux arbres efface le hasard individuel : les anomalies sont systématiquement isolées très près de la racine.",
      },
      {
        title: "Projection vers le score normalisé d'anomalie s(x, n)",
        note: "Le score s'interprète directement entre 0 et 1 ; il suffit de choisir un seuil (par exemple s > 0,62) pour déclencher une alerte instantanée.",
      },
    ],
    crossLinkNote: "Pour la compression non linéaire profonde et la détection d'anomalies par erreur de reconstruction, poursuivre avec l'unité « 6.5 Auto-encodeurs (Autoencoder / VAE) ».",
  },
  '5.1': {
    pros: [
      "Dispose de la propriété d'approximation universelle, résolvant aisément XOR, les cercles concentriques et des frontières non linéaires complexes",
      "Constitue la brique élémentaire de toutes les architectures profondes et des sous-couches FFN du Transformer",
    ],
    cons: [
      "Le nombre de paramètres entièrement connectés croît quadratiquement avec la dimension d'entrée et manque de biais inductif pour les images ou longues séquences (d'où le recours aux CNN / Transformers)",
    ],
    useCases: [
      "Classification et régression profondes sur caractéristiques tabulaires",
      "Couche feed-forward positionnelle (FFN) au sein de chaque bloc Transformer",
    ],
    symbolMeanings: [
      "Vecteur des activations de sortie des neurones de la couche l (h⁽⁰⁾ correspondant au vecteur d'entrée brut x)",
      "Matrice de poids entraînables et vecteur de biais de la couche l (l'épaisseur et la couleur des liens reflètent le signe et l'amplitude des poids)",
      "Fonction d'activation non linéaire appliquée élément par élément (Tanh, ReLU…), permettant au réseau de plier l'espace",
      "Probabilité ou valeur numérique prédite en sortie, ajustée par rétropropagation pour minimiser la perte",
    ],
    derivationSteps: [
      {
        title: "Transformation de représentation d'une couche cachée",
        note: "Chaque neurone caché agit comme un détecteur de caractéristique qui recombine les entrées dans un nouvel espace latent.",
      },
      {
        title: "Pourquoi une activation non linéaire est-elle indispensable ?",
        note: "Sans non-linéarité σ, empiler cent couches matricielles se réduit algébriquement à un unique classifieur linéaire, incapable de résoudre XOR.",
      },
      {
        title: "Théorème d'approximation universelle",
        note: "Une seule couche cachée suffisamment large munie d'une activation non linéaire peut approcher toute fonction continue sur un compact.",
      },
    ],
  },
  '5.2': {
    pros: [
      "ReLU et GELU sont très rapides à calculer et préviennent efficacement la disparition du gradient dans les réseaux profonds",
      "Leaky ReLU et GELU remédient au problème des neurones morts à gradient nul sur le demi-axe négatif",
    ],
    cons: [
      "Sigmoid et Tanh saturent facilement dans les couches cachées profondes ; aujourd'hui on les réserve surtout aux sorties probabilistes ou aux portes de contrôle (LSTM/GRU)",
    ],
    useCases: [
      "Réseaux convolutifs CNN (ReLU / SiLU)",
      "Transformers et grands modèles de langage (GELU / SwiGLU)",
      "Portes récurrentes et sorties de probabilités (Sigmoid / Softmax)",
    ],
    symbolMeanings: [
      "Somme pondérée linéaire en entrée du neurone (pré-activation)",
      "Dérivée première de la fonction d'activation, déterminant la fraction de gradient transmise à la couche précédente lors de la rétropropagation",
      "Fonction de répartition (CDF) de la loi normale centrée réduite, rendant GELU lisse et différentiable autour de l'origine",
      "Facteur d'échelle du gradient après multiplication sur L couches lors du passage retour",
    ],
    derivationSteps: [
      {
        title: "Zone de saturation de la sigmoïde et plafond de dérivée à 0,25",
        note: "Même au point idéal z = 0, chaque couche réduit le gradient d'au moins 75 % ; dès que |z| > 4, la saturation fait tendre la dérivée vers 0.",
      },
      {
        title: "ReLU brise la malédiction de la disparition du gradient",
        note: "Sa pente constante de 1 sur le demi-axe positif évite l'atténuation multiplicative ; si un neurone reste bloqué en négatif (« Dead ReLU »), Leaky ReLU résout le problème.",
      },
      {
        title: "Le standard des Transformers modernes : GELU / SwiGLU",
        note: "Conserve une courbure douce dans les valeurs négatives au lieu d'un angle vif, devenant la norme pour GPT, BERT et les LLM contemporains.",
      },
    ],
  },
  '5.3': {
    pros: [
      "La différentiation automatique en mode inverse calcule les gradients de tous les paramètres en un seul passage retour, avec une complexité du même ordre que le passage avant",
      "Forme le moteur de différentiation central de PyTorch, JAX et TensorFlow",
    ],
    cons: [
      "Nécessite de conserver en mémoire les activations du passage avant, imposant le recours au Gradient Checkpointing pour les architectures très profondes",
    ],
    useCases: [
      "Moteur central d'entraînement de tous les réseaux de neurones, CNN, Transformers et LLM modernes",
    ],
    symbolMeanings: [
      "Prédiction issue du passage avant dans le graphe de calcul et cible réelle",
      "Perte quadratique dont la dérivée partielle par rapport à ŷ se simplifie en (ŷ - y)",
      "Gradient amont renvoyé depuis la sortie du graphe",
      "Dérivée locale d'un nœud élémentaire, multipliée par le gradient amont pour propager le signal vers l'aval",
    ],
    derivationSteps: [
      {
        title: "Passage avant (Forward Pass) et mise en cache des valeurs intermédiaires",
        note: "Chaque nœud doit mémoriser son résultat intermédiaire (principale cause de consommation de VRAM lors de l'entraînement) afin de calculer les dérivées au retour.",
      },
      {
        title: "Passage retour (Backward Pass) appliquant la règle de la chaîne nœud par nœud",
        note: "Pour un nœud multiplicatif (×), la règle mnémotechnique est simple : le gradient amont est multiplié par la valeur de l'autre branche d'entrée.",
      },
      {
        title: "Traversée de l'activation jusqu'aux poids de la première couche",
        note: "Tous les poids sont ensuite ajustés simultanément d'un petit pas dans le sens opposé au gradient, réduisant immédiatement l'erreur L.",
      },
    ],
  },
  '5.4': {
    pros: [
      "Stabilise fortement les distributions internes, autorise des taux d'apprentissage plus élevés et débloque l'entraînement de réseaux de centaines de couches",
      "L'association LayerNorm/RMSNorm + connexion résiduelle constitue le double pilier des Transformers modernes",
    ],
    cons: [
      "Les statistiques de BatchNorm deviennent instables pour de très petits lots (batch sizes) et exigent le maintien de moyennes mobiles distinctes entre entraînement et inférence",
    ],
    useCases: [
      "Dorsales de vision par ordinateur ResNet et ConvNeXt",
      "Blocs résiduels Pre-Norm des modèles GPT, Llama et Gemini",
    ],
    symbolMeanings: [
      "Moyenne et variance statistiques (calculées à travers le lot pour BN, ou à travers les caractéristiques d'un même échantillon pour LN)",
      "Paramètres entraînables d'échelle et de décalage permettant au réseau de restaurer la capacité d'expression initiale",
      "Probabilité d'extinction aléatoire du Dropout ; les neurones actifs sont divisés par (1 - p) pour préserver l'espérance",
      "Terme identité apporté par le raccourci résiduel lors de la rétropropagation, garantissant un passage direct du gradient vers les couches initiales",
    ],
    derivationSteps: [
      {
        title: "Différence d'axe statistique entre BatchNorm et LayerNorm",
        note: "BatchNorm normalise chaque canal sur l'ensemble du lot ; LayerNorm normalise indépendamment chaque exemple (ou chaque jeton), assurant un comportement identique à l'inférence et sur séquences de longueur variable.",
      },
      {
        title: "Inverted Dropout contre la co-adaptation des neurones",
        note: "En masquant aléatoirement certains neurones à l'entraînement tout en rééchelonnant les survivants, le réseau apprend des représentations redondantes et robustes.",
      },
      {
        title: "Les connexions résiduelles ouvrent une autoroute au flux de gradient",
        note: "Le développement du produit fait apparaître un terme constant égal à 1 : même lorsque les gradients des couches profondes sont faibles, le signal d'erreur remonte sans obstacle.",
      },
    ],
  },
  '6.1': {
    pros: [
      "Le partage de poids réduit massivement le nombre de paramètres tout en apportant localité spatiale et équivariance par translation",
      "Hautement optimisé sur le matériel actuel, avec d'excellentes performances en reconnaissance d'images et inférence temps réel embarquée",
    ],
    cons: [
      "Le champ récepteur d'une couche unique est borné par la taille du noyau ; capturer des dépendances globales lointaines impose d'empiler de nombreuses couches ou d'intégrer l'attention ViT",
    ],
    useCases: [
      "Classification d'images, détection d'objets (YOLO) et segmentation sémantique",
      "Analyse de lésions sur scanners CT/IRM et perception visuelle en conduite autonome",
    ],
    symbolMeanings: [
      "Image d'entrée ou carte de caractéristiques de la couche précédente (matrice 5×5 dessinable dans le laboratoire)",
      "Noyau de convolution 3×3 à poids partagés (par ex. détecteur de bord vertical [1, 0, -1]) et biais b",
      "Pas de glissement (Stride) et remplissage par zéros (Padding), déterminant la taille O de la carte de sortie",
      "Application de ReLU après corrélation croisée linéaire et ajout du biais, supprimant les réponses négatives pour faire ressortir les motifs positifs",
    ],
    derivationSteps: [
      {
        title: "Corrélation croisée discrète dans le champ récepteur local",
        note: "Les bibliothèques d'apprentissage profond implémentent généralement une corrélation croisée sans retournement du noyau ; chaque fenêtre effectue 9 multiplications-additions suivies de ReLU en préservant le voisinage 2D.",
      },
      {
        title: "Partage des poids et équivariance par translation",
        note: "L'image entière partage seulement 9 poids de filtre (au lieu de centaines ou milliers en couche dense), limitant drastiquement le surapprentissage.",
      },
      {
        title: "Calcul de la taille de sortie (entrée 5×5, filtre 3×3, Stride = 1)",
        note: "En empilant convolutions et sous-échantillonnage (pooling), le champ récepteur s'élargit couche après couche, passant des contours aux yeux, aux roues puis à l'objet complet.",
      },
    ],
  },
  '6.2': {
    pros: [
      "Traite naturellement des séquences de longueur arbitraire sans que le nombre de paramètres n'augmente avec la longueur",
      "L'inférence en flux continu ne requiert qu'une mémoire fixe O(1) portée par l'état caché hₜ",
    ],
    cons: [
      "Les dépendances à longue portée souffrent de la disparition du gradient, et la dépendance séquentielle empêche une parallélisation complète à l'entraînement",
    ],
    useCases: [
      "Modélisation de signaux courts issus de capteurs temporels",
      "Passerelle conceptuelle essentielle entre modélisation séquentielle classique et modèles à espace d'état modernes (Mamba/SSM)",
    ],
    symbolMeanings: [
      "Signal d'entrée au pas de temps t (plongement de mot, cours boursier, trame audio, etc.)",
      "État caché mémorisant au pas t l'historique compressé de t = 1 jusqu'à t",
      "Matrices de poids récurrents et d'entrée strictement partagées à travers tous les pas de temps",
      "Produit de dérivées de la rétropropagation à travers le temps (BPTT), sujet à la disparition ou à l'explosion du gradient",
    ],
    derivationSteps: [
      {
        title: "Déroulement temporel (Unrolling) et partage de poids",
        note: "Déroulé dans le temps, le RNN équivaut à un réseau profond dont chaque couche partage exactement les mêmes poids, lui permettant de traiter des séquences de toute longueur.",
      },
      {
        title: "Atténuation ou explosion exponentielle en rétropropagation temporelle (BPTT)",
        note: "Si |Wₕₕ| < 1, le gradient décroît exponentiellement (oubli du contexte lointain) ; si |Wₕₕ| > 1, il explose jusqu'à NaN (nécessitant l'écrêtage de gradient).",
      },
      {
        title: "Naissance des architectures récurrentes à portes (LSTM / GRU)",
        note: "Cette limite a directement conduit aux unités 6.3 LSTM et 6.4 GRU, qui protègent la mémoire à long terme par des portes modulables.",
      },
    ],
  },
  '6.3': {
    pros: [
      "Le canal additif d'état cellulaire atténue considérablement la disparition du gradient à longue distance",
      "Sa conception par portes, intuitive et puissante, a dominé le TALN, la parole et les séries temporelles pendant près d'une décennie",
    ],
    cons: [
      "Quatre jeux de matrices de poids par pas alourdissent le modèle, et le calcul reste séquentiel sans parallélisation globale sur la phrase comme dans le Transformer",
    ],
    useCases: [
      "Prévision de séries temporelles multivariées financières et industrielles",
      "Reconnaissance vocale, surveillance d'anomalies de capteurs et séquences de contrôle",
    ],
    symbolMeanings: [
      "État cellulaire à long terme (Cell State) traversant l'axe temporel tel un tapis roulant mis à jour par addition linéaire",
      "Porte d'oubli (Forget Gate ∈ [0, 1]) : proche de 1 pour conserver l'ancienne mémoire, proche de 0 pour l'effacer",
      "Porte d'entrée (taux d'ouverture) et contenu candidat de nouvelle mémoire produit par tanh",
      "Porte de sortie et état caché à court terme hₜ exposé vers l'extérieur",
    ],
    derivationSteps: [
      {
        title: "Étape 1 : filtrage de l'ancien état cellulaire par la porte d'oubli",
        note: "Avec fₜ = 0,96, 96 % de la mémoire longue poursuit intacte ; face à un changement de sujet, fₜ peut chuter à 0,1 pour renouveler la mémoire.",
      },
      {
        title: "Étape 2 : écriture de nouvelles informations candidates par la porte d'entrée",
        note: "La clé réside dans la mise à jour additive (+) : au retour, ∂Cₜ/∂Cₜ₋₁ ≈ fₜ, si bien que lorsque la porte d'oubli reste ouverte, le gradient franchit des dizaines de pas sans s'éteindre !",
      },
      {
        title: "Étape 3 : sélection de l'état caché courant par la porte de sortie",
        note: "La mémoire longue comprimée dans (-1, 1) est filtrée par la porte de sortie pour ne livrer que l'information utile à l'instant présent.",
      },
    ],
  },
  '6.4': {
    pros: [
      "Supprime un vecteur d'état et une porte par rapport au LSTM, accélérant les calculs et réduisant le risque de surapprentissage sur petits jeux de données",
      "Les poids complémentaires (1 - z) et z assurent une grande stabilité numérique entre conservation et écrasement de mémoire",
    ],
    cons: [
      "Finesse d'expression légèrement en retrait face au LSTM à états séparés sur des séquences très longues et complexes",
      "Reste également contraint par la récurrence séquentielle, sans parallélisation complète entre pas de temps",
    ],
    useCases: [
      "Détection vocale temps réel sur périphériques embarqués",
      "Prévision légère sur séries temporelles de capteurs et données financières",
    ],
    symbolMeanings: [
      "Porte de mise à jour (Update Gate ∈ [0, 1]) jouant simultanément le rôle de curseur complémentaire d'oubli et d'écriture",
      "Porte de réinitialisation (Reset Gate ∈ [0, 1]) contrôlant la part du passé ignorée lors du calcul du nouvel état candidat",
      "Mémoire candidate générée en filtrant l'ancien état par la porte de réinitialisation puis en fusionnant l'entrée xₜ",
      "Unique état caché unifié avant et après mise à jour",
    ],
    derivationSteps: [
      {
        title: "La porte de réinitialisation module l'oubli du passé pour réinterpréter l'entrée courante",
        note: "Lorsque rₜ → 0, l'état candidat ne dépend plus que de l'entrée xₜ, ce qui équivaut à réinitialiser le contexte à court terme.",
      },
      {
        title: "La porte de mise à jour réalise une interpolation convexe complémentaire",
        note: "Pour zₜ = 0, l'ancienne mémoire est copiée telle quelle (passage direct du gradient à 1,0) ; pour zₜ = 1, elle est entièrement remplacée par le nouvel état.",
      },
      {
        title: "Compromis d'efficacité face au LSTM",
        note: "Sur des jeux temporels de taille petite à moyenne, le GRU converge souvent plus vite avec une précision comparable à celle du LSTM.",
      },
    ],
  },
  '6.5': {
    pros: [
      "Puissante réduction de dimension non linéaire doublée d'un outil redoutable de détection d'anomalies non supervisée",
      "Le VAE constitue le compresseur visuel indispensable des modèles de diffusion latente modernes (Stable Diffusion / Sora)",
    ],
    cons: [
      "Avec une perte purement quadratique (MSE) au niveau des pixels, les photographies générées directement par un VAE tendent à paraître douces ou légèrement floues",
    ],
    useCases: [
      "Détection de défauts par inspection optique automatisée (AOI) via erreur de reconstruction",
      "Encodeur-décodeur d'images des modèles de diffusion latente (Latent Diffusion)",
      "Compression de représentations moléculaires pharmaceutiques et de signaux audio anormaux",
    ],
    symbolMeanings: [
      "Motif d'entrée initial 5×5 et motif reconstruit en sortie du décodeur",
      "Coordonnées de représentation latente 2D au niveau du goulot d'étranglement (Bottleneck)",
      "Erreur quadratique moyenne de reconstruction : faible pour les motifs appris, brusquement élevée en présence d'une anomalie",
      "Astuce de reparamétrisation du VAE permettant de rétropropager les gradients à travers l'échantillonnage aléatoire",
    ],
    derivationSteps: [
      {
        title: "Compression par l'encodeur vers un goulot d'information basse dimension",
        note: "La dimension réduite du goulot contraint le réseau à écarter le bruit pour ne retenir que les facteurs géométriques essentiels.",
      },
      {
        title: "Reconstruction par le décodeur et détection d'anomalies (lien Couche 4)",
        note: "Un modèle entraîné uniquement sur des pièces conformes ne sait pas compresser fidèlement un défaut inédit : la MSE devient alors un excellent score d'anomalie non supervisé.",
      },
      {
        title: "Régularisation KL du VAE pour un espace génératif continu et interpolable",
        note: "Évite que les codes latents ne forment des îlots disjoints, permettant de glisser continûment entre deux points du plan 2D pour décoder des transitions naturelles.",
      },
    ],
    crossLinkNote: "Cette unité prolonge directement la Couche 4 « Compression et détection d'anomalies » en version profonde non linéaire : cliquez sur « Injecter un bruit anormal » pour observer l'envolée de la MSE !",
  },
  '6.6': {
    pros: [
      "Génère des échantillons d'une grande netteté en un seul passage avant (bien plus rapide que la diffusion multi-étapes)",
      "Ne requiert aucune hypothèse explicite sur la forme analytique de la densité des données",
    ],
    cons: [
      "L'entraînement simultané minimax des deux réseaux oscille ou diverge facilement, ou tombe dans un « effondrement de modes » (Mode Collapse) ne produisant qu'un seul motif répétitif",
    ],
    useCases: [
      "Synthèse de visages haute résolution (StyleGAN) et super-résolution d'images",
      "Transfert de style et traduction d'images (CycleGAN / Pix2Pix)",
    ],
    symbolMeanings: [
      "Vecteur de bruit latent aléatoire (gaussien ou uniforme) fourni en entrée du générateur",
      "Réseau générateur transformant un bruit simple en une distribution synthétique réaliste p_G",
      "Probabilité ∈ (0, 1) renvoyée par le discriminateur que l'échantillon soit réel",
      "Équilibre de Nash : lorsque p_G coïncide parfaitement avec la distribution réelle, le discriminateur optimal ne peut que tirer à pile ou face (50 %)",
    ],
    derivationSteps: [
      {
        title: "G figé : mise à jour du discriminateur D pour maximiser son pouvoir séparateur",
        note: "Pousse le score vers 1,0 sur la zone réelle et vers 0,0 sur la zone factice, créant une pente de probabilité exploitable.",
      },
      {
        title: "D figé : mise à jour du générateur G le long du gradient pour tromper D",
        note: "La pente du discriminateur D joue le rôle d'un professeur gratuit indiquant à G dans quelle direction déplacer sa moyenne et ajuster son étalement.",
      },
      {
        title: "Équivalence avec la minimisation de la divergence de Jensen-Shannon",
        note: "Lorsque les deux distributions se superposent totalement, la divergence JS s'annule, D(x) s'aplatit partout à 0,5 et le jeu converge.",
      },
    ],
  },
  '6.7': {
    pros: [
      "Objectif d'entraînement simple et stable, surpassant globalement les GAN classiques tant en fidélité qu'en diversité",
      "Associé au Classifier-Free Guidance, il suit avec précision des consignes textuelles complexes",
    ],
    cons: [
      "L'échantillonnage DDPM standard nécessite des dizaines à un millier d'étapes itératives coûteuses (réduit aujourd'hui à 4–20 étapes via DDIM, Flow Matching et distillation)",
    ],
    useCases: [
      "Modèles phares de génération d'images et de vidéos à partir de texte (Imagen / Stable Diffusion / Flux / Sora)",
      "Génération de structures 3D de protéines (AlphaFold 3 / RFdiffusion)",
    ],
    symbolMeanings: [
      "Pas de temps de diffusion : t = 0 correspond à la donnée propre, t = T à un bruit gaussien standard pur",
      "Taux cumulatif de conservation du signal : décroît vers 0 avec t et gouverne le rapport signal sur bruit (SNR)",
      "Bruit aléatoire injecté suivant une loi normale centrée réduite",
      "Bruit prédit au pas t par le réseau neuronal (U-Net / DiT), équivalent à l'opposé du champ de score -∇ log p(xₜ)",
    ],
    derivationSteps: [
      {
        title: "Formule directe en une étape pour le bruitage avant à n'importe quel pas t",
        note: "À l'entraînement, inutile de bruiter séquentiellement T fois : tirer un pas t au hasard suffit à synthétiser instantanément xₜ au niveau de bruit voulu.",
      },
      {
        title: "Objectif de prédiction du bruit remarquablement simple et stable",
        note: "Élimine l'instabilité antagoniste des GAN au profit d'une pure régression MSE, permettant de passer aisément à des milliards de paramètres.",
      },
      {
        title: "Débruitage inverse : retour progressif sur la variété le long du champ de score",
        note: "En partant d'un bruit blanc pur à t = T, les étapes successives de débruitage sculptent des échantillons variés et réalistes issus de la distribution cible !",
      },
    ],
  },
  '7.1': {
    pros: [
      "Élimine complètement le problème des mots hors vocabulaire (OOV) tout en raccourcissant fortement les séquences",
      "Le partage de sous-mots aide le modèle à généraliser entre formes morphologiques voisines (par ex. learn / learning / learner)",
    ],
    cons: [
      "L'efficacité de compression selon les langues dépend de leurs proportions dans le corpus d'entraînement",
      "Découpe parfois les nombres ou l'orthographe à des frontières peu intuitives, gênant l'arithmétique au niveau caractère",
    ],
    useCases: [
      "Encodage et décodage textuel de l'ensemble des grands modèles de langage (GPT / Claude / Gemini / Llama)",
    ],
    symbolMeanings: [
      "Fréquence totale de co-occurrence de la paire adjacente de sous-mots (a, b) dans le corpus d'entraînement",
      "Paire adjacente la plus fréquente de l'itération, fusionnée en un nouveau sous-mot ajouté au vocabulaire",
      "Vocabulaire de sous-mots après t fusions (environ 32 K à 256 K jetons dans les LLM modernes)",
      "Taux de compression de séquence : plus il y a de fusions, moins une phrase requiert de jetons et plus l'inférence est rapide",
    ],
    derivationSteps: [
      {
        title: "Initialisation en séquence de caractères élémentaires (ou octets UTF-8)",
        note: "Avec le Byte-Level BPE, le vocabulaire de base se limite aux 256 octets, garantissant l'absence totale de jeton [UNK] pour toutes les langues et emojis.",
      },
      {
        title: "Comptage glouton et fusion de la paire adjacente la plus fréquente",
        note: "Les racines courantes et mots fréquents fusionnent rapidement, tandis que les mots rares restent décomposables en segments réutilisables.",
      },
      {
        title: "Rejeu ordonné de la table des règles de fusion à l'inférence",
        note: "La suite d'identifiants entiers obtenue est ensuite envoyée à la table de plongements de l'unité suivante (7.2) pour produire des vecteurs continus.",
      },
    ],
  },
  '7.2': {
    pros: [
      "Les plongements contextuels résolvent définitivement la polysémie et la distinction des rôles liés à l'ordre des mots",
      "Les vecteurs de phrase obtenus par agrégation (pooling) améliorent nettement la précision du RAG et de la recherche sémantique",
    ],
    cons: [
      "Exige un passage avant complet dans un Transformer, nettement plus coûteux qu'une consultation statique en O(1)",
    ],
    useCases: [
      "Moteurs de recherche sémantique modernes",
      "Vectorisation des segments documentaires RAG et indexation en base vectorielle",
      "Comparaison de similarité textuelle multilingue",
    ],
    symbolMeanings: [
      "Vecteur issu d'une table de correspondance statique apprise : identique pour un même mot quelle que soit la phrase",
      "Vecteur contextuel enrichi par l'encodage positionnel et l'attention du Transformer",
      "Vecteur de phrase (Mean Pooling) moyennant dimension par dimension les vecteurs de jetons pour le stockage en base vectorielle",
      "Similarité cosinus entre deux vecteurs de phrase : en mode statique, inverser l'ordre des mots laisse la similarité égale à 1,000",
    ],
    derivationSteps: [
      {
        title: "Défaut de commutativité de l'addition en plongement statique",
        note: "L'addition vectorielle étant commutative, la moyenne de vecteurs statiques efface totalement la différence d'ordre entre sujet et complément.",
      },
      {
        title: "L'encodage positionnel et l'auto-attention brisent la commutativité",
        note: "L'encodage positionnel marque qui précède qui, et l'attention déplace dynamiquement le vecteur d'un mot polysémique (comme « avocat » ou « pomme ») selon ses voisins.",
      },
      {
        title: "Production de vecteurs de phrase véritablement sensibles au sens pour la recherche",
        note: "C'est la raison fondamentale pour laquelle les encodeurs modernes (Gemini Embedding / E5 / BGE) ont remplacé Word2Vec.",
      },
    ],
  },
}
