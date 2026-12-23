# /// script
# requires-python = ">=3.12"
# dependencies = ["vieneu==3.7.1", "tokenizers<1", "lameenc", "librosa"]
# ///
"""Records game 1's narration: the advice of every hazard popup (HAZARD_POPUP in game.js), word
for word, into assets/audio/voice/<id>.mp3. The voice is VieNeu-TTS v3 Turbo's "Trúc Ly"
(Apache 2.0, https://github.com/pnnbao97/VieNeu-TTS), raised a little to sound like the mascot.
It runs on this computer; the first run downloads the model (about 600 MB).

Run it again after changing a sentence, then raise ?v= on the clips in lessons.js:
  uv run scripts/make-voice.py [id ...]
"""
import re
import sys
from pathlib import Path

import lameenc
import librosa
import numpy as np
from vieneu import Vieneu

RATE = 48000
RAISE = 1.1  # pitch and speed
TAKES = 5  # the voice reads a little differently each time; the middle length is kept

game = Path(__file__).resolve().parent.parent / 'public/games/gamedoan'
table = re.search(r'const HAZARD_POPUP=\{(.*?)\n\};', (game / 'game.js').read_text('utf-8'), re.S)
lines = re.findall(r"^\s*'?([\w-]+)'?:\['[^']*','([^']*)'\]", table[1], re.M)
assert lines, 'HAZARD_POPUP not found in game.js'


def polish(sound):
    """Cuts the silence round the sentence and brings every clip to the same loudness."""
    sound, _ = librosa.effects.trim(sound, top_db=38, frame_length=2048, hop_length=256)
    sound = np.pad(sound, (int(0.06 * RATE), int(0.12 * RATE)))
    voiced = sound[np.abs(sound) > np.abs(sound).max() * 0.05]
    sound = sound * (0.13 / np.sqrt((voiced**2).mean()))
    return sound * min(1, 0.95 / np.abs(sound).max())


def mp3(sound):
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(96)
    encoder.set_in_sample_rate(44100)
    encoder.set_channels(1)
    encoder.set_quality(2)
    sound = np.clip(librosa.resample(sound, orig_sr=RATE, target_sr=44100), -1, 1)
    return encoder.encode((sound * 32767).astype(np.int16).tobytes()) + encoder.flush()


tts = Vieneu()
for name, text in lines:
    if sys.argv[1:] and name not in sys.argv[1:]:
        continue
    takes = [np.asarray(tts.infer(text, voice='Trúc Ly'), np.float32).squeeze() for _ in range(TAKES)]
    takes = [polish(librosa.resample(t, orig_sr=RATE * RAISE, target_sr=RATE)) for t in takes]
    takes.sort(key=len)
    sound = takes[TAKES // 2]
    data = bytes(mp3(sound))
    (game / f'assets/audio/voice/{name}.mp3').write_bytes(data)
    print(name, [round(len(t) / RATE, 2) for t in takes], len(data), 'bytes', text, flush=True)
