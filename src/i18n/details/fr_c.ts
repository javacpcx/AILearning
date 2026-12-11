import type { LocalizedUnitDetail } from '../types'

export const FR_UNITS_C: Record<string, LocalizedUnitDetail> = {
  '7.3': {
    pros: [
      "RoPE allie la simplicité d'implémentation d'un encodage absolu à l'invariance par translation d'un encodage relatif",
      "Nativement compatible avec le KV Cache et doté d'un fort potentiel d'extrapolation vers les longs contextes",
    ],
    cons: [
      "Très au-delà de la longueur d'entraînement, la phase des dimensions haute fréquence subit un repliement nécessitant un rééchelonnement de la base fréquentielle",
    ],
    useCases: [
      "Standard de facto des grands modèles de langage contemporains (Llama / Gemma / Qwen / DeepSeek / Mistral)",
    ],
    symbolMeanings: [
      "Indice de position absolue d'un jeton dans la séquence (0, 1, 2, ...)",
      "Matrice de rotation orthogonale 2D d'angle mθ (noyau de RoPE)",
      "Distance relative entre deux jetons, déterminant la décroissance cosinusoïdale de leur produit scalaire après rotation",
      "Fréquence angulaire de chaque paire de dimensions : les basses dimensions tournent vite (syntaxe locale) et les hautes dimensions tournent lentement (structure globale)",
    ],
    derivationSteps: [
      {
        title: "Additivité orthogonale des matrices de rotation 2D",
        note: "Grâce aux identités trigonométriques, les positions absolues m et n se soustraient automatiquement lors du produit scalaire pour ne laisser que le décalage relatif (n - m) !",
      },
      {
        title: "Application directe sur Q et K sans modifier l'entrée par addition",
        note: "Préserve la norme des vecteurs initiaux tout en maintenant une perception précise des distances relatives à chaque couche d'attention.",
      },
      {
        title: "Encodage multifréquence (analogue à une horloge binaire)",
        note: "En ajustant la fréquence de base (YaRN / mise à l'échelle NTK), on étend aisément la fenêtre de contexte de 4 K à 128 K–1 M jetons !",
      },
    ],
  },
  '7.4': {
    pros: [
      "Relie directement deux mots à n'importe quelle distance en une étape (longueur de chemin O(1)), résolvant l'oubli à long terme des RNN tout en offrant une parallélisation massive sur GPU",
      "Les matrices de poids d'attention procurent une excellente interprétabilité visuelle",
    ],
    cons: [
      "L'attention complète standard présente un coût de calcul et mémoire quadratique O(N²) en la longueur N (optimisé en pratique par FlashAttention et GQA)",
    ],
    useCases: [
      "Cœur de tous les grands modèles de langage modernes (GPT/Claude/Gemini), des Vision Transformers (ViT) et de l'attention croisée multimodale",
    ],
    symbolMeanings: [
      "Matrices de Requête (Query), Clé (Key) et Valeur (Value) projetées depuis l'entrée",
      "Facteur d'échelle √d_k empêchant la variance du produit scalaire en haute dimension de saturer Softmax et d'étouffer les gradients",
      "Matrice de masque causal remplissant les positions futures par -∞ dans un décodeur afin d'interdire toute fuite du futur",
      "Nombre de têtes d'attention parallèles (Multi-Head), permettant d'observer simultanément plusieurs relations linguistiques au sein d'une même couche",
    ],
    derivationSteps: [
      {
        title: "Calcul et normalisation des scores de pertinence par paires",
        note: "Si chaque composante de q et k a une variance de 1, la variance du produit scalaire croît comme dₖ ; diviser par √dₖ la ramène exactement à 1.",
      },
      {
        title: "Application du masque causal (optionnel) et normalisation Softmax",
        note: "Avec le masque causal activé, le triangle supérieur droit de la matrice d'attention s'annule, formant la structure triangulaire inférieure des modèles autorégressifs.",
      },
      {
        title: "Combinaison pondérée des vecteurs Valeur selon les poids d'attention",
        note: "Plus un arc d'attention est épais, plus il transfère de sens — par exemple, le pronom « il » absorbe majoritairement les traits de « chaton » !",
      },
    ],
  },
  '7.5': {
    pros: [
      "Produits matriciels hautement réguliers parfaitement adaptés aux GPU/TPU, suivant des lois d'échelle (Scaling Laws) remarquables",
      "Architecture dorsale universelle unifiant texte, image, audio et code",
    ],
    cons: [
      "Le pré-entraînement à grande échelle et l'inférence sur très longs contextes exigent une bande passante mémoire et une puissance de calcul considérables",
    ],
    useCases: [
      "Encodeur seul (BERT pour la recherche sémantique)",
      "Décodeur seul (GPT / Gemini / Claude / Llama pour la génération de langage)",
      "Modèles de fondation multimodaux",
    ],
    symbolMeanings: [
      "Raccourci résiduel (Add) permettant à la sémantique initiale et aux gradients de traverser une centaine de couches sans atténuation",
      "Normalisation de couche appliquée indépendamment sur les dimensions de chaque jeton (souvent remplacée par RMSNorm, plus légère)",
      "Réseau feed-forward à poids partagés entre tous les jetons, dilatant généralement la dimension par 4× avant projection, agissant comme mémoire de connaissances",
      "Nombre total de blocs Transformer empilés (par exemple de 32 à 128 couches)",
    ],
    derivationSteps: [
      {
        title: "Phase 1 : plongements lexicaux additionnés à l'encodage positionnel",
        note: "Les trois vecteurs colorés correspondant à « You / learn / fast » entrent simultanément dans le pipeline.",
      },
      {
        title: "Phase 2 : attention multi-têtes d'échange contextuel + Add & LayerNorm",
        note: "L'encodeur observe bidirectionnellement toute la phrase (BERT), tandis que le décodeur applique un masque causal pour ne voir que le passé (GPT / Gemini).",
      },
      {
        title: "Phase 3 : transformation profonde FFN positionnelle partagée + Add & LayerNorm",
        note: "Chaque jeton traverse indépendamment le même MLP à deux couches, conservant une dimension de sortie identique à l'entrée afin d'empiler librement des dizaines voire une centaine de blocs !",
      },
    ],
  },
  '7.6': {
    pros: [
      "Permet de basculer instantanément, sans ré-entraînement, entre un mode rigoureux (code/mathématiques) et un mode créatif",
      "L'échantillonnage par noyau (Top-P) équilibre efficacement fluidité et diversité lexicale",
    ],
    cons: [
      "En génération autorégressive unidirectionnelle, une mauvaise bifurcation précoce ne peut être effacée (atténuée aujourd'hui par l'auto-réflexion en chaîne de pensée CoT)",
    ],
    useCases: [
      "Paramétrage d'inférence de toutes les API de LLM (T = 0–0,2 pour le code ; T = 0,8–1,0 et Top-P = 0,9 pour l'écriture créative)",
    ],
    symbolMeanings: [
      "Score brut non normalisé (logit) produit par la couche de sortie du modèle de langage pour le jeton candidat wᵢ",
      "Paramètre de température : T → 0 tend vers le décodage glouton déterministe ; T > 1 aplatit la distribution pour plus de créativité aléatoire",
      "Filtre strict ne conservant que les K jetons les plus probables avant renormalisation",
      "Filtre dynamique retenant le plus petit ensemble de jetons dont la probabilité cumulée atteint p (par ex. 0,9), s'adaptant automatiquement à la certitude du contexte",
    ],
    derivationSteps: [
      {
        title: "Mise à l'échelle par la température modulant la netteté de Softmax",
        note: "À T = 0,1, le meilleur candidat concentre presque 99,9 % de la masse probabiliste, ce qui équivaut au décodage glouton (Greedy Decoding).",
      },
      {
        title: "Troncature de la longue traîne bruitée par Top-K et Top-P",
        note: "L'atout du Top-P : pour une suite évidente (« 1 + 1 = »), il ne garde que 1 à 2 jetons ; pour inventer une histoire, il s'ouvre automatiquement à une douzaine de candidats !",
      },
      {
        title: "Boucle de génération autorégressive jeton par jeton",
        note: "Chaque jeton tiré est concaténé en fin de séquence pour l'itération suivante jusqu'à l'émission du marqueur de fin <EOS>.",
      },
    ],
  },
  '7.7': {
    pros: [
      "DPO élimine l'entraînement d'un modèle de récompense séparé ainsi que la boucle PPO instable, offrant une mise en œuvre simple et fiable",
      "Réduit sensiblement les hallucinations et les sorties nuisibles pour façonner un assistant aligné sur les valeurs humaines",
    ],
    cons: [
      "Dépend fortement de la qualité des annotations de préférences et un sur-alignement (« taxe d'alignement ») peut légèrement réduire la diversité",
    ],
    useCases: [
      "Alignement conversationnel de ChatGPT, Claude, Gemini et Llama-Instruct",
      "Entraînement de modèles de raisonnement mathématique et informatique avec récompenses vérifiables (RLVR / GRPO)",
    ],
    symbolMeanings: [
      "Réponse préférée (Chosen / Winner) et réponse rejetée (Rejected / Loser) issues de paires de préférences humaines",
      "Modèle de politique en cours d'alignement et modèle de référence SFT figé",
      "Coefficient de régularisation KL contrôlant l'amplitude de l'alignement afin d'empêcher la dérive linguistique (Reward Hacking)",
      "Marge implicite de récompense : plus la bonne réponse surclasse la mauvaise, plus la sigmoïde tend vers 1 et la perte DPO vers 0",
    ],
    derivationSteps: [
      {
        title: "Pipeline moderne en trois étapes pour façonner un LLM",
        note: "Plus de 90 % des connaissances proviennent du pré-entraînement, tandis que l'utilité, la sûreté et le suivi d'instructions naissent du post-entraînement d'alignement.",
      },
      {
        title: "Dérivation analytique DPO : rendre le modèle de récompense implicite",
        note: "En substituant dans le modèle de comparaison par paires de Bradley-Terry, la fonction de partition intraitable Z(x) s'annule exactement !",
      },
      {
        title: "Focalisation automatique du gradient sur les exemples mal classés",
        note: "Lorsque le modèle note encore la mauvaise réponse au-dessus de la bonne, le facteur σ(r_l - r_w) s'approche de 1 et applique une forte poussée corrective !",
      },
    ],
  },
  '7.8': {
    pros: [
      "LoRA et QLoRA permettent d'affiner un modèle de dizaines de milliards de paramètres sur un seul GPU grand public tout en échangeant à chaud des adaptateurs métier",
      "MoE est l'architecture parcimonieuse phare permettant aux modèles géants actuels de franchir le mur de calcul",
    ],
    cons: [
      "Même si MoE économise le calcul, tous les experts doivent résider en VRAM, et une perte d'équilibrage de charge est indispensable à l'entraînement pour éviter la surcharge de quelques experts",
    ],
    useCases: [
      "Affinage LoRA spécialisé par domaine en entreprise (droit, médecine, génie logiciel)",
      "Grands modèles de langage parcimonieux à mélange d'experts (Mixtral / DeepSeek / Gemini)",
    ],
    symbolMeanings: [
      "Grande matrice de poids pré-entraînée figée (comportant d² paramètres)",
      "Rang faible de LoRA (typiquement r = 4 à 32), ramenant le nombre de paramètres entraînables de d² à 2dr",
      "Réseau de routage (Router) du MoE notant chaque jeton pour sélectionner les Top-k experts actifs",
      "i-ième réseau FFN expert spécialisé dans des motifs spécifiques (code, mathématiques, sciences, littérature, etc.)",
    ],
    derivationSteps: [
      {
        title: "Calcul du taux de compression paramétrique de LoRA",
        note: "Une fois l'entraînement terminé, les matrices se fusionnent directement dans W' = W₀ + BA, garantissant une latence supplémentaire strictement nulle à l'inférence !",
      },
      {
        title: "Initialisation à zéro garantissant un démarrage sans perturbation",
        note: "À l'étape 0, la sortie est identique à 100 % au modèle original, préservant intactes les représentations pré-entraînées.",
      },
      {
        title: "L'activation parcimonieuse MoE découple nombre de paramètres et calcul (FLOPs)",
        note: "Permet à un modèle massif d'offrir l'étendue de connaissances de mille milliards de paramètres tout en gardant la vitesse de génération d'un modèle bien plus compact !",
      },
    ],
  },
  '7.9': {
    pros: [
      "Le RAG réduit nettement les hallucinations et permet d'exploiter des données privées à jour avec citations des sources",
      "Le KV Cache et les agents constituent les standards d'ingénierie essentiels des applications d'IA autonomes à haute vitesse en production",
    ],
    cons: [
      "Le RAG dépend fortement du découpage documentaire et du rappel de recherche ; le KV Cache consomme beaucoup de VRAM en long contexte ; les agents exigent un cloisonnement strict des permissions",
    ],
    useCases: [
      "Systèmes de questions-réponses sur bases de connaissances internes d'entreprise",
      "Serveurs d'inférence LLM à forte concurrence et faible latence (vLLM / PagedAttention)",
      "Agents IA autonomes pour le développement logiciel et l'analyse de données",
    ],
    symbolMeanings: [
      "Vecteurs issus de l'encodeur contextuel pour la requête utilisateur et les segments documentaires de la base",
      "Cache résident en VRAM des clés et valeurs passées, réutilisé directement pour générer le t-ième jeton sans recalcul",
      "Boucle Reasoning + Acting alternant chaîne de pensée, appels d'outils externes et observation des résultats",
    ],
    derivationSteps: [
      {
        title: "Flux de bout en bout de la génération augmentée par récupération (RAG)",
        note: "Inutile de ré-entraîner les poids à grands frais : mettre à jour la base vectorielle suffit pour que l'IA maîtrise instantanément les documents du jour.",
      },
      {
        title: "Le KV Cache supprime les produits matriciels redondants du décodage autorégressif",
        note: "À chaque pas, il suffit de calculer le produit scalaire de l'unique vecteur qₜ du nouveau jeton avec les clés en cache K₁:ₜ, accélérant massivement la génération après le premier jeton.",
      },
      {
        title: "Boucle autonome d'outils d'un agent IA (automate ReAct)",
        note: "Transforme un modèle de langage purement conversationnel en agent numérique capable d'interroger une base de données, d'exécuter du code et de se déboguer.",
      },
    ],
  },
  '8.1': {
    pros: [
      "Fournit le socle théorique le plus rigoureux en programmation dynamique et optimisation pour l'ensemble de l'apprentissage par renforcement",
      "L'itération sur la valeur garantit la convergence vers la politique optimale globale lorsque le modèle de l'environnement est connu",
    ],
    cons: [
      "Requiert une connaissance complète des probabilités de transition P(s'|s, a) et des récompenses (rarement disponibles en pratique, d'où SARSA et Q-Learning sans modèle)",
    ],
    useCases: [
      "Planification de trajectoires robotiques sur grille",
      "Contrôle des stocks en chaîne logistique et ordonnancement par programmation dynamique",
    ],
    symbolMeanings: [
      "Ensemble des états de l'environnement (cases du labyrinthe) et ensemble des actions possibles de l'agent (haut, bas, gauche, droite)",
      "Probabilité de transition : exécuter l'action a peut conduire à différents états suivants s' sous l'effet d'un bruit de glissement",
      "Fonction de récompense immédiate (par ex. coût de pas -0,2, arrivée au but +10, chute dans un piège -10)",
      "Facteur d'actualisation (Discount Factor) : plus il est proche de 1, plus l'agent est prévoyant et valorise les récompenses futures cumulées",
    ],
    derivationSteps: [
      {
        title: "Propriété de Markov : hypothèse d'absence de mémoire",
        note: "Le futur ne dépend que de l'état et de l'action présents, sans avoir à relire toute la trajectoire passée, rendant la décision séquentielle mathématiquement traitable.",
      },
      {
        title: "Itération sur la valeur par sauvegarde synchrone de Bellman",
        note: "Le théorème du point fixe de Banach garantit que pour 0 ≤ γ < 1, quelle que soit l'initialisation, l'itération converge vers l'unique fonction de valeur optimale globale V* !",
      },
      {
        title: "Extraction de la politique déterministe optimale π* à partir des valeurs convergées",
        note: "En augmentant le bruit de glissement p_slip, on observe les cases voisines du piège -10 se réorienter automatiquement vers un détour sécurisé !",
      },
    ],
  },
  '8.2': {
    pros: [
      "Intègre le risque d'exploration pendant l'entraînement, offrant une excellente sécurité et un meilleur rendement cumulé en ligne",
      "Met à jour ses estimations à chaque pas (bootstrapping) sans attendre la fin complète de l'épisode",
    ],
    cons: [
      "Tant que le taux d'exploration ε reste non nul, la politique apprise demeure prudente et ne coïncide pas nécessairement avec le plus court chemin théorique",
      "Doit apprendre à partir de transitions générées par la politique courante, empêchant la réutilisation directe d'un tampon de rejeu historique",
    ],
    useCases: [
      "Contrôle robotique où le coût de sécurité physique durant l'apprentissage est critique",
      "Apprentissage en ligne pour chaînes industrielles et allocation de ressources temps réel",
    ],
    symbolMeanings: [
      "Quintuplet à l'origine du nom de l'algorithme, exploitant la prochaine action a' effectivement sélectionnée par la politique exploratoire courante",
      "Taux d'apprentissage par différence temporelle ∈ (0, 1], réglant la vitesse d'intégration des nouvelles expériences",
      "Probabilité d'exploration ε-gloutonne : explore aléatoirement avec probabilité ε et choisit l'action de Q maximal avec probabilité 1 - ε",
      "Erreur de différence temporelle (TD Error) : écart entre le retour réellement vécu et l'estimation antérieure",
    ],
    derivationSteps: [
      {
        title: "Essais-erreurs sans modèle à la place de probabilités de transition connues",
        note: "Contrairement à la programmation dynamique sur MDP, SARSA ignore au départ où se trouve la falaise et apprend la prudence en encaissant la pénalité -100 !",
      },
      {
        title: "Mise à jour On-Policy utilisant la véritable action suivante a'",
        note: "Près du bord, l'exploration ε-gloutonne fait parfois tomber dans le vide, ce qui abaisse la valeur Q de toutes les cases longeant la falaise.",
      },
      {
        title: "Internalisation du risque d'exploration → détour automatique en hauteur",
        note: "Comparez avec l'unité suivante 8.3 Q-Learning pour observer la différence frappante de comportement sur exactement le même problème de la falaise.",
      },
    ],
  },
  '8.3': {
    pros: [
      "Sans modèle d'environnement et garanti de converger vers la fonction valeur-action optimale globale Q*",
      "Son caractère Off-Policy autorise le rejeu d'expériences et l'exploitation de données historiques hors ligne (Offline RL)",
    ],
    cons: [
      "La taille de la table explose exponentiellement avec la dimension de l'espace d'états",
      "L'opérateur max en environnement bruité induit un biais positif de surestimation (atténué par Double DQN)",
    ],
    useCases: [
      "Contrôle discret et recherche de stratégies ludiques",
      "Socle théorique de l'apprentissage par renforcement profond (DQN / Rainbow)",
    ],
    symbolMeanings: [
      "Cible d'estimation prenant directement la plus haute valeur Q parmi toutes les actions de l'état suivant, sans tenir compte du risque d'exploration",
      "Politique comportementale ε-gloutonne utilisée sur le terrain pour explorer et collecter des transitions",
      "Politique cible gloutonne optimale π* approximée directement vers la solution optimale de Bellman",
    ],
    derivationSteps: [
      {
        title: "Découplage entre politique comportementale et politique cible (Off-Policy)",
        note: "Ce découplage clé permet de stocker et réutiliser des expériences passées dans un tampon de rejeu (Experience Replay Buffer), ouvrant directement la voie au DQN !",
      },
      {
        title: "Comparaison classique sur la marche au bord de la falaise (Cliff Walking)",
        note: "Activez la superposition de la trajectoire sûre de SARSA dans le simulateur pour constater immédiatement la bifurcation des chemins et des courbes de retour !",
      },
      {
        title: "Garantie de convergence et limite de l'approche tabulaire",
        note: "Lorsque l'on passe de 28 cases aux millions de pixels d'un jeu vidéo, une table 2D ne suffit plus et un réseau profond doit approximer Q(s, a).",
      },
    ],
  },
  '8.4': {
    pros: [
      "DQN a inauguré l'ère de l'apprentissage par renforcement profond ; PPO allie simplicité d'implémentation, grande stabilité et polyvalence interdisciplinaire",
      "PPO et GRPO relient directement l'apprentissage par renforcement au post-entraînement et à l'alignement du raisonnement des LLM modernes",
    ],
    cons: [
      "L'apprentissage par renforcement profond demeure peu économe en échantillons et très sensible aux failles de la fonction de récompense (Reward Hacking)",
    ],
    useCases: [
      "Jeux Atari, jeux de stratégie et IA d'esport",
      "Locomotion et commande de robots humanoïdes",
      "RLHF pour les LLM et entraînement de modèles à longue chaîne de raisonnement (PPO / GRPO)",
    ],
    symbolMeanings: [
      "Tampon de rejeu d'expériences (Experience Replay Buffer) : l'échantillonnage aléatoire brise la forte corrélation entre images consécutives",
      "Réseau Q principal mis à jour à chaque gradient et réseau cible figé synchronisé toutes les C étapes",
      "Rapport de probabilités entre nouvelle et ancienne politique dans PPO, écrêté dès qu'il s'éloigne trop de 1",
      "Fonction d'avantage mesurant à quel point une action surpasse la moyenne de l'état (positif : renforcé, négatif : réprimé)",
    ],
    derivationSteps: [
      {
        title: "Les deux stabilisateurs clés de DQN : Experience Replay + Target Network",
        note: "Utiliser le même réseau pour la prédiction et la cible ferait osciller la cible à chaque pas jusqu'à la divergence ; figer θ⁻ ramène l'apprentissage à une régression supervisée stable !",
      },
      {
        title: "Des fonctions de valeur au gradient de politique (Policy Gradient → PPO)",
        note: "Modéliser directement la distribution de probabilité sur les actions ou jetons s'adapte naturellement au contrôle continu en haute dimension et à la génération de texte.",
      },
      {
        title: "Objectif de substitution écrêté de PPO et pont vers l'alignement des LLM",
        note: "Annuler le gradient au-delà de ±20 % de variation empêche un lot bruité de détruire la politique, inspirant les algorithmes modernes de raisonnement tels que GRPO !",
      },
    ],
  },
  '9.1': {
    pros: [
      "Brise les cloisons entre modalités tout en offrant une remarquable capacité de généralisation zéro-shot",
      "Les lois d'échelle du ViT surpassent celles des CNN classiques lorsque le volume de données devient massif",
    ],
    cons: [
      "Un ViT pur ne possède pas le biais inductif local des CNN et surapprend plus vite s'il est entraîné de zéro sur un petit jeu de données",
      "Les images haute résolution produisent un grand nombre de jetons visuels alourdissant le coût de l'attention",
    ],
    useCases: [
      "Assistants IA nativement multimodaux (lecture de graphiques, génération d'interfaces web, analyse de PDF)",
      "Moteurs de recherche texte-image / image-texte et encodeurs de conditionnement pour la génération d'images",
    ],
    symbolMeanings: [
      "k-ième vignette (patch) de pixels découpée dans l'image puis projetée linéairement en jeton visuel de même dimension que le texte",
      "Similarité cosinus dans l'espace latent partagé entre le vecteur de la i-ième image et celui de la j-ième légende",
      "Paramètre de température entraînable contrôlant la netteté de la diagonale dans la matrice contrastive",
      "Perte contrastive symétrique image-texte maximisant les scores des paires positives diagonales et abaissant les paires négatives hors diagonale",
    ],
    derivationSteps: [
      {
        title: "Le découpage en vignettes du ViT abolit la frontière architecturale image/texte",
        note: "Une fois convertie en suite de jetons, une image se concatène directement aux jetons textuels au sein d'un unique Transformer !",
      },
      {
        title: "La matrice contrastive symétrique de CLIP rapproche les paires vraies et repousse les fausses",
        note: "Pré-entraîné de façon auto-supervisée sur 400 millions de paires image-texte, il réalise une classification d'images zéro-shot sur des classes jamais vues !",
      },
      {
        title: "Modèles nativement multimodaux (VLM : Gemini / GPT-4o)",
        note: "Grâce à un encodeur visuel ou une tokenisation native, un seul modèle lit simultanément des captures de documents, des formules manuscrites et des flux vidéo.",
      },
    ],
  },
  '9.2': {
    pros: [
      "Apporte un saut qualitatif majeur en mathématiques de compétition, programmation algorithmique et raisonnement scientifique",
      "GRPO réduit fortement l'empreinte mémoire et la complexité du RL tout en limitant la triche à la récompense sur les domaines objectifs",
    ],
    cons: [
      "Les longues chaînes de réflexion augmentent la latence d'inférence et le coût en jetons générés",
      "Les tâches ouvertes difficiles à vérifier automatiquement (écriture créative) requièrent encore un alignement sur préférences humaines",
    ],
    useCases: [
      "Débogage logiciel complexe et conception d'architectures système",
      "Modèles de raisonnement pour olympiades de mathématiques et recherche scientifique (DeepSeek-R1 / série o / Gemini Thinking)",
    ],
    symbolMeanings: [
      "Taille du groupe de trajectoires de raisonnement candidates (rollouts) échantillonnées en parallèle pour un même problème",
      "Récompense fondée sur des règles vérifiables (RLVR) : +1 si la réponse mathématique est exacte ou si les tests unitaires réussissent",
      "Avantage relatif normalisé au sein du groupe (estime la ligne de base sans entraîner un lourd réseau Critic/Value séparé !)",
      "Calcul au moment du test (Test-Time Compute) : la précision progresse de façon log-linéaire à mesure qu'augmente le budget de jetons de réflexion",
    ],
    derivationSteps: [
      {
        title: "Les récompenses vérifiables (RLVR) neutralisent le contournement de récompense",
        note: "Remplace un modèle de récompense subjectif et fragile par un compilateur ou un vérificateur mathématique délivrant un score 100 % objectif.",
      },
      {
        title: "La normalisation relative par groupe de GRPO économise 50 % de VRAM d'entraînement",
        note: "Alors que PPO exige un réseau Critic aussi volumineux que le modèle principal pour estimer V(s), GRPO le remplace astucieusement par la moyenne du groupe !",
      },
      {
        title: "Émergence spontanée de l'auto-réflexion (« Aha Moment ») et loi d'échelle en inférence",
        note: "À l'issue d'un entraînement GRPO massif, le modèle apprend de lui-même à vérifier ses étapes, revenir en arrière et décomposer les sous-problèmes complexes.",
      },
    ],
  },
  '9.3': {
    pros: [
      "Traite nativement des graphes de topologie arbitraire (molécules, réseaux de transactions, graphes de connaissances) avec équivariance par permutation",
      "Associé aux attributs d'arêtes et à l'attention sur graphes (GAT), il repère finement les sous-graphes anormaux et nœuds passerelles critiques",
    ],
    cons: [
      "Empiler trop de couches provoque un sur-lissage (Over-smoothing) et une explosion exponentielle du nombre de voisins (Neighbor Explosion)",
    ],
    useCases: [
      "Prédiction de propriétés moléculaires pharmaceutiques et modélisation structurale de protéines",
      "Lutte contre le blanchiment d'argent et détection de fraudes sur graphes de transactions financières",
      "Systèmes de recommandation sur graphes bipartis utilisateurs-produits (PinSage)",
    ],
    symbolMeanings: [
      "Ensemble des nœuds voisins reliés directement au nœud v par une arête du graphe",
      "Vecteur de représentation du nœud v après la l-ième couche de passage de messages",
      "Poids d'agrégation d'arête : normalisation fixe selon le degré avec boucle propre d̃ᵥ = deg(v) + 1 en GCN ; pondération dynamique par attention en GAT",
      "Sur-lissage : après trop de couches (sauts), les vecteurs de tous les nœuds convergent vers une moyenne indiscernable",
    ],
    derivationSteps: [
      {
        title: "Étape 1 (Message) : chaque voisin transforme ses caractéristiques et émet un message",
        note: "Tous les nœuds partagent la même matrice de poids W, ce qui permet au modèle de généraliser à des graphes inédits de taille et topologie quelconques !",
      },
      {
        title: "Étape 2 (Agrégation et mise à jour) : agrégation invariante par permutation",
        note: "Permuter l'ordre des voisins ne modifie pas le résultat (équivariance par permutation) ; GAT attribue en outre un poids supérieur aux voisins déterminants.",
      },
      {
        title: "Vigilance face au sur-lissage dans les GNN profonds",
        note: "En pratique, 2 à 4 couches avec connexions résiduelles suffisent à capturer la structure locale pertinente sans homogénéiser tous les nœuds.",
      },
    ],
  },
  '9.4': {
    pros: [
      "Flow Matching atteint une qualité d'image de premier ordre en très peu d'étapes d'échantillonnage (cœur de Flux, SD3 et Sora)",
      "Mamba supprime le goulot quadratique O(N²) de l'attention et du KV Cache, faisant bondir le débit sur très longues séquences",
    ],
    cons: [
      "Un SSM pur reste légèrement en retrait face à l'attention complète pour la copie exacte type « aiguille dans une botte de foin », favorisant en pratique les architectures hybrides",
    ],
    useCases: [
      "Modèles rapides nouvelle génération de synthèse texte-image et vidéo (Flux / Stable Diffusion 3)",
      "Séquences génomiques ultra-longues, formes d'onde audio et LLM hybrides à contexte de l'ordre du million de jetons",
    ],
    symbolMeanings: [
      "Trajectoire d'équation différentielle ordinaire (ODE) transportant en ligne droite un bruit x₀ vers un échantillon réel x₁ en Flow Matching",
      "Champ de vitesse appris par le réseau de neurones, idéalement constant et aligné sur le vecteur (x₁ - x₀)",
      "Pas sélectif dépendant de l'entrée dans Mamba : augmente Δₜ sur les mots-clés pour les mémoriser, diminue Δₜ sur le superflu pour l'ignorer",
      "Complexité linéaire vs quadratique : l'inférence de Mamba conserve un état caché hₜ de taille constante sans inflation du KV Cache",
    ],
    derivationSteps: [
      {
        title: "L'interpolation rectiligne du Rectified Flow simplifie radicalement le transport",
        note: "La courbure d'ordre 2 d'une trajectoire droite étant quasi nulle, l'intégration d'Euler à grands pas atteint la distribution cible en seulement 4 à 8 étapes !",
      },
      {
        title: "L'espace d'état sélectif de Mamba (Selective SSM) dépasse les limites LTI",
        note: "Rendre les matrices dépendantes du jeton courant xₜ offre un mécanisme de portes sélectives combinant cache d'inférence RNN O(1) et entraînement par balayage parallèle.",
      },
      {
        title: "L'essor des architectures hybrides pour les très longs contextes",
        note: "Des modèles hybrides comme Jamba ou Nemotron-H conjuguent récupération exacte par attention et très haut débit mémoire sur des contextes extrêmes.",
      },
    ],
  },
  '9.5': {
    pros: [
      "La quantification INT4 rend possible le déploiement fluide de grands modèles ouverts sur un ordinateur portable ou un serveur mono-GPU",
      "Le décodage spéculatif est une accélération mathématiquement sans perte doublant ou triplant la vitesse de génération sans aucune dégradation",
    ],
    cons: [
      "Une quantification extrême (≤ 2 bits) ou la négligence des activations aberrantes fait chuter brutalement les capacités de raisonnement",
      "Le facteur d'accélération du décodage spéculatif dépend du taux d'acceptation entre modèle brouillon et modèle cible",
    ],
    useCases: [
      "Exécution locale hors ligne de LLM (Ollama / llama.cpp GGUF / MLX)",
      "Réduction des coûts et accélération basse latence des API LLM commerciales à forte charge",
    ],
    symbolMeanings: [
      "Largeur binaire de quantification (FP16 → INT8 → INT4) : plage symétrique [-q_max, q_max] (adoptée ici), ou complément à deux asymétrique [-2^(b-1), 2^(b-1)-1]",
      "Facteur d'échelle (Scale) projetant uniformément l'intervalle continu [-max|w|, +max|w|] sur la grille entière",
      "Probabilités du jeton suivant prédites respectivement par le petit modèle brouillon rapide et le grand modèle cible précis",
      "Indicateurs d'erreur de quantification : très faibles en INT4, mais une grille trop grossière en INT2 rend le modèle incohérent",
    ],
    derivationSteps: [
      {
        title: "Quantification linéaire symétrique et calcul de compression VRAM",
        note: "Les méthodes modernes AWQ et GPTQ protègent spécifiquement les rares poids saillants extrêmes, rapprochant presque le 4 bits de la qualité 16 bits.",
      },
      {
        title: "Distillation de connaissances transmettant le « savoir sombre » des étiquettes souples",
        note: "Le modèle élève n'apprend pas seulement la réponse exacte, mais toute la hiérarchie fine des probabilités attribuées par le modèle maître aux mots candidats.",
      },
      {
        title: "Le décodage spéculatif brise le mur de bande passante mémoire",
        note: "La puissance de calcul GPU dépassant largement le débit mémoire, vérifier plusieurs jetons en parallèle ne coûte guère plus cher et accélère fortement la génération tout en conservant une distribution mathématiquement identique !",
      },
    ],
  },
  '9.6': {
    pros: [
      "SHAP (en particulier TreeSHAP) explique exactement XGBoost et Random Forest en temps polynomial, répondant aux exigences réglementaires bancaires et médicales",
      "ROC-AUC est insensible au déséquilibre des classes et au choix d'un seuil unique, formant la référence pour comparer des classifieurs",
    ],
    cons: [
      "En cas de forte colinéarité entre variables, SHAP peut répartir la contribution entre variables corrélées et prêter à mauvaise interprétation",
      "Lorsque la classe positive est extrêmement rare (< 0,1 %), il convient d'analyser conjointement la courbe Précision-Rappel (PR)",
    ],
    useCases: [
      "Explication réglementaire des motifs de refus de crédit bancaire",
      "Validation et calibration des seuils de modèles d'aide au diagnostic médical",
      "Évaluation A/B avant mise en production de modèles de clic publicitaire et d'anti-fraude",
    ],
    symbolMeanings: [
      "Prédiction moyenne de référence du modèle sur l'ensemble des données (Base Value)",
      "Contribution SHAP de la i-ième caractéristique : positive (vert) augmente la probabilité d'acceptation, négative (rouge) la diminue",
      "Taux de vrais positifs (rappel / Recall) et taux de faux positifs (taux de fausses alertes)",
      "Aire sous la courbe ROC ∈ [0,5, 1,0], égale à la probabilité que le modèle classe un exemple positif aléatoire devant un exemple négatif aléatoire",
    ],
    derivationSteps: [
      {
        title: "Fidélité locale additive de SHAP (Local Accuracy)",
        note: "Unique méthode d'attribution équitable vérifiant les quatre axiomes de la théorie des jeux coopératifs (efficacité, symétrie, variable muette, additivité) !",
      },
      {
        title: "Balayage du seuil de décision τ pour tracer la courbe ROC complète",
        note: "Sur des données très déséquilibrées (1 % de fraude ou dépistage), l'exactitude brute crée une illusion de 99 % : il faut recourir aux aires ROC-AUC et PR-AUC !",
      },
      {
        title: "Évaluation directe du pouvoir de séparation par l'AUC",
        note: "Indépendante d'un seuil particulier, l'AUC constitue le standard industriel pour comparer la performance globale de différents classifieurs (régression logistique vs XGBoost).",
      },
    ],
  },
}
