import type { LocalizedUnitDetail } from '../types'

export const FR_UNITS_A: Record<string, LocalizedUnitDetail> = {
  '0.1': {
    pros: [
      "Intuition géométrique commune à toutes les opérations tensorielles en apprentissage automatique et profond",
      "La similarité cosinus est la métrique centrale du RAG et de la recherche par plongements lexicaux",
    ],
    cons: [
      "Les transformations purement linéaires ne peuvent pas modéliser de frontières courbes, d'où la nécessité d'empiler des fonctions d'activation non linéaires dans les réseaux de neurones",
    ],
    useCases: [
      "Calcul de similarité entre plongements lexicaux",
      "Réduction de dimension par décomposition spectrale (ACP / PCA)",
      "Scores d'attention par produit scalaire Q·K dans le Transformer",
    ],
    symbolMeanings: [
      "Deux vecteurs de caractéristiques dans l'espace (par exemple des plongements lexicaux ou des échantillons)",
      "Similarité cosinus dans [-1, 1], mesurant l'alignement directionnel de deux vecteurs",
      "Matrice de transformation linéaire déterminant l'étirement ou la rotation du repère",
      "Vecteur propre (axe de direction invariante) et valeur propre associée (facteur d'échelle sur cet axe)",
    ],
    derivationSteps: [
      {
        title: "Équivalence algébrique et géométrique du produit scalaire",
        note: "Lorsque deux vecteurs sont orthogonaux (90°), leur produit scalaire est nul ; la similarité cosinus élimine l'effet de la norme pour ne comparer que la direction.",
      },
      {
        title: "Produit matriciel vu comme changement de base",
        note: "Les deux colonnes de la matrice indiquent les images des vecteurs de la base canonique (1, 0) et (0, 1), et le déterminant det(A) mesure le facteur de dilatation des aires.",
      },
      {
        title: "Résolution de l'équation aux valeurs propres",
        note: "Les vecteurs associés à des valeurs propres réelles restent colinéaires à leur droite initiale après transformation : c'est le cœur mathématique de l'identification des axes principaux en ACP.",
      },
    ],
  },
  '0.2': {
    pros: [
      "Fournit le fondement théorique des fonctions de perte essentielles aux classifieurs probabilistes et au pré-entraînement des LLM",
      "La divergence de Kullback-Leibler (KL) est également très utilisée comme contrainte de régularisation dans les VAE et l'alignement RLHF/DPO",
    ],
    cons: [
      "La divergence KL n'est pas symétrique (D_KL(P||Q) ≠ D_KL(Q||P)) ; le choix du sens détermine si un modèle génératif « couvre tous les modes » ou « se concentre sur un seul mode »",
    ],
    useCases: [
      "Fonction de perte pour la régression logistique et la classification neuronale",
      "Pré-entraînement des LLM par entropie croisée (prédiction du jeton suivant)",
      "Régularisation de l'espace latent des VAE et contrainte d'alignement DPO",
    ],
    symbolMeanings: [
      "Distribution réelle des données (vérité terrain)",
      "Distribution de probabilité prédite par le modèle d'IA",
      "Entropie de Shannon, mesurant la quantité minimale moyenne d'information de la distribution réelle (en bits)",
      "Divergence de Kullback-Leibler (entropie relative), toujours supérieure ou égale à 0 et nulle uniquement si P = Q",
    ],
    derivationSteps: [
      {
        title: "Définition de l'auto-information (surprisal)",
        note: "Plus un événement est rare (probabilité faible), plus son occurrence apporte de surprise et d'information.",
      },
      {
        title: "L'entropie comme espérance de l'auto-information",
        note: "L'entropie atteint son maximum lorsque toutes les classes sont équiprobables ; si une classe a une probabilité de 100 %, l'entropie est nulle.",
      },
      {
        title: "Minimiser l'entropie croisée équivaut à minimiser la divergence KL",
        note: "Comme l'entropie réelle H(P) est constante, minimiser l'entropie croisée lors de l'entraînement d'un classifieur ou d'un LLM contraint la distribution prédite Q à se rapprocher de la distribution réelle P.",
      },
    ],
  },
  '0.3': {
    pros: [
      "Passe à l'échelle jusqu'aux grands réseaux de neurones et LLM comptant des milliards de paramètres",
      "Adam est robuste aux hyperparamètres et converge très rapidement sur la plupart des paysages de perte",
    ],
    cons: [
      "Les paysages non convexes peuvent piéger l'optimisation dans des minima locaux ou des points selles",
      "Un mauvais choix du taux d'apprentissage entraîne une divergence ou une stagnation",
    ],
    useCases: [
      "Quasi-totalité de l'entraînement des modèles paramétriques d'apprentissage automatique et profond",
      "Pré-entraînement des grands modèles de langage (AdamW)",
    ],
    symbolMeanings: [
      "Vecteur des paramètres du modèle à l'itération t",
      "Taux d'apprentissage (learning rate) : trop grand il provoque des oscillations ou une divergence, trop petit il ralentit la convergence",
      "Vecteur gradient de la fonction de perte par rapport aux paramètres à la position courante",
      "Estimations corrigées du biais du moment d'ordre 1 (momentum) et du moment d'ordre 2 (carré du gradient) dans Adam",
    ],
    derivationSteps: [
      {
        title: "Le développement de Taylor d'ordre 1 garantit une décroissance locale",
        note: "Pour un taux d'apprentissage α suffisamment petit et un gradient non nul, se déplacer dans la direction opposée au gradient diminue nécessairement la fonction de perte.",
      },
      {
        title: "Le momentum amortit les oscillations dans les vallées étroites",
        note: "Dans un ravin allongé, les gradients oscillant perpendiculairement aux parois s'annulent mutuellement, tandis que les composantes alignées le long du fond s'accumulent et accélèrent la descente.",
      },
      {
        title: "Mise à jour à taux d'apprentissage adaptatif d'Adam",
        note: "Les dimensions à forte pente ont un dénominateur √v_t élevé qui freine automatiquement le pas, tandis que les directions plus plates voient leur pas amplifié, faisant d'Adam l'optimiseur privilégié en apprentissage profond.",
      },
    ],
  },
  '1.1': {
    pros: [
      "Modèle hautement interprétable dont les poids quantifient directement l'effet de chaque caractéristique",
      "Problème d'optimisation strictement convexe offrant une inférence extrêmement rapide",
    ],
    cons: [
      "Ne capture que des relations linéaires et reste sensible aux valeurs aberrantes extrêmes (amplifiées au carré par l'EQM / MSE)",
    ],
    useCases: [
      "Prévision des prix immobiliers et des tendances de chiffre d'affaires",
      "Modèles factoriels financiers et modèles de référence expérimentaux (baselines)",
    ],
    symbolMeanings: [
      "Poids associés à chaque caractéristique (en 1D, il s'agit simplement de la pente de la droite)",
      "Ordonnée à l'origine (biais), contrôlant la translation verticale de la droite",
      "Résidu du j-ième échantillon (valeur observée moins valeur prédite)",
      "Intensités de régularisation L1 (pénalité parcimonieuse Lasso) et L2 (rétrécissement lisse Ridge)",
    ],
    derivationSteps: [
      {
        title: "Annulation des dérivées partielles en moindres carrés ordinaires (OLS) 1D",
        note: "Sans régularisation, il existe une solution analytique exacte (équations normales) garantissant l'unique minimum global.",
      },
      {
        title: "La pénalité Ridge (L2) rétrécit la pente de façon lisse",
        note: "L'ajout du terme positif mλ₂ au dénominateur contracte régulièrement la pente vers 0 sans jamais l'annuler exactement.",
      },
      {
        title: "Le seuillage doux Lasso (L1) engendre des solutions parcimonieuses",
        note: "Lorsque la corrélation est insuffisante, la pénalité L1 ramène exactement le poids à 0, réalisant naturellement une sélection de variables.",
      },
    ],
  },
  '1.2': {
    pros: [
      "Produit des probabilités calibrées plutôt qu'une simple décision binaire rigide",
      "Légère en calcul et très interprétable, elle constitue le socle du scoring de crédit et des modèles de risque médical",
    ],
    cons: [
      "Sous sa forme brute, elle ne trace qu'un hyperplan linéaire et nécessite une ingénierie manuelle de caractéristiques pour les données non linéaires",
    ],
    useCases: [
      "Estimation du taux de clic publicitaire (CTR)",
      "Évaluation du risque de défaut financier et de la probabilité de survenue d'une maladie",
    ],
    symbolMeanings: [
      "Score linéaire z (logit ou log-cote)",
      "Fonction sigmoïde comprimant continûment (-∞, +∞) dans l'intervalle (0, 1)",
      "Cote (odds), rapport entre la probabilité de la classe positive et celle de la classe négative",
      "Seuil de décision de classification (0,5 par défaut), ajustable selon la tolérance au risque entre précision et rappel",
    ],
    derivationSteps: [
      {
        title: "Obtention de la probabilité sigmoïde à partir de la log-cote",
        note: "Lorsque θᵀx = 0, on obtient p = 0,5, ce qui définit exactement la frontière de décision.",
      },
      {
        title: "Le maximum de vraisemblance conduit à l'entropie croisée binaire",
        note: "Cette fonction de perte est strictement convexe, garantissant que la descente de gradient ne reste pas piégée dans un minimum local.",
      },
      {
        title: "Une forme remarquablement simple du gradient",
        note: "Le gradient de la régression logistique présente la même structure algébrique que celui de la régression linéaire, la prédiction étant simplement remplacée par la probabilité sigmoïde.",
      },
    ],
  },
  '1.3': {
    pros: [
      "Algorithme minimaliste dont l'interprétation géométrique de chaque mise à jour est immédiate",
      "L'apprentissage en ligne (échantillon par échantillon) consomme très peu de mémoire",
    ],
    cons: [
      "Incapable de résoudre les problèmes non linéairement séparables tels que XOR",
      "S'arrête dès qu'il n'y a plus d'erreur sans chercher la marge maximale de sécurité (amélioré par les SVM)",
    ],
    useCases: [
      "Point de départ historique pour comprendre le neurone artificiel et le perceptron multicouche (MLP)",
      "Filtrage rapide de textes linéairement séparables en grande dimension parcimonieuse",
    ],
    symbolMeanings: [
      "Fonction signe : renvoie +1 si l'argument est supérieur ou égal à 0, et -1 s'il est strictement négatif",
      "Vecteur de poids, géométriquement orthogonal à la droite de séparation et dirigé vers la région +1",
      "Terme de biais contrôlant la distance de la droite à l'origine",
      "Pas de mise à jour (taux d'apprentissage), déclenché uniquement lorsqu'un échantillon est mal classé (yᵢ·f(xᵢ) ≤ 0)",
    ],
    derivationSteps: [
      {
        title: "Test de la condition de mauvaise classification",
        note: "Si l'étiquette yᵢ ∈ {+1, -1} et le score linéaire sont de même signe, leur produit est positif (classement correct) ; un produit négatif ou nul signale une erreur.",
      },
      {
        title: "Correction par attraction-répulsion sur l'exemple mal classé",
        note: "Après mise à jour, le nouveau score de l'échantillon se déplace nécessairement vers la bonne étiquette yᵢ d'une quantité η‖xᵢ‖², corrigeant progressivement l'erreur.",
      },
      {
        title: "Théorème de convergence et impasse historique du XOR",
        note: "Le théorème de Novikoff garantit la convergence en un nombre fini d'étapes si les données sont linéairement séparables ; face au motif croisé XOR, une seule droite échoue à jamais, donnant naissance aux réseaux multicouches (MLP).",
      },
    ],
  },
  '1.4': {
    pros: [
      "Entraînement et inférence extrêmement rapides, très performant sur petits échantillons et textes de grande dimension",
      "Offre naturellement une lecture générative probabiliste peu perturbée par des variables bruyantes non pertinentes",
    ],
    cons: [
      "Lorsque les caractéristiques sont fortement corrélées, l'hypothèse d'indépendance est violée et les probabilités estimées deviennent trop confiantes (proches de 0 ou 1)",
    ],
    useCases: [
      "Filtrage des courriers indésirables (anti-spam)",
      "Classification ultra-rapide d'articles de presse et analyse de sentiments",
      "Classifieur de référence pour flux de données en temps réel",
    ],
    symbolMeanings: [
      "Probabilité a posteriori : probabilité d'appartenir à la classe c sachant les caractéristiques observées x",
      "Probabilité a priori : proportion de référence de la classe c dans le jeu de données",
      "Vraisemblance : densité de probabilité d'observer la i-ième caractéristique xᵢ au sein de la classe c",
      "Constante de normalisation (évidence), assurant que la somme des probabilités a posteriori sur toutes les classes vaut 1",
    ],
    derivationSteps: [
      {
        title: "Application du théorème de Bayes pour inverser le conditionnement",
        note: "Le dénominateur P(x) étant identique pour toutes les classes, il suffit de comparer les numérateurs.",
      },
      {
        title: "Factorisation de la loi jointe par hypothèse d'indépendance conditionnelle",
        note: "Réduit drastiquement le nombre de paramètres à estimer, permettant un apprentissage stable même avec peu d'exemples.",
      },
      {
        title: "Densité du classifieur bayésien naïf gaussien",
        note: "Le calcul de la moyenne μ et de l'écart-type σ par classe pour les variables continues engendre des ellipses gaussiennes alignées sur les axes dans le plan 2D.",
      },
    ],
  },
  '1.5': {
    pros: [
      "Temps d'entraînement nul et approche totalement non paramétrique, capable de découper naturellement des frontières non linéaires complexes (lunes, cercles concentriques)",
      "Concept intuitif qui s'étend aisément aux systèmes de recommandation et à la recherche vectorielle approchée (ANN)",
    ],
    cons: [
      "L'inférence exige de nombreux calculs de distance ainsi que le stockage de tout l'ensemble de données, et souffre du « fléau de la dimension » en haute dimension",
    ],
    useCases: [
      "Modèle de référence pour la classification non linéaire de taille petite à moyenne",
      "Systèmes de recommandation par filtrage collaboratif",
      "Évolution vers la recherche approximative des plus proches voisins (HNSW) dans les bases vectorielles RAG",
    ],
    symbolMeanings: [
      "Distance entre le point requête x et le j-ième exemple d'entraînement (euclidienne L2 ou Manhattan L1)",
      "Nombre de plus proches voisins participant au vote (souvent impair en classification binaire pour éviter les égalités)",
      "Ensemble des K exemples d'entraînement les plus proches du point requête",
      "Fonction indicatrice valant 1 si la condition est vérifiée et 0 sinon",
    ],
    derivationSteps: [
      {
        title: "Calcul de la métrique de distance (euclidienne L2 vs Manhattan L1)",
        note: "Les courbes d'équidistance sont des cercles pour L2 et des losanges pour L1, ce qui modifie directement la géométrie du voisinage local.",
      },
      {
        title: "Tri des K plus proches voisins et vote majoritaire",
        note: "La variante pondérée par l'inverse de la distance (1/d) accorde davantage d'influence aux voisins les plus proches.",
      },
      {
        title: "Compromis biais-variance",
        note: "En déplaçant le curseur de K, on observe immédiatement comment les îlots fragmentés fusionnent en une frontière de décision lisse.",
      },
    ],
  },
  '1.6': {
    pros: [
      "Excellente capacité de généralisation en grande dimension et sur jeux de données de taille petite à moyenne",
      "L'optimisation quadratique convexe garantit l'optimum global et la solution ne dépend que d'une minorité de vecteurs supports",
    ],
    cons: [
      "Le coût de calcul de la matrice de noyau devient prohibitif sur de très grands jeux de données (au-delà du million d'exemples)",
      "Nécessite un réglage minutieux des hyperparamètres C et σ",
    ],
    useCases: [
      "Classification génomique en bio-informatique",
      "Reconnaissance d'écriture manuscrite et classification en grande dimension à effectif modéré",
      "Classifieur non linéaire le plus performant avant l'essor de l'apprentissage profond",
    ],
    symbolMeanings: [
      "Multiplicateur de Lagrange ; seuls les « vecteurs supports » satisfont αᵢ > 0, tous les autres points ayant αᵢ = 0",
      "Fonction noyau (kernel), évaluant implicitement un produit scalaire dans un espace de grande dimension sans calculer explicitement ses coordonnées",
      "Coefficient de pénalité de marge souple : plus C est grand, moins les erreurs sont tolérées (marge étroite) ; plus C est petit, plus la tolérance est large",
      "Largeur du noyau gaussien RBF : un petit σ crée des îlots locaux pointus, un grand σ produit une frontière plus douce",
    ],
    derivationSteps: [
      {
        title: "Problème primal d'optimisation à marge maximale souple",
        note: "La largeur totale du couloir de séparation vaut 2/‖w‖ ; minimiser ½‖w‖² équivaut exactement à maximiser cette marge.",
      },
      {
        title: "Forme duale et parcimonie des vecteurs supports",
        note: "La résolution des multiplicateurs duaux αᵢ (via SMO) montre que la frontière ne dépend exclusivement que de la poignée de vecteurs supports vérifiant αᵢ > 0.",
      },
      {
        title: "Projection non linéaire par l'astuce du noyau (Kernel Trick)",
        note: "Le noyau gaussien RBF équivaut à séparer linéairement les données dans un espace de dimension infinie, produisant en 2D des frontières fermées lisses et arbitraires.",
      },
    ],
  },
  '2.1': {
    pros: [
      "Règles entièrement transparentes (boîte blanche), directement traduisibles en logique métier si-alors",
      "Ne requiert aucune normalisation des variables et gère naturellement les interactions non linéaires",
    ],
    cons: [
      "Un arbre profond isolé surapprend très facilement et reste instable face aux moindres perturbations des données (forte variance)",
      "Les découpes orthogonales aux axes nécessitent de nombreux escaliers pour approcher une frontière oblique",
    ],
    useCases: [
      "Arbres de règles explicables pour le crédit bancaire et le triage médical",
      "Apprenant faible fondamental des forêts aléatoires et des méthodes GBDT/XGBoost",
    ],
    symbolMeanings: [
      "Proportion des échantillons de la classe k dans le nœud ; l'impureté est nulle lorsqu'une seule classe représente 100 %",
      "Impureté de Gini utilisée par CART, mesurant la probabilité que deux points tirés au hasard appartiennent à des classes différentes",
      "Entropie de Shannon utilisée par ID3 / C4.5, quantifiant le désordre des classes dans un nœud",
      "Gain d'information : réduction pondérée de l'impureté avant et après division (plus il est grand, meilleur est le découpage)",
    ],
    derivationSteps: [
      {
        title: "Calcul de l'impureté du nœud parent",
        note: "En classification binaire, l'indice de Gini atteint son maximum 0,5 pour un mélange 50/50 et vaut 0 pour un nœud parfaitement pur.",
      },
      {
        title: "Énumération des seuils candidats et minimisation de l'impureté pondérée",
        note: "Parmi tous les axes j et seuils t possibles, on retient la coupure qui minimise la somme pondérée des impuretés des nœuds enfants.",
      },
      {
        title: "Critères d'arrêt récursifs et élagage contre le surapprentissage",
        note: "Sans borne sur la profondeur maximale, l'arbre découpe indéfiniment l'espace pour mémoriser le bruit (surapprentissage), d'où la nécessité du pré-élagage ou du post-élagage.",
      },
    ],
  },
  '2.2': {
    pros: [
      "Excellente résistance au surapprentissage et résultats solides d'emblée avec très peu de réglage d'hyperparamètres",
      "Les arbres étant totalement indépendants, l'entraînement se parallélise naturellement",
    ],
    cons: [
      "La taille du modèle croît linéairement avec le nombre d'arbres, augmentant la latence d'inférence par rapport à un modèle linéaire",
      "Faible capacité d'extrapolation linéaire en dehors du domaine des données d'entraînement",
    ],
    useCases: [
      "Modèle de référence le plus fiable pour les données tabulaires commerciales et industrielles",
      "Classement et sélection de variables par importance des caractéristiques",
    ],
    symbolMeanings: [
      "Nombre total d'arbres de décision indépendants entraînés en parallèle dans la forêt",
      "b-ième arbre de décision entraîné sur un échantillon bootstrap distinct",
      "Coefficient de corrélation entre les prédictions de deux arbres quelconques (réduit par le sous-échantillonnage aléatoire de variables)",
      "Variance élevée propre à un arbre profond individuel",
    ],
    derivationSteps: [
      {
        title: "Échantillonnage bootstrap avec remise (Bagging)",
        note: "Chaque arbre n'observe qu'environ 63,2 % d'exemples uniques ; les 36,8 % restants (Out-of-Bag, OOB) servent directement d'ensemble de validation gratuit.",
      },
      {
        title: "Décorrélation par sous-ensemble aléatoire de caractéristiques",
        note: "À chaque nœud, seul un sous-ensemble aléatoire de variables est considéré pour éviter que tous les arbres ne choisissent la même coupure et ne se ressemblent (réduction de ρ).",
      },
      {
        title: "Réduction de la variance par moyenne d'ensemble",
        note: "Plus la forêt compte d'arbres, plus la frontière devient lisse et robuste, sans surapprendre à mesure que B augmente contrairement au boosting.",
      },
    ],
  },
  '2.3': {
    pros: [
      "Enchaîne de simples souches de décision (un seul seuil) en un classifieur non linéaire très précis, réduisant fortement le biais",
      "Obtient une excellente généralisation par maximisation de la marge sans architecture complexe",
    ],
    cons: [
      "Sensible aux erreurs d'étiquetage (bruit de labels) et aux valeurs aberrantes, car la perte exponentielle amplifie sans cesse leurs poids",
    ],
    useCases: [
      "Détection de visages en temps réel classique (classifieur en cascade de Viola-Jones)",
      "Pilier théorique et pédagogique du boosting pour la classification binaire",
    ],
    symbolMeanings: [
      "Taux d'erreur pondéré du classifieur faible hₜ à l'itération t (doit être inférieur à 0,5 pour surpasser le hasard)",
      "Poids de vote de la t-ième souche faible : plus l'erreur εₜ est faible, plus αₜ est élevé",
      "Poids d'importance du i-ième exemple à l'itération t (représenté visuellement par le rayon du point)",
      "Constante de normalisation garantissant que la somme des poids des échantillons vaut toujours 1",
    ],
    derivationSteps: [
      {
        title: "Recherche de la souche de décision à erreur pondérée minimale",
        note: "Une souche à un seul niveau ne trace qu'une coupure horizontale ou verticale ; faible isolément, elle se focalise sur les exemples mal classés à fort poids.",
      },
      {
        title: "Dérivation du poids αₜ par minimisation de la perte exponentielle",
        note: "Lorsque εₜ = 0,5, on a αₜ = 0 (aucun pouvoir de vote) ; plus εₜ tend vers 0, plus αₜ augmente.",
      },
      {
        title: "Amplification des points mal classés et réduction des points bien classés",
        note: "À l'itération suivante, les points difficiles grossissent et guident naturellement la coupure de la nouvelle souche, formant ensemble une puissante frontière non linéaire.",
      },
    ],
  },
  '2.4': {
    pros: [
      "Compatible avec toute fonction de perte différentiable (EQM/MSE, Huber, Log-Loss, pertes de classement)",
      "Biais très faible offrant sur données tabulaires une précision nettement supérieure à un arbre seul et à la plupart des modèles classiques",
    ],
    cons: [
      "Construction séquentielle arbre après arbre, exposée au surapprentissage du bruit si le nombre d'itérations est trop élevé sans régularisation",
    ],
    useCases: [
      "Classement des résultats de moteurs de recherche (LambdaMART)",
      "Contrôle des risques financiers, prévision des taux de conversion e-commerce et de la demande",
    ],
    symbolMeanings: [
      "Fonction de prédiction d'ensemble cumulée jusqu'à l'itération m",
      "Pseudo-résidu ; pour la perte quadratique, il coïncide exactement avec yᵢ - Fₘ₋₁(xᵢ)",
      "m-ième arbre de régression peu profond entraîné spécifiquement sur les résidus rᵢₘ",
      "Taux d'apprentissage (rétrécissement η ∈ (0, 1]) : de petits pas préviennent le surapprentissage",
    ],
    derivationSteps: [
      {
        title: "Initialisation à l'itération 0 par une moyenne constante",
        note: "Le modèle démarre simplement par une droite horizontale égale à la moyenne cible.",
      },
      {
        title: "Calcul du gradient négatif (résidu) de la prédiction courante",
        note: "Il s'agit littéralement d'une « descente de gradient dans l'espace des fonctions » : chaque nouvel arbre hₘ approche la direction du gradient négatif.",
      },
      {
        title: "Mise à jour du modèle global pondérée par le taux d'apprentissage",
        note: "Au fil des M itérations, l'EQM chute rapidement ; toutefois, un nombre excessif d'arbres ou un η trop élevé finit par ajuster le bruit.",
      },
    ],
  },
  '2.5': {
    pros: [
      "Intègre directement la régularisation L1/L2 et la pénalité sur le nombre de feuilles dans l'objectif, combinant résistance au surapprentissage et précision de pointe",
      "Prend en charge l'apprentissage de la direction par défaut pour les valeurs manquantes, l'accélération par histogrammes et la recherche distribuée de coupures",
    ],
    cons: [
      "Nombreux hyperparamètres à coordonner (γ, λ, max_depth, subsample, etc.)",
      "Les données brutes non structurées (images, audio, texte) restent dominées par l'apprentissage profond",
    ],
    useCases: [
      "Référence incontournable des compétitions de données tabulaires (Kaggle)",
      "Lutte contre la fraude financière, tarification du risque en temps réel et prédiction de clics publicitaires",
    ],
    symbolMeanings: [
      "Gradient d'ordre 1 et dérivée seconde (hessienne) de la perte par rapport à la prédiction courante (hᵢ = 1 pour la MSE)",
      "Somme des gradients et somme des hessiennes de tous les échantillons tombant dans la j-ième feuille",
      "Seuil minimal de gain exigé pour ajouter une nouvelle feuille (pilote directement l'élagage)",
      "Pénalité de régularisation L2 sur les poids de sortie wⱼ des feuilles, amortissant efficacement les pics extrêmes",
    ],
    derivationSteps: [
      {
        title: "Développement de Taylor d'ordre 2 de l'objectif (perspective de Newton)",
        note: "L'information de courbure permet à XGBoost d'ajuster bien plus précisément le pas de convergence sur les pertes courbes (comme la perte logistique) que le GBDT d'ordre 1.",
      },
      {
        title: "Calcul analytique du poids optimal wⱼ* de chaque feuille",
        note: "Augmenter λ au dénominateur comprime fortement vers 0 les feuilles contenant peu d'exemples, évitant qu'une valeur aberrante isolée ne biaise la prédiction.",
      },
      {
        title: "Décision d'élagage par le gain de division régularisé",
        note: "En augmentant γ, on observe en temps réel l'élagage net des branches superficielles tout en conservant la tendance principale lisse.",
      },
    ],
  },
  '3.1': {
    pros: [
      "Complexité temporelle O(nKdT) très rapide, passant aisément à l'échelle sur des dizaines de millions de points et la quantification vectorielle",
      "K-Means++ améliore nettement la stabilité de convergence et la qualité de la SSE finale",
    ],
    cons: [
      "Exige de fixer le nombre de groupes K à l'avance (souvent via la méthode du coude ou le coefficient de silhouette)",
      "Suppose des groupes sphériques et convexes, ce qui découpe mal les formes en croissant ou les cercles concentriques",
    ],
    useCases: [
      "Segmentation RFM de la clientèle en commerce électronique",
      "Quantification et compression de palettes de couleurs d'images",
      "Partitionnement par index inversé (IVF) des grandes bases de données vectorielles",
    ],
    symbolMeanings: [
      "Centroïde du k-ième groupe (moyenne arithmétique des coordonnées des points du groupe)",
      "Ensemble des échantillons affectés au k-ième centroïde (formant une cellule convexe de Voronoï)",
      "Distance entre le point x et le plus proche des centroïdes initiaux déjà sélectionnés",
      "Somme des erreurs quadratiques intra-classes (inertie), monotone décroissante à chaque itération jusqu'à convergence",
    ],
    derivationSteps: [
      {
        title: "Initialisation intelligente K-Means++ pour éviter les optima locaux",
        note: "Plus un groupe isolé est éloigné des centroïdes existants, plus sa probabilité d'être choisi comme prochain centroïde est grande, avec une garantie théorique d'approximation en O(log K).",
      },
      {
        title: "Étape 1 (Affectation) : découpage en cellules de Voronoï",
        note: "Chaque point est rattaché au centroïde le plus proche, partitionnant automatiquement l'espace par des médiatrices en K régions convexes.",
      },
      {
        title: "Étape 2 (Mise à jour) : recentrage des centroïdes sur la moyenne du groupe",
        note: "Les étapes 1 et 2 alternent jusqu'à ce que les centroïdes ne se déplacent plus, atteignant une convergence locale.",
      },
    ],
  },
  '3.2': {
    pros: [
      "Aucun besoin de fixer K au préalable : un unique dendrogramme conserve l'historique complet du regroupement multi-échelle",
      "Résultat totalement déterministe, exempt de tout aléa d'initialisation",
    ],
    cons: [
      "Coût de calcul et mémoire de la matrice de distances élevés (O(n² log n) à O(n³)), inadapté aux jeux de données de plusieurs millions de points",
      "Toute fusion erronée est définitive et ne peut être annulée ultérieurement",
    ],
    useCases: [
      "Cartes thermiques et regroupement de profils d'expression génique en bio-informatique",
      "Construction de taxonomies hiérarchiques de thèmes d'actualités et de documents",
    ],
    symbolMeanings: [
      "Lien simple (distance minimale) : apte à suivre des structures allongées en chaîne, mais vulnérable aux ponts de bruit",
      "Lien complet (distance maximale) : favorise des groupes compacts et de diamètre homogène",
      "Lien moyen (UPGMA) : compromis robuste entre lien simple et lien complet",
      "Hauteur de coupe horizontale du dendrogramme : le nombre de branches verticales traversées donne le nombre de groupes",
    ],
    derivationSteps: [
      {
        title: "Calcul de la matrice des distances entre toutes les paires",
        note: "On débute avec n groupes réduits à un point, prêts pour une fusion ascendante (agglomérative).",
      },
      {
        title: "Fusion itérative de la paire de groupes la plus proche (A, B)",
        note: "Un pont horizontal est tracé sur le dendrogramme à la hauteur h = d(A*, B*), pour un total de n - 1 fusions.",
      },
      {
        title: "Coupe horizontale du dendrogramme à la granularité souhaitée",
        note: "Déplacer la ligne de coupe permet de passer instantanément d'un découpage grossier à un découpage fin sans recalculer l'algorithme.",
      },
    ],
  },
  '3.3': {
    pros: [
      "Découvre automatiquement le nombre de groupes K et sépare sans effort des formes non convexes arbitraires (croissants, anneaux concentriques)",
      "Intègre nativement la détection des points aberrants, avec une excellente robustesse au bruit",
    ],
    cons: [
      "Un rayon global unique ε peine lorsque les groupes présentent des densités très contrastées (amélioré par HDBSCAN)",
      "La dégénérescence de la distance euclidienne en haute dimension rend le réglage de ε délicat",
    ],
    useCases: [
      "Regroupement de zones chaudes géospatiales GPS et détection de trajectoires anormales",
      "Segmentation d'objets et filtrage du bruit dans les nuages de points 3D LiDAR",
    ],
    symbolMeanings: [
      "Rayon de recherche de voisinage (epsilon), fixant la proximité requise pour relier directement deux points",
      "Nombre minimal de voisins (point inclus) nécessaire pour qualifier un « point noyau » (Core Point)",
      "Point frontière : possède moins de MinPts voisins mais se situe dans le disque de rayon ε d'un point noyau",
      "Point de bruit aberrant : ni noyau ni voisin d'un noyau, automatiquement isolé en gris",
    ],
    derivationSteps: [
      {
        title: "Identification des points noyaux (Core Points)",
        note: "Les points noyaux situés dans les zones denses servent de germes à l'expansion des groupes.",
      },
      {
        title: "Expansion en chaîne par accessibilité en densité (BFS)",
        note: "Tant que les points noyaux s'enchaînent de proche en proche, l'algorithme suit fidèlement n'importe quelle variété courbe (croissant ou anneau).",
      },
      {
        title: "Étiquetage automatique du bruit aberrant",
        note: "Contrairement à K-Means qui intègre de force les valeurs aberrantes en déviant les centroïdes, DBSCAN y est naturellement immunisé.",
      },
    ],
  },
}
