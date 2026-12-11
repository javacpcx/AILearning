import type { LocalizedUnitDetail } from '../types'

export const EN_UNITS_C: Record<string, LocalizedUnitDetail> = {
  '7.3': {
    pros: [
      'RoPE combines the implementation simplicity of absolute positions with relative-position translation invariance',
      'Natively compatible with KV Cache and supports strong long-context extrapolation',
    ],
    cons: [
      'Far beyond the training length, high-frequency dimensions can suffer phase aliasing, requiring base-frequency scaling fine-tuning',
    ],
    useCases: [
      'Standard positional encoding in mainstream modern LLMs (Llama, Gemma, Qwen, DeepSeek, Mistral)',
    ],
    symbolMeanings: [
      'Absolute position indices of tokens within the sequence (0, 1, 2, ...)',
      '2D orthogonal rotation matrix rotating by angle mθ (the core operator of RoPE)',
      'Relative distance between two tokens, governing the cosine decay of their rotated inner product',
      'Per-dimension-pair angular frequency: low dimensions rotate rapidly to track local syntax, while high dimensions rotate slowly to capture long-range structure',
    ],
    derivationSteps: [
      {
        title: 'Orthogonal Additivity of 2D Rotation Matrices',
        note: 'A neat trigonometric identity cancels absolute positions m and n inside the dot product, leaving purely the relative offset (n - m)!',
      },
      {
        title: 'Applied Directly to Q and K Without Modifying Input Addition',
        note: 'Preserves vector norms while maintaining crisp relative-distance awareness across every attention layer.',
      },
      {
        title: 'Multi-Frequency Band Encoding (Analogous to a Binary Clock)',
        note: 'Adjusting the frequency base (e.g., YaRN or NTK scaling) smoothly extends context windows from 4K to 128K–1M tokens!',
      },
    ],
  },
  '7.4': {
    pros: [
      'Connects any two tokens in O(1) path length, eliminating RNN long-range forgetting while enabling massive GPU parallelism',
      'Attention weight matrices offer clear visual interpretability',
    ],
    cons: [
      'Standard full attention scales quadratically O(N²) in compute and memory with sequence length N (mitigated in practice by FlashAttention and GQA)',
    ],
    useCases: [
      'Core engine of all modern LLMs (GPT, Claude, Gemini), Vision Transformers (ViT), and multimodal cross-attention',
    ],
    symbolMeanings: [
      'Query, Key, and Value matrices linearly projected from the layer input',
      'Dimension scaling denominator preventing large high-dimensional dot products from pushing Softmax into saturation with vanishing gradients',
      'Causal mask matrix: Decoders fill future positions with -∞ to prevent peeking ahead during generation',
      'Number of parallel attention heads (Multi-Head), allowing a single layer to attend to multiple linguistic relationships simultaneously',
    ],
    derivationSteps: [
      {
        title: 'Computing and Scaling Pairwise Relevance Scores',
        note: 'When components of q and k have unit variance, their dot product has variance dₖ; dividing by √dₖ restores exact unit variance.',
      },
      {
        title: 'Applying Optional Causal Mask and Softmax Normalization',
        note: 'Enabling the Causal Mask zeroes out the upper-right triangle, creating the lower-triangular autoregressive attention pattern.',
      },
      {
        title: 'Weighted Aggregation of Value Vectors',
        note: 'Thicker attention arcs contribute more semantic content—for instance, the pronoun "it" draws heavily from the Value features of "kitten"!',
      },
    ],
  },
  '7.5': {
    pros: [
      'Highly regular matrix multiplications map ideally onto GPUs/TPUs, unlocking remarkable Scaling Laws',
      'Unified multimodal backbone spanning text, images, audio, and code',
    ],
    cons: [
      'Large-scale pre-training and long-context inference demand substantial memory bandwidth and compute',
    ],
    useCases: [
      'Encoder-only models (BERT semantic search and retrieval)',
      'Decoder-only generative LLMs (GPT, Gemini, Claude, Llama)',
      'Multimodal foundation models',
    ],
    symbolMeanings: [
      'Residual shortcut (Add) carrying raw semantics and deep gradients across hundreds of layers without attenuation',
      'Normalization computed independently along each token’s feature axis (modern LLMs widely adopt faster RMSNorm)',
      'Position-wise Feed-Forward Network shared across tokens—typically expanding 4× then projecting back—acting as neural knowledge memory',
      'Total number of stacked Transformer blocks (e.g., 32 to 128 layers)',
    ],
    derivationSteps: [
      {
        title: 'Stage 1: Token Embeddings Plus Positional Encoding',
        note: 'Like the three colored token vectors ("You / learn / fast"), all sequence positions enter the pipeline simultaneously.',
      },
      {
        title: 'Stage 2: Multi-Head Attention Context Mixing + Add & LayerNorm',
        note: 'Encoders attend bidirectionally (BERT), whereas Decoders apply a causal mask to attend strictly to past tokens (GPT / Gemini).',
      },
      {
        title: 'Stage 3: Shared Position-Wise FFN Transform + Add & LayerNorm',
        note: 'Each token passes independently through the same two-layer MLP, preserving tensor shape so dozens or hundreds of blocks stack seamlessly!',
      },
    ],
  },
  '7.6': {
    pros: [
      'Switches instantaneously between rigorous code/math precision and creative writing with zero retraining',
      'Top-P (nucleus) sampling balances fluency and diversity adaptively',
    ],
    cons: [
      'Unidirectional autoregressive generation cannot backtrack directly if an early token veers off track (modern reasoning models mitigate this via Chain-of-Thought self-reflection)',
    ],
    useCases: [
      'Inference sampling configuration across all LLM APIs (T = 0–0.2 for code generation; T = 0.8–1.0, Top-P = 0.9 for brainstorming)',
    ],
    symbolMeanings: [
      'Raw unnormalized output score (logit) assigned by the language model head to candidate word wᵢ',
      'Temperature parameter: T → 0 approaches deterministic greedy decoding; T > 1 flattens probabilities for richer randomness',
      'Hard cutoff retaining only the top K highest-probability candidates before renormalizing',
      'Nucleus threshold dynamically keeping the smallest set of top tokens whose cumulative probability reaches p (e.g., 0.9), adapting to contextual certainty',
    ],
    derivationSteps: [
      {
        title: 'Temperature Scaling Reshapes Softmax Sharpness',
        note: 'At T = 0.1, the top candidate captures nearly 99.9% probability mass, effectively matching greedy decoding.',
      },
      {
        title: 'Truncating Long-Tail Noise with Top-K and Top-P',
        note: 'Top-P shines by keeping only 1–2 tokens when the answer is certain (e.g., "1+1="), while widening automatically to a dozen choices during storytelling!',
      },
      {
        title: 'Token-by-Token Autoregressive Loop',
        note: 'Each sampled token is appended to the prompt for the next forward step until the end-of-sequence token <EOS> is drawn.',
      },
    ],
  },
  '7.7': {
    pros: [
      'DPO eliminates the need for a separate Reward Model and fragile PPO rollout loop, yielding simpler and more stable training',
      'Sharply curbs hallucinations and unsafe outputs, shaping helpful assistants aligned with human values',
    ],
    cons: [
      'Relies heavily on high-quality preference annotations, and over-alignment (the Alignment Tax) can modestly narrow output diversity',
    ],
    useCases: [
      'Conversational alignment for ChatGPT, Claude, Gemini, and Llama-Instruct',
      'Training mathematical and coding reasoning models with verifiable rewards (RLVR / GRPO)',
    ],
    symbolMeanings: [
      'Preferred ("chosen / winner") and dispreferred ("rejected / loser") responses in pairwise human preference data',
      'Policy model being aligned and the frozen SFT reference model',
      'KL regularization coefficient controlling alignment strength and preventing drift into language collapse (reward hacking)',
      'Implicit reward margin: as the preferred response widens its lead, the Sigmoid approaches 1 and DPO loss approaches 0',
    ],
    derivationSteps: [
      {
        title: 'Three-Stage Modern LLM Training Pipeline',
        note: 'Over 90% of world knowledge comes from pre-training, while helpfulness, safety, and instruction following emerge from post-training alignment.',
      },
      {
        title: 'Closed-Form DPO Derivation: Making the Reward Implicit',
        note: 'Substituting into the Bradley-Terry preference model neatly cancels the intractable partition function Z(x)!',
      },
      {
        title: 'Gradients Automatically Focus on Misordered Hard Pairs',
        note: 'Whenever the model still scores a bad response above a good one, the factor σ(r_l - r_w) nears 1, delivering a strong corrective push!',
      },
    ],
  },
  '7.8': {
    pros: [
      'LoRA/QLoRA enable fine-tuning 10B+ parameter models on a single consumer GPU and hot-swapping multiple domain adapters',
      'MoE is the premier sparse architecture enabling frontier models to break through compute ceilings',
    ],
    cons: [
      'Although MoE slashes active FLOPs, all experts must still reside in memory and require load-balancing losses to prevent expert collapse',
    ],
    useCases: [
      'Domain-specific enterprise LoRA fine-tuning (legal, medical, code)',
      'Frontier sparse Mixture-of-Experts LLMs (Mixtral, DeepSeek, Gemini)',
    ],
    symbolMeanings: [
      'Frozen massive pre-trained weight matrix (d² parameters)',
      'LoRA low-rank bottleneck dimension (typically 4–32), slashing trainable parameters from d² down to 2dr',
      'MoE gating router network that scores each token and selects the Top-k active experts',
      'The i-th expert FFN network specializing in distinct patterns such as code, math, science, or prose',
    ],
    derivationSteps: [
      {
        title: 'Computing LoRA Parameter Compression Ratio',
        note: 'After training, adapters merge directly into W\' = W₀ + BA, incurring literally zero extra inference latency!',
      },
      {
        title: 'Zero Initialization Guarantees a Smooth Starting Point',
        note: 'At step 0, model output is 100% identical to the base model, preserving pre-trained representations.',
      },
      {
        title: 'MoE Sparse Activation Decouples Parameter Count from FLOPs',
        note: 'Delivers trillion-parameter knowledge breadth while maintaining the snappy token latency of a much smaller dense model!',
      },
    ],
  },
  '7.9': {
    pros: [
      'RAG drastically reduces hallucinations while supporting real-time private data and verifiable citations',
      'KV Cache and ReAct Agents establish the production engineering standard for fast, autonomous AI systems',
    ],
    cons: [
      'RAG depends critically on chunking strategy and retrieval recall; long-context KV Caches consume heavy VRAM; Agents demand strict permission sandboxing',
    ],
    useCases: [
      'Enterprise internal knowledge-base Q&A systems',
      'High-concurrency, low-latency LLM serving (vLLM / PagedAttention)',
      'Autonomous software engineering and data-analysis AI Agents',
    ],
    symbolMeanings: [
      'Contextual embedding vectors produced for the user query and knowledge-base document chunks',
      'Memory-resident historical Key/Value cache reused directly when generating token t without recomputation',
      'Reasoning + Acting loop alternating chain-of-thought deliberation, external tool invocation, and observation parsing',
    ],
    derivationSteps: [
      {
        title: 'End-to-End Retrieval-Augmented Generation Pipeline',
        note: 'Updating the vector database lets the AI reflect today’s newest internal documents instantly without costly retraining.',
      },
      {
        title: 'KV Cache Eliminates Redundant Matrix Multiplications in Decoding',
        note: 'Each decoding step computes only the single new query row qₜ against cached keys K₁:ₜ, accelerating token generation dramatically.',
      },
      {
        title: 'Autonomous Tool-Use Loop (ReAct State Machine)',
        note: 'Transforms a language model from a pure chatbot into a digital agent capable of querying databases, running code, and debugging itself.',
      },
    ],
  },
  '8.1': {
    pros: [
      'Establishes the rigorous dynamic programming and optimality foundation for all reinforcement learning algorithms',
      'Value Iteration guarantees convergence to the globally optimal policy when the environment model is known',
    ],
    cons: [
      'Requires complete knowledge of transition probabilities P(s\'|s,a) and rewards—rarely available in real-world settings, motivating model-free SARSA and Q-Learning',
    ],
    useCases: [
      'Robotic grid path planning',
      'Supply-chain inventory control and scheduling via dynamic programming',
    ],
    symbolMeanings: [
      'Environment state space (grid cells) and agent action space (up, down, left, right)',
      'Transition probability: stochastic slip noise can carry action a into different next states s\'',
      'Immediate reward function (e.g., step cost -0.2, goal +10, trap -10)',
      'Discount factor ∈ [0, 1): values closer to 1 foster farsighted planning focused on cumulative future returns',
    ],
    derivationSteps: [
      {
        title: 'Markov Property: The Memoryless Assumption',
        note: 'The future depends solely on the current state and action rather than the entire history, making sequential decision-making mathematically tractable.',
      },
      {
        title: 'Synchronous Bellman Backup via Value Iteration',
        note: 'By the Banach fixed-point contraction theorem, for any 0 ≤ γ < 1, repeated backups converge to the unique global optimum V* from any initialization!',
      },
      {
        title: 'Extracting the Optimal Deterministic Policy π* from V*',
        note: 'Increasing slip noise p_slip visibly steers cells near the -10 trap away onto safer detours!',
      },
    ],
  },
  '8.2': {
    pros: [
      'Internalizes exploration risk during training, achieving superior online safety and cumulative training return',
      'Bootstraps online after every single step without waiting for an episode to finish',
    ],
    cons: [
      'While exploration rate ε remains above 0, the learned policy stays conservative rather than following the theoretical shortest path',
      'Must learn strictly from fresh transitions generated by the current policy, preventing direct reuse of historical replay buffers',
    ],
    useCases: [
      'Robotic control where physical safety costs during training matter',
      'Online learning for industrial production lines and real-time resource scheduling',
    ],
    symbolMeanings: [
      'The namesake quintuple using the next action a\' actually selected by the current exploration policy',
      'Temporal-difference learning rate ∈ (0, 1] governing how quickly new experience overrides old estimates',
      'ε-greedy exploration probability: explores randomly with probability ε and selects the highest-Q action with probability 1 - ε',
      'Temporal-Difference (TD) error: difference between newly experienced return target and prior prediction',
    ],
    derivationSteps: [
      {
        title: 'Model-Free Trial and Error Replaces Known Transitions',
        note: 'Unlike MDP dynamic programming, SARSA starts completely unaware of the cliff and learns caution firsthand from -100 falls!',
      },
      {
        title: 'On-Policy Update Using the Actual Next Action a\'',
        note: 'Right next to the cliff, occasional ε-greedy missteps plunge off the edge, pulling down Q-values of adjacent cells.',
      },
      {
        title: 'Internalizing Exploration Risk → Favoring the Safe Upper Corridor',
        note: 'Compare directly with Unit 8.3 (Q-Learning) to see their contrasting personalities on the exact same cliff maze.',
      },
    ],
  },
  '8.3': {
    pros: [
      'Model-free and provably convergent to the globally optimal action-value function Q*',
      'Off-policy learning supports experience replay and offline historical datasets (Offline RL)',
    ],
    cons: [
      'Tabular Q-tables grow exponentially with state dimensionality',
      'The max operator induces positive maximization bias in noisy environments (mitigated by Double DQN)',
    ],
    useCases: [
      'Discrete control and game-playing policy search',
      'Theoretical cornerstone of Deep Q-Networks (DQN) and Rainbow',
    ],
    symbolMeanings: [
      'Target estimate taking the highest Q-value over all next-state actions while ignoring exploration slip risk',
      'ε-greedy behavior policy actually used to explore the environment and gather transitions',
      'Optimal greedy target policy π* being approximated directly toward the Bellman optimum',
    ],
    derivationSteps: [
      {
        title: 'Decoupling Behavior Policy from Target Policy (Off-Policy)',
        note: 'This crucial separation lets historical transitions be stored and retrained repeatedly in an Experience Replay Buffer—directly enabling DQN!',
      },
      {
        title: 'Classic Cliff Walking Contrast',
        note: 'Toggle "Overlay SARSA Safe Path" in the simulator to watch the two trajectories and return curves diverge immediately!',
      },
      {
        title: 'Convergence Guarantees vs the Tabular Bottleneck',
        note: 'When states scale from 28 grid cells to millions of video-game pixels, 2D tables fail and deep neural networks must approximate Q(s, a).',
      },
    ],
  },
  '8.4': {
    pros: [
      'DQN ushered in deep reinforcement learning, while PPO blends simplicity, high stability, and cross-domain versatility',
      'PPO and GRPO directly bridge reinforcement learning with modern LLM post-training reasoning alignment',
    ],
    cons: [
      'Deep RL remains sample-inefficient and highly sensitive to reward misspecification (Reward Hacking)',
    ],
    useCases: [
      'Atari, strategy games, and esports AI',
      'Humanoid robot locomotion and motor control',
      'LLM RLHF and long-chain reasoning model training (PPO / GRPO)',
    ],
    symbolMeanings: [
      'Experience Replay Buffer: random minibatch sampling breaks strong temporal correlation across consecutive frames',
      'Online main Q-network updated every step and frozen Target Network synced every C steps',
      'PPO new-to-old policy probability ratio, clipped safely if it strays too far from 1',
      'Advantage function measuring how much better an action is than average (positive reinforces, negative suppresses)',
    ],
    derivationSteps: [
      {
        title: 'DQN’s Two Stabilizers: Experience Replay + Target Network',
        note: 'Using the same network for both target and prediction makes targets oscillate wildly; freezing θ⁻ stabilizes learning into steady supervised regression!',
      },
      {
        title: 'From Value Functions to Policy Gradients (Policy Gradient → PPO)',
        note: 'Directly parameterizing action/token probability distributions adapts naturally to high-dimensional continuous control and LLM generation.',
      },
      {
        title: 'PPO Clipped Surrogate Objective Connects to LLM Alignment',
        note: 'Zeroing gradients once policy shifts exceed ±20% stops noisy batches from collapsing the model—directly inspiring GRPO for modern reasoning RL!',
      },
    ],
  },
  '9.1': {
    pros: [
      'Breaks single-modality silos with remarkably strong zero-shot generalization',
      'ViT exhibits stronger scaling laws than classical CNNs as dataset size grows',
    ],
    cons: [
      'Pure ViT lacks CNN translation-locality inductive bias and overfits more readily when trained from scratch on small datasets',
      'High-resolution images generate numerous visual tokens, driving up attention compute',
    ],
    useCases: [
      'Native multimodal AI assistants (reading charts, coding UIs, parsing PDFs)',
      'Text-to-image / image-to-image retrieval engines and conditioning encoders for generative art',
    ],
    symbolMeanings: [
      'The k-th image patch sliced from the input image and linearly projected into a visual token matching text dimension',
      'Cosine similarity between the i-th image vector and j-th text vector in the shared embedding space',
      'Learnable temperature scaling parameter controlling the sharpness of the contrastive similarity diagonal',
      'Symmetric image-text contrastive loss maximizing diagonal true pairs while suppressing off-diagonal negative pairs',
    ],
    derivationSteps: [
      {
        title: 'ViT Patchification Dissolves the Architectural Wall Between Vision and Text',
        note: 'Once an image becomes a sequence of tokens, it concatenates directly with text tokens inside one unified Transformer!',
      },
      {
        title: 'CLIP Symmetric Contrastive Matrix Pulls True Pairs Together and Pushes Negatives Apart',
        note: 'Self-supervised training on 400M web image-text pairs unlocks Zero-Shot Image Classification even for unseen class labels!',
      },
      {
        title: 'Native Multimodal Models (VLMs: Gemini / GPT-4o)',
        note: 'Using visual encoders or native tokenization lets a single model interpret document screenshots, handwritten math, and live video simultaneously.',
      },
    ],
  },
  '9.2': {
    pros: [
      'Delivers leapfrog breakthroughs in competition mathematics, algorithmic coding, and scientific reasoning',
      'GRPO slashes RL memory footprint and implementation complexity while resisting reward hacking in objective domains',
    ],
    cons: [
      'Extended thinking chains increase inference latency and token billing costs',
      'Open-ended domains like creative writing lack automatic verifiers and still require human preference alignment',
    ],
    useCases: [
      'Complex software debugging and systems architecture design',
      'Olympiad math and scientific reasoning models (DeepSeek-R1, o-series, Gemini Thinking)',
    ],
    symbolMeanings: [
      'Group size of candidate reasoning trajectories (rollouts) sampled concurrently for the same prompt',
      'Verifiable rule-based reward (RLVR): e.g., +1 for exact math answer match or passing unit tests',
      'Group-normalized relative advantage (estimates the baseline without training a separate massive Value / Critic network!)',
      'Test-Time Compute: problem-solving accuracy rises log-linearly as thinking-token budgets expand',
    ],
    derivationSteps: [
      {
        title: 'Verifiable Rewards (RLVR) Eliminate Reward Hacking',
        note: 'Replaces brittle subjective reward models with compilers and mathematical verifiers providing 100% objective scores.',
      },
      {
        title: 'GRPO Group Relative Normalization Cuts Training Memory by ~50%',
        note: 'PPO requires a second model-sized Critic network to estimate V(s); GRPO cleverly replaces the Critic with the group mean!',
      },
      {
        title: 'Emergent Self-Reflection ("Aha Moment") and Test-Time Scaling Laws',
        note: 'At scale under GRPO, models spontaneously learn to double-check errors, backtrack, and decompose hard subproblems.',
      },
    ],
  },
  '9.3': {
    pros: [
      'Natively handles arbitrary graph topologies (molecules, transaction networks, knowledge graphs) with permutation equivariance',
      'Combining edge features with Graph Attention (GAT) pinpoints anomalous subgraphs and pivotal bridge nodes',
    ],
    cons: [
      'Stacking too many layers induces Over-smoothing and exponential Neighbor Explosion',
    ],
    useCases: [
      'Drug-discovery molecular property prediction and protein structure modeling',
      'Anti-money-laundering and financial fraud transaction-graph detection',
      'E-commerce user-item bipartite graph recommendation (PinSage)',
    ],
    symbolMeanings: [
      'Set of neighboring nodes directly connected to node v by an edge',
      'Feature representation vector of node v after l rounds of message passing',
      'Edge aggregation weights: GCN normalizes statically by self-looped degree d̃ᵥ = deg(v) + 1, while GAT assigns dynamic attention weights to neighbors',
      'Over-smoothing: stacking too many hops causes all node representations to converge toward a uniform average, losing discriminability',
    ],
    derivationSteps: [
      {
        title: 'Step 1 (Message): Neighbors Transform and Broadcast Features',
        note: 'All nodes share the same weight matrix W, generalizing cleanly to unseen graphs of any size or topology!',
      },
      {
        title: 'Step 2 (Aggregate & Update): Permutation-Invariant Aggregation',
        note: 'Permuting neighbor order leaves outputs unchanged (permutation equivariance), while GAT concentrates weight on key neighbors.',
      },
      {
        title: 'Guarding Against Deep Over-Smoothing',
        note: 'In practice, 2–4 GNN layers with residual connections capture vital local structure without blurring node identities together.',
      },
    ],
  },
  '9.4': {
    pros: [
      'Flow Matching achieves top-tier visual fidelity in very few sampling steps (powering Flux, SD3, and Sora)',
      'Mamba eliminates O(N²) attention and huge KV Cache bottlenecks, boosting throughput dramatically on ultra-long sequences',
    ],
    cons: [
      'Pure SSMs still trail full attention slightly on exact verbatim needle-in-a-haystack copying, prompting hybrid architectures in practice',
    ],
    useCases: [
      'Next-generation fast text-to-image and video models (Flux, Stable Diffusion 3)',
      'Ultra-long genomic sequences, raw audio waveforms, and million-token hybrid LLMs',
    ],
    symbolMeanings: [
      'Straight-line ODE transport path in Flow Matching interpolating from noise point x₀ to real target sample x₁',
      'Velocity vector field learned by the neural network, ideally pointing constantly along the straight displacement (x₁ - x₀)',
      'Input-dependent selection step size in Mamba: enlarges Δₜ to memorize salient tokens and shrinks Δₜ to skip filler',
      'Mamba maintains a fixed-size hidden state hₜ during inference instead of growing a KV Cache with sequence length',
    ],
    derivationSteps: [
      {
        title: 'Rectified Flow Straight-Line Interpolation Simplifies Sampling',
        note: 'Near-zero trajectory curvature lets coarse Euler integration reach the target distribution accurately in just 4–8 steps!',
      },
      {
        title: 'Mamba Selective SSM Breaks Linear Time-Invariance (LTI) Limits',
        note: 'Promoting fixed matrices to token-dependent selection gates unites RNN O(1) inference state with parallel-scan training.',
      },
      {
        title: 'Hybrid Architectures Lead Ultra-Long-Context Modeling',
        note: 'Hybrid designs such as Jamba and Nemotron-H combine crisp retrieval accuracy with ultra-low memory footprint over massive contexts.',
      },
    ],
  },
  '9.5': {
    pros: [
      'INT4 quantization enables capable open-weights LLMs to run smoothly on local laptops and single-GPU servers',
      'Speculative decoding provides mathematically lossless 2–3× token-generation speedups with zero quality degradation',
    ],
    cons: [
      'Ultra-low bitwidths (≤ 2-bit) or unhandled activation outliers can sharply degrade reasoning quality',
      'Speculative decoding speedup hinges on the acceptance rate between draft and target models in the target domain',
    ],
    useCases: [
      'Local offline LLM deployment (Ollama, llama.cpp GGUF, MLX)',
      'Cost compression and low-latency acceleration for high-concurrency commercial LLM APIs',
    ],
    symbolMeanings: [
      'Quantization bitwidth (FP16 → INT8 → INT4); symmetric quantization spans [-q_max, q_max] (used in the simulator), while asymmetric two’s complement spans [-2^(b-1), 2^(b-1)-1]',
      'Scale factor uniformly mapping continuous weights [-max|w|, +max|w|] onto integer grid levels',
      'Next-token probability distributions produced by the fast small draft model and the accurate large target model',
      'Quantization error metrics: tiny at INT4, whereas overly coarse INT2 bins cause incoherent outputs',
    ],
    derivationSteps: [
      {
        title: 'Symmetric Linear Quantization and VRAM Savings',
        note: 'Modern AWQ and GPTQ methods protect a tiny fraction of salient outlier weights, letting 4-bit models nearly rival 16-bit accuracy.',
      },
      {
        title: 'Knowledge Distillation Transfers Soft-Label Dark Knowledge',
        note: 'A compact student model learns not just the hard correct label, but the teacher’s nuanced probability ranking over all candidates.',
      },
      {
        title: 'Speculative Decoding Breaks the Memory-Bandwidth Wall',
        note: 'Because GPU compute vastly outpaces memory bandwidth, verifying several draft tokens at once adds negligible latency—doubling speed while keeping the exact target distribution!',
      },
    ],
  },
  '9.6': {
    pros: [
      'SHAP (especially TreeSHAP) explains XGBoost and Random Forests exactly in polynomial time, meeting financial and medical compliance mandates',
      'ROC-AUC is invariant to class imbalance and single-threshold bias, serving as a gold standard for model selection',
    ],
    cons: [
      'Under strong feature collinearity, SHAP may split attribution across correlated features and complicate interpretation',
      'When positives are extremely rare (<0.1%), ROC-AUC should be inspected alongside the Precision-Recall (PR) curve',
    ],
    useCases: [
      'Regulatory explanations for credit-application declines',
      'Validation and threshold calibration of clinical diagnostic models',
      'Pre-launch A/B evaluation for ad-click and anti-fraud classifiers',
    ],
    symbolMeanings: [
      'Baseline average model prediction across the full population (Base Value)',
      'SHAP attribution of feature i: positive (green) pushes approval probability higher; negative (red) pulls it lower',
      'True Positive Rate (Recall) and False Positive Rate (false-alarm rate)',
      'Area Under the ROC Curve ∈ [0.5, 1.0], equal probabilistically to the chance a randomly drawn positive sample outranks a negative sample',
    ],
    derivationSteps: [
      {
        title: 'Additive Local Accuracy of SHAP',
        note: 'The unique fair attribution solution satisfying all four axioms of cooperative game theory (efficiency, symmetry, dummy, additivity)!',
      },
      {
        title: 'Sweeping Decision Threshold τ Traces the Complete ROC Curve',
        note: 'On 1% fraud or cancer-screening datasets, raw accuracy creates a deceptive 99% illusion—requiring ROC-AUC and PR-AUC instead!',
      },
      {
        title: 'Evaluating Ranking Separation Directly via AUC',
        note: 'Threshold-independent AUC is the industry benchmark for comparing overall classifier ranking power (e.g., Logistic Regression vs XGBoost).',
      },
    ],
  },
}
