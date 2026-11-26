"""Deterministic checks on a finished Q&A answer -- never trusted to the model.

The model reports its own `confidence`, and a small model will happily say
1.0 for an answer that only *describes* how it would compute something
("summing the Amount column for each State Name...") without a single
figure in it. These rules cap that number using facts the model cannot
fake: whether any query actually ran, whether it returned rows, and
whether the answer cites any figure at all.
"""

import re
from collections.abc import Sequence
from dataclasses import dataclass
from typing import Any

from app.schemas.analysis import ExecutedQuery, Metric

_DIGIT = re.compile(r"\d")

# Caps applied to the model's self-reported confidence.
NO_QUERY_CAP = 0.2
EMPTY_RESULT_CAP = 0.5
NO_FIGURE_CAP = 0.4

# How many result rows are kept for the answer view's table.
RESULT_TABLE_MAX_ROWS = 100


@dataclass(frozen=True)
class GroundingCheck:
    grounded: bool
    confidence_cap: float
    reason: str | None = None


def check_grounding(answer: str, metrics: Sequence[Metric], queries: Sequence[ExecutedQuery]) -> GroundingCheck:
    """Decide whether an answer is backed by executed queries and cites a figure."""

    if not queries:
        return GroundingCheck(False, NO_QUERY_CAP, "No query ran against the dataset for this answer.")
    if all(query.row_count == 0 for query in queries):
        return GroundingCheck(False, EMPTY_RESULT_CAP, "The queries ran but returned no rows.")
    cites_figure = bool(_DIGIT.search(answer or "")) or any(_DIGIT.search(metric.value or "") for metric in metrics)
    if not cites_figure and not _mentions_result_value(answer or "", queries):
        return GroundingCheck(False, NO_FIGURE_CAP, "The answer does not cite any figure or value from the query results.")
    return GroundingCheck(True, 1.0)


def _mentions_result_value(answer: str, queries: Sequence[ExecutedQuery]) -> bool:
    """True when the answer names a text value that a query returned --
    e.g. "Mumbai had the highest sales" for a ranking question."""

    text = answer.casefold()
    for query in queries:
        for row in query.rows[:RESULT_TABLE_MAX_ROWS]:
            for value in row.values():
                if isinstance(value, str) and len(value.strip()) >= 2 and value.strip().casefold() in text:
                    return True
    return False


def capped_confidence(confidence: float, check: GroundingCheck) -> float:
    return min(confidence, check.confidence_cap)


def result_table(queries: Sequence[ExecutedQuery]) -> dict[str, Any] | None:
    """The last query that returned rows, trimmed for display -- the raw
    numbers behind the answer, so a reader can check them."""

    for query in reversed(queries):
        if query.row_count > 0:
            return {
                "columns": list(query.columns),
                "rows": query.rows[:RESULT_TABLE_MAX_ROWS],
                "total_rows": query.row_count,
            }
    return None
