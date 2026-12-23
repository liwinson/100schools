"""Reassemble, verify, and unpack the frozen School snapshot (Python 3)."""
from hashlib import sha256
from pathlib import Path
import zipfile

root = Path(__file__).resolve().parent
name = "Hundred-Schools-Illustrated-v837.zip"
archive = root / name
temporary = root / (name + ".tmp")
expected = "bf8d5b61f9d35cfe4e313755726dbc09047e7e51b8b281b38b41d9e554e8cb76"
digest = sha256()
try:
    with temporary.open("wb") as output:
        for index in range(4):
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
        if p.is_absolute() or ".." in p.parts or p.parts[0] != "illustrated-v837":
            raise SystemExit("Unexpected archive path; nothing unpacked.")
    bundle.extractall(root)
print(root / "illustrated-v837" / "index.html")
