import type { DatasetProfile } from "@/types/dataset";

/**
 * Derives follow-up question suggestions from the dataset's real,
 * already-fetched profile (column names, kinds) -- there is no backend
 * field for LLM-authored follow-up suggestions on the v1 job-based API
 * (see the project write-up's "known limitations"), so this builds
 * genuinely dataset-specific suggestions from real column names instead
 * of a hardcoded, one-size-fits-all list.
 */
export function buildSuggestedQuestions(profile: DatasetProfile): string[] {
  const suggestions: string[] = [];

  // Row numbers and customer/order IDs are technically numeric but never
  // a meaningful thing to sum/rank/correlate -- suggesting "What is the
  // total SNo?" is worse than suggesting nothing, so identifier-like
  // columns (profiling_service.py's is_likely_identifier) are excluded
  // before picking which columns to build suggestions from.
  const identifierNames = new Set(profile.columns.filter((c) => c.is_likely_identifier).map((c) => c.name));
  const meaningfulNumeric = profile.numeric_columns.filter((name) => !identifierNames.has(name));
  const meaningfulCategorical = profile.categorical_columns.filter((name) => !identifierNames.has(name));

  const numeric = meaningfulNumeric[0];
  const categorical = meaningfulCategorical[0];
  const date = profile.date_columns[0];

  if (numeric) suggestions.push(`What is the total ${numeric}?`);
  if (numeric && categorical) suggestions.push(`Which ${categorical} has the highest ${numeric}?`);
  if (numeric && date) suggestions.push(`Did ${numeric} increase over time?`);
  if (meaningfulNumeric.length >= 2) suggestions.push(`Are ${meaningfulNumeric[0]} and ${meaningfulNumeric[1]} related?`);
  suggestions.push("Find anomalies in this dataset.");

  return suggestions.slice(0, 4);
}

export function SuggestedQuestions({
  profile,
  questions,
  onSelect,
}: {
  profile?: DatasetProfile;
  /** The answer's own follow-ups, when the backend returned some -- preferred over the generic ones. */
  questions?: string[];
  onSelect: (question: string) => void;
}) {
  const suggestions = questions && questions.length > 0 ? questions : profile ? buildSuggestedQuestions(profile) : [];
  if (suggestions.length === 0) return null;

  return (
    <div>
      <ul className="space-y-1.5">
        {suggestions.map((question) => (
          <li key={question}>
            <button
              type="button"
              onClick={() => onSelect(question)}
              className="text-left font-serif text-lg italic text-primary decoration-1 underline-offset-4 hover:underline"
            >
              {question} →
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
