#!/usr/bin/env python3
"""Runs an interactive command in a pseudo-terminal, driven through a file.

    python3 -I pty-run.py <log> <inputs> -- <command> [args…]

- All of the command's output is appended to the <log> file.
- Every line in the <inputs> file (including lines written before start) is
  sent to the command, followed by Enter. Tokens recognized alone on a line:
  <ENTER> <UP> <DOWN> <SPACE> <TAB> <ESC> <Y> <N> <CTRL-C>. A plain line of
  text is typed then submitted.
- Exits with the command's exit code.

For CLIs that require a terminal (eas credentials, the first eas submit)
when the agent has neither tmux nor herdr. Run it in the background, then
read the log and answer by appending to the inputs file.
"""
import os
import pty
import select
import sys

KEYS = {
    "<ENTER>": b"\r", "<UP>": b"\x1b[A", "<DOWN>": b"\x1b[B", "<SPACE>": b" ",
    "<TAB>": b"\t", "<ESC>": b"\x1b", "<Y>": b"y\r", "<N>": b"n\r", "<CTRL-C>": b"\x03",
}


def main():
    if "--" not in sys.argv or sys.argv.index("--") != 3:
        sys.exit(__doc__)
    log_path, in_path = sys.argv[1], sys.argv[2]
    cmd = sys.argv[4:]
    open(in_path, "a").close()
    offset = 0  # lines already present are sent too
    pending = ""

    pid, fd = pty.fork()
    if pid == 0:
        os.environ.setdefault("LANG", "en_US.UTF-8")
        os.environ.setdefault("LC_ALL", "en_US.UTF-8")
        os.execvp(cmd[0], cmd)

    with open(log_path, "ab", buffering=0) as log:
        while True:
            r, _, _ = select.select([fd], [], [], 0.3)
            if r:
                try:
                    data = os.read(fd, 4096)
                except OSError:
                    break
                if not data:
                    break
                log.write(data)
            size = os.path.getsize(in_path)
            if size > offset:
                with open(in_path) as f:
                    f.seek(offset)
                    pending += f.read()
                offset = size
                while "\n" in pending:
                    line, pending = pending.split("\n", 1)
                    key = line.strip()
                    os.write(fd, KEYS.get(key, line.encode() + b"\r"))
                    log.write(f"\n[pty-run] sent: {key or '(empty line)'}\n".encode())
    _, status = os.waitpid(pid, 0)
    code = os.waitstatus_to_exitcode(status)
    with open(log_path, "a") as log:
        log.write(f"\n[pty-run] finished, code {code}\n")
    sys.exit(code)


if __name__ == "__main__":
    main()
