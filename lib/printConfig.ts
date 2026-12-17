/** Configurable print-quality thresholds (all values in PPI). */
export const printConfig = {
  /** Target PPI — ideal quality. */
  targetPpi: 300,
  /** Minimum acceptable PPI — below this the order is blocked. */
  minAcceptablePpi: 240,
  /** Below this PPI the photo is flagged as insufficient and blocks checkout. */
  rejectBelowPpi: 200,
} as const;

export type QualityStatus = "excellent" | "acceptable" | "insufficient" | "rejected";

export function getQualityStatus(ppi: number): QualityStatus {
  if (ppi >= printConfig.targetPpi)        return "excellent";
  if (ppi >= printConfig.minAcceptablePpi) return "acceptable";
  if (ppi >= printConfig.rejectBelowPpi)   return "insufficient";
  return "rejected";
}

export function isBlocking(status: QualityStatus): boolean {
  return status === "insufficient" || status === "rejected";
}
