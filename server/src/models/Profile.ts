import { Schema, model } from "mongoose";

const profileSchema = new Schema(
  {
    name: { type: String, default: "" },
    graduationBatch: { type: String, default: "" },
    branch: { type: String, default: "" },
    degree: { type: String, default: "" },
    cgpa: { type: Number, min: 0, max: 10, default: null },
    citizenship: { type: String, default: "" },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

export const Profile = model("Profile", profileSchema);
