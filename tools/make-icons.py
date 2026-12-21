#!/usr/bin/env python3
"""Keep the original icon build command working for existing checkouts."""
from pathlib import Path
from subprocess import run

if __name__ == "__main__":
    run(["node", str(Path(__file__).with_suffix(".js"))], check=True)
