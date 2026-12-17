import type { RequestHandler } from "express";
import { Application } from "../models/Application";

export const getDashboard: RequestHandler = async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekFromNow = new Date(today);
  weekFromNow.setDate(weekFromNow.getDate() + 7);

  const todayStr = today.toISOString().slice(0, 10);
  const weekStr = weekFromNow.toISOString().slice(0, 10);

  const [total, notApplied, deadlinesThisWeek, needsReview, expired, priorityDeadlines, recentActivity] =
    await Promise.all([
      Application.countDocuments(),
      Application.countDocuments({ status: "not_applied" }),
      Application.countDocuments({ deadline: { $gte: todayStr, $lte: weekStr } }),
      Application.countDocuments({ needsReview: true }),
      Application.countDocuments({ status: "expired" }),
      Application.find({ deadline: { $gte: todayStr }, status: { $nin: ["rejected", "expired"] } })
        .sort({ deadline: 1 })
        .limit(5),
      Application.find().sort({ updatedAt: -1 }).limit(5),
    ]);

  res.json({
    stats: { total, notApplied, deadlinesThisWeek, needsReview, expired },
    priorityDeadlines,
    recentActivity,
  });
};
