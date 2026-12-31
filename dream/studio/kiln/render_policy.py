"""Dream film routing. Inspect the whole edit before opening Blender."""
from fractions import Fraction
from pathlib import Path
from hashlib import sha256
import json, sys

LIMIT = 10
GPU = "Ask Winson about a Higgsfield or Colab GPU batch. Do not split it for CPU."

def cpu_window(total_frames, fps, first, stop):
    """Validate the planned length as well as [first, stop). One still is a proof."""
    if any(type(n) is not int for n in (total_frames, first, stop)):
        raise ValueError("Unknown frame count. " + GPU)
    if not 0 <= first < stop <= total_frames:
        raise ValueError("Select a nonempty interval inside the edit.")
    try:
        rate = Fraction(str(fps))
    except (TypeError, ValueError, ZeroDivisionError):
        raise ValueError("Unknown frame rate. " + GPU) from None
    if rate <= 0:
        raise ValueError("Invalid frame rate. " + GPU)
    if stop - first > 1 and total_frames > LIMIT * rate:
        raise ValueError("Video over 10 seconds. CPU can proof one still only. " + GPU)
    return range(first, stop)


def check_decision(record, route, scope, job):
    """Catch accidental launches. The actual authority is Winson's current reply."""
    if not isinstance(record, dict) or record.get("approved") is not True:
        raise ValueError("Ask Winson before rendering, including a proof.")
    if route not in ("cpu-still","higgsfield","colab") or record.get("route") != route:
        raise ValueError("The approved compute route is different.")
    if scope not in ("proof","full") or record.get("scope") not in (scope,"proof+full"):
        raise ValueError("This stage needs Winson's approval.")
    if route == "cpu-still" and (scope != "proof" or record["scope"] != "proof"):
        raise ValueError("Only an isolated approved still is eligible.")
    for key in ("decision","limit"):
        field=record.get(key)
        if not isinstance(field,str) or not field.strip() or field.strip().lower() in {"pending","tbd","none","unknown"}:
            raise ValueError("Record the approval reference and agreed budget first.")
    if record.get("job") != job:
        raise ValueError("The approved inputs do not match this job.")


def require(route, scope, job, directory):
    path=Path(directory)/"approval.json"
    try:
        entry=json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        raise ValueError("Paused. Ask Winson before any video work, including preview frames. No valid approval.json.") from None
    check_decision(entry,route,scope,job)


def still(directory,frame,width,samples):
    job=f"crossing-still-{frame}-{width}-{samples}"
    require("cpu-still","proof",job,directory)


def gpu_permission(directory, stage):
    import os
    route=os.environ.get("DREAM_GPU_ROUTE")
    if route not in ("higgsfield","colab"):
        raise ValueError("Choose only the GPU route approved for this batch.")
    fingerprint=sha256((Path(directory)/"CHECKSUMS.txt").read_bytes()).hexdigest()
    require(route,stage,fingerprint,directory)


if __name__ == "__main__":
    try:
        if len(sys.argv)!=2:raise ValueError("Choose proof or full.")
        gpu_permission(Path(__file__).resolve().parent,sys.argv[1])
    except (OSError,ValueError) as e:
        raise SystemExit(str(e)) from None
