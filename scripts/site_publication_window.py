"""Keep publication paused until the owner's requested restoration time."""

import argparse
from datetime import datetime, timezone


RESUME_AT = datetime(2026, 12, 15, 17, 0, tzinfo=timezone.utc)


def publication_allowed(now, event):
    if now.tzinfo is None:
        raise ValueError("The publication clock must include a timezone")
    now = now.astimezone(timezone.utc)
    if event == "pull_request":
        # Pull requests still run checks, but their deployment step is disabled.
        return True
    if event == "schedule" and now.date() != RESUME_AT.date():
        # A yearly cron expression must not become a recurring restoration.
        return False
    if event not in {"push", "workflow_dispatch", "schedule"}:
        return False
    return now >= RESUME_AT


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--event", required=True)
    parser.add_argument("--now", help="Timezone-aware ISO timestamp for tests")
    args = parser.parse_args()
    now = datetime.fromisoformat(args.now.replace("Z", "+00:00")) if args.now else datetime.now(timezone.utc)
    allowed = publication_allowed(now, args.event)
    print("allowed=" + str(allowed).lower())


if __name__ == "__main__":
    main()
