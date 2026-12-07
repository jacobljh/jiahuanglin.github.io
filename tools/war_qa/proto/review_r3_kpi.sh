#!/bin/bash
# usage: review_r3_kpi.sh FILE "actions..." ["actions..."] ; prints final KPI line for each action set
F=$1; shift
for a in "$@"; do echo "== $a"; node tools/cooking_qa/kpi.js "$F" $a | tail -1 | cut -c1-900; done
