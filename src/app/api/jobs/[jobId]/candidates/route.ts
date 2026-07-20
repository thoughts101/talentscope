import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AddCandidatesInputSchema } from "@/lib/schema";
import { redactResume } from "@/lib/pii";
import { screenBatch, screenCandidate, type ScreeningJobInput } from "@/lib/screening";
import { CandidateStatus, Recommendation, RequirementType } from "@/generated/prisma/client";

const RECOMMENDATION_MAP: Record<string, Recommendation> = {
  recommend: Recommendation.RECOMMEND,
  hold: Recommendation.HOLD,
  reject: Recommendation.REJECT,
};

export const runtime = "nodejs";
// Screens a batch of candidates against Claude serially (bounded concurrency) —
// give the function room beyond Vercel's default 10s route timeout.
export const maxDuration = 60;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await params;
  const candidates = await prisma.candidate.findMany({
    where: { jobId },
    orderBy: { createdAt: "asc" },
    include: { screeningResult: true },
  });
  return NextResponse.json(candidates);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> },
) {
  const { jobId } = await params;

  const body = await request.json();
  const parsed = AddCandidatesInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { requirements: true },
  });
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  const jobInput: ScreeningJobInput = {
    title: job.title,
    description: job.description,
    mustHaves: job.requirements
      .filter((r) => r.type === RequirementType.MUST_HAVE)
      .map((r) => r.text),
    niceToHaves: job.requirements
      .filter((r) => r.type === RequirementType.NICE_TO_HAVE)
      .map((r) => r.text),
  };

  const candidates = await Promise.all(
    parsed.data.candidates.map((c) =>
      prisma.candidate.create({
        data: {
          jobId,
          candidateRef: c.candidateRef,
          rawResumeText: c.resumeText,
          redactedResumeText: redactResume(c.resumeText),
          status: CandidateStatus.PENDING,
        },
      }),
    ),
  );

  await screenBatch(candidates, async (candidate) => {
    try {
      const result = await screenCandidate(jobInput, candidate.redactedResumeText);
      await prisma.$transaction([
        prisma.screeningResult.create({
          data: {
            candidateId: candidate.id,
            recommendation: RECOMMENDATION_MAP[result.recommendation],
            confidence: result.confidence,
            mustHaveCoverage: result.must_have_coverage,
            niceToHaveCoverage: result.nice_to_have_coverage,
            reasons: result.reasons,
            flags: result.flags,
            rawModelResponse: result,
          },
        }),
        prisma.candidate.update({
          where: { id: candidate.id },
          data: { status: CandidateStatus.SCREENED },
        }),
      ]);
    } catch {
      await prisma.candidate.update({
        where: { id: candidate.id },
        data: { status: CandidateStatus.FAILED },
      });
    }
  });

  const finalCandidates = await prisma.candidate.findMany({
    where: { id: { in: candidates.map((c) => c.id) } },
    include: { screeningResult: true },
  });

  return NextResponse.json(finalCandidates, { status: 201 });
}
