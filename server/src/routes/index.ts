import { Router } from "express";
import * as applications from "../controllers/applications";
import * as auth from "../controllers/auth";
import { getDashboard } from "../controllers/dashboard";
import { parseJob } from "../controllers/parse";
import * as profile from "../controllers/profile";
import { requireAuth } from "../middleware/auth";
import { HttpError } from "../middleware/errors";
import { upload } from "../middleware/upload";

export const api = Router();

api.get("/health", (_req, res) => res.json({ status: "ok" }));
api.post("/login", auth.login);
api.post("/logout", auth.logout);

// Everything below this line requires a valid session cookie.
api.use(requireAuth);

api.get("/applications", applications.listApplications);
api.post("/applications", applications.createApplication);
api.get("/applications/:id", applications.getApplication);
api.patch("/applications/:id", applications.updateApplication);
api.delete("/applications/:id", applications.deleteApplication);

api.get("/dashboard", getDashboard);
api.post("/parse", upload.single("file"), parseJob);
api.get("/profile", profile.getProfile);
api.put("/profile", profile.updateProfile);

api.use(() => {
  throw new HttpError(404, "Route not found");
});
