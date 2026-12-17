import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AlertTriangle, FileText } from "lucide-react";
import { ExtractedFieldsForm } from "@/components/ai-input/extractedFieldsForm";
import type { Application } from "@/types/application";

type Draft = Partial<Application>;

const EMPTY_DRAFT: Draft = { sourceType: "manual", status: "ready_to_apply" };

const toNumber = (value: unknown) => (value === "" || value == null ? null : Number(value));

function flaggedFields(reasons: string[]) {
  const text = reasons.join(" ").toLowerCase();
  const keys: string[] = [];
  if (text.includes("role")) keys.push("roleTitle");
  if (text.includes("deadline")) keys.push("deadline");
  if (text.includes("salary")) keys.push("salary");
  if (text.includes("scale")) keys.push("companyScale");
  return keys;
}

export default function Review() {
  const navigate = useNavigate();
  const location = useLocation();

  // A draft comes from AI extraction. With no draft, this is the manual entry form.
  const [app, setApp] = useState<Draft>(location.state?.draft ?? EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateField<K extends keyof Application>(key: K, value: Application[K]) {
    setApp((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: app.companyName ?? "",
          roleTitle: app.roleTitle ?? "",
          location: app.location || null,
          deadline: app.deadline || null,
          cgpaCutoff: toNumber(app.cgpaCutoff),
          salaryMin: toNumber(app.salaryMin),
          salaryMax: toNumber(app.salaryMax),
          salaryCurrency: app.salaryCurrency || undefined,
          salaryFrequency: app.salaryFrequency || null,
          companyScale: app.companyScale || "unknown",
          status: app.status || "ready_to_apply",
          jdSummary: app.jdSummary || null,
          jdOriginalText: app.jdOriginalText || null,
          sourceType: app.sourceType || "manual",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not save the application");
      navigate("/tracker");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the application");
      setSaving(false);
    }
  }

  const isManual = app.sourceType === "manual";
  const reasons = app.needsReviewReasons ?? [];

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-xl font-bold text-slate-900">
          {isManual ? "Add an application" : "Review extracted details"}
        </h1>
        <button
          onClick={() => navigate("/ai-input")}
          className="px-4 py-2 text-sm font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
        >
          Discard
        </button>
      </div>
      <p className="text-sm text-slate-400 mb-6">Nothing is saved until you confirm.</p>

      <div className={isManual ? "max-w-lg" : "grid grid-cols-1 md:grid-cols-2 gap-5"}>
        {!isManual && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <span className="text-sm font-semibold text-slate-800">Original source</span>
              <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium capitalize">
                {app.sourceType}
              </span>
            </div>
            <div className="p-4 max-h-[500px] overflow-y-auto">
              {app.jdOriginalText ? (
                <p className="text-sm text-slate-600 whitespace-pre-wrap">{app.jdOriginalText}</p>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-slate-300">
                  <FileText size={32} />
                  <p className="text-xs mt-2">No source preview available</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          {reasons.length > 0 && (
            <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
              <AlertTriangle size={15} className="text-amber-600 mt-0.5 shrink-0" />
              <ul className="text-xs text-amber-700 space-y-0.5">
                {reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </div>
          )}

          <ExtractedFieldsForm values={app} needsReviewFields={flaggedFields(reasons)} onChange={updateField} />

          {error && <p className="text-sm text-red-600 mt-4">{error}</p>}

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full mt-5 bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white font-medium rounded-lg py-2.5"
          >
            {saving ? "Saving..." : "Confirm & save"}
          </button>
        </div>
      </div>
    </div>
  );
}
