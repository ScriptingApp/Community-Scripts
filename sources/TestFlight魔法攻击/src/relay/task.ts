export type Task = "pair" | "import" | "launch" | "erase"
export type PairState = "idle" | "waiting" | "complete" | "stopping" | "stopped" | "failed" | "invalid"

export const isPairTask = (task: Task | null): boolean => task === "pair" || task === "import"
export const isImportVisible = (hasPairing: boolean, task: Task | null): boolean => !hasPairing && !isPairTask(task)
