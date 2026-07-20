"use client";

import { useState } from "react";
import { RecommendationBadge } from "./RecommendationBadge";
import { CoverageBar } from "./CoverageBar";
import type { Candidate } from "@/lib/types";

export function CandidateResultCard({ candidate }: { candidate: Candidate }) {
  const [open, setOpen] = useState(false);
  const result = candidate.screeningResult;

  if (candidate.status === "FAILED") {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
        <div className="flex items-center justify-between">
          <span className="font-medium text-rose-900">{candidate.candidateRef}</span>
          <span className="text-xs text-rose-700">Screening failed</span>
        </div>
      </div>
    );
  }

  if (candidate.status === "PENDING" || !result) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-700">{candidate.candidateRef}</span>
          <span className="text-xs text-gray-500">Screening…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 p-4 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="font-medium text-gray-900">{candidate.candidateRef}</span>
          <RecommendationBadge recommendation={result.recommendation} />
          {result.flags.length > 0 && (
            <span className="text-xs text-amber-700">{result.flags.join(", ")}</span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-gray-500">
            Confidence {Math.round(result.confidence * 100)}%
          </span>
          <span className="text-gray-400">{open ? "−" : "+"}</span>
        </div>
      </button>
      {open && (
        <div className="space-y-4 border-t border-gray-100 p-4">
          <div className="grid grid-cols-2 gap-4">
            <CoverageBar label="Must-have coverage" value={result.mustHaveCoverage} />
            <CoverageBar label="Nice-to-have coverage" value={result.niceToHaveCoverage} />
          </div>
          <ul className="space-y-2">
            {result.reasons.map((reason, i) => (
              <li key={i} className="rounded-md bg-gray-50 p-3 text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      reason.signal === "positive" ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                  />
                  <span className="font-medium text-gray-800">{reason.label}</span>
                </div>
                <p className="mt-1 text-gray-600">&ldquo;{reason.evidence}&rdquo;</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
