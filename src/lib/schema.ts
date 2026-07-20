import { z } from "zod";

export const ReasonSchema = z.object({
  label: z.string().min(1),
  evidence: z.string().min(1),
  signal: z.enum(["positive", "gap"]),
});

export const FlagSchema = z.enum([
  "bias_risk",
  "low_confidence",
  "unusual_format",
  "incomplete_data",
  "prompt_injection_detected",
]);

export const ModelScreeningOutputSchema = z.object({
  recommendation: z.enum(["recommend", "hold", "reject"]),
  confidence: z.number().min(0).max(1),
  must_have_coverage: z.number().min(0).max(1),
  nice_to_have_coverage: z.number().min(0).max(1),
  reasons: z.array(ReasonSchema).min(2).max(5),
  flags: z.array(FlagSchema).default([]),
});

export type ModelScreeningOutput = z.infer<typeof ModelScreeningOutputSchema>;

export const ScreeningResultContractSchema = ModelScreeningOutputSchema.extend({
  candidate_id: z.string(),
});

export type ScreeningResultContract = z.infer<typeof ScreeningResultContractSchema>;

export const CreateJobInputSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  mustHaves: z.array(z.string().min(1)).min(1),
  niceToHaves: z.array(z.string().min(1)).default([]),
});

export type CreateJobInput = z.infer<typeof CreateJobInputSchema>;

export const AddCandidatesInputSchema = z.object({
  candidates: z
    .array(
      z.object({
        candidateRef: z.string().min(1),
        resumeText: z.string().min(1),
      }),
    )
    .min(1),
});

export type AddCandidatesInput = z.infer<typeof AddCandidatesInputSchema>;
