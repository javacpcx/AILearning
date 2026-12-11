import type { LocalizedGlossaryEntry } from '../types'

export const EN_GLOSSARY: Record<string, LocalizedGlossaryEntry> = {
  'cosine-similarity': {
    term: 'Cosine Similarity',
    summary: 'Measures directional alignment between two vectors on a scale from -1 to +1, independent of vector magnitude.',
    detail: 'In word embeddings and RAG retrieval, sentences of different lengths yield vectors of varying norms; cosine similarity focuses strictly on semantic directional alignment.',
  },
  'dot-product': {
    term: 'Dot Product',
    summary: 'Scalar operation multiplying corresponding vector dimensions and summing them, representing one vector’s projection scaled by the other.',
    detail: 'Linear regression, perceptrons, fully connected neurons, and Transformer Query·Key attention scores all rely heavily on dot products under the hood.',
  },
  eigenvalue: {
    term: 'Eigenvalue & Eigenvector',
    summary: 'Special axes whose directions remain invariant under a matrix linear transformation (eigenvectors) and their corresponding stretch factors (eigenvalues).',
    detail: 'When PCA eigendecomposes the covariance matrix, the eigenvector with the largest eigenvalue is the first principal component (PC1), preserving the most variance.',
  },
  svd: {
    term: 'Singular Value Decomposition (SVD)',
    summary: 'Universal linear-algebra factorization decomposing any rectangular matrix into a sequence of rotation, scaling, and rotation.',
    detail: 'Powers numerically stable PCA, recommender-system matrix factorization, and inspired LoRA’s low-rank weight-update compression for LLMs.',
  },
  entropy: {
    term: 'Shannon Entropy',
    summary: 'Quantifies the uncertainty or disorder of a probability distribution—maximized under a uniform distribution and 0 under complete certainty.',
    detail: 'Decision trees (ID3/C4.5) pick optimal splits using entropy reduction (information gain); in LLM decoding, high entropy signals high generation diversity.',
  },
  'cross-entropy': {
    term: 'Cross-Entropy Loss',
    summary: 'Core classification loss measuring the discrepancy between a model’s predicted distribution Q and the ground-truth label distribution P.',
    detail: 'From logistic regression and image classification to LLM next-token pre-training, virtually all modern classifiers train by minimizing cross-entropy.',
  },
  'kl-divergence': {
    term: 'Kullback-Leibler Divergence',
    summary: 'Non-negative (≥ 0) but asymmetric measure of divergence between two probability distributions P and Q.',
    detail: 'Widely applied in t-SNE dimensionality reduction, VAE latent regularization, and RLHF/DPO constraints keeping an aligned policy close to its reference model.',
  },
  'gradient-descent': {
    term: 'Gradient Descent & AdamW',
    summary: 'Core iterative optimization principle updating model parameters along the negative gradient of the loss to locate a minimum.',
    detail: 'Modern deep learning and LLMs predominantly use AdamW, combining first-moment momentum, adaptive second-moment scaling, and decoupled weight decay for fast, stable convergence.',
  },
  'learning-rate': {
    term: 'Learning Rate & Warmup',
    summary: 'Hyperparameter governing parameter update step size; too large causes oscillation or divergence, while too small stalls progress.',
    detail: 'Transformer and LLM training typically begins with a linear warmup ramp followed by cosine decay annealing for fine-grained convergence.',
  },
  overfitting: {
    term: 'Overfitting & Underfitting',
    summary: 'Overfitting memorizes training noise and generalizes poorly to unseen data; underfitting occurs when a model is too simple to capture core patterns.',
    detail: 'Overfitting is controlled through L1/L2 regularization, Dropout, tree pruning (XGBoost γ), Early Stopping, and expanding training data.',
  },
  'bias-variance': {
    term: 'Bias-Variance Tradeoff',
    summary: 'Decomposes generalization error into the tension between bias (overly simplistic assumptions) and variance (excessive sensitivity to data fluctuations).',
    detail: 'Bagging (Random Forest) averages independent models in parallel to reduce variance, whereas Boosting (AdaBoost / GBDT) iteratively corrects residuals to slash bias.',
  },
  regularization: {
    term: 'L1 (Lasso) & L2 (Ridge) Regularization',
    summary: 'Adds a weight-magnitude penalty to the loss function to restrain parameter growth and improve generalization.',
    detail: 'L2 (Ridge / Weight Decay) smoothly shrinks weights without zeroing them out, whereas L1 (Lasso) truncates unimportant feature weights exactly to 0 for sparse selection.',
  },
  'kernel-trick': {
    term: 'Kernel Trick',
    summary: 'Computes inner products in a high-dimensional feature space directly through a kernel function without explicitly constructing high-dimensional coordinates.',
    detail: 'An SVM with an RBF Gaussian kernel performs linear separation in an infinite-dimensional space, cleanly separating concentric circles and curved boundaries in 2D.',
  },
  'support-vector': {
    term: 'Support Vectors & Margin',
    summary: 'The small subset of pivotal training points resting directly on the widest safety-margin boundaries of an SVM.',
    detail: 'Most points far from the boundary carry Lagrange multipliers αᵢ = 0 and can be removed completely without shifting the final hyperplane.',
  },
  'gini-impurity': {
    term: 'Gini Impurity & Information Gain',
    summary: 'Measures class mixing inside a decision tree node; splits that produce purer child nodes yield higher gain.',
  },
  'bagging-boosting': {
    term: 'Bagging vs Boosting',
    summary: 'Two flagship ensemble paradigms: Bagging trains independent resampled models in parallel to cut variance (Random Forest); Boosting trains sequentially on prior errors and residuals to cut bias (AdaBoost/XGBoost).',
    detail: 'In real-world tabular tasks, the Boosting family (XGBoost, LightGBM, CatBoost) consistently delivers top predictive accuracy.',
  },
  oob: {
    term: 'Out-of-Bag Error',
    summary: 'Roughly 36.8% of samples are left unselected by each bootstrap draw, serving as a built-in validation set for Random Forests.',
  },
  'xgboost-gain': {
    term: 'Second-Order Split Gain',
    summary: 'XGBoost’s exact split criterion combining first-order gradients g, second-order Hessians h, and leaf penalty γ to guide pruning.',
  },
  'roc-auc': {
    term: 'ROC-AUC & Precision / Recall / F1',
    summary: 'Gold-standard metrics for imbalanced classification (such as fraud detection): Precision tracks false alarms, Recall tracks misses, and AUC measures threshold-free ranking power.',
    detail: 'Raising logistic regression’s threshold τ boosts Precision while lowering Recall; the ROC curve plots the TPR-vs-FPR tradeoff across all τ.',
  },
  'cross-validation': {
    term: 'K-Fold Cross-Validation',
    summary: 'Partitions data into K equal folds and rotates each as the validation set to obtain a reliable, split-luck-free generalization estimate.',
  },
  shap: {
    term: 'SHAP (SHapley Additive exPlanations)',
    summary: 'Cooperative game-theory standard for explainable AI that quantifies exactly how much each feature pushes an individual prediction up or down.',
    detail: 'Widely deployed in banking risk and clinical diagnostics so black-box XGBoost and deep models can provide auditable reasons to regulators and users.',
  },
  voronoi: {
    term: 'Voronoi Diagram',
    summary: 'Geometric partitioning of space into convex polygons according to which seed point (centroid) lies closest.',
    detail: 'Both 1-NN and K-Means form Voronoi decision boundaries, inherently limiting them to straight-edged convex partitions.',
  },
  dendrogram: {
    term: 'Dendrogram',
    summary: 'Tree diagram recording how hierarchical clustering progressively merges points into clusters, with vertical height encoding merge distance.',
    detail: 'Sliding a single horizontal cut line yields any cluster count K instantaneously without recomputing the hierarchy.',
  },
  'dbscan-core': {
    term: 'Density-Reachability & Noise Point',
    summary: 'DBSCAN expands clusters across core points having at least MinPts neighbors within radius ε, tracing moons effortlessly while isolating outliers.',
  },
  'em-algorithm': {
    term: 'Expectation-Maximization Algorithm',
    summary: 'Classical latent-variable optimization alternating between estimating soft cluster memberships (E-step) and updating model parameters (M-step), as in GMMs.',
  },
  pca: {
    term: 'Principal Component Analysis (PCA)',
    summary: 'Finds orthogonal principal axes maximizing projected variance (equivalently minimizing reconstruction error) for linear dimensionality reduction and denoising.',
  },
  manifold: {
    term: 'Manifold Hypothesis & Perplexity',
    summary: 'High-dimensional real data (faces, word embeddings) lie on lower-dimensional curved manifolds, which t-SNE and UMAP unfold for visualization.',
    detail: 'Perplexity sets t-SNE’s effective neighborhood size in high-dimensional space; in practice, UMAP runs faster and preserves global topology better.',
  },
  'anomaly-score': {
    term: 'Isolation Path Length & Anomaly Score',
    summary: 'Average tree depth needed to isolate a sample via random cuts in an Isolation Forest; shorter paths signal rarity and push the anomaly score toward 1.',
  },
  backpropagation: {
    term: 'Backpropagation & Autograd',
    summary: 'Applies the calculus chain rule backward through a computation graph to compute exact gradients for billions of parameters in a single pass.',
  },
  'vanishing-gradient': {
    term: 'Vanishing & Exploding Gradients',
    summary: 'Multiplying derivatives < 1 across deep layers or long RNNs shrinks gradients exponentially to zero (stalling early layers), while factors > 1 explode to NaN.',
    detail: 'The modern four-piece remedy: ReLU/GELU activations, Residual connections (ResNet), LayerNorm/RMSNorm, and Gradient Clipping.',
  },
  'activation-fn': {
    term: 'Activation Function (ReLU / GELU / SwiGLU)',
    summary: 'Nonlinear function enabling neural networks to bend decision boundaries; without it, even a hundred stacked layers collapse into one linear transform.',
    detail: 'CNNs commonly use ReLU or SiLU, while modern LLMs (Llama, Gemma, Qwen) favor smooth or gated activations like GELU and SwiGLU.',
  },
  softmax: {
    term: 'Softmax Function',
    summary: 'Converts any vector of raw real scores (logits) into a valid probability distribution where every entry lies in (0, 1) and all entries sum strictly to 1.',
  },
  normalization: {
    term: 'BatchNorm, LayerNorm & RMSNorm',
    summary: 'Aligns neuron activations to stable scales for faster training: BN normalizes across batches, LN across features, and leaner RMSNorm (dropping mean subtraction) is standard in modern LLMs.',
  },
  'residual-connection': {
    term: 'Residual / Skip Connection',
    summary: 'Adds a sublayer’s input directly to its output (H(x) = F(x) + x), opening a lossless gradient highway that unlocks hundred-layer networks.',
  },
  dropout: {
    term: 'Dropout',
    summary: 'Randomly disables a fraction of neurons during training, encouraging distributed representations and preventing brittle co-adaptation.',
  },
  'receptive-field': {
    term: 'Receptive Field & Convolution',
    summary: 'Region of the raw input image visible to a single output pixel in a CNN feature map, expanding progressively across stacked convolutions and pooling.',
  },
  'cell-state': {
    term: 'Cell State & Gating Mechanism',
    summary: 'Uses 0–1 Sigmoid gates to regulate additive memory retention and writes in LSTMs/GRUs, overcoming long-sequence forgetting in vanilla RNNs.',
  },
  'latent-space': {
    term: 'Latent Space & Bottleneck',
    summary: 'Compact low-dimensional semantic coordinate space learned by autoencoders (AE/VAE) or diffusion models where nearby points decode to visually similar outputs.',
  },
  vae: {
    term: 'Variational Autoencoder & Reparameterization',
    summary: 'Regularizes latent codes toward a continuous normal distribution and uses z = μ + σ·ε so gradients backpropagate through sampling; powers Stable Diffusion’s visual codec.',
  },
  'mode-collapse': {
    term: 'Mode Collapse & Nash Equilibrium',
    summary: 'GAN failure mode in which the generator repeatedly outputs only a few narrow samples that fool the discriminator; ideal convergence reaches Nash equilibrium at D(x) = 0.50.',
  },
  diffusion: {
    term: 'Diffusion Model & Score Field',
    summary: 'Learns to reverse gradual Gaussian noising by following a neural score/denoising vector field back to high-fidelity images or 3D structures.',
  },
  'tokenization-bpe': {
    term: 'Token & Byte-Pair Encoding (BPE)',
    summary: 'Atomic text units processed and billed by LLMs; BPE iteratively merges the most frequent adjacent symbol pairs for efficient compression with zero unknown words.',
  },
  embedding: {
    term: 'Static vs Contextual Embedding',
    summary: 'Maps discrete token IDs into continuous high-dimensional semantic vectors; contextual embeddings dynamically disambiguate polysemy and word order.',
  },
  rope: {
    term: 'Rotary Position Embedding (RoPE)',
    summary: 'Injects token position via 2D rotation matrices on Queries and Keys so inner products depend strictly on relative offset (n - m)—the modern LLM standard.',
  },
  'self-attention': {
    term: 'Scaled Dot-Product & Multi-Head Attention',
    summary: 'Computes dynamic pairwise token weights via Q, K, and V; modern LLMs adopt Grouped-Query Attention (GQA) to share K/V heads and slash KV Cache VRAM.',
  },
  'causal-mask': {
    term: 'Causal Attention Mask',
    summary: 'Fills the upper-right triangle of the attention score matrix with -∞ in decoder-only LLMs so each token attends strictly to past context and never peeks ahead.',
  },
  transformer: {
    term: 'Transformer Architecture',
    summary: 'Modern AI’s universal backbone stacking Multi-Head Attention (cross-token communication) and shared Feed-Forward Networks (per-token knowledge processing) with residuals and normalization.',
  },
  'context-window': {
    term: 'Context Window',
    summary: 'Maximum total number of tokens an LLM can hold simultaneously within its attention window during a single inference call (now reaching 128K–2M tokens).',
  },
  logits: {
    term: 'Logits',
    summary: 'Raw unnormalized real-valued scores emitted by the final linear layer of a classifier or language model prior to Softmax conversion into probabilities.',
  },
  temperature: {
    term: 'Temperature, Top-K & Top-P (Nucleus)',
    summary: 'Three core decoding controls shaping LLM creativity vs determinism: low temperature yields crisp accuracy, high temperature widens variety, and Top-P trims implausible tails.',
  },
  hallucination: {
    term: 'LLM Hallucination',
    summary: 'Phenomenon where a language model fabricates non-existent facts, numbers, or citations in fluent, authoritative prose.',
    detail: 'Key mitigations include RAG external retrieval, tool verification (Agents), lower decoding temperature, and preference alignment (RLHF/DPO).',
  },
  dpo: {
    term: 'RLHF, SFT & Direct Preference Optimization',
    summary: 'Post-training techniques transforming a base text-completion model into an honest, helpful, safe assistant; DPO removes the separate reward model for simpler, stabler training.',
  },
  lora: {
    term: 'Low-Rank Adaptation (LoRA)',
    summary: 'Freezes massive pre-trained weights W₀ and trains tiny low-rank adapter matrices B·A (<1% parameters), slashing fine-tuning VRAM and merging back with zero inference latency.',
  },
  moe: {
    term: 'Mixture of Experts (MoE)',
    summary: 'Replaces one monolithic FFN with multiple specialist experts where a Router activates only Top-k experts per token, uniting trillion-parameter capacity with fast inference.',
  },
  rag: {
    term: 'Retrieval-Augmented Generation (RAG)',
    summary: 'Retrieves relevant external document chunks from a vector database and injects them into the prompt for open-book answering, keeping private knowledge fresh and curbing hallucinations.',
  },
  'kv-cache': {
    term: 'KV Cache & PagedAttention',
    summary: 'Retains historical token Key/Value tensors in VRAM during autoregressive generation to avoid recomputing the entire prefix on every new token, reducing per-step work to O(N).',
  },
  'react-agent': {
    term: 'ReAct AI Agent & Tool Use (MCP)',
    summary: 'Autonomous loop pairing chain-of-thought reasoning (Thought) with external tool execution (Action → Observation); MCP standardizes how models connect to external tools and data.',
  },
  'vit-multimodal': {
    term: 'Vision Transformer, CLIP & VLM',
    summary: 'Splits images into patch tokens for Transformers (ViT) and aligns image-text embeddings contrastively (CLIP), forming modern Vision-Language Models (VLMs).',
  },
  'cot-reasoning': {
    term: 'Chain-of-Thought & Test-Time Compute',
    summary: 'Allows a model to generate multi-step reasoning drafts and self-verification before answering; allocating more thinking tokens yields dramatic gains on math, science, and code.',
  },
  'ppo-grpo': {
    term: 'PPO & Group Relative Policy Optimization',
    summary: 'PPO stabilizes RL with a clipped trust region; GRPO goes further by removing the large Critic network and scoring multiple rollouts per prompt relatively—powering modern reasoning models.',
  },
  'flow-matching': {
    term: 'Flow Matching / Rectified Flow',
    summary: 'Modern successor to DDPM diffusion that learns straight-line velocity trajectories from Gaussian noise to target data, cutting sampling steps while elevating image quality.',
    detail: 'Widely adopted by Flux, Stable Diffusion 3, and leading next-generation video generation models.',
  },
  gnn: {
    term: 'Graph Neural Network (GCN / GAT)',
    summary: 'Deep network built for non-grid node-and-edge graphs that learns representations through iterative neighbor Message Passing.',
    detail: 'Widely applied to molecular drug discovery (AlphaFold / chemical property prediction), anti-money-laundering transaction graphs, and social recommendation.',
  },
  'ssm-mamba': {
    term: 'State Space Models (Mamba)',
    summary: 'Next-generation sequence architecture uniting RNN O(1) inference state with CNN-like parallel training to tackle ultra-long sequences in O(N) time, often paired with Transformers in hybrids.',
  },
  'flash-attention': {
    term: 'FlashAttention',
    summary: 'Hardware-aware exact attention using tiled GPU SRAM computation to avoid writing giant N×N matrices to slow HBM, delivering 2–4× speedups and major memory savings.',
  },
  quantization: {
    term: 'Quantization, Distillation & Speculative Decoding',
    summary: 'Three cornerstone inference-compression techniques: quantization shrinks FP16 weights to INT8/INT4, distillation transfers teacher distributions to compact students, and speculative decoding accelerates generation using a small draft model.',
  },
  mdp: {
    term: 'Markov Decision Process & Bellman Equation',
    summary: 'Formalizes sequential decision-making via states, actions, transition probabilities, rewards, and discount factors, solving for optimal values through Bellman recursion.',
  },
  'on-off-policy': {
    term: 'On-Policy vs Off-Policy',
    summary: 'On-policy methods (SARSA, PPO) evaluate and improve the exact exploration policy currently running; off-policy methods (Q-Learning, DQN) learn optimal target policies from past or external experience.',
  },
  'td-error': {
    term: 'Temporal Difference Error',
    summary: 'Gap between an agent’s observed one-step return (immediate reward plus discounted next-state estimate) and its prior prediction, driving real-time bootstrapping in SARSA and Q-Learning.',
  },
  'replay-buffer': {
    term: 'Experience Replay & Target Network',
    summary: 'DQN’s two core stabilizers against training divergence: random sampling of stored transitions breaks temporal correlation, while periodic Target Network syncs steady TD targets.',
  },
  'advantage-fn': {
    term: 'Advantage Function & Reward Hacking',
    summary: 'Advantage Â(s,a) = Q(s,a) - V(s) gauges how much an action outperforms average behavior; Reward Hacking occurs when an agent exploits reward loopholes to score high while missing human intent.',
  },
}
