export type RequirementType = "MUST_HAVE" | "NICE_TO_HAVE";

export interface Requirement {
  id: string;
  text: string;
  type: RequirementType;
  order: number;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requirements: Requirement[];
  candidates: Candidate[];
  createdAt: string;
}

export type Recommendation = "RECOMMEND" | "HOLD" | "REJECT";
export type CandidateStatus = "PENDING" | "SCREENED" | "FAILED";

export interface Reason {
  label: string;
  evidence: string;
  signal: "positive" | "gap";
}

export interface ScreeningResult {
  id: string;
  recommendation: Recommendation;
  confidence: number;
  mustHaveCoverage: number;
  niceToHaveCoverage: number;
  reasons: Reason[];
  flags: string[];
}

export interface Candidate {
  id: string;
  candidateRef: string;
  status: CandidateStatus;
  screeningResult: ScreeningResult | null;
}
