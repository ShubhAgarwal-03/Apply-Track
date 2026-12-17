import { timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { SESSION_COOKIE } from "../middleware/auth";
import { HttpError } from "../middleware/errors";
import { loginSchema } from "../validators/schemas";

const SESSION_DAYS = 30;

function safeCompare(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export const login: RequestHandler = (req, res) => {
  const { password } = loginSchema.parse(req.body ?? {});
  if (!safeCompare(password, env.appPassword)) throw new HttpError(401, "Incorrect password");

  const token = jwt.sign({ authenticated: true }, env.sessionSecret, { expiresIn: `${SESSION_DAYS}d` });
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
  res.json({ success: true });
};

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie(SESSION_COOKIE);
  res.json({ success: true });
};
