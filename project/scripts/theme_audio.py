"""theme_audio.py — TOPIC audio for «چرا خمیازه مسریه؟»
The attached music.mp3 IS the background music: trimmed to voice length, 2 s fade-out, ducked ~20 dB under narration (≈14 dB in pauses).
SFX + paper sounds come from the fixed numpy library audio_synth.py and stay under the narration. The voice file is never modified.
usage: python theme_audio.py <voice_48k.wav> <music.mp3> <out_mix.wav> [duration=47.31]
"""
import sys, math, subprocess, wave
import numpy as np
from audio_synth import *

DUR = float(sys.argv[4]) if len(sys.argv) > 4 else 47.31
N = int(DUR * SR)

def read_wav_stereo(path):
    w = wave.open(path, 'rb'); assert w.getframerate() == SR
    d = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    return d.reshape(-1, 2) if w.getnchannels() == 2 else np.stack([d, d], axis=1)

voice = read_wav_stereo(sys.argv[1])[:N]
if len(voice) < N: voice = np.pad(voice, ((0, N - len(voice)), (0, 0)))
vm = voice.mean(axis=1)

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
mus = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)[:N]
if len(mus) < N: mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
mus = mus.copy()

# narration activity envelope (same detector as audio_synth.mix_with_voice)
win = int(0.04 * SR)
env = np.sqrt(np.convolve(vm.astype(np.float64) ** 2, np.ones(win) / win, mode='same') + 1e-10)
env_db = 20 * np.log10(env + 1e-9)
active = np.clip((env_db + 42) / 14, 0, 1)
dk = np.empty(N); d = 0.0
att = 1 - math.exp(-1 / (0.03 * SR)); rel = 1 - math.exp(-1 / (0.35 * SR))
for i in range(N):
    tgt = active[i]; d += (tgt - d) * (att if tgt > d else rel); dk[i] = d

rms_db = lambda x: 10 * np.log10(np.mean(x ** 2) + 1e-12)
speech = active > 0.7; pause = active < 0.10
v_speech_db = rms_db(vm[speech])
m_speech_db = rms_db(mus.mean(axis=1)[speech])
m_pause_db = rms_db(mus.mean(axis=1)[pause])
g_speech = v_speech_db - 20.0 - m_speech_db
g_pause = v_speech_db - 14.0 - m_pause_db
print(f'voice speech RMS {v_speech_db:.2f} dB | music speech-window {m_speech_db:.2f} dB, pause-window {m_pause_db:.2f} dB')
print(f'music gain: speech {g_speech:.2f} dB, pause {g_pause:.2f} dB  (pause is {g_pause - g_speech:+.2f} dB vs speech)')
g_lin = 10 ** ((g_pause + (g_speech - g_pause) * dk) / 20)
fo = int(2.0 * SR)
fade = np.ones(N); fade[-fo:] = 0.5 * (1 + np.cos(np.linspace(0, np.pi, fo)))
# tiny fade-in on the music so it doesn't start with a click
fi = int(0.35 * SR); fade[:fi] *= np.linspace(0, 1, fi)
mus_out = mus * (g_lin * fade)[:, None]

sfx = np.zeros(N); paper = np.zeros(N)
CUTS = [13.95, 26.05, 31.55, 35.55, 40.20, 44.10]
for tc in CUTS:
    place(sfx, tc - 0.2, whoosh(0.55, 380, 3200, True, 0.26), 1.0)
    place(paper, tc - 0.25, paper_peel(0.4, 0.34), 1.0)
# soft impacts: yawn opens, red cross, stamp «تأیید نشد», «۰→۱», stamp «قطعی نیست», ink finale
for (t0, a) in [(3.08, 0.24), (18.60, 0.24), (18.72, 0.28), (36.70, 0.0), (39.27, 0.30), (44.12, 0.30)]:
    if a > 0: place(sfx, t0, impact(a), 1.0)
POPS = [2.95, 3.10, 3.50, 5.62, 5.70, 7.38, 7.42, 7.45, 9.66, 10.42, 11.68, 12.62, 14.37, 14.42, 16.42, 17.02, 19.57, 19.64, 20.60, 21.90, 23.13, 25.50, 25.62, 26.22, 26.42, 26.45, 27.02, 28.28, 28.95, 29.15, 29.90, 30.36, 31.74, 32.40, 33.42, 34.78, 35.87, 37.24, 37.90, 38.68, 39.35, 39.62, 40.50, 41.76, 42.78, 43.30, 44.28, 45.50, 46.34, 46.80]
for k, t0 in enumerate(POPS):
    place(paper, t0, paper_flip_card(0.30 * (1.0 if k % 2 == 0 else 0.85)), 1.0)
for t0 in [7.25, 13.6, 18.9, 22.9, 25.9, 27.9, 31.3, 35.3, 39.9, 43.9, 46.8]:
    place(paper, t0, paper_peel(0.28, 0.26), 1.0)
step = 1.0 / 12.0
for k in range(int(DUR / step)):
    if rng.random() < 0.55:
        place(paper, k * step, paper_sound(0.05, 0.8 + rng.random() * 0.6, 0.035 + 0.045 * rng.random()), 1.0)

def norm_peak(x, peak):
    x = x[:N] if len(x) >= N else np.pad(x, (0, N - len(x)))
    return x / (np.max(np.abs(x)) + 1e-9) * peak
sfx_n = norm_peak(sfx, 0.5); pap_n = norm_peak(paper, 0.42)
duck_s = 1.0 - 0.38 * dk; duck_p = 1.0 - 0.35 * dk
mix = voice.astype(np.float64) + mus_out + (sfx_n * 0.85 * duck_s)[:, None] + (pap_n * 0.90 * duck_p)[:, None]
mix = np.tanh(mix * 1.05) / 1.05
fi2, fo2 = int(0.02 * SR), int(0.06 * SR)
mix[:fi2] *= np.linspace(0, 1, fi2)[:, None]; mix[-fo2:] *= np.linspace(1, 0, fo2)[:, None]
pcm = np.clip(mix * 32767.0, -32767, 32767).astype(np.int16)
wf = wave.open(sys.argv[3], 'wb'); wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes()); wf.close()
m_only_db = 20 * np.log10(np.sqrt(np.mean((mus_out.mean(axis=1)[speech]) ** 2)) + 1e-12)
p_only_db = 20 * np.log10(np.sqrt(np.mean((mus_out.mean(axis=1)[pause]) ** 2)) + 1e-12)
print(f'after gains: music in speech {m_only_db:.2f} dB RMS (voice {v_speech_db:.2f} → {v_speech_db - m_only_db:.1f} dB below), in pauses {p_only_db:.2f} dB ({v_speech_db - p_only_db:.1f} dB below)')
print('mix written', sys.argv[3], 'len', DUR)
