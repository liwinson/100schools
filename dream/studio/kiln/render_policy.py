"""Dream film routing. Inspect the whole edit before opening Blender."""
from fractions import Fraction

LIMIT = 10
GPU = "Queue the complete edit for a Higgsfield GPU batch. Do not split it for CPU."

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
