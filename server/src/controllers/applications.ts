import type { RequestHandler } from "express";
import { Application } from "../models/Application";
import { HttpError } from "../middleware/errors";
import { checkEligibility } from "../services/eligibility";
import {
  createApplicationSchema,
  listQuerySchema,
  updateApplicationSchema,
} from "../validators/schemas";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const listApplications: RequestHandler = async (req, res) => {
  const q = listQuerySchema.parse(req.query);

  const filter: Record<string, unknown> = {};
  if (q.status) filter.status = q.status;
  if (q.companyScale) filter.companyScale = q.companyScale;
  if (q.needsReview) filter.needsReview = q.needsReview === "true";
  if (q.search) {
    const pattern = new RegExp(escapeRegex(q.search), "i");
    filter.$or = [{ companyName: pattern }, { roleTitle: pattern }];
  }

  const [rows, total] = await Promise.all([
    Application.find(filter)
      .sort({ [q.sortBy]: q.sortDir === "desc" ? -1 : 1, _id: 1 })
      .skip((q.page - 1) * q.pageSize)
      .limit(q.pageSize),
    Application.countDocuments(filter),
  ]);

  res.json({ data: rows, pagination: { page: q.page, pageSize: q.pageSize, total } });
};

export const getApplication: RequestHandler = async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw new HttpError(404, "Application not found");
  res.json({ data: application });
};

export const createApplication: RequestHandler = async (req, res) => {
  const input = createApplicationSchema.parse(req.body);
  const eligibility = await checkEligibility(input);
  const application = await Application.create({ status: "ready_to_apply", ...input, ...eligibility });
  res.status(201).json({ data: application });
};

export const updateApplication: RequestHandler = async (req, res) => {
  const input = updateApplicationSchema.parse(req.body);
  const application = await Application.findById(req.params.id);
  if (!application) throw new HttpError(404, "Application not found");

  application.set(input);
  // A partial update may carry only one side of the range, so check the merged result.
  const { salaryMin, salaryMax } = application;
  if (salaryMin != null && salaryMax != null && salaryMin > salaryMax) {
    throw new HttpError(400, "Minimum salary cannot exceed maximum");
  }

  await application.save();
  res.json({ data: application });
};

export const deleteApplication: RequestHandler = async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) throw new HttpError(404, "Application not found");
  res.json({ data: application });
};
