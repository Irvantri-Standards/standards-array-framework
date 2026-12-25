"""Contract tests for the file size report: relocated checkout, missing Git and unknown revision."""

import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent


class FileSizeReportTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(prefix="saf file size ")
        self.addCleanup(tmp.cleanup)
        self.base = Path(tmp.name)
        self.checkout = self.base / "relocated checkout"
        (self.checkout / "scripts").mkdir(parents=True)
        for name in ("file_maintainability.py", "file-maintainability.json"):
            shutil.copy2(SCRIPTS / name, self.checkout / "scripts" / name)
        self.git("init", "--quiet")
        self.first = self.commit()
        (self.checkout / "large.md").write_text("x" * 60000, encoding="utf-8")
        self.second = self.commit()

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.checkout, text=True).strip()

    def commit(self):
        self.git("add", "-A")
        self.git("-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "--quiet", "-m", "test")
        return self.git("rev-parse", "HEAD")

    def report(self, base, **env):
        # Started outside the checkout: the script must find its files from its own location.
        return subprocess.run(
            [sys.executable, str(self.checkout / "scripts" / "file_maintainability.py"),
             "--base", base, "--head", self.second],
            cwd=self.base, env={**os.environ, **env}, capture_output=True, text=True, check=False)

    def test_relocated_checkout_reports_the_large_file(self):
        done = self.report(self.first)
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual([(f["path"], f["severity"]) for f in json.loads(done.stdout)], [("large.md", "review")])

    def test_missing_git_stops_with_a_clear_message(self):
        empty = self.base / "empty bin"
        empty.mkdir()
        done = self.report(self.first, PATH=str(empty))
        self.assertEqual((done.returncode, done.stdout), (2, ""))
        self.assertIn("Missing required runtime: git", done.stderr)

    def test_unknown_revision_stops_without_a_result(self):
        done = self.report("0" * 40)
        self.assertEqual((done.returncode, done.stdout), (2, ""))
        self.assertIn("comparison unavailable", done.stderr)


if __name__ == "__main__":
    unittest.main()
