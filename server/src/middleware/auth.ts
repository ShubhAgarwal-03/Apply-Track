import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export const SESSION_COOKIE = "session";

export const requireAuth: RequestHandler = (req, res, next) => {
  try {
    jwt.verify(req.cookies?.[SESSION_COOKIE] ?? "", env.sessionSecret);
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
};
