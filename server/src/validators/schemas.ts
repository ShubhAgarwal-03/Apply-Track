import { z } from "zod";
import { COMPANY_SCALES, SOURCE_TYPES, STATUSES } from "../models/constants";

const isRealDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format YYYY-MM-DD")
  .refine(isRealDate, "Not a valid calendar date");

const salary = z.number().min(0, "Salary cannot be negative").nullable().optional();

const fields = {
  companyName: z.string().trim().min(1, "Company name is required"),
  roleTitle: z.string().trim().min(1, "Role is required"),
  location: z.string().nullable().optional(),
  companyScale: z.enum(COMPANY_SCALES).optional(),
  cgpaCutoff: z.number().min(0).max(10, "CGPA cutoff must be between 0 and 10").nullable().optional(),
  deadline: dateString.nullable().optional(),
  appliedOn: dateString.nullable().optional(),
  status: z.enum(STATUSES).optional(),
  salaryMin: salary,
  salaryMax: salary,
  salaryCurrency: z.string().optional(),
  salaryFrequency: z.string().nullable().optional(),
  jdSummary: z.string().nullable().optional(),
  jdOriginalText: z.string().nullable().optional(),
};

const salaryRange = (data: { salaryMin?: number | null; salaryMax?: number | null }) =>
  data.salaryMin == null || data.salaryMax == null || data.salaryMin <= data.salaryMax;
const salaryRangeError = { message: "Minimum salary cannot exceed maximum", path: ["salaryMin"] };

export const createApplicationSchema = z
  .object({ ...fields, sourceType: z.enum(SOURCE_TYPES).optional() })
  .refine(salaryRange, salaryRangeError);

export const updateApplicationSchema = z
  .object({
    ...fields,
    needsReview: z.boolean(),
    needsReviewReasons: z.array(z.string()),
  })
  .partial()
  .refine(salaryRange, salaryRangeError);

export const listQuerySchema = z.object({
  status: z.enum(STATUSES).optional(),
  companyScale: z.enum(COMPANY_SCALES).optional(),
  needsReview: z.enum(["true", "false"]).optional(),
  search: z.string().optional(),
  sortBy: z.enum(["deadline", "createdAt", "companyName"]).default("deadline"),
  sortDir: z.enum(["asc", "desc"]).default("asc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const profileSchema = z.object({
  name: z.string().optional(),
  graduationBatch: z.string().optional(),
  branch: z.string().optional(),
  degree: z.string().optional(),
  cgpa: z.number().min(0).max(10, "CGPA must be between 0 and 10").nullable().optional(),
  citizenship: z.string().optional(),
});

export const loginSchema = z.object({
  password: z.string().min(1, "Password required"),
});
