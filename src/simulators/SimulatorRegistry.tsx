import { type ComponentType, lazy, Suspense } from 'react'

type LazySimulator = ReturnType<typeof lazy<ComponentType>>

const SIMULATOR_MAP: Record<string, LazySimulator> = {
  // Layer 0: Math & Optimization
  '0.1': lazy(() => import('./VectorSpaceLab').then((m) => ({ default: m.VectorSpaceLab }))),
  '0.2': lazy(() => import('./InfoTheoryLab').then((m) => ({ default: m.InfoTheoryLab }))),
  '0.3': lazy(() => import('./GradientDescentLab').then((m) => ({ default: m.GradientDescentLab }))),
  // Layer 1: Classic Supervised ML
  '1.1': lazy(() => import('./LinearRegressionLab').then((m) => ({ default: m.LinearRegressionLab }))),
  '1.2': lazy(() => import('./LogisticRegressionLab').then((m) => ({ default: m.LogisticRegressionLab }))),
  '1.3': lazy(() => import('./PerceptronLab').then((m) => ({ default: m.PerceptronLab }))),
  '1.4': lazy(() => import('./NaiveBayesLab').then((m) => ({ default: m.NaiveBayesLab }))),
  '1.5': lazy(() => import('./KnnLab').then((m) => ({ default: m.KnnLab }))),
  '1.6': lazy(() => import('./SvmLab').then((m) => ({ default: m.SvmLab }))),
  // Layer 2: Trees & Ensembles
  '2.1': lazy(() => import('./DecisionTreeLab').then((m) => ({ default: m.DecisionTreeLab }))),
  '2.2': lazy(() => import('./RandomForestLab').then((m) => ({ default: m.RandomForestLab }))),
  '2.3': lazy(() => import('./AdaBoostLab').then((m) => ({ default: m.AdaBoostLab }))),
  '2.4': lazy(() => import('./GradientBoostingLab').then((m) => ({ default: m.GradientBoostingLab }))),
  '2.5': lazy(() => import('./XgboostLab').then((m) => ({ default: m.XgboostLab }))),
  // Layer 3: Clustering
  '3.1': lazy(() => import('./KMeansLab').then((m) => ({ default: m.KMeansLab }))),
  '3.2': lazy(() => import('./HierarchicalLab').then((m) => ({ default: m.HierarchicalLab }))),
  '3.3': lazy(() => import('./DbscanLab').then((m) => ({ default: m.DbscanLab }))),
  '3.4': lazy(() => import('./GmmLab').then((m) => ({ default: m.GmmLab }))),
  // Layer 4: Compress & Detect
  '4.1': lazy(() => import('./PcaLab').then((m) => ({ default: m.PcaLab }))),
  '4.2': lazy(() => import('./TsneLab').then((m) => ({ default: m.TsneLab }))),
  '4.3': lazy(() => import('./IsolationForestLab').then((m) => ({ default: m.IsolationForestLab }))),
  // Layer 5: Neural Network Fundamentals
  '5.1': lazy(() => import('./MlpLab').then((m) => ({ default: m.MlpLab }))),
  '5.2': lazy(() => import('./ActivationLab').then((m) => ({ default: m.ActivationLab }))),
  '5.3': lazy(() => import('./BackpropLab').then((m) => ({ default: m.BackpropLab }))),
  '5.4': lazy(() => import('./NormResidualLab').then((m) => ({ default: m.NormResidualLab }))),
  // Layer 6: Deep Learning & Generative Architectures
  '6.1': lazy(() => import('./CnnLab').then((m) => ({ default: m.CnnLab }))),
  '6.2': lazy(() => import('./RnnLab').then((m) => ({ default: m.RnnLab }))),
  '6.3': lazy(() => import('./LstmLab').then((m) => ({ default: m.LstmLab }))),
  '6.4': lazy(() => import('./GruLab').then((m) => ({ default: m.GruLab }))),
  '6.5': lazy(() => import('./AutoencoderLab').then((m) => ({ default: m.AutoencoderLab }))),
  '6.6': lazy(() => import('./GanLab').then((m) => ({ default: m.GanLab }))),
  '6.7': lazy(() => import('./DiffusionLab').then((m) => ({ default: m.DiffusionLab }))),
  // Layer 7: Embeddings, Transformer & Modern LLM
  '7.1': lazy(() => import('./BpeTokenLab').then((m) => ({ default: m.BpeTokenLab }))),
  '7.2': lazy(() => import('./EmbeddingsLab').then((m) => ({ default: m.EmbeddingsLab }))),
  '7.3': lazy(() => import('./PositionalEncodingLab').then((m) => ({ default: m.PositionalEncodingLab }))),
  '7.4': lazy(() => import('./AttentionLab').then((m) => ({ default: m.AttentionLab }))),
  '7.5': lazy(() => import('./TransformerLab').then((m) => ({ default: m.TransformerLab }))),
  '7.6': lazy(() => import('./DecodingLab').then((m) => ({ default: m.DecodingLab }))),
  '7.7': lazy(() => import('./AlignmentLab').then((m) => ({ default: m.AlignmentLab }))),
  '7.8': lazy(() => import('./LoraMoeLab').then((m) => ({ default: m.LoraMoeLab }))),
  '7.9': lazy(() => import('./RagAgentLab').then((m) => ({ default: m.RagAgentLab }))),
  // Layer 8: Reinforcement Learning
  '8.1': lazy(() => import('./MdpBellmanLab').then((m) => ({ default: m.MdpBellmanLab }))),
  '8.2': lazy(() => import('./SarsaLab').then((m) => ({ default: m.SarsaLab }))),
  '8.3': lazy(() => import('./QLearningLab').then((m) => ({ default: m.QLearningLab }))),
  '8.4': lazy(() => import('./DqnPpoLab').then((m) => ({ default: m.DqnPpoLab }))),
  // Layer 9: Frontier Mainstream & Production AI
  '9.1': lazy(() => import('./MultimodalClipLab').then((m) => ({ default: m.MultimodalClipLab }))),
  '9.2': lazy(() => import('./ReasoningGrpoLab').then((m) => ({ default: m.ReasoningGrpoLab }))),
  '9.3': lazy(() => import('./GnnLab').then((m) => ({ default: m.GnnLab }))),
  '9.4': lazy(() => import('./FlowMambaLab').then((m) => ({ default: m.FlowMambaLab }))),
  '9.5': lazy(() => import('./CompressionLab').then((m) => ({ default: m.CompressionLab }))),
  '9.6': lazy(() => import('./XaiEvalLab').then((m) => ({ default: m.XaiEvalLab }))),
}

interface SimulatorRegistryProps {
  unitId: string
}

export function SimulatorRegistry({ unitId }: SimulatorRegistryProps) {
  const ActiveComponent = SIMULATOR_MAP[unitId]
  if (!ActiveComponent) return null

  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-xs text-[var(--text-secondary)]">
          載入互動向量模擬器中…
        </div>
      }
    >
      <ActiveComponent />
    </Suspense>
  )
}
