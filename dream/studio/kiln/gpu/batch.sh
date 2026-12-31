#!/bin/bash
# Call manually on an allocated GPU with trusted, distinct folders.
set -euo pipefail
if (( $# < 2 ));then echo 'Usage: bash batch.sh proof|full <folder> ...' >&2; exit 2;fi
phase="$1";shift
case "$phase" in proof|full) ;; *) exit 2;;esac
declare -A seen
for job in "$@";do
    path="$(realpath -e -- "$job")"
    [[ -z "${seen[$path]:-}" ]] || { echo "Duplicate job $path" >&2;exit 3; }
    seen["$path"]=1
    (cd -- "$path"; sha256sum --quiet -c CHECKSUMS.txt; python3 -B render_policy.py "$phase"
     if [[ "$phase" == full ]];then sha256sum --quiet -c proof.ok;fi)
done
for job in "$@";do
    echo "$(date -u -Is) $phase $job"
    if [[ "$phase" == proof ]];then
        (cd -- "$job";bash prepare.sh)
    else
        (cd -- "$job";bash run.sh full;test -s report.json;sha256sum movie/*.mp4)
    fi
done
echo "Batch $phase done. Retrieve and verify outputs. Stop the rental in Higgsfield."
