import type { LocalizedUnitDetail } from '../types'

export const EN_UNITS_A: Record<string, LocalizedUnitDetail> = {
  '0.1': {
    pros: [
      'Provides the shared geometric intuition underlying all tensor operations in machine learning and deep learning',
      'Cosine similarity serves as the core metric for RAG retrieval and word embedding comparison',
    ],
    cons: [
      'Pure linear transformations cannot represent curved decision boundaries, which is why neural networks must stack nonlinear activation functions',
    ],
    useCases: [
      'Word embedding similarity computation',
      'Dimensionality reduction via PCA eigendecomposition',
      'Query-Key dot-product attention scores in Transformers',
    ],
    symbolMeanings: [
      'Two feature vectors in space (e.g., word embeddings or sample feature representations)',
      'Cosine similarity in [-1, 1], measuring directional alignment between two vectors',
      'Linear transformation matrix governing how the coordinate grid stretches, shears, or rotates',
      'Eigenvector (an axis whose direction remains invariant) and its corresponding eigenvalue (the scaling factor along that axis)',
    ],
    derivationSteps: [
      {
        title: 'Algebraic and Geometric Equivalence of the Dot Product',
        note: 'When two vectors are orthogonal (90°), their dot product is 0; cosine similarity removes magnitude effects to compare pure direction.',
      },
      {
        title: 'Matrix Multiplication as a Change of Basis',
        note: 'The columns of matrix A indicate where the standard basis vectors (1, 0) and (0, 1) land after transformation, while det(A) measures the area scaling factor.',
      },
      {
        title: 'Solving the Eigenvalue Equation',
        note: 'Vectors with real eigenvalues stay on their original span line after transformation—the mathematical core of identifying principal axes in PCA.',
      },
    ],
  },
  '0.2': {
    pros: [
      'Establishes the foundational loss functions for probabilistic classification models and LLM pre-training',
      'KL divergence is also widely used for latent-space regularization in VAEs and policy constraints in RLHF/DPO',
    ],
    cons: [
      'KL divergence is asymmetric (D_KL(P||Q) ≠ D_KL(Q||P)); choosing the wrong direction alters whether a generative model covers all modes or collapses onto a single mode',
    ],
    useCases: [
      'Classification losses in logistic regression and neural networks',
      'Cross-entropy training for LLM next-token prediction',
      'Latent regularization in VAEs and alignment constraints in DPO',
    ],
    symbolMeanings: [
      'True data distribution (ground truth)',
      'Probability distribution predicted by the AI model',
      'Shannon entropy, measuring the minimum average information content of the true distribution (in bits)',
      'Kullback-Leibler divergence (relative entropy), always ≥ 0 and equal to 0 if and only if P = Q',
    ],
    derivationSteps: [
      {
        title: 'Definition of Self-Information (Surprisal)',
        note: 'Rarer events with lower probability carry greater surprise and higher information content when they occur.',
      },
      {
        title: 'Entropy as Expected Self-Information',
        note: 'Entropy reaches its maximum under a uniform distribution across classes and drops to 0 when one class has 100% probability.',
      },
      {
        title: 'Minimizing Cross-Entropy Is Equivalent to Minimizing KL Divergence',
        note: 'Because the true data entropy H(P) is constant, minimizing cross-entropy in classifiers and LLMs directly drives the predicted distribution Q toward the true distribution P.',
      },
    ],
  },
  '0.3': {
    pros: [
      'Scales smoothly to neural networks and LLMs with billions of parameters',
      'Adam is robust to hyperparameter choices and converges rapidly across most loss landscapes',
    ],
    cons: [
      'Non-convex landscapes can trap optimization in local minima or saddle points',
      'Poorly chosen learning rates cause divergence or stalled convergence',
    ],
    useCases: [
      'Training virtually all parametric machine learning and deep learning models',
      'Large language model pre-training (AdamW)',
    ],
    symbolMeanings: [
      'Model parameter vector at step t',
      'Learning rate: too large causes oscillation or divergence; too small leads to sluggish convergence',
      'Gradient vector of the loss function with respect to the parameters at the current step',
      'Bias-corrected first-moment (momentum) and second-moment (squared gradient) estimates in Adam',
    ],
    derivationSteps: [
      {
        title: 'First-Order Taylor Expansion Guarantees Local Descent',
        note: 'For a sufficiently small learning rate α and non-zero gradient, stepping in the negative gradient direction is guaranteed to decrease the loss.',
      },
      {
        title: 'Momentum Dampens Ravine Oscillations',
        note: 'In narrow valleys, opposing gradients across steep walls cancel out while consistent gradients along the valley floor accumulate and accelerate progress.',
      },
      {
        title: 'Adaptive Per-Parameter Updates in Adam',
        note: 'Steep dimensions have larger √v_t denominators and automatically slow down, while flat dimensions take larger effective steps—making Adam the default modern optimizer.',
      },
    ],
  },
  '1.1': {
    pros: [
      'Highly interpretable model where weights directly quantify feature effects',
      'Strictly convex optimization with ultra-fast inference',
    ],
    cons: [
      'Captures only linear relationships and is sensitive to extreme outliers due to squared residuals in MSE',
    ],
    useCases: [
      'Housing price and revenue trend forecasting',
      'Financial factor models and experimental baselines',
    ],
    symbolMeanings: [
      'Feature weights (in 1D, the slope of the fitted line)',
      'Intercept term (bias), controlling the vertical shift of the line',
      'Residual of the j-th sample (observed value minus predicted value)',
      'Regularization strengths for L1 (Lasso sparsity penalty) and L2 (Ridge smooth shrinkage)',
    ],
    derivationSteps: [
      {
        title: 'Setting Partial Derivatives to Zero in 1D OLS',
        note: 'Without regularization, the Normal Equation yields an exact closed-form solution guaranteed to reach the unique global minimum.',
      },
      {
        title: 'Ridge (L2) Penalty Smoothly Shrinks the Slope',
        note: 'Adding the positive penalty mλ₂ to the denominator shrinks weights steadily toward 0 without setting them strictly to zero.',
      },
      {
        title: 'Lasso (L1) Soft-Thresholding Produces Sparse Solutions',
        note: 'When feature correlation is too weak, the L1 penalty truncates weights exactly to 0, providing built-in feature selection.',
      },
    ],
  },
  '1.2': {
    pros: [
      'Outputs well-calibrated probability estimates rather than hard class labels alone',
      'Computationally lightweight and highly interpretable, forming a cornerstone of credit scoring and clinical risk models',
    ],
    cons: [
      'In its base form, separates classes only with a linear hyperplane; modeling nonlinear patterns requires manual feature engineering',
    ],
    useCases: [
      'Ad click-through rate (CTR) prediction',
      'Credit default risk and clinical disease probability estimation',
    ],
    symbolMeanings: [
      'Linear combination score z (logit / log-odds)',
      'Sigmoid function mapping (-∞, +∞) smoothly into (0, 1)',
      'Odds ratio comparing positive-class probability to negative-class probability',
      'Classification decision threshold (default 0.5), tunable to trade off precision and recall according to risk tolerance',
    ],
    derivationSteps: [
      {
        title: 'Deriving Sigmoid Probability from Log-Odds',
        note: 'When θᵀx = 0, p = 0.5, defining the exact linear decision boundary.',
      },
      {
        title: 'Maximum Likelihood Estimation Yields Binary Cross-Entropy',
        note: 'The resulting loss is strictly convex, ensuring gradient descent never gets stuck in spurious local minima.',
      },
      {
        title: 'Remarkably Simple Gradient Form',
        note: 'Surprisingly, logistic regression shares the same gradient structure as linear regression, with the linear prediction replaced by the Sigmoid probability.',
      },
    ],
  },
  '1.3': {
    pros: [
      'Minimalist algorithm with crystal-clear single-step geometric intuition',
      'Online sample-by-sample updates require negligible memory',
    ],
    cons: [
      'Cannot solve linearly inseparable problems such as XOR',
      'Stops updating as soon as all training points are classified correctly without maximizing the safety margin (later addressed by SVMs)',
    ],
    useCases: [
      'Historical foundation for understanding artificial neurons and multilayer perceptrons (MLPs)',
      'Fast linear screening on high-dimensional sparse text features',
    ],
    symbolMeanings: [
      'Sign function: outputs +1 for values ≥ 0 and -1 for values < 0',
      'Weight vector, geometrically normal to the separating line and pointing toward the +1 region',
      'Bias term controlling the offset of the decision boundary from the origin',
      'Update step size (learning rate), triggered only when a sample is misclassified (yᵢ·f(xᵢ) ≤ 0)',
    ],
    derivationSteps: [
      {
        title: 'Misclassification Check',
        note: 'If label yᵢ ∈ {+1, -1} matches the sign of the linear score, their product is positive (correct); if ≤ 0, the sample is misclassified.',
      },
      {
        title: 'Push-Pull Correction on Misclassified Points',
        note: 'After each update, the sample score shifts by η‖xᵢ‖² toward the true label yᵢ, progressively correcting errors.',
      },
      {
        title: 'Convergence Theorem and the Historical XOR Dilemma',
        note: "Novikoff's theorem guarantees finite-step convergence for linearly separable data, but XOR cannot be separated by any single line—directly motivating multilayer neural networks (MLPs).",
      },
    ],
  },
  '1.4': {
    pros: [
      'Blazingly fast training and inference with strong performance on small datasets and high-dimensional text',
      'Provides a natural generative probabilistic view that is resilient to irrelevant noisy features',
    ],
    cons: [
      'When features are strongly correlated, the conditional independence assumption breaks down and predicted probabilities become overconfident (pushed toward 0 or 1)',
    ],
    useCases: [
      'Spam email filtering',
      'Ultra-fast news categorization and sentiment classification',
      'Real-time streaming baseline classifiers',
    ],
    symbolMeanings: [
      'Posterior probability of class c given observed feature vector x',
      'Prior probability representing the baseline prevalence of class c in the dataset',
      'Likelihood: probability density of observing the i-th feature value xᵢ conditioned on class c',
      'Evidence normalization constant ensuring posterior probabilities across all classes sum to 1',
    ],
    derivationSteps: [
      {
        title: "Inverting Conditional Probabilities via Bayes' Theorem",
        note: 'Because the denominator P(x) is identical for every class, class comparison depends only on the numerator.',
      },
      {
        title: 'Factorizing the Joint Distribution via Conditional Independence',
        note: 'Drastically reduces the number of parameters to estimate, enabling stable learning even with limited training samples.',
      },
      {
        title: 'Gaussian Naive Bayes Density',
        note: 'Estimating the per-class mean μ and standard deviation σ of continuous features yields axis-aligned Gaussian ellipses on the 2D canvas.',
      },
    ],
  },
  '1.5': {
    pros: [
      'Zero training phase and completely non-parametric, naturally carving complex nonlinear boundaries like moons and concentric circles',
      'Intuitive concept that generalizes directly to recommender systems and approximate nearest neighbor (ANN) vector search',
    ],
    cons: [
      'Inference requires computing many distances and storing the full dataset, and high-dimensional spaces suffer from the curse of dimensionality',
    ],
    useCases: [
      'Small-to-medium scale nonlinear classification baselines',
      'Collaborative filtering recommender systems',
      'Evolution into Approximate Nearest Neighbor (HNSW) indexing for RAG vector databases',
    ],
    symbolMeanings: [
      'Distance between query point x and the j-th training sample (Euclidean L2 or Manhattan L1)',
      'Number of nearest neighbors voting on the prediction (often odd to avoid ties in binary classification)',
      'Set of the K training samples closest to the query point',
      'Indicator function equal to 1 when the condition holds and 0 otherwise',
    ],
    derivationSteps: [
      {
        title: 'Computing Distance Metrics (L2 Euclidean vs L1 Manhattan)',
        note: 'Euclidean equidistant contours are circles whereas Manhattan contours are diamonds, directly altering local neighborhood geometry.',
      },
      {
        title: 'Sorting Top-K Neighbors and Majority Voting',
        note: 'Distance-weighted variants (1/d) grant closer neighbors stronger voting influence.',
      },
      {
        title: 'Bias-Variance Tradeoff',
        note: 'Dragging the K slider immediately reveals how fragmented islands merge into smooth decision boundaries.',
      },
    ],
  },
  '1.6': {
    pros: [
      'Exceptional generalization in high-dimensional and small-to-medium sample regimes',
      'Convex quadratic programming guarantees a global optimum determined solely by a sparse set of support vectors',
    ],
    cons: [
      'Kernel matrix computation becomes expensive on massive datasets (millions of samples)',
      'Requires careful tuning of hyperparameters C and σ',
    ],
    useCases: [
      'Bioinformatics and gene expression classification',
      'Handwriting recognition and high-dimensional moderate-sample classification',
      'Premier nonlinear classifier prior to the deep learning era',
    ],
    symbolMeanings: [
      'Lagrange multipliers; only support vectors have αᵢ > 0, while all other samples satisfy αᵢ = 0',
      'Kernel function implicitly computing inner products in a high-dimensional space without explicitly expanding coordinates',
      'Soft-margin penalty parameter: larger C penalizes misclassification more strictly (tighter margin), while smaller C allows a wider tolerance band',
      'RBF Gaussian kernel bandwidth: smaller σ yields sharper local islands, whereas larger σ produces smoother boundaries',
    ],
    derivationSteps: [
      {
        title: 'Soft-Margin Primal Optimization Problem',
        note: 'Total margin width is 2/‖w‖, so minimizing ½‖w‖² is mathematically equivalent to maximizing the separating margin.',
      },
      {
        title: 'Dual Formulation and Support Vector Sparsity',
        note: 'Solving for dual multipliers αᵢ via SMO leaves the decision boundary determined entirely by the few support vectors with αᵢ > 0.',
      },
      {
        title: 'Nonlinear Mapping via the Kernel Trick',
        note: 'The RBF kernel implicitly performs linear separation in an infinite-dimensional space, projecting back to 2D as smooth closed decision regions.',
      },
    ],
  },
  '2.1': {
    pros: [
      'Completely white-box and interpretable rules that translate directly into if-else business logic',
      'Requires no feature scaling and naturally models nonlinear feature interactions',
    ],
    cons: [
      'A single deep tree easily overfits and exhibits high variance under small perturbations of the training data',
      'Axis-aligned splits require many staircase steps to approximate diagonal boundaries',
    ],
    useCases: [
      'Interpretable rule trees for credit underwriting and clinical triage',
      'Core weak learner inside Random Forests and GBDT/XGBoost ensembles',
    ],
    symbolMeanings: [
      'Proportion of class-k samples inside a node; impurity reaches 0 when a single class accounts for 100%',
      'Gini impurity used by CART, measuring the probability that two randomly drawn points belong to different classes',
      'Shannon entropy used by ID3 / C4.5, quantifying class disorder within a node',
      'Information gain: the weighted reduction in impurity before and after a split (larger is better)',
    ],
    derivationSteps: [
      {
        title: 'Computing Parent Node Impurity',
        note: 'In binary classification, Gini peaks at 0.5 for a 50/50 mix and equals 0 for a completely pure node.',
      },
      {
        title: 'Evaluating Candidate Splits to Minimize Weighted Child Impurity',
        note: 'Searches across every feature axis j and threshold t to select the cut minimizing weighted left/right child impurity.',
      },
      {
        title: 'Stopping Criteria and Anti-Overfitting Pruning',
        note: 'Without depth limits, a tree partitions indefinitely to memorize noise (overfitting), requiring pre-pruning or post-pruning.',
      },
    ],
  },
  '2.2': {
    pros: [
      'Strong resistance to overfitting and works reliably out of the box with minimal tuning',
      'All trees are trained independently, supporting massive parallelization',
    ],
    cons: [
      'Model footprint grows linearly with tree count, giving higher inference latency than single linear models',
      'Weak linear extrapolation beyond the range of training values',
    ],
    useCases: [
      'Most reliable baseline model for commercial and industrial tabular datasets',
      'Feature importance ranking and screening',
    ],
    symbolMeanings: [
      'Total number of independent decision trees trained in parallel in the forest',
      'The b-th decision tree trained on a bootstrap-resampled dataset',
      'Pairwise correlation coefficient between predictions of any two trees (reduced by random feature subsampling)',
      'High inherent variance of an individual deep decision tree',
    ],
    derivationSteps: [
      {
        title: 'Bootstrap Aggregating (Bagging)',
        note: 'Each tree sees roughly 63.2% unique samples, leaving the remaining 36.8% (Out-of-Bag, OOB) as a built-in validation set.',
      },
      {
        title: 'Feature Subsampling for Decorrelation',
        note: 'Considering only a random subset of features at each split prevents all trees from choosing the same dominant cut, lowering ρ.',
      },
      {
        title: 'Ensemble Averaging Reduces Variance',
        note: 'Adding more trees smooths and stabilizes the decision boundary without causing the overfitting risk seen in boosting.',
      },
    ],
  },
  '2.3': {
    pros: [
      'Chains minimalist single-split weak stumps into an accurate nonlinear classifier with dramatically reduced bias',
      'Achieves strong margin generalization without complex model architectures',
    ],
    cons: [
      'Sensitive to label noise and outliers because exponential loss repeatedly amplifies their sample weights',
    ],
    useCases: [
      'Classic real-time face detection (Viola-Jones cascade classifier)',
      'Foundational theory and pedagogy for binary classification boosting',
    ],
    symbolMeanings: [
      'Weighted error rate of the t-th weak classifier hₜ (must stay below 0.5 to outperform random guessing)',
      'Voting weight of the t-th weak stump: lower error rate grants a larger αₜ',
      'Importance weight of the i-th sample at round t (visualized directly via point radius)',
      'Normalization constant ensuring all sample weights sum to 1 at every round',
    ],
    derivationSteps: [
      {
        title: 'Finding the Minimum Weighted-Error Decision Stump',
        note: 'A one-level stump makes a single horizontal or vertical cut; weak alone, it concentrates on heavily weighted mistakes.',
      },
      {
        title: 'Deriving Classifier Weight αₜ from Exponential Loss',
        note: 'When εₜ = 0.5, αₜ = 0 (no voting power); as εₜ approaches 0, αₜ grows rapidly.',
      },
      {
        title: 'Upweighting Errors and Downweighting Correct Samples',
        note: 'Hard misclassified points grow larger on the next round, steering subsequent stumps to compose a sharp nonlinear boundary.',
      },
    ],
  },
  '2.4': {
    pros: [
      'Flexibly pairs with any differentiable loss function (MSE, Huber, Log-Loss, ranking losses)',
      'Very low bias, outperforming single trees and most classical models on tabular data',
    ],
    cons: [
      'Sequential tree construction prevents cross-round parallelization, and too many unregularized rounds can overfit noise',
    ],
    useCases: [
      'Search engine learning-to-rank (LambdaMART)',
      'Financial risk modeling, e-commerce conversion prediction, and demand forecasting',
    ],
    symbolMeanings: [
      'Cumulative ensemble prediction function after round m',
      'Pseudo-residual; under squared error loss, equals exactly yᵢ - Fₘ₋₁(xᵢ)',
      'The m-th shallow regression tree specifically trained to fit the residuals rᵢₘ',
      'Learning rate (shrinkage ∈ (0, 1]), where smaller steps help guard against overfitting',
    ],
    derivationSteps: [
      {
        title: 'Initialize Round 0 with a Constant Mean',
        note: 'Starts from the simplest baseline: a flat horizontal average line.',
      },
      {
        title: 'Compute Negative Gradients (Pseudo-Residuals)',
        note: 'This is gradient descent in function space: each new tree hₘ approximates the negative gradient direction.',
      },
      {
        title: 'Shrinkage-Scaled Additive Update',
        note: 'Over M rounds, MSE drops rapidly—though excessive trees or a large η eventually begin fitting noise.',
      },
    ],
  },
  '2.5': {
    pros: [
      'Embeds L1/L2 and leaf-count regularization directly into the objective for top-tier generalization and accuracy',
      'Supports learned default directions for missing values, histogram acceleration, and distributed parallel split finding',
    ],
    cons: [
      'Large hyperparameter space to tune (γ, λ, max_depth, subsample, etc.)',
      'Unstructured raw inputs such as images, audio, and text remain better served by deep learning',
    ],
    useCases: [
      'Perennial winner in Kaggle tabular machine learning competitions',
      'Financial fraud detection, real-time risk pricing, and ad click prediction',
    ],
    symbolMeanings: [
      'First-order gradient and second-order Hessian derivative of the loss with respect to current predictions (hᵢ = 1 under MSE)',
      'Sum of gradients and sum of Hessians over all samples falling into leaf j',
      'Minimum gain threshold required to add a new leaf (directly drives pruning)',
      'L2 regularization penalty on leaf output weights wⱼ, suppressing extreme spikes',
    ],
    derivationSteps: [
      {
        title: 'Second-Order Taylor Expansion of the Objective (Newton View)',
        note: 'Second-order curvature lets XGBoost take sharper, better-scaled steps on curved losses such as logistic loss compared to first-order GBDT.',
      },
      {
        title: 'Closed-Form Optimal Leaf Weight wⱼ*',
        note: 'Increasing λ in the denominator strongly shrinks sparse leaves toward 0, preventing single outliers from skewing predictions.',
      },
      {
        title: 'Regularized Split Gain for Pruning Decisions',
        note: 'Raising γ immediately prunes noisy micro-splits on the canvas, preserving a clean, smooth main trend.',
      },
    ],
  },
  '3.1': {
    pros: [
      'Fast O(nKdT) complexity that scales effortlessly to tens of millions of points and vector quantization',
      'K-Means++ markedly improves convergence stability and final SSE quality',
    ],
    cons: [
      'Requires specifying cluster count K in advance (often guided by the Elbow method or silhouette score)',
      'Assumes spherical convex clusters and severely mis-segments moons or concentric rings',
    ],
    useCases: [
      'E-commerce customer RFM segmentation',
      'Image color quantization and compression',
      'Inverted File (IVF) bucket partitioning in large-scale vector databases',
    ],
    symbolMeanings: [
      'Centroid of cluster k (the arithmetic mean of all point coordinates assigned to that cluster)',
      'Set of samples assigned to the k-th centroid, forming convex Voronoi polygon regions',
      'Distance from sample x to the closest initial centroid selected so far',
      'Within-cluster Sum of Squared Errors (Inertia), guaranteed to be non-increasing at every iteration until convergence',
    ],
    derivationSteps: [
      {
        title: 'Smart Seeding via K-Means++ to Avoid Poor Local Optima',
        note: 'Isolated groups far from existing centroids have a higher probability of being picked next, guaranteeing an O(log K)-competitive expected objective.',
      },
      {
        title: 'Step 1 (Assignment): Partition into Voronoi Cells',
        note: 'Each point joins its nearest centroid, dividing the plane along perpendicular bisectors into K convex regions.',
      },
      {
        title: 'Step 2 (Update): Shift Centroids to Cluster Means',
        note: 'Alternating Steps 1 and 2 converges monotonically to a local optimum once centroids stop moving.',
      },
    ],
  },
  '3.2': {
    pros: [
      'No need to choose K upfront; a single dendrogram captures the entire multi-scale clustering hierarchy',
      'Fully deterministic results with no random initialization variance',
    ],
    cons: [
      'High time and distance-matrix memory complexity (O(n² log n) to O(n³)), unsuitable for million-scale datasets',
      'Greedy merges cannot be undone once committed',
    ],
    useCases: [
      'Bioinformatics gene expression heatmap clustering',
      'Building hierarchical topic taxonomies for news and document corpora',
    ],
    symbolMeanings: [
      'Single linkage (minimum distance): traces elongated chains well but is vulnerable to single-point noise bridging',
      'Complete linkage (maximum distance): favors compact, uniform-diameter spherical clusters',
      'Average linkage (UPGMA): balances single and complete linkage for robust performance',
      'Horizontal cut height across the dendrogram; the number of intersected vertical branches determines the cluster count',
    ],
    derivationSteps: [
      {
        title: 'Compute the Pairwise Distance Matrix',
        note: 'Initializes n singleton clusters ready for bottom-up agglomerative merging.',
      },
      {
        title: 'Iteratively Merge the Closest Cluster Pair (A, B)',
        note: 'Draws a horizontal bridge on the dendrogram at height h = d(A*, B*), repeating for n - 1 merges.',
      },
      {
        title: 'Slice the Dendrogram Horizontally for Any Granularity',
        note: 'Dragging the cut threshold switches seamlessly between coarse and fine clusterings without rerunning the algorithm.',
      },
    ],
  },
  '3.3': {
    pros: [
      'Discovers arbitrary non-convex shapes (moons, concentric rings) without specifying K beforehand',
      'Built-in outlier noise detection offers strong robustness to corruption',
    ],
    cons: [
      'A single global ε struggles when clusters differ widely in density (improved by HDBSCAN)',
      'Euclidean distance degradation makes ε hard to calibrate in high-dimensional spaces',
    ],
    useCases: [
      'GPS geospatial hotspot discovery and anomalous trajectory clustering',
      'LiDAR 3D point-cloud object segmentation and noise filtering',
    ],
    symbolMeanings: [
      'Neighborhood search radius (epsilon) defining how close points must be to connect directly',
      'Minimum number of neighbors (including itself) required to qualify as a Core Point',
      'Border point: has fewer than MinPts neighbors itself, but lies inside the ε-ball of a core point',
      'Noise outlier: neither a core point nor reachable from one, automatically isolated in gray',
    ],
    derivationSteps: [
      {
        title: 'Identify Core Points',
        note: 'Core points in high-density regions act as seeds for cluster expansion.',
      },
      {
        title: 'Chain Expansion via Density-Reachability BFS',
        note: 'As long as core points interlock sequentially, BFS traces arbitrary curved manifolds such as moons or rings.',
      },
      {
        title: 'Automatic Outlier Isolation',
        note: 'Unlike K-Means—which pulls outliers into clusters and skews centroids—DBSCAN naturally ignores noise points.',
      },
    ],
  },
}
