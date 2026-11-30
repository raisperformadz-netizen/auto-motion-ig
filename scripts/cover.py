"""Pick a cover frame: middle of the 'stamp' scene if present, else 40% of the video."""
import json, subprocess, sys
t = json.load(open("src/data/timing.json"))
ms = t["totalMs"] * 0.4
for l in t["lines"]:
    if l["scene"] == "stamp":
        ms = l["startMs"] + 700
        break
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-ss", f"{ms/1000:.2f}", "-i", sys.argv[1], "-frames:v", "1", "-q:v", "2", sys.argv[2]])
print("cover at", ms)
