"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CandidateResultCard } from "@/components/CandidateResultCard";
import { DeleteJobButton } from "@/components/DeleteJobButton";
import type { Job } from "@/lib/types";

interface CandidateRow {
  candidateRef: string;
  resumeText: string;
}

function emptyRow(index: number): CandidateRow {
  return { candidateRef: `Candidate ${index + 1}`, resumeText: "" };
}

export default function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<CandidateRow[]>([emptyRow(0)]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadJob = useCallback(async () => {
    const res = await fetch(`/api/jobs/${jobId}`);
    if (res.ok) {
      setJob(await res.json());
    }
    setLoading(false);
  }, [jobId]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const candidates = rows
      .map((r) => ({ candidateRef: r.candidateRef.trim(), resumeText: r.resumeText.trim() }))
      .filter((r) => r.candidateRef && r.resumeText);

    if (candidates.length === 0) {
      setError("Add at least one candidate with a resume before running screening.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const res = await fetch(`/api/jobs/${jobId}/candidates`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ candidates }),
    });

    if (!res.ok) {
      setError("Screening failed to run. Please try again.");
      setSubmitting(false);
      return;
    }

    setRows([emptyRow(0)]);
    await loadJob();
    setSubmitting(false);
  }

  if (loading) {
    return <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10 text-sm text-gray-500">Loading…</main>;
  }

  if (!job) {
    return <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10 text-sm text-gray-500">Job not found.</main>;
  }

  const mustHaves = job.requirements.filter((r) => r.type === "MUST_HAVE");
  const niceToHaves = job.requirements.filter((r) => r.type === "NICE_TO_HAVE");

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm text-indigo-600 hover:text-indigo-700">
          &larr; All jobs
        </Link>
        <DeleteJobButton jobId={job.id} jobTitle={job.title} redirectTo="/" />
      </div>

      <h1 className="mt-2 mb-1 text-2xl font-semibold text-gray-900">{job.title}</h1>
      <p className="mb-6 whitespace-pre-wrap text-sm text-gray-600">{job.description}</p>

      <div className="mb-8 grid grid-cols-2 gap-6">
        <div>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Must-have
          </h2>
          <ul className="space-y-1 text-sm text-gray-700">
            {mustHaves.map((r) => (
              <li key={r.id}>• {r.text}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Nice-to-have
          </h2>
          <ul className="space-y-1 text-sm text-gray-700">
            {niceToHaves.length === 0 ? (
              <li className="text-gray-400">None</li>
            ) : (
              niceToHaves.map((r) => <li key={r.id}>• {r.text}</li>)
            )}
          </ul>
        </div>
      </div>

      <section className="mb-10 rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-gray-900">Add candidates</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {rows.map((row, i) => (
            <div key={i} className="space-y-1 rounded-md border border-gray-100 p-3">
              <div className="flex items-center justify-between">
                <input
                  value={row.candidateRef}
                  onChange={(e) => {
                    const next = [...rows];
                    next[i] = { ...next[i], candidateRef: e.target.value };
                    setRows(next);
                  }}
                  className="w-48 rounded-md border border-gray-300 px-2 py-1 text-sm font-medium"
                />
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setRows(rows.filter((_, idx) => idx !== i))}
                    className="text-xs text-gray-500 hover:text-rose-600"
                  >
                    Remove
                  </button>
                )}
              </div>
              <textarea
                placeholder="Paste resume text here"
                rows={6}
                value={row.resumeText}
                onChange={(e) => {
                  const next = [...rows];
                  next[i] = { ...next[i], resumeText: e.target.value };
                  setRows(next);
                }}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={() => setRows([...rows, emptyRow(rows.length)])}
            className="text-sm text-indigo-600 hover:text-indigo-700"
          >
            + Add another candidate
          </button>

          {error && <p className="text-sm text-rose-600">{error}</p>}

          <div>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? "Screening…" : "Run screening"}
            </button>
          </div>
        </form>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-gray-900">Results</h2>
        {job.candidates.length === 0 ? (
          <p className="text-sm text-gray-500">No candidates screened yet.</p>
        ) : (
          <div className="space-y-3">
            {job.candidates.map((c) => (
              <CandidateResultCard key={c.id} candidate={c} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
