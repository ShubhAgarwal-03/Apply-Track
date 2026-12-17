import type { RequestHandler } from "express";
import { HttpError } from "../middleware/errors";
import { checkEligibility } from "../services/eligibility";
import { extractJob, type JobSource } from "../services/gemini";

// Returns a draft for the user to review. Nothing is written to the database here;
// the client calls POST /api/applications once the user confirms.
export const parseJob: RequestHandler = async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";

  let source: JobSource;
  let sourceType: "text" | "pdf" | "image";
  if (req.file) {
    source = { kind: "file", mimeType: req.file.mimetype, data: req.file.buffer };
    sourceType = req.file.mimetype === "application/pdf" ? "pdf" : "image";
  } else if (text) {
    source = { kind: "text", text };
    sourceType = "text";
  } else {
    throw new HttpError(400, "Paste some text or choose a file");
  }

  const { originalText, ...parsed } = await extractJob(source);
  const eligibility = await checkEligibility(parsed);

  res.json({
    data: {
      ...parsed,
      sourceType,
      jdOriginalText: sourceType === "text" ? text : originalText,
      ...eligibility,
    },
  });
};
