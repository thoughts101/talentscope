import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CreateJobInputSchema } from "@/lib/schema";
import { RequirementType } from "@/generated/prisma/client";

export const runtime = "nodejs";

export async function GET() {
  const jobs = await prisma.job.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { candidates: true } } },
  });
  return NextResponse.json(jobs);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = CreateJobInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { title, description, mustHaves, niceToHaves } = parsed.data;

  const job = await prisma.job.create({
    data: {
      title,
      description,
      requirements: {
        create: [
          ...mustHaves.map((text, order) => ({
            text,
            type: RequirementType.MUST_HAVE,
            order,
          })),
          ...niceToHaves.map((text, order) => ({
            text,
            type: RequirementType.NICE_TO_HAVE,
            order,
          })),
        ],
      },
    },
    include: { requirements: true },
  });

  return NextResponse.json(job, { status: 201 });
}
