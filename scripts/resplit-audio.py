#!/usr/bin/env python3
"""Re-cut batch recordings using Whisper word timestamps (no new TTS)."""
import json, re, unicodedata, subprocess, hashlib, sys
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parents[1]
TMP = ROOT / "audio-src/tmp"
OUT = ROOT / "public/audio"
CACHE = ROOT / "audio-src/cache.json"
BATCHES = ROOT / "audio-src/batches.json"
VOICE = "s0T0DT6EAPeX57MQpn3I"

def strip(s: str) -> str:
    s = unicodedata.normalize("NFC", s).replace("\u05BE", " ")
    return re.sub(r"[^\u05D0-\u05EA ]", "", s).strip()

def audio_key(s: str) -> str:
    s = unicodedata.normalize("NFC", s).strip()
    s = re.sub(r"^[\s.,!?…״\"']+|[\s.,!?…״\"']+$", "", s)
    return s

def load_wav(path: str, sr=16000):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"],
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]
    )
    return float(out)

def cut(src: Path, dest: Path, start: float, end: float):
    dest.parent.mkdir(parents=True, exist_ok=True)
    subprocess.check_call(
        [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{start:.3f}", "-to", f"{end:.3f}", "-i", str(src),
            "-af", "afade=t=in:d=0.02,areverse,afade=t=in:d=0.06,areverse",
            "-ac", "1", "-ar", "24000", "-b:a", "40k", str(dest),
        ]
    )

def file_for(speech: str) -> str:
    h = hashlib.sha1(f"{VOICE}|{speech}".encode()).hexdigest()[:12]
    return f"{h}.mp3"

def estimate_words(n: int, start: float, end: float, letters: list[int]) -> list[float]:
    total = max(sum(letters), 1)
    t = start
    out = [round(start, 3)]
    span = max(end - start, 0.05)
    for L in letters[:-1]:
        t += span * ((L + 0.6) / (total + 0.6 * len(letters)))
        out.append(round(t, 3))
    out.append(round(end, 3))
    return out

def best_span(words, item_plain, start_i, max_extra=3):
    """Find a consecutive span of whisper words matching item_plain, starting at or after start_i."""
    target = item_plain.replace(" ", "")
    n_tgt = max(1, len(item_plain.split()))
    best = None
    # allow a small skip of leftover words from a previous mismatch
    for skip in range(0, 4):
        i0 = start_i + skip
        if i0 >= len(words):
            break
        acc = ""
        for j in range(i0, min(len(words), i0 + n_tgt + max_extra + 2)):
            acc += words[j][0]
            cand = acc.replace(" ", "")
            # ratio
            import difflib
            r = difflib.SequenceMatcher(None, cand, target).ratio()
            # length prior: prefer similar letter counts
            if not target:
                continue
            length_pen = abs(len(cand) - len(target)) / max(len(target), 1)
            score = r - 0.15 * length_pen - 0.02 * skip
            if best is None or score > best[0]:
                best = (score, i0, j, r, skip)
            if len(cand) > len(target) + 6 and r < 0.4:
                break
        # if we already have a great match, stop skipping
        if best and best[0] >= 0.85 and skip == 0:
            break
    return best  # score, i0, j, r, skip

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    model_name = "small"
    only = []
    for a in sys.argv[1:]:
        if a in ("small", "base", "medium", "large-v3", "tiny"):
            model_name = a
        else:
            only.append(a)
    batches = {b["id"]: b for b in json.loads(BATCHES.read_text())}
    cache = json.loads(CACHE.read_text())
    print(f"loading whisper {model_name}…", flush=True)
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    report = []
    ids = sorted([p.stem for p in TMP.glob("*.mp3") if p.stem in batches])
    if only:
        ids = [i for i in ids if i in only]
        if not ids:
            raise SystemExit(f"no matching batches: {only}")
    print(f"batches with source audio: {ids}", flush=True)
    for bid in ids:
        src = TMP / f"{bid}.mp3"
        items = batches[bid]["items"]
        print(f"\n=== {bid} ({len(items)} items, {duration(src):.1f}s) ===", flush=True)
        audio = load_wav(str(src))
        segs, info = model.transcribe(audio, language="he", word_timestamps=True, beam_size=5, vad_filter=False)
        words = []  # (plain, start, end)
        for seg in segs:
            for w in seg.words or []:
                pl = strip(w.word)
                if not pl:
                    continue
                words.append((pl, float(w.start), float(w.end)))
        print(f"  whisper words: {len(words)}", flush=True)
        cur = 0
        total = duration(src)
        cuts = []
        for i, speech in enumerate(items):
            exp = strip(speech)
            match = best_span(words, exp, cur)
            if not match or match[0] < 0.45:
                print(f"  ✗ {i} no match ({match[0] if match else 0:.2f}) {exp!r}", flush=True)
                cuts.append(None)
                continue
            score, i0, j, r, skip = match
            start = words[i0][1]
            end = words[j][2]
            heard = " ".join(w[0] for w in words[i0 : j + 1])
            print(f"  {'✓' if r >= 0.7 else '?'} {i} r={r:.2f} {start:.2f}-{end:.2f} {exp} | {heard}", flush=True)
            cuts.append((start, end, r, heard))
            cur = j + 1
        # write clips for successful matches; if a hole is surrounded by good matches, leave existing
        for i, speech in enumerate(items):
            c = cuts[i]
            if not c or c[2] < 0.7:
                report.append((bid, i, 0 if not c else c[2], speech, "" if not c else c[3]))
                continue
            start, end, r, heard = c
            prev_end = 0 if i == 0 or not cuts[i - 1] else cuts[i - 1][1]
            next_start = total if i == len(items) - 1 or not (i + 1 < len(cuts) and cuts[i + 1]) else cuts[i + 1][0]
            ss = max((prev_end + start) / 2, start - 0.12, 0)
            ee = min((end + next_start) / 2, end + 0.22, total)
            if ee <= ss + 0.08:
                print(f"  skip too short {i}", flush=True)
                continue
            fname = file_for(speech)
            dest = OUT / fname
            cut(src, dest, ss, ee)
            letters = [len(strip(w)) for w in speech.split()]
            rel = [round(t - ss, 3) for t in estimate_words(len(letters), start, end, letters or [1])]
            entry = {
                "file": fname,
                "speech": speech,
                "voice": VOICE,
                "model": "eleven_v3",
                "dur": round(ee - ss, 3),
            }
            if len(speech.split()) > 1:
                entry["words"] = rel
            cache[audio_key(speech)] = entry
            report.append((bid, i, r, speech, heard))
    CACHE.write_text(json.dumps(dict(sorted(cache.items())), ensure_ascii=False, indent=1) + "\n")
    bad = [x for x in report if x[2] < 0.7]
    print(f"\nrewrote clips; {len(bad)} still weak (<0.7):")
    for bid, i, r, sp, heard in bad:
        print(f"  {bid}[{i}] {r:.2f} {strip(sp)} | {heard}")

if __name__ == "__main__":
    main()
