#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
python3 -B render_policy.py "$1"
export OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 PYTHONUNBUFFERED=1
export REEL="$PWD/output"
unset PYTHONOPTIMIZE
if [[ -s tool.env ]];then source tool.env;fi
export KILN_FONTS="$PWD/fonts"
mkdir -p "$REEL"
export PATH="$PWD/tools:$PATH"
export PYTHONPATH="$PWD/python"
date +%s.%N
sha256sum -c CHECKSUMS.txt
nvidia-smi --query-gpu=name,driver_version --format=csv,noheader
blender="${BLENDER:-blender}"
"$blender" --version|sed -n '1,2p'
case "$1" in
 proof)
    python3 -c "import numpy,PIL,OpenEXR,edit,grading,fontTools; edit.Scene(1920,1080).frame(PIL.Image.new('RGB',(1920,1080)),90)"
    ffmpeg -hide_banner -version|sed -n '1p'
    "$blender" -b --factory-startup --disable-autoexec --python-exit-code 1 --python shoot.py -- proof > proof.log 2>&1
    python3 finish.py proof
    sha256sum CHECKSUMS.txt lamp.jpg "$REEL/proof.jsonl" > proof.ok
    echo PROOF_OK; date +%s.%N ;;
 full)
    sha256sum -c proof.ok
    [[ ! -e movie && ! -e report.json && ! -e "$REEL/timing.jsonl" ]]
    [[ -z "$(find "$REEL" -maxdepth 1 -name 'shot-*' -print -quit)" ]]
    mkdir "$REEL/started"
    trap 'touch "$REEL/aborted"; wait || true' EXIT
    python3 finish.py batch > grade.log 2>&1 &
    pid=$!
    "$blender" -b --factory-startup --disable-autoexec --python-exit-code 1 --python shoot.py -- full > render.log 2>&1
    touch "$REEL/render-complete"
    wait "$pid"
    trap - EXIT
    date +%s.%N
    python3 finish.py encode
    date +%s.%N ;;
 *) exit 2 ;;
esac
