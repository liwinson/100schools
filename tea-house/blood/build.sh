#!/bin/sh
set -eu
cd "$(dirname "$0")"
export BLOOD_TOOLCHAIN=local
# Blood requires an out-of-checkout cache. Respect externally set caches.
if [ -z "${BLOOD_CACHE_DIR:-}" ]; then
  BLOOD_CACHE_DIR=$(mktemp -d "${TMPDIR:-/tmp}/teahouse-blood.XXXXXXXX")
  export BLOOD_CACHE_DIR
  trap 'node -e "require(\"node:fs\").rmSync(process.argv[1],{force:true,recursive:true})" "$BLOOD_CACHE_DIR"' EXIT
fi
export PATH="$PWD/.build/blood26:$PWD/.build/llvm/usr/lib/llvm-19/bin:$PATH"
export LD_LIBRARY_PATH="$PWD/.build/llvm/usr/lib/x86_64-linux-gnu:$PWD/.build/llvm/usr/lib/llvm-19/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export BLOOD_CC="${BLOOD_CC:-$(command -v clang)}"
export BLOOD_WASM_LD="${BLOOD_WASM_LD:-$(command -v wasm-ld)}"
blood --version | grep -F "blood 0.0.26 "
blood build tea.root --emit cdylib --target wasm32-unknown-unknown --opt z -o "${1:-tea.wasm}"
