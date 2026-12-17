import { Schema, model } from "mongoose";
import { COMPANY_SCALES, SOURCE_TYPES, STATUSES } from "./constants";

const applicationSchema = new Schema(
  {
    companyName: { type: String, required: true, trim: true },
    roleTitle: { type: String, required: true, trim: true },
    location: { type: String, default: null },

    companyScale: { type: String, enum: COMPANY_SCALES, default: "unknown" },
    cgpaCutoff: { type: Number, min: 0, max: 10, default: null },

    // Calendar dates are stored as "YYYY-MM-DD". A deadline has no time or
    // timezone, and this format still sorts and compares correctly.
    deadline: { type: String, default: null },
    appliedOn: { type: String, default: null },
    status: { type: String, enum: STATUSES, default: "not_applied" },

    salaryMin: { type: Number, min: 0, default: null },
    salaryMax: { type: Number, min: 0, default: null },
    salaryCurrency: { type: String, default: "USD" },
    salaryFrequency: { type: String, default: null },

    jdSummary: { type: String, default: null },
    jdOriginalText: { type: String, default: null },
    sourceType: { type: String, enum: SOURCE_TYPES, default: "manual" },

    needsReview: { type: Boolean, default: false },
    needsReviewReasons: { type: [String], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      // Expose Mongo's _id as "id", which is what the client uses.
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
  }
);

export const Application = model("Application", applicationSchema);
