import { Profile } from "../models/Profile";

interface JobFields {
  companyName?: string | null;
  roleTitle?: string | null;
  deadline?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  companyScale?: string | null;
  cgpaCutoff?: number | null;
}

export async function checkEligibility(job: JobFields) {
  const reasons: string[] = [];

  if (!job.companyName) reasons.push("Company name could not be determined");
  if (!job.roleTitle) reasons.push("Role / title could not be determined confidently");
  if (!job.deadline) reasons.push("Application deadline could not be found");
  if (job.salaryMin == null && job.salaryMax == null) reasons.push("Salary information is missing");
  if (!job.companyScale || job.companyScale === "unknown") reasons.push("Company scale / tier is unclear");

  const profile = await Profile.findOne();
  if (profile?.cgpa != null && job.cgpaCutoff != null && job.cgpaCutoff > profile.cgpa) {
    reasons.push(`CGPA cutoff (${job.cgpaCutoff}) is above your CGPA (${profile.cgpa})`);
  }

  return { needsReview: reasons.length > 0, needsReviewReasons: reasons };
}
