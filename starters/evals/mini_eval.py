"""Minimal zero-dependency eval harness (Topic 13).

Demonstrates:
1. Keeping the scoring key away from the system under test
2. Running several trials per case, because model output varies
3. Reporting pass@k and pass^k per case. Both describe repeated attempts at ONE case
4. Comparing versions case by case, where an average would hide a regression

Three stand-ins replace a model so the results are reproducible. `flaky` imitates one
that usually gets the window right and sometimes ignores the incident time.
"""

from datetime import datetime, timedelta
import random

TRIALS = 5
SEED = 2  # Change this, then TRIALS, and watch how much the flaky score moves.
DEPLOYS = {
    "D41": "2026-10-12T09:29:59+00:00",
    "D42": "2026-10-12T09:52:00+00:00",
    "D43": "2026-10-12T10:20:00+00:00",
}
INCIDENT = "2026-10-12T10:00:00+00:00"

# What the system under test receives.
CASES = {
    "at-onset": {"incident_at": INCIDENT, "now": "2026-10-12T10:00:00+00:00"},
    "replay-1045": {"incident_at": INCIDENT, "now": "2026-10-12T10:45:00+00:00"},
    "next-day": {"incident_at": INCIDENT, "now": "2026-10-13T10:00:00+00:00"},
    "nothing-recent": {"incident_at": "2026-10-12T09:00:00+00:00", "now": "2026-10-12T10:00:00+00:00"},
}
# What only the grader sees.
KEY = {"at-onset": ["D42"], "replay-1045": ["D42"], "next-day": ["D42"], "nothing-recent": []}


def window_ending(end: str) -> list[str]:
    stop = datetime.fromisoformat(end)
    start = stop - timedelta(minutes=30)
    return [d for d, at in DEPLOYS.items() if start <= datetime.fromisoformat(at) < stop]


def rolling(case: dict, rng: random.Random) -> list[str]:
    return window_ending(case["now"])  # Bug: measures from the wrong clock.


def fixed(case: dict, rng: random.Random) -> list[str]:
    return window_ending(case["incident_at"])


def flaky(case: dict, rng: random.Random) -> list[str]:
    return fixed(case, rng) if rng.random() < 0.8 else rolling(case, rng)


def evaluate(system) -> dict[str, list[bool]]:
    rng = random.Random(SEED)
    return {
        case_id: [system(dict(case), rng) == KEY[case_id] for _ in range(TRIALS)]
        for case_id, case in CASES.items()
    }


def report(name: str, results: dict[str, list[bool]]) -> None:
    print(f"{name}\n  {'case':<16}passed  pass@{TRIALS}  pass^{TRIALS}")
    for case_id, trials in results.items():
        print(f"  {case_id:<16}{sum(trials)}/{TRIALS}     {str(any(trials)):<8}{all(trials)}")
    total = [t for trials in results.values() for t in trials]
    print(f"  overall         {sum(total)}/{len(total)}\n")


def main() -> None:
    results = {f.__name__: evaluate(f) for f in (rolling, flaky, fixed)}
    for name, result in results.items():
        report(name, result)

    assert all(results["rolling"]["at-onset"]), "The bug is invisible when both clocks agree."
    assert not any(results["rolling"]["replay-1045"]), "Separating the clocks exposes it."
    assert all(all(t) for t in results["fixed"].values())
    print("All checks passed. Try TRIALS = 1 with a few seeds. How often does flaky look fixed?")


if __name__ == "__main__":
    main()
