let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.08
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTranslateClick(enabled: boolean) {
  if (!enabled) return;
  playTone(620, 0, 0.07, 'sine', 0.04);
}

export function playCorrectSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0, 0.16, 'triangle', 0.08);
  playTone(659.25, 0.1, 0.18, 'triangle', 0.08);
  playTone(783.99, 0.2, 0.32, 'triangle', 0.09);
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  playTone(260, 0, 0.2, 'sawtooth', 0.045);
  playTone(215, 0.14, 0.28, 'sawtooth', 0.04);
}

export function playLifelineSound(enabled: boolean) {
  if (!enabled) return;
  playTone(440, 0, 0.1, 'sine', 0.06);
  playTone(587.33, 0.08, 0.14, 'sine', 0.06);
}

export function playFinishFanfare(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0, 0.16, 'triangle', 0.08);
  playTone(659.25, 0.12, 0.16, 'triangle', 0.08);
  playTone(783.99, 0.24, 0.18, 'triangle', 0.08);
  playTone(1046.5, 0.36, 0.45, 'triangle', 0.09);
}

export function speakSpanish(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const clean = text.replace(/^—\s*/, '').trim();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'es-ES';
    utterance.rate = 0.94;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}
