#!/usr/bin/env python3
"""Refuse student names in this PUBLIC repository (BUGS.md BUG-027).

The names never live in this repository. They come from the environment variable PRIVATE_NAMES
(the CI secret: one name per line or comma-separated) or from the file named by PRIVATE_NAMES_FILE
(local git hooks). A match is reported as file:line only; the name itself is never printed.

Usage:
  check-private-names.py --staged          pre-commit: the staged content
  check-private-names.py --message FILE    commit-msg: the message being written
  check-private-names.py --tree            every tracked text file at HEAD
  check-private-names.py --history         every line ever added, and every commit message
"""
import os
import re
import subprocess
import sys


def load_names():
    raw = os.environ.get("PRIVATE_NAMES", "")
    path = os.environ.get("PRIVATE_NAMES_FILE", "")
    if not raw and path and os.path.isfile(path):
        raw = open(path, encoding="utf-8").read()
    names = [n.strip() for n in re.split(r"[,\n]", raw) if n.strip() and not n.strip().startswith("#")]
    if os.environ.get("GITHUB_ACTIONS"):
        for n in names:
            print(f"::add-mask::{n}")
    return names


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, errors="replace").stdout


def main():
    names = load_names()
    if not names:
        print("check-private-names: no names configured (PRIVATE_NAMES / PRIVATE_NAMES_FILE); nothing checked")
        return 0
    pattern = re.compile(r"(?i)\b(" + "|".join(re.escape(n) for n in names) + r")(?![a-z])")
    # Exact public phrases that may contain a listed first name (e.g. a licence credit naming a
    # dictionary's authors). They are removed from a line before it is checked.
    allow_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), "private-names-allow.txt")
    allowed = []
    if os.path.isfile(allow_file):
        allowed = [l.strip() for l in open(allow_file, encoding="utf-8") if l.strip() and not l.startswith("#")]
    allow_re = re.compile("|".join(re.escape(a) for a in allowed), re.I) if allowed else None
    hits = []

    def flagged(line):
        return bool(pattern.search(allow_re.sub(" ", line) if allow_re else line))

    def scan(label, text):
        for number, line in enumerate(text.splitlines(), 1):
            if flagged(line):
                hits.append(f"{label}:{number}")

    mode = sys.argv[1] if len(sys.argv) > 1 else "--tree"
    if mode == "--staged":
        for path in git("diff", "--cached", "--name-only", "--diff-filter=ACMR").splitlines():
            blob = git("show", f":{path}")
            if "\0" not in blob:
                scan(path, blob)
    elif mode == "--message":
        text = open(sys.argv[2], encoding="utf-8", errors="replace").read()
        scan("commit message", "\n".join(l for l in text.splitlines() if not l.startswith("#")))
    elif mode == "--tree":
        for path in git("ls-files").splitlines():
            try:
                data = open(path, "rb").read()
            except OSError:
                continue
            if b"\0" not in data:
                scan(path, data.decode("utf-8", "replace"))
    elif mode == "--history":
        commit = path = ""
        for line in git("log", "--all", "-p", "--no-color", "--format=@@commit %h").splitlines():
            if line.startswith("@@commit "):
                commit = line[9:]
            elif line.startswith("+++ b/"):
                path = line[6:]
            elif line.startswith("+") and not line.startswith("+++") and flagged(line):
                hits.append(f"{commit} {path}")
        for line in git("log", "--all", "--format=%h %B").splitlines():
            if flagged(line):
                hits.append(f"commit message {line.split(' ', 1)[0]}")
    else:
        print(__doc__)
        return 2

    if hits:
        print(f"BLOCKED: a listed student name appears ({len(hits)}); this repository is public (BUGS.md BUG-027):")
        for hit in hits[:50]:
            print(f"  {hit}")
        return 1
    print(f"check-private-names {mode}: no listed name found")
    return 0


if __name__ == "__main__":
    sys.exit(main())
