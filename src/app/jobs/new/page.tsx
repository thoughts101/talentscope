"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { RequirementListInput } from "@/components/RequirementListInput";

export default function NewJobPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [mustHaves, setMustHaves] = useState<string[]>([""]);
  const [niceToHaves, setNiceToHaves] = useState<string[]>([""]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        mustHaves: mustHaves.map((v) => v.trim()).filter(Boolean),
        niceToHaves: niceToHaves.map((v) => v.trim()).filter(Boolean),
      }),
    });

    if (!res.ok) {
      setError("Could not create job. Make sure the title, description, and at least one must-have requirement are filled in.");
      setSubmitting(false);
      return;
    }

    const job = await res.json();
    router.push(`/jobs/${job.id}`);
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10">
      <h1 className="mb-6 text-xl font-semibold text-gray-900">New job</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
          <textarea
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <RequirementListInput
          label="Must-have requirements"
          values={mustHaves}
          onChange={setMustHaves}
        />
        <RequirementListInput
          label="Nice-to-have requirements"
          values={niceToHaves}
          onChange={setNiceToHaves}
        />
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? "Creating…" : "Create job"}
        </button>
      </form>
    </main>
  );
}
