"""Synthesizes an ORIGINAL royalty-free ambient piano piece + two soft sound effects.

Run: python3 scripts/generate_audio.py   (needs numpy + ffmpeg)
You can replace public/audio/our-song.mp3 with any music you have the rights to.
"""
import os
import subprocess
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio")
os.makedirs(OUT, exist_ok=True)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def piano(freq, dur, vel=0.5):
    t = np.arange(int(SR * dur)) / SR
    env = np.exp(-t * 1.6) * (1 - np.exp(-t * 300))
    tone = sum((0.6 ** k) * np.sin(2 * np.pi * freq * (k + 1) * t * (1 + 0.0004 * k)) for k in range(5))
    return vel * env * tone


def pad(freqs, dur):
    t = np.arange(int(SR * dur)) / SR
    env = np.minimum(1, t / 2.5) * np.minimum(1, (dur - t) / 2.5)
    s = np.zeros_like(t)
    for f in freqs:
        for det in (-0.6, 0.6):
            s += np.sin(2 * np.pi * (f + det) * t + np.sin(2 * np.pi * 0.2 * t))
    return 0.05 * env * s / len(freqs)


def reverb(x, decay=0.45):
    out = x.copy()
    for d, g in ((1499, 0.5), (2203, 0.4), (3307, 0.33), (4999, 0.26), (7411, 0.2)):
        out[d:] += decay * g * x[:-d]
    return out


def song():
    bpm = 66
    beat = 60 / bpm
    # A gentle progression: Fmaj7 - Am7 - Dm9 - Cadd9 (x4) in F major
    chords = [
        [53, 57, 60, 64],
        [57, 60, 64, 67],
        [50, 57, 60, 64],
        [48, 55, 62, 64],
    ]
    melody = [72, 69, 67, 69, 72, 74, 72, 67, 69, 72, 76, 74, 72, 69, 67, 64]
    bars = 16
    total = bars * 4 * beat + 4
    L = np.zeros(int(SR * total))
    R = np.zeros_like(L)

    def add(buf, sig, start):
        i = int(start * SR)
        n = min(len(sig), len(buf) - i)
        buf[i:i + n] += sig[:n]

    for b in range(bars):
        ch = chords[b % 4]
        t0 = b * 4 * beat
        p = pad([midi(n) for n in ch], 4 * beat + 2.5)
        add(L, p, t0)
        add(R, p, t0)
        # arpeggio
        for k, n in enumerate(ch + [ch[1] + 12]):
            s = piano(midi(n), 3.5, 0.12)
            add(L if k % 2 else R, s, t0 + k * beat * 0.75)
            add(R if k % 2 else L, s * 0.6, t0 + k * beat * 0.75)
        add(L, piano(midi(ch[0] - 12), 5, 0.2), t0)
        add(R, piano(midi(ch[0] - 12), 5, 0.2), t0)
        if b >= 4:
            m = melody[(b * 2) % len(melody)]
            m2 = melody[(b * 2 + 1) % len(melody)]
            add(L, piano(midi(m), 3, 0.16), t0 + beat * 0.5)
            add(R, piano(midi(m), 3, 0.16), t0 + beat * 0.5)
            add(L, piano(midi(m2), 3, 0.13), t0 + beat * 2.5)
            add(R, piano(midi(m2), 3, 0.13), t0 + beat * 2.5)
    L, R = reverb(L), reverb(R)
    fade = int(SR * 3)
    for ch in (L, R):
        ch[:int(SR * 0.5)] *= np.linspace(0, 1, int(SR * 0.5))
        ch[-fade:] *= np.linspace(1, 0, fade)
    st = np.stack([L, R], 1)
    return st / np.max(np.abs(st)) * 0.8


def paper():
    n = int(SR * 0.9)
    t = np.arange(n) / SR
    noise = np.random.default_rng(1).standard_normal(n)
    # simple low-pass via cumulative moving average
    k = 40
    lp = np.convolve(noise, np.ones(k) / k, mode="same")
    env = np.sin(np.pi * np.minimum(1, t / 0.9)) ** 2
    s = (lp * 3 + noise * 0.15) * env
    return np.stack([s, s], 1) / np.max(np.abs(s)) * 0.35


def chime():
    sig = sum(piano(midi(n), 3, 0.3) for n in (84, 88, 91, 96))
    sig = reverb(sig)
    return np.stack([sig, sig], 1) / np.max(np.abs(sig)) * 0.4


def write(name, data):
    wav = os.path.join(OUT, name + ".wav")
    with wave.open(wav, "w") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((data * 32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-b:a", "128k", os.path.join(OUT, name + ".mp3")], check=True)
    os.remove(wav)
    print("wrote", name + ".mp3")


if __name__ == "__main__":
    write("our-song", song())
    write("envelope-open", paper())
    write("chime", chime())
