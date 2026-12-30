"""Differential test for ABI 2. Run after blood/build.sh with the same TEA_TOOLS."""
import ctypes as ct
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
WASM = ROOT / "site" / "world.wasm"
MIN, MAX = -(2**31), 2**31 - 1
ARITY = {"room_abi": 1, "room_floor": 2, "room_eye": 1, "room_next": 4}

# Replay each full call, including previous native snapshots, in a fresh instance.
# The first divergence identifies the exact failing input without a cascade.
NODE = """
const fs = require('node:fs'), assert = require('node:assert/strict');
const moduleFile = new WebAssembly.Module(fs.readFileSync(process.argv[1]));
assert.deepEqual(WebAssembly.Module.imports(moduleFile), []);
const e = new WebAssembly.Instance(moduleFile, {}).exports;
if (e.__wasm_call_ctors) e.__wasm_call_ctors();
const {arity, vectors} = JSON.parse(fs.readFileSync(0,'utf8'));
for (const [name, n] of Object.entries(arity)) assert.equal(e[name].length, n, name);
for (const [name, args, expected] of vectors) {
  assert.equal(e[name](...args), expected, name + '(' + args.join(', ') + ')');
}
"""


def native_build(tmp):
    src = ROOT / "blood"
    tools = Path(os.environ.get("TEA_TOOLS") or src / ".build").resolve()
    llvm = tools / "llvm" / "usr" / "lib"
    env = os.environ.copy()
    env["PATH"] = os.pathsep.join([str(tools / "blood26"), str(llvm / "llvm-19/bin"), env["PATH"]])
    libs = [str(llvm / "x86_64-linux-gnu"), str(llvm / "llvm-19/lib")]
    if env.get("LD_LIBRARY_PATH"):
        libs.append(env["LD_LIBRARY_PATH"])
    env["LD_LIBRARY_PATH"] = os.pathsep.join(libs)
    env.update(BLOOD_CACHE_DIR=str(tmp / "cache"), BLOOD_TOOLCHAIN="local", TMPDIR=str(tmp))
    env["BLOOD_CC"] = shutil.which("clang", path=env["PATH"]) or "clang"
    source = tmp / "source"
    source.mkdir()
    for f in src.glob("*.blood"):
        shutil.copyfile(f, source / f.name)
    version = subprocess.check_output(["blood", "--version"], env=env, cwd=source, text=True)
    if not version.startswith("blood 0.0.26 "):
        raise RuntimeError(version)
    lib = tmp / "world.so"
    subprocess.run(["blood", "build", "room.root", "--emit", "cdylib", "--opt", "z",
                    "--offline", "-o", str(lib)], cwd=source, env=env, check=True)
    return ct.CDLL(str(lib))


def cases(lib):
    vectors = []
    for name, n in ARITY.items():
        fn = getattr(lib, name)
        fn.argtypes, fn.restype = [ct.c_int32] * n, ct.c_int32
    lib.blood_last_trap_code.argtypes = []
    lib.blood_last_trap_code.restype = ct.c_int32

    def call(name, *args):
        if len(args) != ARITY[name] or any(not MIN <= x <= MAX for x in args):
            raise ValueError((name, args))
        value = getattr(lib, name)(*args)
        trap = lib.blood_last_trap_code()
        if trap:
            raise RuntimeError((name, args, "native trap", trap))
        vectors.append((name, args, value))
        return value

    def step(s, op, a=0, b=0):
        return call("room_next", s, op, a, b)

    def check(got, want):
        if got != want:
            raise AssertionError((vectors[-1], "expected", want))

    check(call("room_abi", 0), 2)
    home = step(0, 0)
    check(call("room_eye", home), 158)

    # Cartesian edge sweeps, including the closest point on either side in cm.
    xs = {0, MIN, MAX}
    zs = {0, MIN, MAX}
    for d in (-1, 0, 1):
        xs.update(sign * (x + d) for sign in (-1, 1)
                  for x in (171, 238, 300, 326, 426, 456, 636, 417, 545, 627, 278, 61, 478, 242, 370, 396, 566))
        zs.update(z + d for z in (-894, -839, -781, -762, -739, -621, -494, -386, -286, -250, -54, -9, 66, 298,
                                   317, 391, 593, 657, 690, 910, 950))
    for x in sorted(xs):
        for z in sorted(zs):
            allowed = call("room_floor", x, z)
            dest = step(home, 2, x, z)
            check(dest, (x + 640) | ((z + 1024) << 11) if allowed else home)
            check(call("room_eye", dest), 158)

    # All cushions, both heights, all 12 headings and wrap in both directions.
    for low in (0, 1):
        for seat in range(1, 17):
            start = s = step(step(home, 6, low), 3, seat)
            check((s >> 22) & 15, min(15, seat))
            if seat > 14:
                check((s & 2047) - 640, -198 if seat == 15 else -18)
                check(((s >> 11) & 2047) - 1024, -797)
            for turn in (-1, 1):
                for _ in range(12):
                    check(call("room_eye", s), 99)
                    check(step(s, 1, 16, -16), s)
                    check(call("room_eye", step(s, 5)), 121 if low else 158)
                    s = step(s, 4, turn)
                check(s, start)
            check(step(s, 0), home)
            check(call("room_eye", s ^ 1), -1)  # Cushion shifted by one cm.

    for s in (home, step(home, 2, 0, 317), step(home, 2, 171, 593), step(home, 3, 14), step(home, 3, 16), step(home, 2, 480, -622)):
        for dx in range(-17, 18):
            for dz in range(-17, 18):
                moved = step(s, 1, dx, dz)
                if abs(dx) > 16 or abs(dz) > 16:
                    check(moved, -1)
                elif call("room_eye", moved) < 0:
                    raise AssertionError(vectors[-2])
    for s in (MIN, -1, 0, home | (15 << 22), home | (12 << 26), MAX):
        check(call("room_eye", s), -1)
        for op in range(1, 7):
            check(step(s, op, 1), -1)
        check(step(s, 0), home)
    for op in (MIN, -1, 1, 3, 4, 6, 7, MAX):
        for value in (MIN, -17, 17, MAX):
            check(step(home, op, value, value), -1)
    return vectors


if __name__ == "__main__":
    if not WASM.is_file():
        raise SystemExit("Run blood/build.sh first.")
    with tempfile.TemporaryDirectory(prefix="tea-native-") as tmp:
        vectors = cases(native_build(Path(tmp)))
        subprocess.run(["node", "-e", NODE, str(WASM)], check=True, text=True,
                       input=json.dumps(dict(arity=ARITY, vectors=vectors)))
    print(f"Native/WASM parity passed for {len(vectors)} calls across {len(ARITY)} exports.")

