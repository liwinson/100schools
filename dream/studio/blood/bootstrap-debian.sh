#!/bin/sh
# Optional toolchain bootstrap for Debian 13 x86-64 with libLLVM-19 installed.
# Downloads are pinned and checked before extraction. No system changes.
set -eu
cd "$(dirname "$0")"
mkdir -p .build
cd .build
while read -r expected filename; do
  case "$filename" in
    toolchain.tgz) url='https://github.com/anomalyco/blood/releases/download/v0.0.26/blood-0.0.26-linux-x86_64.tar.gz' ;;
    *.deb) url="https://deb.debian.org/debian/pool/main/l/llvm-toolchain-19/$filename" ;;
    *) exit 1 ;;
  esac
  if ! test -f "$filename"; then
    curl -qfsSL --proto '=https' --max-time 180 "$url" -o "$filename.part"
    printf '%s  %s\n' "$expected" "$filename.part" | sha256sum -c -
    mv "$filename.part" "$filename"
  fi
done < ../checksums.txt
sha256sum -c ../checksums.txt
mkdir -p blood26 llvm
tar xzf toolchain.tgz -C blood26
while read -r _ filename; do
  case "$filename" in *.deb) dpkg-deb -x "$filename" llvm ;; esac
done < ../checksums.txt
