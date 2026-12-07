#!/bin/bash
# usage: run_jobs.sh jobs.txt out.jsonl P   -- runs `node canon.js <line>` for every line, P in parallel, appends JSON lines to out.jsonl
cd "$(dirname "$0")"
JOBS="$1"; OUT="$2"; P="${3:-9}"
tr '\n' '\0' < "$JOBS" | xargs -0 -P "$P" -I{} sh -c 'node canon.js '"'"'{}'"'"' >> '"$OUT"' 2>> '"$OUT"'.err'
echo done
