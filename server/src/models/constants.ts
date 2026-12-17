export const STATUSES = [
  "not_applied", "ready_to_apply", "drafting", "applied",
  "interviewing", "offer", "rejected", "expired",
] as const;

export const COMPANY_SCALES = ["tier_1", "tier_2", "tier_3", "tier_4", "unknown"] as const;

export const SOURCE_TYPES = ["text", "pdf", "image", "manual"] as const;
