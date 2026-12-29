#!/bin/sh
set -eu
cd "$(dirname "$0")"
D=${TEA_TOOLS:-"$PWD/.build"}
export PATH="$D/blood26:$D/llvm/usr/lib/llvm-19/bin:$PATH"
export LD_LIBRARY_PATH="$D/llvm/usr/lib/x86_64-linux-gnu:$D/llvm/usr/lib/llvm-19/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export BLOOD_TOOLCHAIN=local
export BLOOD_CC="$(command -v clang)" BLOOD_WASM_LD="$(command -v wasm-ld)"
BLOOD_CACHE_DIR=$(mktemp -d "${TMPDIR:-/tmp}/seat-cache.XXXXXXXX")
export BLOOD_CACHE_DIR
trap 'rm -rf -- "$BLOOD_CACHE_DIR"' EXIT
blood --version | grep -F "blood 0.0.26 "
blood build room.root --emit cdylib --target wasm32-unknown-unknown --opt z -o ../site/world.wasm
blood test --engine native --offline
