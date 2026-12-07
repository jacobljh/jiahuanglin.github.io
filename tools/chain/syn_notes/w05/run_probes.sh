#!/bin/bash
# usage: run_probes.sh jobs.txt out.jsonl  -- runs the lines sequentially (one node process)
cd "$(dirname "$0")"
while read -r comp seed; do node probe_bg.js "$comp" "$seed" >> "$2" 2>> "$2.err"; done < "$1"
echo done >> "$2.done"
