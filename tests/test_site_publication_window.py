"""The temporary pause must expire once, without publishing prematurely."""

from datetime import datetime, timedelta, timezone
import importlib.util
from pathlib import Path
import subprocess
import sys
import unittest


ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "site_publication_window.py"
SPEC = importlib.util.spec_from_file_location("site_publication_window", SCRIPT)
window = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(window)


class PublicationWindowTest(unittest.TestCase):
    def test_push_and_manual_runs_cannot_publish_early(self):
        for event in ("push", "workflow_dispatch", "schedule"):
            with self.subTest(event=event):
                self.assertFalse(window.publication_allowed(window.RESUME_AT - timedelta(seconds=1), event))

    def test_pull_requests_can_still_run_non_publishing_checks(self):
        self.assertTrue(window.publication_allowed(window.RESUME_AT - timedelta(days=3), "pull_request"))

    def test_restoration_starts_at_the_requested_time(self):
        for event in ("push", "workflow_dispatch", "schedule"):
            with self.subTest(event=event):
                self.assertTrue(window.publication_allowed(window.RESUME_AT, event))

    def test_pacific_time_is_interpreted_correctly(self):
        local = datetime.fromisoformat("2026-12-15T09:00:00-08:00")
        self.assertTrue(window.publication_allowed(local, "schedule"))
        self.assertEqual(local.astimezone(timezone.utc), window.RESUME_AT)

    def test_normal_publication_resumes_after_the_pause(self):
        self.assertTrue(window.publication_allowed(window.RESUME_AT + timedelta(days=2), "push"))

    def test_scheduled_restoration_does_not_repeat_next_year(self):
        self.assertFalse(window.publication_allowed(datetime(2027, 12, 15, 17, tzinfo=timezone.utc), "schedule"))

    def test_late_scheduled_runs_on_the_same_day_are_allowed(self):
        self.assertTrue(window.publication_allowed(window.RESUME_AT + timedelta(hours=2), "schedule"))

    def test_unknown_events_cannot_publish(self):
        self.assertFalse(window.publication_allowed(window.RESUME_AT, "repository_dispatch"))

    def test_naive_clocks_are_rejected(self):
        with self.assertRaises(ValueError):
            window.publication_allowed(datetime(2026, 12, 15, 17), "push")

    def test_cli_emits_a_github_actions_output(self):
        before = subprocess.check_output([sys.executable, str(SCRIPT), "--event", "push", "--now", "2026-12-10T04:00:00Z"], text=True)
        after = subprocess.check_output([sys.executable, str(SCRIPT), "--event", "schedule", "--now", "2026-12-15T17:00:00Z"], text=True)
        self.assertEqual(before, "allowed=false\n")
        self.assertEqual(after, "allowed=true\n")

    def test_deployment_remains_guarded_and_pull_requests_never_deploy(self):
        workflow = (ROOT / ".github" / "workflows" / "deploy.yml").read_text()
        self.assertIn('cron: "0 17 15 12 *"', workflow)
        self.assertIn("needs: publication_window", workflow)
        self.assertIn("if: needs.publication_window.outputs.allowed == 'true'", workflow)
        self.assertIn("if: github.event_name != 'pull_request'", workflow)


if __name__ == "__main__":
    unittest.main()
