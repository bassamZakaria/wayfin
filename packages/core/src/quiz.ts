import { PersonaId, type QuizAnswers } from "@wayfin/types";

export type Persona = { id: PersonaId; title: string; percentile: number };

const TRIPS_PER_YEAR: Record<NonNullable<QuizAnswers["frequency"]>, number> = {
  "yearly-or-less": 1, "2-3": 2.5, "4-6": 5, "6-plus": 8, monthly: 12, "more-than-monthly": 18,
};

/** Rough share of people the user out-travels. Demo curve; swap for real analytics later. */
export const travelPercentile = (frequency: NonNullable<QuizAnswers["frequency"]>): number => {
  const trips = TRIPS_PER_YEAR[frequency];
  return Math.min(97, Math.round(100 * (1 - Math.exp(-trips / 3.5))));
};

export const personaFor = (a: QuizAnswers): Persona | null => {
  if (!a.frequency) return null;
  const percentile = travelPercentile(a.frequency);
  if (percentile >= 80) return { id: PersonaId.Explorer, title: "The Explorer", percentile };
  if (percentile >= 40) return { id: PersonaId.Regular, title: "The Regular", percentile };
  return { id: PersonaId.Occasional, title: "The Weekender", percentile };
};

/** Indicative yearly member saving by stay pattern, in USD cents (quiz step 4). */
export const SAVINGS_BY_STAY = [
  { label: "1–3 nights", cents: 3_000 },
  { label: "4–6 nights", cents: 8_000 },
  { label: "7–14 nights", cents: 16_000 },
  { label: "2 weeks+", cents: 29_000 },
  { label: "Always travelling", cents: 400_000 },
] as const;
