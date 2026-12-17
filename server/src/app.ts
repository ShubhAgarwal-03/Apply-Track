import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import express from "express";
import { errorHandler } from "./middleware/errors";
import { api } from "./routes";

export const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/api", api);

// In production, Express also serves the built React app.
const clientDist = fileURLToPath(new URL("../../client/dist", import.meta.url));
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("/{*path}", (_req, res) => res.sendFile("index.html", { root: clientDist }));
}

app.use(errorHandler);
