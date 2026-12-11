import type { LocalizedGlossaryEntry } from '../types'

export const FR_GLOSSARY: Record<string, LocalizedGlossaryEntry> = {
  'cosine-similarity': {
    term: "Similarité cosinus",
    summary: "Mesure l'alignement directionnel entre deux vecteurs, sur une échelle de -1 à +1 indépendante de leur norme.",
    detail: "En plongements lexicaux et en recherche RAG, des phrases de longueurs diverses ont des normes différentes : la similarité cosinus compare uniquement la proximité de leur « direction sémantique ».",
  },
  'dot-product': {
    term: "Produit scalaire",
    summary: "Opération scalaire sommant les produits coordonnée par coordonnée de deux vecteurs, représentant la projection d'un vecteur sur l'autre.",
    detail: "La régression linéaire, le perceptron, les couches entièrement connectées et les scores d'attention Query·Key du Transformer reposent presque entièrement sur des produits scalaires massifs.",
  },
  'eigenvalue': {
    term: "Valeurs propres et vecteurs propres",
    summary: "Axes privilégiés dont la direction reste invariante sous une transformation matricielle (vecteurs propres) et facteur d'étirement associé (valeurs propres).",
    detail: "Lors de la décomposition spectrale de la matrice de covariance en ACP, le vecteur propre de plus grande valeur propre définit la première composante principale PC1, qui capture le maximum de variance.",
  },
  'svd': {
    term: "Décomposition en valeurs singulières (SVD)",
    summary: "Outil universel d'algèbre linéaire factorisant toute matrice rectangulaire en un produit « rotation → mise à l'échelle → rotation ».",
    detail: "Sert à implémenter une ACP numériquement stable, à factoriser les matrices de recommandation et inspire LoRA pour comprimer les mises à jour de poids des LLM en rang faible.",
  },
  'entropy': {
    term: "Entropie de Shannon",
    summary: "Mesure le degré d'incertitude ou de désordre d'une distribution de probabilité : maximale pour une loi uniforme, nulle pour un événement certain.",
    detail: "Les arbres de décision (ID3/C4.5) choisissent la meilleure coupure par réduction d'entropie (gain d'information) ; en décodage LLM, une entropie élevée traduit une plus grande diversité.",
  },
  'cross-entropy': {
    term: "Perte d'entropie croisée",
    summary: "Fonction de perte centrale en classification mesurant l'écart entre la distribution prédite Q et la distribution réelle P.",
    detail: "De la régression logistique et la classification d'images jusqu'au pré-entraînement des LLM par prédiction du jeton suivant, presque tous les classifieurs minimisent l'entropie croisée.",
  },
  'kl-divergence': {
    term: "Divergence de Kullback-Leibler (entropie relative)",
    summary: "Mesure asymétrique et toujours positive ou nulle quantifiant la différence entre deux distributions de probabilité P et Q.",
    detail: "Largement employée dans t-SNE, la régularisation de l'espace latent des VAE et la contrainte empêchant un modèle RLHF/DPO de trop s'éloigner de son modèle de référence.",
  },
  'gradient-descent': {
    term: "Descente de gradient et optimiseurs adaptatifs (AdamW)",
    summary: "Algorithme itératif fondamental mettant à jour les paramètres dans le sens opposé au gradient de la perte pour atteindre un minimum.",
    detail: "L'apprentissage profond et les LLM modernes recourent presque systématiquement à AdamW (momentum d'ordre 1, second moment adaptatif et décroissance des poids découplée) pour sa convergence rapide et robuste.",
  },
  'learning-rate': {
    term: "Taux d'apprentissage et planification (Warmup)",
    summary: "Hyperparamètre fixant la taille du pas de mise à jour : trop grand il provoque oscillations ou divergence, trop petit il ralentit excessivement l'apprentissage.",
    detail: "L'entraînement des Transformers et LLM associe généralement une montée linéaire initiale (Warmup) suivie d'une décroissance cosinusoïdale (Cosine Decay) pour affiner la convergence.",
  },
  'overfitting': {
    term: "Surapprentissage et sous-apprentissage",
    summary: "Le surapprentissage survient lorsque le modèle mémorise le bruit d'entraînement au détriment de la généralisation ; le sous-apprentissage traduit un modèle trop simple pour capter la tendance.",
    detail: "On combat le surapprentissage par la régularisation L1/L2, le Dropout, l'élagage d'arbres (γ dans XGBoost), l'arrêt anticipé (Early Stopping) et l'augmentation du volume de données.",
  },
  'bias-variance': {
    term: "Compromis biais-variance",
    summary: "Décomposition de l'erreur de généralisation entre le biais (hypothèses trop simplificatrices) et la variance (sensibilité excessive aux fluctuations de l'échantillon).",
    detail: "Le Bagging (forêt aléatoire) abaisse la variance par moyennage parallèle ; le Boosting (AdaBoost / GBDT) réduit fortement le biais en corrigeant séquentiellement les résidus.",
  },
  'regularization': {
    term: "Régularisation L1 (Lasso) et L2 (Ridge)",
    summary: "Ajout d'un terme de pénalité sur la norme des poids dans la fonction de perte afin d'empêcher leur explosion et d'améliorer la généralisation.",
    detail: "La pénalité L2 (Ridge / Weight Decay) rétrécit les poids en douceur sans les annuler ; la pénalité L1 (Lasso) met exactement à zéro les variables peu utiles, opérant une sélection parcimonieuse.",
  },
  'kernel-trick': {
    term: "Astuce du noyau (Kernel Trick)",
    summary: "Calcule directement un produit scalaire dans un espace de caractéristiques de très haute dimension via une fonction noyau, sans jamais calculer explicitement les coordonnées.",
    detail: "Un SVM doté d'un noyau gaussien RBF équivaut à une séparation linéaire en dimension infinie, isolant sans effort des cercles concentriques ou des frontières courbes en 2D.",
  },
  'support-vector': {
    term: "Vecteurs supports et marge maximale",
    summary: "Poignée d'échantillons critiques situés sur les bordures du couloir de séparation le plus large tracé par un SVM.",
    detail: "Les points éloignés de la frontière possèdent un multiplicateur de Lagrange αᵢ = 0 : même supprimés, ils ne modifient en rien l'hyperplan optimal.",
  },
  'gini-impurity': {
    term: "Impureté de Gini et gain d'information",
    summary: "Critères quantifiant le mélange des classes dans un nœud d'arbre de décision ; plus une division rend les nœuds enfants purs, plus le gain est élevé.",
  },
  'bagging-boosting': {
    term: "Bagging (parallèle) et Boosting (séquentiel)",
    summary: "Deux grandes philosophies d'apprentissage d'ensemble : le Bagging combine des modèles indépendants pour réduire la variance (Random Forest), tandis que le Boosting entraîne des modèles successifs sur les erreurs précédentes pour réduire le biais (AdaBoost / XGBoost).",
    detail: "Sur les données tabulaires industrielles, la famille du Boosting (XGBoost, LightGBM, CatBoost) obtient généralement la plus haute précision prédictive.",
  },
  'oob': {
    term: "Erreur hors sac (Out-of-Bag)",
    summary: "Lors de l'échantillonnage bootstrap avec remise, environ 36,8 % des exemples ne sont pas tirés pour un arbre donné et servent gratuitement d'ensemble de validation pour la forêt aléatoire.",
  },
  'xgboost-gain': {
    term: "Gain de division de Taylor d'ordre 2 (XGBoost)",
    summary: "Formule de découpage exploitant à la fois le gradient d'ordre 1 g et la hessienne d'ordre 2 h de la perte, minorée de la pénalité de feuille γ pour décider de l'élagage.",
  },
  'roc-auc': {
    term: "Métriques de classification (ROC-AUC et score F1)",
    summary: "Indicateurs de référence en présence de classes déséquilibrées (ex. fraude) : la précision mesure les fausses alertes, le rappel les cas manqués, et l'AUC la qualité de classement sur tous les seuils.",
    detail: "Relever le seuil τ d'une régression logistique augmente la précision au détriment du rappel ; la courbe ROC trace l'évolution du taux de vrais positifs face aux faux positifs sur tous les seuils.",
  },
  'cross-validation': {
    term: "Validation croisée en K plis (K-Fold)",
    summary: "Partitionne les données en K blocs servant tour à tour d'ensemble de validation afin d'estimer fidèlement la généralisation sans dépendre d'un unique découpage chanceux.",
  },
  'shap': {
    term: "Valeurs SHAP (IA explicable)",
    summary: "Standard d'explicabilité issu de la théorie des jeux coopératifs quantifiant précisément la contribution positive ou négative de chaque caractéristique à une prédiction individuelle.",
    detail: "Très répandu en banque et en médecine pour expliquer clairement aux régulateurs et praticiens les décisions de modèles complexes comme XGBoost ou les réseaux profonds.",
  },
  'voronoi': {
    term: "Diagramme de Voronoï",
    summary: "Découpage géométrique du plan en cellules polygonales convexes regroupant les points les plus proches de chaque germe (centroïde).",
    detail: "Les frontières de décision de 1-NN et K-Means sont par nature des cellules de Voronoï, limitées à des séparations rectilignes et convexes.",
  },
  'dendrogram': {
    term: "Dendrogramme hiérarchique",
    summary: "Arbre retraçant les fusions successives d'un partitionnement hiérarchique depuis les points isolés jusqu'au groupe unique, où l'axe vertical indique la distance de fusion.",
    detail: "Une simple coupe horizontale à la hauteur voulue fixe librement le nombre de groupes K sans relancer l'algorithme.",
  },
  'dbscan-core': {
    term: "Accessibilité en densité et points de bruit",
    summary: "Mécanisme par lequel DBSCAN propage un groupe le long de points noyaux comptant au moins MinPts voisins dans un rayon ε, capturant des formes courbes tout en isolant le bruit.",
  },
  'em-algorithm': {
    term: "Algorithme Espérance-Maximisation (EM)",
    summary: "Méthode itérative pour modèles probabilistes à variables latentes (comme les GMM) alternant l'estimation des appartenances souples (étape E) et la mise à jour des paramètres (étape M).",
  },
  'pca': {
    term: "Analyse en composantes principales (ACP / PCA)",
    summary: "Identifie une base d'axes orthogonaux maximisant la variance projetée (de façon équivalente, minimisant l'erreur de reconstruction) pour la réduction de dimension linéaire et le débruitage.",
  },
  'manifold': {
    term: "Hypothèse de variété et perplexité (t-SNE / UMAP)",
    summary: "Principe selon lequel les données naturelles en haute dimension (visages, plongements) reposent sur des surfaces courbes de faible dimension que t-SNE et UMAP cherchent à dérouler.",
    detail: "La perplexité règle le nombre effectif de voisins pris en compte par t-SNE ; en pratique, UMAP est plus rapide et préserve souvent mieux la topologie globale.",
  },
  'anomaly-score': {
    term: "Longueur de chemin d'isolation et score d'anomalie",
    summary: "Profondeur moyenne de coupes aléatoires nécessaires pour isoler un point dans une forêt d'isolation : plus elle est courte, plus le point est isolé et plus son score approche 1.",
  },
  'backpropagation': {
    term: "Rétropropagation et différentiation automatique",
    summary: "Application systématique de la règle de la chaîne à rebours dans un graphe de calcul afin d'obtenir en un seul passage les gradients de milliards de paramètres.",
  },
  'vanishing-gradient': {
    term: "Disparition et explosion du gradient",
    summary: "Phénomène où la multiplication répétée de dérivées à travers de nombreuses couches ou pas temporels fait tendre le gradient exponentiellement vers zéro (blocage) ou vers l'infini (NaN).",
    detail: "Les quatre remèdes modernes : activations ReLU/GELU, connexions résiduelles (ResNet), normalisations LayerNorm/RMSNorm et écrêtage de gradient (Gradient Clipping).",
  },
  'activation-fn': {
    term: "Fonctions d'activation non linéaires",
    summary: "Non-linéarités permettant aux réseaux de neurones de courber l'espace de décision ; sans elles, cent couches empilées se réduisent à une unique application linéaire.",
    detail: "Les CNN utilisent couramment ReLU ou SiLU ; les LLM modernes (Llama, Gemma, Qwen) privilégient les activations lisses et à portes GELU ou SwiGLU.",
  },
  'softmax': {
    term: "Fonction Softmax",
    summary: "Transforme un vecteur quelconque de scores réels (logits) en une distribution de probabilité dont chaque élément appartient à (0, 1) et la somme vaut strictement 1.",
  },
  'normalization': {
    term: "Normalisation par lot, par couche et RMSNorm",
    summary: "Recalibre les activations pour accélérer et stabiliser la convergence : BatchNorm sur le lot, LayerNorm sur les caractéristiques, et RMSNorm (sans centrage) devenue standard dans les LLM.",
  },
  'residual-connection': {
    term: "Connexion résiduelle (raccourci)",
    summary: "Additionne directement l'entrée d'un bloc à sa sortie (H(x) = F(x) + x), créant un passage sans perte pour le gradient et permettant d'entraîner des réseaux de centaines de couches.",
  },
  'dropout': {
    term: "Régularisation Dropout",
    summary: "Désactive aléatoirement une fraction des neurones à chaque étape d'entraînement pour forcer le réseau à construire des représentations distribuées et résilientes.",
  },
  'receptive-field': {
    term: "Champ récepteur et partage de poids",
    summary: "Zone de l'image d'entrée originale « visible » par un pixel donné d'une carte de caractéristiques CNN, qui s'élargit progressivement avec la profondeur et le pooling.",
  },
  'cell-state': {
    term: "État cellulaire et mécanisme de portes (LSTM / GRU)",
    summary: "Régulation additive de la rétention et de l'écriture mémoire par des valves sigmoïdes entre 0 et 1, surmontant l'oubli à longue portée des RNN classiques.",
  },
  'latent-space': {
    term: "Espace latent et goulot d'information",
    summary: "Espace de coordonnées sémantiques compressées en basse dimension appris par un auto-encodeur ou un modèle de diffusion, où des points proches codent des contenus similaires.",
  },
  'vae': {
    term: "Auto-encodeur variationnel et astuce de reparamétrisation",
    summary: "Contraint l'espace latent vers une loi normale continue et écrit z = μ + σ·ε pour rétropropager à travers l'échantillonnage ; il constitue le codec visuel de Stable Diffusion.",
  },
  'mode-collapse': {
    term: "Effondrement de modes et équilibre de Nash (GAN)",
    summary: "Échec d'entraînement d'un GAN où le générateur ne produit plus qu'une poignée d'exemples répétitifs trompant le discriminateur ; la convergence idéale atteint l'équilibre D(x) = 0,50.",
  },
  'diffusion': {
    term: "Modèle de diffusion et champ de score de débruitage",
    summary: "Apprend à inverser un bruitage gaussien progressif en suivant le champ vectoriel de débruitage prédit par le réseau pour synthétiser des images ou structures haute fidélité.",
  },
  'tokenization-bpe': {
    term: "Jeton (Token) et segmentation par sous-mots BPE",
    summary: "Unité textuelle élémentaire traitée et facturée par les LLM ; BPE fusionne itérativement les paires adjacentes les plus fréquentes, alliant compression et absence de mots inconnus.",
  },
  'embedding': {
    term: "Plongements lexicaux (statiques vs contextuels)",
    summary: "Projection d'identifiants discrets de jetons en vecteurs sémantiques continus ; les plongements contextuels ajustent dynamiquement le sens selon la phrase et l'ordre des mots.",
  },
  'rope': {
    term: "Encodage positionnel rotatif (RoPE)",
    summary: "Injecte la position dans Query et Key par rotation 2D afin que leur produit scalaire ne dépende intrinsèquement que de la distance relative (n - m), devenu la norme des LLM.",
  },
  'self-attention': {
    term: "Auto-attention, multi-têtes et attention par groupes (GQA)",
    summary: "Calcule dynamiquement via Q, K et V les affinités entre toute paire de mots ; les modèles récents emploient GQA (partage de têtes K/V entre requêtes) pour réduire fortement le KV Cache.",
  },
  'causal-mask': {
    term: "Masque d'attention causal",
    summary: "Remplit de -∞ le triangle supérieur droit de la matrice d'attention d'un décodeur afin que chaque jeton ne consulte que le passé sans jamais voir les jetons futurs.",
  },
  'transformer': {
    term: "Architecture Transformer",
    summary: "Socle universel de l'IA moderne empilant attention multi-têtes (échange entre jetons) et réseaux feed-forward partagés (extraction par jeton), stabilisés par résidus et normalisations.",
  },
  'context-window': {
    term: "Fenêtre de contexte",
    summary: "Nombre maximal total de jetons qu'un modèle de langage peut garder simultanément visibles dans son mécanisme d'attention lors d'une inférence (128 K à 2 M pour les modèles de pointe).",
  },
  'logits': {
    term: "Scores bruts non normalisés (Logits)",
    summary: "Scores réels émis par la projection linéaire finale d'un classifieur ou d'un modèle de langage avant leur conversion en probabilités par Softmax.",
  },
  'temperature': {
    term: "Température de décodage et échantillonnage par noyau",
    summary: "Trois réglages pilotant la créativité d'un LLM : basse température pour la précision, haute température pour la diversité, et Top-P pour couper dynamiquement les jetons improbables.",
  },
  'hallucination': {
    term: "Hallucination des modèles de langage",
    summary: "Tendance d'un modèle à fabriquer sur un ton fluide et assuré des faits, chiffres ou références bibliographiques totalement inexistants.",
    detail: "Les principaux leviers de réduction sont la récupération factuelle externe (RAG), la vérification par outils (agents), une température modérée et l'alignement (RLHF/DPO).",
  },
  'dpo': {
    term: "Affinage par instructions et alignement sur préférences (SFT / RLHF / DPO)",
    summary: "Techniques de post-entraînement transformant un prédicteur de texte en assistant honnête, utile et sûr ; DPO supprime le modèle de récompense séparé pour plus de simplicité et de stabilité.",
  },
  'lora': {
    term: "Adaptation de rang faible (LoRA)",
    summary: "Fige les énormes poids initiaux W₀ et n'entraîne que des matrices additionnelles de rang faible B·A (< 1 % des paramètres), abaissant fortement la VRAM sans surcoût après fusion.",
  },
  'moe': {
    term: "Mélange parcimonieux d'experts (MoE)",
    summary: "Divise un grand FFN en plusieurs experts spécialisés dont seuls les Top-k sont activés par jeton via un routeur, combinant capacité géante et inférence rapide.",
  },
  'rag': {
    term: "Génération augmentée par récupération (RAG)",
    summary: "Extrait d'une base vectorielle les passages documentaires les plus pertinents pour la question avant de les injecter dans le prompt, ancrant le LLM sur des sources privées à jour.",
  },
  'kv-cache': {
    term: "Cache clé-valeur (KV Cache) et PagedAttention",
    summary: "Conserve en VRAM les matrices Key/Value des jetons déjà générés afin d'éviter de recalculer toute la séquence à chaque nouveau mot, ramenant le coût par pas à O(N).",
  },
  'react-agent': {
    term: "Agent autonome ReAct et protocole d'outils (MCP)",
    summary: "Boucle autonome combinant raisonnement en chaîne de pensée (Thought) et invocation d'outils externes (Action → Observation) ; MCP standardise la connexion aux outils et données.",
  },
  'vit-multimodal': {
    term: "Vision Transformer, CLIP et modèles multimodaux (VLM)",
    summary: "Découpe l'image en vignettes traitées comme des jetons (ViT) et aligne image et texte par apprentissage contrastif (CLIP), fondant les modèles vision-langage contemporains.",
  },
  'cot-reasoning': {
    term: "Chaîne de pensée (CoT) et calcul au moment du test",
    summary: "Amène le modèle à rédiger un brouillon de raisonnement multi-étapes et d'auto-vérification avant sa réponse finale ; davantage de jetons de réflexion élève nettement ses performances.",
  },
  'ppo-grpo': {
    term: "Optimisation de politique proximale (PPO) et GRPO",
    summary: "PPO stabilise l'apprentissage par renforcement par écrêtage de région de confiance ; GRPO élimine en plus le réseau Critic en comparant plusieurs essais d'un même problème.",
  },
  'flow-matching': {
    term: "Modèles génératifs par Flow Matching (Rectified Flow)",
    summary: "Évolution moderne de la diffusion apprenant un transport en ligne droite du bruit gaussien vers les données réelles, réduisant drastiquement le nombre d'étapes tout en améliorant la fidélité.",
    detail: "Largement adopté par Flux, Stable Diffusion 3 et la plupart des modèles récents de génération vidéo.",
  },
  'gnn': {
    term: "Réseaux de neurones sur graphes (GCN / GAT)",
    summary: "Réseaux profonds conçus pour les structures non euclidiennes de nœuds et d'arêtes, apprenant des représentations par agrégation itérative de messages entre voisins.",
    detail: "Très utilisés en découverte de médicaments (modélisation moléculaire), en détection de blanchiment sur graphes financiers et en recommandation sociale.",
  },
  'ssm-mamba': {
    term: "Modèles à espace d'état sélectif (Mamba)",
    summary: "Architecture séquentielle combinant mémoire d'inférence RNN O(1) et entraînement parallèle en complexité linéaire O(N), souvent associée au Transformer dans des modèles hybrides.",
  },
  'flash-attention': {
    term: "FlashAttention (attention consciente du matériel)",
    summary: "Algorithme mathématiquement exact accélérant l'attention de 2 à 4× tout en économisant la mémoire grâce au calcul par tuiles en SRAM GPU, sans matérialiser la matrice N×N en HBM.",
  },
  'quantization': {
    term: "Quantification, distillation et décodage spéculatif",
    summary: "Trois techniques majeures d'accélération en production : compression des poids FP16 vers INT8/INT4, transfert des distributions d'un grand modèle vers un petit, et rédaction préalable par un modèle brouillon.",
  },
  'mdp': {
    term: "Processus de décision markovien (MDP) et équation de Bellman",
    summary: "Cadre formalisant la décision séquentielle par états, actions, transitions, récompenses et facteur d'actualisation, résolu par la relation récursive de Bellman.",
  },
  'on-off-policy': {
    term: "Apprentissage On-Policy et Off-Policy",
    summary: "En On-Policy (SARSA / PPO), l'agent évalue et améliore la politique même qui explore ; en Off-Policy (Q-Learning / DQN), il apprend la politique optimale à partir d'expériences issues d'une autre politique.",
  },
  'td-error': {
    term: "Erreur de différence temporelle (TD Error)",
    summary: "Écart entre « récompense immédiate + valeur actualisée de l'état suivant » et l'estimation initiale, alimentant les mises à jour incrémentales de SARSA et Q-Learning.",
  },
  'replay-buffer': {
    term: "Tampon de rejeu d'expériences et réseau cible figé",
    summary: "Deux piliers de la stabilité de DQN : tirer aléatoirement des transitions passées brise la corrélation temporelle, et synchroniser périodiquement le réseau cible stabilise les cibles TD.",
  },
  'advantage-fn': {
    term: "Fonction d'avantage et contournement de récompense (Reward Hacking)",
    summary: "L'avantage Â(s, a) = Q(s, a) - V(s) mesure l'intérêt relatif d'une action par rapport à la moyenne ; le Reward Hacking désigne l'exploitation de failles de la récompense contre l'intention humaine.",
  },
}
