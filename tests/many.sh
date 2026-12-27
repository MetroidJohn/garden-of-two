#!/bin/sh
# Several worlds at once, one process each.   tests/many.sh "1 2 3 4" years=40 [more options for run-sim.js]
cd "$(dirname "$0")/.." || exit 1
seeds=$1; shift
dir=$(mktemp -d)
for s in $seeds; do node tests/run-sim.js seeds=1 first="$s" "$@" > "$dir/$s" 2>&1 & done
wait
for s in $seeds; do cat "$dir/$s"; done
rm -r "$dir"
