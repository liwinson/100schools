#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/blood"
D="${RUNNER_TEMP:?}/campus-compiler"
mkdir -p "$D/bin"
curl --retry 3 -fsSL https://github.com/anomalyco/blood/releases/download/v0.0.26/blood-0.0.26-linux-x86_64.tar.gz -o "$D/toolchain.tgz"
head -n 1 ../../blood/checksums.txt | (cd "$D"; sha256sum -c -)
tar xzf "$D/toolchain.tgz" -C "$D/bin"
export PATH="$D/bin:/usr/lib/llvm-19/bin:$PATH"
export BLOOD_TOOLCHAIN=local BLOOD_CACHE_DIR="$D/cache"
export BLOOD_CC="$(command -v clang)" BLOOD_WASM_LD="$(command -v wasm-ld)"
blood --version | grep -F 'blood 0.0.26 '
blood build room.root --emit cdylib --target wasm32-unknown-unknown --opt z -o ../../site/campus.wasm
blood test --engine native --offline
# Build the indoor floor with the same verified compiler.
bash ../../blood/build.sh
