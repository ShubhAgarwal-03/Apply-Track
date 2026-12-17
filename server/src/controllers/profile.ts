import type { RequestHandler } from "express";
import { Profile } from "../models/Profile";
import { profileSchema } from "../validators/schemas";

// Single-user app: there is exactly one profile document, created on first use.
export const getProfile: RequestHandler = async (_req, res) => {
  const profile = (await Profile.findOne()) ?? (await Profile.create({}));
  res.json({ data: profile });
};

export const updateProfile: RequestHandler = async (req, res) => {
  const input = profileSchema.parse(req.body);
  const profile = await Profile.findOneAndUpdate({}, input, {
    new: true,
    upsert: true,
    runValidators: true,
  });
  res.json({ data: profile });
};
