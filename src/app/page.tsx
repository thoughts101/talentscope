import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { DeleteJobButton } from "@/components/DeleteJobButton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const jobs = await prisma.job.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { candidates: true } } },
  });

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">TalentScope</h1>
          <p className="text-sm text-gray-500">AI-assisted resume screening</p>
        </div>
        <Link
          href="/jobs/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          New job
        </Link>
      </div>

      {jobs.length === 0 ? (
        <p className="text-sm text-gray-500">
          No jobs yet. Create one to start screening candidates.
        </p>
      ) : (
        <ul className="space-y-3">
          {jobs.map((job) => (
            <li
              key={job.id}
              className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 hover:border-indigo-300"
            >
              <Link href={`/jobs/${job.id}`} className="flex flex-1 items-center justify-between">
                <span className="font-medium text-gray-900">{job.title}</span>
                <span className="text-xs text-gray-500">
                  {job._count.candidates} candidate{job._count.candidates === 1 ? "" : "s"}
                </span>
              </Link>
              <DeleteJobButton jobId={job.id} jobTitle={job.title} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
