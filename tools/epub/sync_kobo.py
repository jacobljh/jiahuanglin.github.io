#!/usr/bin/env python3
"""Sync built volumes to a connected Kobo, copying only what changed.

    python3 tools/epub/sync_kobo.py                  # dry run — show the delta
    python3 tools/epub/sync_kobo.py --apply
    python3 tools/epub/sync_kobo.py --apply --prune --eject

This is a delta sync rather than a recopy because the build is reproducible:
rebuilding unchanged sources produces byte-identical files, so a digest
comparison is meaningful. That matters for more than transfer time — replacing
a book makes the Kobo re-import it, and re-importing every volume after every
build is how you lose your place in all of them.

Safety rules, in order of importance:

* Only ``Fundamentals/`` on the device is ever written to. Books you sideloaded
  yourself live at the root and are never touched.
* ``--prune`` deletes only files inside that folder that this tool would have
  created, and only ones no longer in the manifest. It never deletes anything
  it does not recognise.
* Without ``--apply`` nothing is written at all.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DIST = ROOT / "dist" / "epub"
DEFAULT_MOUNT = Path("/Volumes/KOBOeReader")
FOLDER = "Fundamentals"


def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def find_kobo(explicit: str | None) -> Path:
    if explicit:
        p = Path(explicit)
        if not p.is_dir():
            raise SystemExit(f"not a directory: {p}")
        return p
    if DEFAULT_MOUNT.is_dir():
        return DEFAULT_MOUNT
    # Any volume carrying a .kobo directory is a Kobo.
    for v in Path("/Volumes").glob("*"):
        if (v / ".kobo").is_dir():
            return v
    raise SystemExit("no Kobo found — connect it and allow access, or pass --mount")


def load_manifest() -> dict:
    m = DIST / "manifest.json"
    if not m.exists():
        raise SystemExit(
            f"no manifest at {m} — run: python3 tools/epub/build.py --all"
        )
    return json.loads(m.read_text(encoding="utf-8"))


def plan(manifest: dict, dest: Path) -> tuple[list, list, list, list]:
    """Classify every volume as new / changed / unchanged, plus stale device files."""
    new, changed, same = [], [], []
    expected = set()
    for slug, meta in sorted(manifest.items()):
        src = DIST / meta["file"]
        if not src.exists():
            continue
        target = dest / meta["file"]
        expected.add(meta["file"])
        if not target.exists():
            new.append((slug, meta, src, target))
        elif digest(target) != meta["sha256"]:
            changed.append((slug, meta, src, target))
        else:
            same.append((slug, meta, src, target))

    stale = []
    if dest.is_dir():
        for f in sorted(dest.iterdir()):
            # Only ever consider files this tool produces.
            if f.is_file() and f.name.endswith(".epub") and f.name not in expected:
                stale.append(f)
    return new, changed, same, stale


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--mount", help="path to the Kobo volume (auto-detected by default)")
    ap.add_argument("--apply", action="store_true", help="actually copy (default is a dry run)")
    ap.add_argument("--prune", action="store_true",
                    help="also delete volumes on the device that are no longer built")
    ap.add_argument("--eject", action="store_true",
                    help="unmount when finished so the Kobo indexes the changes")
    args = ap.parse_args()

    kobo = find_kobo(args.mount)
    dest = kobo / FOLDER
    manifest = load_manifest()
    new, changed, same, stale = plan(manifest, dest)

    print(f"device : {kobo}")
    print(f"folder : {dest}")
    print(f"volumes: {len(manifest)} built | {len(same)} unchanged, "
          f"{len(new)} new, {len(changed)} changed, {len(stale)} stale on device\n")

    for label, rows in (("NEW", new), ("CHANGED", changed)):
        for slug, meta, src, _ in rows:
            print(f"  {label:8s} {meta['file']:44s} {meta['bytes'] / 1e6:5.1f} MB  {meta['title']}")
    for f in stale:
        print(f"  {'STALE':8s} {f.name:44s} {'(delete)' if args.prune else '(kept — pass --prune)'}")

    todo = new + changed
    if not todo and not (stale and args.prune):
        print("\nnothing to do — device is up to date.")
        if args.eject and args.apply:
            _eject(kobo)
        return 0

    total = sum(m["bytes"] for _, m, _, _ in todo)
    print(f"\n{len(todo)} file(s) to copy, {total / 1e6:.1f} MB")

    if not args.apply:
        print("dry run — re-run with --apply to make these changes.")
        return 0

    free = shutil.disk_usage(kobo).free
    if total > free:
        raise SystemExit(f"not enough space: need {total/1e6:.1f} MB, {free/1e6:.1f} MB free")

    dest.mkdir(parents=True, exist_ok=True)
    for slug, meta, src, target in todo:
        tmp = target.with_suffix(target.suffix + ".part")
        shutil.copyfile(src, tmp)
        # Verify before it takes the real name, so an interrupted copy can never
        # masquerade as a good book.
        if digest(tmp) != meta["sha256"]:
            tmp.unlink(missing_ok=True)
            print(f"  ! {meta['file']}: copy verification failed", file=sys.stderr)
            continue
        tmp.replace(target)
        print(f"  copied  {meta['file']}")

    if args.prune:
        for f in stale:
            f.unlink()
            print(f"  deleted {f.name}")

    print("\ndone.")
    if args.eject:
        _eject(kobo)
    return 0


def _eject(kobo: Path) -> None:
    try:
        subprocess.run(["diskutil", "eject", str(kobo)], check=True, capture_output=True)
        print(f"ejected {kobo} — safe to unplug")
    except subprocess.CalledProcessError as exc:
        print(f"could not eject: {exc.stderr.decode().strip()}", file=sys.stderr)


if __name__ == "__main__":
    sys.exit(main())
