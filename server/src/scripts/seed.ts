import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { Application } from "../models/Application";

function inDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// Fictional companies, with deadlines relative to today so the dashboard always looks alive.
const samples = [
  ["Northwind Labs", "Software Developer Intern", "Bengaluru", "tier_3", 7.5, 2, "ready_to_apply"],
  ["Bluepeak Systems", "Backend Engineer Intern", "Remote", "tier_2", 8.0, 5, "drafting"],
  ["Cedar Analytics", "Data Analyst Intern", "Pune", "tier_3", 7.0, 11, "not_applied"],
  ["Orbit Cloud", "DevOps Intern", "Hyderabad", "tier_2", 7.5, 6, "applied"],
  ["Lumen AI", "ML Engineer Intern", "Remote", "tier_4", 8.5, 19, "ready_to_apply"],
  ["Harbor Fintech", "Full Stack Developer", "Mumbai", "tier_2", 8.0, 9, "interviewing"],
  ["Pinecrest Software", "Frontend Intern", "Gurugram", "tier_3", 6.5, -4, "offer"],
  ["Quartz Networks", "Site Reliability Intern", "Chennai", "tier_1", 9.0, -12, "rejected"],
  ["Maple Robotics", "Embedded Intern", "Noida", "tier_4", 7.0, -20, "expired"],
] as const;

await connectDB();

const existing = await Application.countDocuments();
if (existing > 0) {
  console.log(`Database already has ${existing} applications. Skipping seed.`);
} else {
  await Application.create(
    samples.map(([companyName, roleTitle, location, companyScale, cgpaCutoff, days, status]) => ({
      companyName, roleTitle, location, companyScale, cgpaCutoff, status,
      deadline: inDays(days),
      appliedOn: ["applied", "interviewing", "offer", "rejected"].includes(status) ? inDays(days - 7) : null,
      salaryMin: 25000,
      salaryMax: 40000,
      salaryCurrency: "INR",
      salaryFrequency: "monthly",
      jdSummary: `${companyName} is hiring for the role of ${roleTitle} in ${location}. This is sample data.`,
    }))
  );
  console.log(`Inserted ${samples.length} sample applications.`);
}

await mongoose.disconnect();
