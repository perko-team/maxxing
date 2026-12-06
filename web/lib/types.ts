export type Feature = { name: string; note: string };
export type Step = { category: string; text: string; frequency: "daily" | "weekly"; how?: string; minutes?: number };

export type Metric = { key: string; label: string; current: number; potential: number; note?: string };

export type Analysis = {
  usable: boolean;
  reason?: string;
  overall_score: number;
  perceived_age: number;
  symmetry: number;
  skin_health: number;
  jawline?: number;
  grooming?: number;
  proportions?: number;
  overall_potential?: number;
  metrics?: Metric[];
  strengths: Feature[];
  weaknesses: Feature[];
  routine: Step[];
  demo?: boolean;
};

export type Scan = { id: string; createdAt: string; analysis: Analysis };
