export type PreparationStage = "idle" | "download" | "verify" | "sign" | "upload" | "mount" | "services" | "error"
export type PreparationProgress = { stage: PreparationStage; completed?: number; total?: number; item?: string; error?: string }
export type PreparationReport = (progress: PreparationProgress) => void
