# tools/audio/vosk_words.py: word times from Vosk (free, offline) for tools/audio/lipsync.mjs. stdin JSON [{file, text}], stdout JSON {file: [[word, start, end], ...]}.
# The recogniser is told the line's own words, so it only has to find when each is said. Set up: docs/AUDIO.md, "Lip tracks".
import sys, json, subprocess, re
from vosk import Model, KaldiRecognizer, SetLogLevel
SetLogLevel(-1)
model = Model(sys.argv[1]); out = {}
for item in json.load(sys.stdin):
    words = [w for w in re.findall(r"[a-z']+", item['text'].lower())]
    vocab = [w for w in dict.fromkeys(words) if model.vosk_model_find_word(w) >= 0] if hasattr(model, 'vosk_model_find_word') else list(dict.fromkeys(words))
    rec = KaldiRecognizer(model, 16000, json.dumps([' '.join(vocab), '[unk]'])) if vocab else KaldiRecognizer(model, 16000)
    rec.SetWords(True)
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', item['file'], '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    res = []
    for i in range(0, len(pcm), 8000):
        if rec.AcceptWaveform(pcm[i:i + 8000]): res += json.loads(rec.Result()).get('result', [])
    res += json.loads(rec.FinalResult()).get('result', [])
    out[item['file']] = [[r['word'], r['start'], r['end']] for r in res]
json.dump(out, sys.stdout)
