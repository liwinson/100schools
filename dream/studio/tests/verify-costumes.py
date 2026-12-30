"""Compare the release ZIPs, the Blender studio and tested web files.

From dream/studio, run
    python tests/verify-costumes.py path/to/studio.zip path/to/preview.zip build/proof.json
Use the companion export and Dream-Campus HTML from the same trusted build.
Needs NumPy and zstandard. The Blender DNA field numbers below apply to the
checked Blender 4.0.2 Linux x86-64 build only. A writer change MUST stop
this check until the new field layout has been verified in Blender.
"""
import argparse
import base64
from collections import Counter
import gzip
import hashlib
import json
from pathlib import Path
import re
import struct
from zipfile import ZipFile

import numpy as np
import zstandard as zstd


def scene_data(archive):
    """Read geometry without starting Blender or executing embedded code."""
    with archive.open("Dream-Residents.blend") as stream:
        with zstd.ZstdDecompressor().stream_reader(stream, read_across_frames=True) as reader:
            scene = reader.read()
    assert scene[:12] == b"BLENDER-v400"
    counts = Counter()
    blocks = {}
    offset = 12
    active = None
    while offset < len(scene):
        code, length, _, dna, records = struct.unpack_from("<4sIQII", scene, offset)
        offset += 24
        assert offset + length <= len(scene)
        kind = code.rstrip(b"\0").decode("ascii")
        counts[kind] += 1
        if kind != "DATA":
            active = None
        if kind == "ME":
            key = scene[offset + 42 : offset + 106].split(b"\0")[0].decode("ascii")
            assert key.endswith(".portrait")
            active = key.removesuffix(".portrait")
            assert active not in blocks
            blocks[active] = []
        if kind == "DATA" and active and records > 100:
            blocks[active].append((offset, length, dna, records))
        offset += length
    assert counts["ENDB"] == 1 and kind == "ENDB" and counts["LI"] == 0
    assert counts["MA"] == 1 and counts["ME"] == 46
    return scene, blocks, counts


def files_in_tour(archive):
    html = archive.read("Dream-Campus.html")
    pairs = re.findall(
        rb'"(cast-[a-z0-9-]+\.bin)":\["application/octet-stream","([^"]+)"\]', html
    )
    files = {name.decode(): base64.b64decode(b, validate=True) for name, b in pairs}
    assert len(files) == len(pairs) == 50
    host = re.findall(rb'DreamProprietor="data:application/octet-stream;base64,([^"]+)', html)
    assert len(host) == 1
    files["cast-old-null.bin"] = base64.b64decode(host[0], validate=True)
    return files


def costumes(compressed):
    data = gzip.decompress(compressed)
    assert data[:4] == b"DC02"
    count, = struct.unpack_from("<I", data, 4)
    offset = 8
    assert 1 <= count <= 46

    def read(kind, length):
        nonlocal offset
        buf = np.frombuffer(data, kind, length, offset)
        offset += buf.nbytes
        return buf

    for _ in range(count):
        length, = struct.unpack_from("<I", data, offset)
        offset += 4
        assert 0 < length <= 8192
        meta = json.loads(data[offset : offset + length])
        offset += length
        n, t = meta["points"], meta["tris"]
        assert meta["v"] == 2 and 0 < n < 65536 and 0 < t <= 150000
        points = np.cumsum(read("<i2", 3*n), dtype=np.int64).astype(np.int16).reshape(3, n).T
        read("i1", 2*n)
        colors = read("u1", 3*n).reshape(3, n).T
        group, finish = read("u1", 2*n).reshape(2, n)
        tex = read("<u2", 2*n).reshape(2, n).T
        faces = np.cumsum(read("<i2", 3*t), dtype=np.int64).astype(np.uint16).reshape(t, 3)
        assert group.max() < len(meta["joints"]) <= 32
        assert len(np.unique(colors, axis=0)) > 8
        assert faces.max() < n
        assert (finish[faces] == finish[faces[:, :1]]).all()
        a, b, c = points.astype(np.int64)[faces].transpose((1, 0, 2))
        assert np.any(np.cross(b-a, c-a), axis=1).all(), meta["name"]
        yield meta, points, finish, tex, faces
    assert offset == len(data)


def compare(scene, blocks, points, finish, tex, faces):
    n, t = len(points), len(faces)

    def array(dna, size, dtype, channels):
        offsets = [o for o, length, d, count in blocks
                   if d == dna and count == size and length == size*channels*np.dtype(dtype).itemsize]
        assert len(offsets) == 1, (dna, size, offsets)
        return np.frombuffer(scene, dtype, size*channels, offsets[0]).reshape(size, channels)

    pos = array(823, n, "<f4", 3)
    dye = array(332, n, "u1", 4)
    surface = array(325, n, "<i4", 1)
    loops = array(821, t*3, "<f4", 2)
    xyz = np.stack([pos[:, 0], pos[:, 2], -pos[:, 1]], axis=1)
    assert np.isfinite(xyz).all() and np.abs(xyz).max() < 3.25
    assert np.array_equal(np.rint(xyz*10000).astype(np.int16), points)
    assert np.array_equal(surface[:, 0], finish)
    assert (dye[:, 3] == 255).all() and len(np.unique(dye[:, :3], axis=0)) > 5
    packed = np.rint(np.clip(loops, 0, 1)*65535).astype(int)
    assert np.abs(packed - tex[faces.ravel()].astype(int)).max() <= 1
    return float(np.max(np.abs(xyz - points.astype(float)/10000)))


def audit(studio, tour, proof):
    with ZipFile(studio) as src, ZipFile(tour) as dst:
        register = json.loads(src.read("cast-register.json"))
        assert register["blender"] == "4.0.2"
        scene, blocks, counts = scene_data(src)
        assets = files_in_tour(dst)
    assert set(register["styles"]) == set(register["costs"]) == set(blocks)
    assert set(assets) == set(register["bundles"]) | {s["src"] for s in register["styles"].values()}
    stats = Counter()
    controls = {"close": {}, "walk": {}}
    worst = 0.0
    for key, compressed in assets.items():
        expected = proof["files"]["/"+key]
        assert len(compressed) == expected["size"]
        assert hashlib.sha256(compressed).hexdigest() == expected["sha"] == proof["chromium"]["sha256"][key]
        lod = "walk" if key in register["bundles"] else "close"
        for meta, points, finish, tex, faces in costumes(compressed):
            who = meta["name"]
            expected_key = register["styles"][who]["src" if lod == "close" else "walk"]
            assert expected_key == key and who not in controls[lod]
            budget = register["costs"][who][lod]
            assert budget == dict(vertices=len(points), triangles=len(faces), joints=len(meta["joints"]))
            hierarchy = []
            for i, (label, parent, *rest) in enumerate(meta["joints"]):
                assert (parent == -1 if i == 0 else 0 <= parent < i)
                assert len(rest) == 3 and np.isfinite(rest).all()
                hierarchy.append((label, parent))
            assert len(set(k for k, _ in hierarchy)) == len(hierarchy)
            controls[lod][who] = hierarchy
            stats[lod + "_triangles"] += len(faces)
            if lod == "close":
                worst = max(worst, compare(scene, blocks[who], points, finish, tex, faces))
                stats["vertices"] += len(points)
                stats["corners"] += faces.size
                stats["markers"] += len(hierarchy) - 1
    assert controls["walk"] == {k:v for k, v in controls["close"].items() if k != "old-null"}
    assert set(controls["close"]) == set(blocks)
    assert counts["OB"] == len(blocks) + stats["markers"]
    return dict(stats, files=len(assets), meshes=len(blocks), objects=counts["OB"], max_error_m=worst)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Assertions must be enabled")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("studio", type=Path)
    parser.add_argument("tour", type=Path)
    parser.add_argument("proof", type=Path)
    args = parser.parse_args()
    print(json.dumps(audit(args.studio, args.tour, json.loads(args.proof.read_bytes())), indent=2))
