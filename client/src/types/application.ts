export type Status =
  | "not_applied"
  | "ready_to_apply"
  | "drafting"
  | "applied"
  | "interviewing"
  | "offer"
  | "rejected"
  | "expired";

export type CompanyScale = "tier_1" | "tier_2" | "tier_3" | "tier_4" | "unknown";

export type SourceType = "text" | "pdf" | "image" | "manual";

export interface Application {
  id: string;
  companyName: string;
  roleTitle: string;
  location: string | null;
  companyScale: CompanyScale | null;
  cgpaCutoff: number | null;
  deadline: string | null;
  appliedOn: string | null;
  status: Status;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  salaryFrequency: string | null;
  jdSummary: string | null;
  jdOriginalText: string | null;
  sourceType: SourceType;
  needsReview: boolean;
  needsReviewReasons: string[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  name: string;
  graduationBatch: string;
  branch: string;
  degree: string;
  cgpa: number | null;
  citizenship: string;
}

export interface ApplicationFilters {
  status?: Status;
  companyScale?: CompanyScale;
  needsReview?: boolean;
  search?: string;
  sortBy?: "deadline" | "createdAt" | "companyName";
  sortDir?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}
