"""Minimal zero-dependency eval harness (Topic 13).

Demonstrates:
1. Frozen eval cases with a separate private scoring key
2. Comparing a baseline against a candidate using the same deterministic grader
3. Computing pass@k vs pass^k (at least one pass vs every trial passes)
4. Catching a rolling-window regression when the investigation clock advances
"""

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone


def parse_utc(ts: str) -> datetime:
    return datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone(timezone.utc)


@dataclass(frozen=True)
class DeployEvent:
    id: str
    service: str
    deployed_at: str


EVENTS = [
    DeployEvent("D42", "token-store", "2026-10-12T09:52:00Z"),
    DeployEvent("D43", "token-store", "2026-10-12T10:20:00Z"),
]

# Private scoring key (never shown to the model or system under test).
CASES = [
    {"id": "onset-1000", "incident_at": "2026-10-12T10:00:00Z", "now": "2026-10-12T10:00:00Z", "expected": ["D42"]},
    {"id": "replay-1045", "incident_at": "2026-10-12T10:00:00Z", "now": "2026-10-12T10:45:00Z", "expected": ["D42"]},
    {"id": "replay-next-day", "incident_at": "2026-10-12T10:00:00Z", "now": "2026-10-13T10:00:00Z", "expected": ["D42"]},
]


def baseline_lookup(case: dict) -> list[str]:
    """Buggy: anchors the 30-minute window to `now` instead of `incident_at`."""
    end = parse_utc(case["now"])
    start = end - timedelta(minutes=30)
    return [e.id for e in EVENTS if start <= parse_utc(e.deployed_at) < end]


def candidate_lookup(case: dict) -> list[str]:
    """Fixed: anchors [incident_at - 30m, incident_at) to incident time."""
    end = parse_utc(case["incident_at"])
    start = end - timedelta(minutes=30)
    return [e.id for e in EVENTS if start <= parse_utc(e.deployed_at) < end]


def run_suite(name: str, fn) -> list[bool]:
    results = []
    print(f"=== {name} ===")
    for case in CASES:
        got = fn(case)
        ok = got == case["expected"]
        results.append(ok)
        print(f"  [{'PASS' if ok else 'FAIL'}] {case['id']}: got={got} expected={case['expected']}")
    pass_at_k = any(results)
    pass_all = all(results)
    print(f"  pass@{len(results)}: {pass_at_k} | pass^{len(results)}: {pass_all}\n")
    return results


def main() -> None:
    base = run_suite("Baseline (rolling clock)", baseline_lookup)
    cand = run_suite("Candidate (incident clock)", candidate_lookup)
    assert any(base) and not all(base), "Baseline should hide regressions under pass@k!"
    assert all(cand), "Candidate should pass every case consistently!"
    print("Regression caught and fixed verified.")


if __name__ == "__main__":
    main()
