"""Reassemble, verify, and unpack the frozen School snapshot (Python 3)."""
from hashlib import sha256
from pathlib import Path
import zipfile

root = Path(__file__).resolve().parent
name = "Hundred-Schools-Illustrated-v812.zip"
archive = root / name
temporary = root / (name + ".tmp")
expected = "498cdb99ec6c6a0956f3a249356a08640e144e50a077373707add4ee970f791f"
digest = sha256()
try:
    with temporary.open("wb") as output:
        for index in range(12):
            with (root / "parts" / f"{name}.part-{index:02d}").open("rb") as source:
                while chunk := source.read(1024 * 1024):
                    output.write(chunk)
                    digest.update(chunk)
    if digest.hexdigest() != expected:
        raise SystemExit("Checksum mismatch; download the repository again.")
    temporary.replace(archive)
finally:
    temporary.unlink(missing_ok=True)

with zipfile.ZipFile(archive) as bundle:
    for member in bundle.namelist():
        p = Path(member)
        if p.is_absolute() or ".." in p.parts or p.parts[0] != "illustrated-v812":
            raise SystemExit("Unexpected archive path; nothing unpacked.")
    bundle.extractall(root)
print(root / "illustrated-v812" / "index.html")
