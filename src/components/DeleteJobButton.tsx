"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DeleteJobButton({
  jobId,
  jobTitle,
  redirectTo,
}: {
  jobId: string;
  jobTitle: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (
      !window.confirm(
        `Delete "${jobTitle}"? This also removes its candidates and screening results.`,
      )
    ) {
      return;
    }

    setDeleting(true);
    const res = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });

    if (!res.ok) {
      setDeleting(false);
      window.alert("Could not delete job. Please try again.");
      return;
    }

    if (redirectTo) {
      router.push(redirectTo);
    } else {
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="rounded-md border border-gray-300 px-2 py-1 text-xs text-gray-500 hover:border-rose-300 hover:text-rose-600 disabled:opacity-50"
    >
      {deleting ? "Deleting…" : "Delete"}
    </button>
  );
}
