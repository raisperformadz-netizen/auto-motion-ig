"""Generate voice over + word timings for an episode.

Usage:
  python3 scripts/tts.py episodes/ep001-harga-99.json            # real voice (Edge TTS)
  python3 scripts/tts.py episodes/ep001-harga-99.json --estimate # no network: estimated timings, silent

Writes:
  public/episode/voice.mp3   (real mode only)
  src/data/timing.json       (always) - read by the Remotion composition
"""
import asyncio
import json
import os
import subprocess
import sys
import tempfile

GAP_MS = 90          # pause between lines
TAIL_MS = 900         # breathing room after the last line
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ffprobe_ms(path: str) -> int:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=nw=1:nk=1", path,
    ]).decode().strip()
    return int(float(out) * 1000)


async def synth_line(text: str, voice: str, rate: str, pitch: str, out_path: str):
    import edge_tts

    comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    words = []
    with open(out_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 10_000
                dur = chunk["duration"] / 10_000
                words.append({"w": chunk["text"], "startMs": round(start), "endMs": round(start + dur)})
    return words


def estimate_line(text: str):
    words, t = [], 0
    for w in text.split():
        d = 120 + 55 * len(w.strip(",.?!:"))
        words.append({"w": w, "startMs": t, "endMs": t + d})
        t += d + 40
        if w[-1] in ",.?!:":
            t += 160
    return words, t


def main():
    ep_path = sys.argv[1]
    estimate = "--estimate" in sys.argv
    ep = json.load(open(ep_path))
    voice = ep.get("voice", "id-ID-ArdiNeural")
    rate = ep.get("rate", "+8%")
    pitch = ep.get("pitch", "+0Hz")

    lines_out, cursor = [], 0
    tmp = tempfile.mkdtemp()
    part_files = []

    for i, line in enumerate(ep["lines"]):
        text = line["say"]
        if estimate:
            words, dur = estimate_line(text)
        else:
            part = os.path.join(tmp, f"l{i:02d}.mp3")
            words = asyncio.run(synth_line(text, voice, rate, pitch, part))
            dur = ffprobe_ms(part)
            if words:  # cut the silence Edge TTS leaves at the end of each line
                dur = min(dur, words[-1]["endMs"] + 220)
            part_files.append((part, dur))
        # map spoken words -> on-screen words (captions may differ from spoken text)
        lines_out.append({
            "startMs": cursor,
            "endMs": cursor + dur,
            "scene": line["scene"],
            "caption": line.get("caption", text),
            "emphasis": line.get("emphasis", []),
            "words": [{**w, "startMs": w["startMs"] + cursor, "endMs": w["endMs"] + cursor} for w in words],
        })
        cursor += dur + GAP_MS

    total = cursor - GAP_MS + TAIL_MS
    timing = {
        "slug": ep["slug"],
        "totalMs": total,
        "hasVoice": not estimate,
        "handle": ep.get("handle", ""),
        "lines": lines_out,
    }

    if not estimate:
        os.makedirs(os.path.join(ROOT, "public/episode"), exist_ok=True)
        # build one track: each line placed at its start time
        inputs, filters = [], []
        for idx, ((part, _), ln) in enumerate(zip(part_files, lines_out)):
            inputs += ["-i", part]
            filters.append(f"[{idx}:a]adelay={ln['startMs']}|{ln['startMs']}[a{idx}]")
        mix = "".join(f"[a{i}]" for i in range(len(part_files)))
        filters.append(f"{mix}amix=inputs={len(part_files)}:normalize=0,apad=whole_dur={total/1000:.3f}[out]")
        subprocess.check_call([
            "ffmpeg", "-v", "error", "-y", *inputs,
            "-filter_complex", ";".join(filters), "-map", "[out]",
            "-ar", "44100", "-b:a", "192k", os.path.join(ROOT, "public/episode/voice.mp3"),
        ])

    os.makedirs(os.path.join(ROOT, "src/data"), exist_ok=True)
    with open(os.path.join(ROOT, "src/data/timing.json"), "w") as f:
        json.dump(timing, f, ensure_ascii=False, indent=1)
    print(f"ok: {len(lines_out)} lines, {total/1000:.1f}s, voice={'yes' if not estimate else 'estimated'}")


if __name__ == "__main__":
    main()
