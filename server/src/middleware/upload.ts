import multer from "multer";
import { HttpError } from "./errors";

const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/webp"];

// Files stay in memory: they are forwarded to Gemini and never stored.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new HttpError(415, "Unsupported file type. Upload a PDF, PNG, JPG or WebP."));
  },
});
