import type { LocalizedUnitDetail } from '../types'

export const EN_UNITS_B: Record<string, LocalizedUnitDetail> = {
  '3.4': {
    pros: [
      'Provides full probability densities and soft cross-cluster memberships, fitting elongated tilted ellipses and overlapping clusters seamlessly',
      'Acts as a true generative probabilistic model suitable for density estimation and low-density anomaly detection',
    ],
    cons: [
      'EM is sensitive to initialization and requires small covariance regularization to prevent singular collapse',
    ],
    useCases: [
      'Acoustic modeling for speech and speaker recognition',
      'Financial multi-state market regime detection',
      'Soft customer persona segmentation',
    ],
    symbolMeanings: [
      'Mixing prior weight of the k-th Gaussian component (summing to 1)',
      'Mean center vector and 2×2 covariance matrix of cluster k (controlling ellipse tilt and eccentricity)',
      'Responsibility: posterior soft probability that sample i belongs to the k-th Gaussian',
      'Total log-likelihood, guaranteed by EM to increase monotonically at every iteration',
    ],
    derivationSteps: [
      {
        title: 'E-Step (Expectation): Compute Soft Responsibilities γᵢₖ',
        note: 'Assigns each sample probabilistically across clusters according to current component densities.',
      },
      {
        title: 'M-Step (Maximization): Update Means, Covariances, and Weights',
        note: 'Each point contributes proportionally to its responsibility when updating each ellipse center and orientation.',
      },
      {
        title: 'Monotonic Convergence to a Log-Likelihood Optimum',
        note: "Jensen's inequality guarantees EM never decreases the log-likelihood, and the fitted mixture can directly sample synthetic data!",
      },
    ],
  },
  '4.1': {
    pros: [
      'Exact analytical solution with fast execution that completely removes linear correlations among features',
      'Filters out high-frequency noise carried by minor dimensions during compression',
    ],
    cons: [
      'Restricted to linear orthogonal projections and cannot unfold curved nonlinear manifolds such as the Swiss roll',
      'Sensitive to feature scales, typically requiring standardization beforehand',
    ],
    useCases: [
      'Denoising and compressing high-dimensional sensor and genomics data',
      'Feature compression to accelerate downstream ML training',
      'Facial image representation via Eigenfaces',
    ],
    symbolMeanings: [
      'Covariance matrix of the centered data (symmetric positive semi-definite)',
      'Mutually orthogonal eigenvectors defining the first (PC1) and second (PC2) principal directions',
      'Corresponding eigenvalues, equal to the variance of data projected onto each principal axis (d = 2 in the 2D simulator)',
      'Explained Variance Ratio, measuring the fraction of original variance retained after projection',
    ],
    derivationSteps: [
      {
        title: 'Zero-Centering and Constructing the Covariance Matrix',
        note: 'Shifts the point cloud centroid to the origin so rotation axes pass directly through the data center.',
      },
      {
        title: 'Maximizing Projected Variance ⇔ Minimizing Reconstruction Error',
        note: 'By the Pythagorean theorem, total squared distance is conserved: larger projected squared length forces smaller perpendicular reconstruction error!',
      },
      {
        title: 'Lagrange Multipliers Lead to Eigendecomposition',
        note: 'The eigenvector paired with the largest eigenvalue λ₁ gives the globally optimal compression axis PC1.',
      },
    ],
  },
  '4.2': {
    pros: [
      'Excels at visualizing high-dimensional word embeddings and deep network hidden features as crisp cluster maps',
      'Unfolds nonlinear manifolds that linear PCA cannot separate',
    ],
    cons: [
      'Inter-cluster distances and cluster sizes depend on Perplexity and cannot be interpreted literally as true global geometry',
      'Non-parametric mapping (cannot directly project new unseen points) with higher computational cost than PCA',
    ],
    useCases: [
      'Single-cell RNA sequencing cell-type atlases',
      'Visualizing LLM embeddings and hidden representations from CNNs/Transformers',
    ],
    symbolMeanings: [
      'Symmetric pairwise neighborhood similarity probability defined with a Gaussian kernel in high-dimensional space',
      'Low-dimensional 2D similarity defined via a heavy-tailed 1-DoF Student-t (Cauchy) distribution',
      'Perplexity (effective number of neighbors, typically 5–50), controlling the local bandwidth of high-dimensional Gaussians',
      '2D embedding coordinates of the i-th sample on the visualization plane',
    ],
    derivationSteps: [
      {
        title: 'Calibrating High-Dimensional Conditional Probabilities via Perplexity',
        note: 'Lower perplexity focuses narrowly on immediate neighbors (fragmenting clusters), whereas higher perplexity captures broader inter-cluster structure.',
      },
      {
        title: 'Heavy-Tailed Student-t Distribution Solves the Crowding Problem',
        note: 'Heavy tails push moderately distant points farther apart in 2D to match small high-dimensional probabilities, sharpening cluster boundaries.',
      },
      {
        title: 'Force-Directed Gradient Descent (Attraction vs Repulsion)',
        note: 'Pairs with pᵢⱼ > qᵢⱼ (close in high-D, far in 2D) attract while the reverse repel, settling into a low-KL-divergence layout.',
      },
    ],
  },
  '4.3': {
    pros: [
      'Linear O(T·ψ log ψ) time complexity with tiny memory footprint, ideal for real-time streaming monitoring',
      'Fully unsupervised and distance-free, resisting scale distortion and multimodal normal clusters',
    ],
    cons: [
      'Axis-aligned splits can occasionally create ghost-cluster artifacts (remedied by oblique cuts in Extended Isolation Forest)',
      'In very high dimensions, many irrelevant noisy axes dilute informative split probabilities',
    ],
    useCases: [
      'Real-time credit card fraud and anomalous transaction alerts',
      'Industrial equipment and sensor fault detection',
      'Cybersecurity network intrusion traffic identification',
    ],
    symbolMeanings: [
      'Split depth required to isolate sample x from root to leaf inside a single random Isolation Tree (iTree)',
      'Average isolation path length of sample x across all iTrees in the forest',
      'Theoretical average search path length in an n-sample binary search tree (normalization baseline)',
      'Anomaly score ∈ (0, 1]: values near 1 indicate very short paths (strong anomaly), while values below 0.5 indicate normal points',
    ],
    derivationSteps: [
      {
        title: 'Building Completely Random Isolation Trees (iTrees)',
        note: 'Requires no labels, distances, or density estimates—only blazingly fast random interval partitions!',
      },
      {
        title: 'Averaging Path Length E(h(x)) Across the Forest',
        note: 'Averaging many random trees eliminates single-tree variance: anomalies are consistently isolated near the root.',
      },
      {
        title: 'Mapping to the Standardized Anomaly Score s(x, n)',
        note: 'Maps cleanly into (0, 1], allowing simple operational alert thresholds (e.g., s > 0.62).',
      },
    ],
    crossLinkNote: 'For deep nonlinear compression and reconstruction-error anomaly detection, pair this unit with "6.5 Autoencoder & Variational Autoencoder (AE / VAE)".',
  },
  '5.1': {
    pros: [
      'Universal function approximation effortlessly solves XOR, concentric circles, and intricate nonlinear boundaries',
      'Serves as the core building block of all deep architectures and every Transformer FFN sublayer',
    ],
    cons: [
      'Fully connected parameter counts scale quadratically with input width and lack spatial or sequential inductive biases (motivating CNNs and Transformers)',
    ],
    useCases: [
      'Deep classification and regression on tabular features',
      'Position-wise Feed-Forward Network (FFN) inside every Transformer block',
    ],
    symbolMeanings: [
      'Activation output vector of layer l (with h⁽⁰⁾ equal to the raw input feature vector x)',
      'Learnable weight matrix and bias vector of layer l (edge thickness and color denote magnitude and sign)',
      'Element-wise nonlinear activation function (e.g., Tanh, ReLU) enabling the network to warp feature space',
      'Output-layer predicted probability or value trained via backpropagation to minimize loss',
    ],
    derivationSteps: [
      {
        title: 'Single Hidden-Layer Representation Transform',
        note: 'Each hidden neuron acts as a learned feature detector, jointly constructing a new higher-level representation space.',
      },
      {
        title: 'Why Nonlinear Activation Functions Are Essential',
        note: 'Without nonlinearity σ, stacking a hundred fully connected matrices collapses mathematically into a single linear layer that still fails on XOR.',
      },
      {
        title: 'Universal Approximation Theorem',
        note: 'With sufficient hidden width and a nonlinear activation, a single hidden layer can approximate any continuous function on a compact domain.',
      },
    ],
  },
  '5.2': {
    pros: [
      'ReLU/GELU compute rapidly and prevent vanishing gradients across deep networks',
      'Leaky ReLU and GELU mitigate dead-neuron zero gradients on the negative half-axis',
    ],
    cons: [
      'Sigmoid and Tanh saturate in deep hidden layers, so modern networks reserve them primarily for output probabilities or gating controls (e.g., LSTM/GRU)',
    ],
    useCases: [
      'CNNs (ReLU / SiLU)',
      'Transformers and Large Language Models (GELU / SwiGLU)',
      'Recurrent gating and probability outputs (Sigmoid / Softmax)',
    ],
    symbolMeanings: [
      'Linear weighted pre-activation input to a neuron',
      'First derivative of the activation function, controlling what fraction of the gradient survives backpropagation to the previous layer',
      'Standard normal cumulative distribution function (CDF), making GELU smoothly differentiable near the origin',
      'Compounded gradient scaling factor across L layers during backpropagation',
    ],
    derivationSteps: [
      {
        title: 'Sigmoid Saturation and the 0.25 Gradient Ceiling',
        note: 'Even at the ideal point z = 0, each layer shrinks gradients by at least 75%; for |z| > 4, derivatives drop nearly to 0.',
      },
      {
        title: 'ReLU Breaks the Deep Vanishing-Gradient Barrier',
        note: 'Constant slope 1 on the positive axis preserves gradients across depth; Dead ReLU neurons stuck in the negative region can be eased with Leaky ReLU.',
      },
      {
        title: 'Modern Transformer Standard: GELU / SwiGLU',
        note: 'Retains smooth negative-side curvature instead of a sharp kink, becoming standard in GPT, BERT, and frontier LLMs.',
      },
    ],
  },
  '5.3': {
    pros: [
      'Reverse-mode automatic differentiation computes gradients for all parameters in a single backward pass at the same complexity order as the forward pass',
      'Forms the core differentiation engine behind PyTorch, JAX, and TensorFlow',
    ],
    cons: [
      'Requires caching intermediate forward activations in memory, so ultra-deep models rely on Gradient Checkpointing to stay within VRAM budgets',
    ],
    useCases: [
      'Core training engine for all modern neural networks, CNNs, Transformers, and LLMs',
    ],
    symbolMeanings: [
      'Forward-pass predicted output and true ground-truth target label',
      'Squared error loss whose derivative with respect to ŷ simplifies cleanly to (ŷ - y)',
      'Upstream gradient flowing backward from later nodes in the graph',
      'Local derivative of a single operation node, multiplied by the upstream gradient to pass downstream',
    ],
    derivationSteps: [
      {
        title: 'Forward Pass Caches Intermediate Values',
        note: 'Each node stores its forward output in memory (the primary driver of LLM training VRAM usage) for use during derivative computation.',
      },
      {
        title: 'Backward Pass Applies the Chain Rule Node by Node',
        note: 'A classic rule of thumb for multiplication nodes (×): swap inputs and multiply by the incoming upstream gradient.',
      },
      {
        title: 'Propagating Through Activations to Early Weights',
        note: 'Updating all weights simultaneously in the negative gradient direction immediately reduces the loss L.',
      },
    ],
  },
  '5.4': {
    pros: [
      'Stabilizes activation distributions, enables higher learning rates, and unlocks hundred-layer deep networks',
      'LayerNorm/RMSNorm combined with Residual connections form the indispensable dual backbone of modern Transformers',
    ],
    cons: [
      'BatchNorm statistics degrade at tiny batch sizes and require tracking running averages because training and inference behaviors differ',
    ],
    useCases: [
      'Vision backbones such as ResNet and ConvNeXt',
      'Pre-Norm Residual Blocks in GPT, Llama, and Gemini',
    ],
    symbolMeanings: [
      'Statistical mean and variance (computed across the batch for BN, or across features of a single sample for LN)',
      'Learnable scale and shift parameters preserving the network’s capacity to restore original distributions',
      'Dropout zeroing probability; surviving activations are divided by (1 - p) to keep expected values unchanged',
      'Identity matrix term contributed by the residual shortcut during backpropagation, ensuring lossless gradient flow to shallow layers',
    ],
    derivationSteps: [
      {
        title: 'Normalization Axis: BatchNorm vs LayerNorm',
        note: 'BatchNorm normalizes each channel across the mini-batch; LayerNorm normalizes each sample (or token) independently, staying identical across inference and variable-length sequences.',
      },
      {
        title: 'Inverted Dropout Prevents Feature Co-Adaptation',
        note: 'Randomly masking neurons during training and rescaling survivors forces the network to learn redundant, robust representations.',
      },
      {
        title: 'Residual Shortcuts Unlock Unimpeded Deep Gradient Flow',
        note: 'Expanding the product yields an additive constant term of 1, letting error signals flow unimpeded even when deep weight Jacobians are small.',
      },
    ],
  },
  '6.1': {
    pros: [
      'Weight sharing dramatically shrinks parameter counts while enforcing spatial locality and translation equivariance',
      'Heavily optimized on hardware, delivering stellar performance in computer vision and real-time edge inference',
    ],
    cons: [
      'A single layer’s receptive field is limited by kernel size; capturing global long-range dependencies requires deep stacking or ViT attention',
    ],
    useCases: [
      'Image classification, object detection (YOLO), and semantic segmentation',
      'Medical CT/MRI lesion analysis and autonomous driving visual perception',
    ],
    symbolMeanings: [
      'Input image or previous feature map (an interactive drawable 5×5 pixel grid in this lab)',
      'Shared-weight 3×3 convolution kernel (e.g., vertical edge detector [1, 0, -1]) and bias term b',
      'Sliding stride and zero-padding controlling the output feature map dimension O',
      'Linear cross-correlation plus bias followed by ReLU, filtering out negative responses to highlight positive features',
    ],
    derivationSteps: [
      {
        title: 'Local Receptive Field via Discrete Cross-Correlation',
        note: 'Deep learning libraries implement unflipped discrete cross-correlation; each window performs 9 multiply-adds plus ReLU while preserving 2D pixel adjacency.',
      },
      {
        title: 'Weight Sharing Delivers Translation Equivariance',
        note: 'The entire image shares just 9 filter weights rather than hundreds or thousands of dense weights, sharply curbing overfitting.',
      },
      {
        title: 'Output Dimension Formula (5×5 Input, 3×3 Kernel, Stride = 1)',
        note: 'Stacking convolution and pooling layers progressively widens the receptive field—from edges to eyes, wheels, and full objects.',
      },
    ],
  },
  '6.2': {
    pros: [
      'Natively handles variable-length sequences without parameter count growing with sequence length',
      'Online streaming inference needs only O(1) fixed memory state (hidden state hₜ)',
    ],
    cons: [
      'Long-range dependencies suffer from vanishing gradients, and sequential time steps cannot be fully parallelized during training',
    ],
    useCases: [
      'Short-horizon sensor signal modeling',
      'Essential conceptual bridge to sequence modeling and modern State Space Models (Mamba/SSM)',
    ],
    symbolMeanings: [
      'Input signal at time step t (word embedding, price tick, audio frame, etc.)',
      'Hidden memory state at step t compressing historical context from t = 1 through t',
      'Recurrent and input weight matrices shared identically across all time steps',
      'Long-range Jacobian product in Backpropagation Through Time (BPTT), prone to vanishing or exploding',
    ],
    derivationSteps: [
      {
        title: 'Unrolling in Time and Weight Sharing',
        note: 'Unrolling reveals a deep network whose layers all share one identical weight set, enabling arbitrary sequence lengths.',
      },
      {
        title: 'Exponential Decay and Explosion in BPTT',
        note: 'When |Wₕₕ| < 1, gradients decay exponentially (forgetting distant context); when |Wₕₕ| > 1, gradients explode to NaN, requiring gradient clipping.',
      },
      {
        title: 'Motivation for Gated Recurrent Architectures (LSTM / GRU)',
        note: 'Directly inspired Units 6.3 (LSTM) and 6.4 (GRU), which safeguard long-term memory with learnable gates.',
      },
    ],
  },
  '6.3': {
    pros: [
      'Additive cell-state highway dramatically alleviates long-range vanishing gradients',
      'Intuitive, powerful gating design that dominated NLP, speech, and time-series modeling for nearly a decade',
    ],
    cons: [
      'Four weight matrices per step create high parameter overhead, and sequential recurrence still prevents full-sequence parallel training like Transformers',
    ],
    useCases: [
      'Multivariate financial and industrial time-series forecasting',
      'Speech recognition, sensor anomaly monitoring, and control sequences',
    ],
    symbolMeanings: [
      'Long-term cell state conveyor belt running across time, updated via linear addition',
      'Forget gate ∈ [0, 1]: near 1 preserves old memory almost intact; near 0 flushes it clean',
      'Input gate (write ratio) and tanh-generated candidate new memory content',
      'Output gate and the exposed short-term hidden state hₜ',
    ],
    derivationSteps: [
      {
        title: 'Step 1: Forget Gate Filters the Old Cell State',
        note: 'At fₜ = 0.96, 96% of long-term memory flows forward untouched; upon a topic shift, fₜ can drop to 0.1 to reset memory.',
      },
      {
        title: 'Step 2: Input Gate Writes Candidate Information',
        note: 'The additive update (+) is crucial: during backprop ∂Cₜ/∂Cₜ₋₁ ≈ fₜ, letting gradients travel dozens of steps without vanishing whenever the forget gate stays open!',
      },
      {
        title: 'Step 3: Output Gate Selects the Current Hidden State',
        note: 'Squashes long-term memory into (-1, 1) and filters out only the slice needed for the current step.',
      },
    ],
  },
  '6.4': {
    pros: [
      'Eliminates one state vector and one gate compared to LSTM, running faster with less overfitting on smaller datasets',
      'Complementary weights (1 - z) and z keep memory retention and overwriting numerically well-behaved',
    ],
    cons: [
      'Slightly less expressive than separate Cell/Hidden LSTMs on very long, intricate sequences',
      'Still constrained by sequential recurrence across time steps',
    ],
    useCases: [
      'Real-time voice activity detection on edge devices',
      'Lightweight sensor and financial sequence forecasting',
    ],
    symbolMeanings: [
      'Update gate ∈ [0, 1] acting simultaneously as a complementary forget-and-write lever',
      'Reset gate ∈ [0, 1] controlling how much past state to ignore when proposing a new candidate',
      'Candidate hidden state combining the reset-filtered past state with current input xₜ',
      'Previous and updated unified hidden state vector',
    ],
    derivationSteps: [
      {
        title: 'Reset Gate Controls Context Reset for Current Input',
        note: 'As rₜ → 0, the candidate relies solely on the current input xₜ, effectively resetting short-term context.',
      },
      {
        title: 'Update Gate Performs Convex Interpolation',
        note: 'At zₜ = 0, old memory is copied verbatim (unit gradient flow); at zₜ = 1, the state is completely overwritten.',
      },
      {
        title: 'Efficiency Tradeoff Compared with LSTM',
        note: 'On small-to-medium time-series datasets, GRUs often converge faster while matching LSTM accuracy.',
      },
    ],
  },
  '6.5': {
    pros: [
      'Powerful nonlinear dimensionality reduction that doubles as an effective unsupervised anomaly detector',
      'VAEs serve as the essential visual compression engine inside modern Latent Diffusion models (Stable Diffusion / Sora)',
    ],
    cons: [
      'Under pure pixel-wise MSE loss, images generated directly by a VAE often appear soft or slightly blurry',
    ],
    useCases: [
      'Industrial AOI defect detection via reconstruction error',
      'Visual encoder-decoder backbone for Latent Diffusion models',
      'Molecular drug representation and anomalous audio compression',
    ],
    symbolMeanings: [
      'Original 5×5 input pattern and decoder-reconstructed output pattern',
      '2D latent representation coordinates inside the compressed bottleneck layer',
      'Reconstruction Mean Squared Error: low for in-distribution patterns, spiking sharply for anomalies',
      'VAE reparameterization trick enabling backpropagation through stochastic latent sampling',
    ],
    derivationSteps: [
      {
        title: 'Encoder Compresses Input into a Low-Dimensional Bottleneck',
        note: 'A narrow bottleneck forces the network to discard noise and preserve only core geometric factors.',
      },
      {
        title: 'Decoder Reconstruction and Anomaly Detection (Linked to Layer 4)',
        note: 'A model trained exclusively on normal items cannot faithfully reconstruct unseen defects, turning MSE into a crisp unsupervised anomaly score.',
      },
      {
        title: 'KL Regularization Shapes a Smooth Generative Latent Space',
        note: 'Prevents latent codes from fragmenting into isolated islands, ensuring smooth interpolation between any two points in 2D space.',
      },
    ],
    crossLinkNote: 'This unit also serves as the deep nonlinear counterpart to Layer 4 "Compress & Detect"—try clicking "Inject Anomaly Noise" to watch the MSE spike!',
  },
  '6.6': {
    pros: [
      'Produces crisp, high-sharpness samples in a single forward pass (far faster than multi-step diffusion)',
      'Requires no explicit parametric assumption for the data probability density',
    ],
    cons: [
      'Simultaneous two-network minimax training is prone to oscillation, divergence, or Mode Collapse onto a few repetitive outputs',
    ],
    useCases: [
      'High-resolution face synthesis (StyleGAN) and image super-resolution',
      'Image-to-image style transfer (CycleGAN / Pix2Pix)',
    ],
    symbolMeanings: [
      'Random latent noise vector fed into the generator (e.g., Gaussian or uniform noise)',
      'Generator network mapping simple noise into a realistic fake sample distribution p_G',
      'Discriminator probability ∈ (0, 1) that an input sample comes from real data',
      'Nash equilibrium: when p_G perfectly matches the real distribution, the optimal discriminator can only guess 50/50',
    ],
    derivationSteps: [
      {
        title: 'Hold G Fixed, Train Discriminator D to Maximize Separation',
        note: 'Pushes real-region scores toward 1.0 and fake-region scores toward 0.0, creating an informative probability slope.',
      },
      {
        title: 'Hold D Fixed, Update Generator G Along D’s Gradient to Fool It',
        note: 'The slope of discriminator D serves as a learned teacher, telling G which direction to shift its mean and spread.',
      },
      {
        title: 'Equivalence to Minimizing Jensen-Shannon Divergence',
        note: 'When both distributions coincide completely, JS divergence hits 0 and D(x) flattens everywhere to 0.5 at equilibrium.',
      },
    ],
  },
  '6.7': {
    pros: [
      'Simple, stable training objective with sample fidelity and diversity surpassing classical GANs',
      'Pairs with Classifier-Free Guidance for precise text-prompt-conditioned generation',
    ],
    cons: [
      'Standard DDPM sampling requires dozens to hundreds of iterative steps (modern systems compress this to 4–20 steps via DDIM, Flow Matching, and distillation)',
    ],
    useCases: [
      'Flagship text-to-image and text-to-video models (Imagen, Stable Diffusion, Flux, Sora)',
      '3D protein structure generation (AlphaFold 3, RFdiffusion)',
    ],
    symbolMeanings: [
      'Diffusion time step: t = 0 is clean data structure, while t = T degrades completely into standard Gaussian noise',
      'Cumulative signal retention rate decreasing toward 0 with t, governing the signal-to-noise ratio (SNR)',
      'Injected standard normal random noise',
      'Noise predicted by the neural network (U-Net / DiT) at step t, equivalent up to scaling to the negative score field -∇ log p(xₜ)',
    ],
    derivationSteps: [
      {
        title: 'Closed-Form One-Step Forward Noising',
        note: 'Training never needs to run T sequential noising steps: sampling any t synthesizes xₜ directly in closed form.',
      },
      {
        title: 'Simple, Stable Noise-Prediction MSE Objective',
        note: 'Replaces unstable adversarial dynamics with plain MSE regression, allowing effortless scaling to billions of parameters.',
      },
      {
        title: 'Reverse Denoising Along the Score Field Back to the Data Manifold',
        note: 'Starting from pure white noise at t = T, iterative denoising sculpts diverse, realistic samples from the target distribution!',
      },
    ],
  },
  '7.1': {
    pros: [
      'Completely eliminates out-of-vocabulary (OOV) failures while dramatically shortening token sequences',
      'Shared subword stems let models naturally generalize across morphological variants (e.g., learn / learning / learner)',
    ],
    cons: [
      'Compression ratios across languages depend heavily on training corpus proportions',
      'Can split numbers or spellings at unintuitive boundaries, hindering character-level arithmetic tasks',
    ],
    useCases: [
      'Text encoding and decoding across GPT, Claude, Gemini, and Llama large language models',
    ],
    symbolMeanings: [
      'Total co-occurrence frequency of adjacent subword pair (a, b) in the training corpus',
      'Highest-frequency adjacent pair in the current iteration, merged into a new subword and added to the vocabulary',
      'Subword vocabulary after merge round t (typically 32K–256K tokens in modern LLMs)',
      'Sequence compression ratio: more merge rounds encode the same sentence in fewer tokens, speeding up inference',
    ],
    derivationSteps: [
      {
        title: 'Initialize as Minimal Character (or UTF-8 Byte) Sequences',
        note: 'Byte-Level BPE starts from just 256 base bytes, guaranteeing zero [UNK] tokens across every language and emoji worldwide.',
      },
      {
        title: 'Greedily Count and Merge the Most Frequent Adjacent Pair',
        note: 'Common stems and frequent whole words fuse quickly, while rare words stay composable from subword pieces.',
      },
      {
        title: 'Replay Merge Rules Sequentially at Inference',
        note: 'The resulting integer IDs pass directly into the embedding lookup table in Unit 7.2 to retrieve continuous high-dimensional vectors.',
      },
    ],
  },
  '7.2': {
    pros: [
      'Contextual embeddings resolve polysemy and capture grammatical word-order roles',
      'Pooled sentence embeddings dramatically improve RAG and semantic search precision',
    ],
    cons: [
      'Requires a full Transformer forward pass, costing more compute than an O(1) static dictionary lookup',
    ],
    useCases: [
      'Modern semantic search engines',
      'RAG document chunk vectorization and vector database retrieval',
      'Cross-lingual text similarity matching',
    ],
    symbolMeanings: [
      'Static learned lookup vector—identical for a given word regardless of surrounding sentence context',
      'Contextual vector enriched by Transformer positional encoding and self-attention',
      'Sentence embedding produced by mean pooling across all token vectors for storage in a vector database',
      'Cosine similarity between two sentence vectors—remains 1.000 under word-order swaps in static mode',
    ],
    derivationSteps: [
      {
        title: 'Commutativity Flaw of Static Bag-of-Words Averaging',
        note: 'Because vector addition is commutative, Static + Mean Pooling erases the difference between subject and object word order.',
      },
      {
        title: 'Breaking Commutativity with Positional Encoding and Self-Attention',
        note: 'Positional encodings mark token order, while Attention dynamically shifts ambiguous words like "apple" based on nearby cues such as "eat" vs "buy".',
      },
      {
        title: 'Producing Truly Semantics-Aware Sentence Vectors for Retrieval',
        note: 'This explains why modern embedding models (e.g., Gemini Embedding, E5, BGE) superseded classic Word2Vec.',
      },
    ],
  },
}
