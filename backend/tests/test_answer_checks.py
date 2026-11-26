from app.agent.answer_checks import (
    NO_FIGURE_CAP,
    NO_QUERY_CAP,
    EMPTY_RESULT_CAP,
    capped_confidence,
    check_grounding,
    result_table,
)
from app.schemas.analysis import ExecutedQuery, Metric


def _query(rows, columns=("State Name", "total")):
    return ExecutedQuery(step_id=1, sql="SELECT 1", columns=list(columns), rows=rows, row_count=len(rows), execution_time_ms=1.0)


STATE_ROWS = [{"State Name": "Maharashtra", "total": 120}, {"State Name": "Gujarat", "total": 80}]


def test_method_description_without_figures_is_not_grounded() -> None:
    # The real failure this guards: a small model "answering" by describing the method.
    answer = "The total amount by State Name is calculated by summing up the 'Amount' column for each unique State Name."
    check = check_grounding(answer, [], [_query(STATE_ROWS)])
    assert not check.grounded
    assert capped_confidence(1.0, check) == NO_FIGURE_CAP


def test_no_query_caps_confidence_hard() -> None:
    check = check_grounding("Revenue was 500.", [], [])
    assert not check.grounded
    assert capped_confidence(0.95, check) == NO_QUERY_CAP


def test_empty_results_are_not_grounded() -> None:
    check = check_grounding("There were 0 sales.", [], [_query([])])
    assert not check.grounded
    assert capped_confidence(0.9, check) == EMPTY_RESULT_CAP


def test_answer_citing_a_number_is_grounded() -> None:
    check = check_grounding("Maharashtra leads with 120.", [], [_query(STATE_ROWS)])
    assert check.grounded
    assert capped_confidence(0.8, check) == 0.8


def test_answer_naming_a_result_value_is_grounded() -> None:
    assert check_grounding("Maharashtra had the highest sales.", [], [_query(STATE_ROWS)]).grounded


def test_figure_in_metrics_counts() -> None:
    assert check_grounding("See the metrics.", [Metric(name="Total", value="200")], [_query(STATE_ROWS)]).grounded


def test_result_table_uses_last_query_with_rows_and_trims() -> None:
    many = [{"State Name": f"S{i}", "total": i} for i in range(150)]
    table = result_table([_query(many), _query([])])
    assert table["total_rows"] == 150
    assert len(table["rows"]) == 100
    assert table["columns"] == ["State Name", "total"]
    assert result_table([_query([])]) is None
