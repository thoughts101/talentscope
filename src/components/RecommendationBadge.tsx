import type { Recommendation } from "@/lib/types";

const STYLES: Record<Recommendation, string> = {
  RECOMMEND: "bg-emerald-100 text-emerald-800 border-emerald-300",
  HOLD: "bg-amber-100 text-amber-800 border-amber-300",
  REJECT: "bg-rose-100 text-rose-800 border-rose-300",
};

const LABELS: Record<Recommendation, string> = {
  RECOMMEND: "Recommend",
  HOLD: "Hold",
  REJECT: "Reject",
};

export function RecommendationBadge({ recommendation }: { recommendation: Recommendation }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[recommendation]}`}
    >
      {LABELS[recommendation]}
    </span>
  );
}
