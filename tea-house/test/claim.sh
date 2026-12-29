#!/usr/bin/env bash
set -e
umask 077
mkdir -p private
export PORT=$((13000 + RANDOM % 16000))
LOCAL_CLAIM=1 node tools/local.mjs >private/api-$PORT.log 2>&1 & server=$!
trap 'kill "$server" 2>/dev/null || true; tail -c 620 private/api-$PORT.log' EXIT
for i in $(seq 1 100); do test -s private/test-$PORT && break; sleep .1; done
timeout 40s python3 test/claim.py
