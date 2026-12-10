"use client";

// Sons de interface sintetizados com WebAudio (sem arquivos de áudio).
// Desligado por padrão; a preferência fica salva no navegador.

const KEY = "fg-sound";
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = false;
const listeners = new Set<(on: boolean) => void>();

function ensureContext() {
  if (ctx) return ctx;
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  return ctx;
}

function blip(
  freqFrom: number,
  freqTo: number,
  duration: number,
  gain: number,
  type: OscillatorType = "sine",
  delay = 0,
) {
  if (!enabled) return;
  const ac = ensureContext();
  if (!ac || !master) return;
  if (ac.state === "suspended") void ac.resume();
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t);
  osc.frequency.exponentialRampToValueAtTime(freqTo, t + duration);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export const sound = {
  hover() {
    blip(2200, 1500, 0.045, 0.012);
  },
  click() {
    blip(720, 320, 0.09, 0.035, "triangle");
  },
  chime() {
    blip(660, 660, 0.35, 0.03, "sine");
    blip(990, 990, 0.45, 0.022, "sine", 0.09);
  },
  isEnabled() {
    return enabled;
  },
  setEnabled(on: boolean) {
    enabled = on;
    try {
      localStorage.setItem(KEY, on ? "1" : "0");
    } catch {
      /* armazenamento indisponível: segue só em memória */
    }
    if (on) {
      ensureContext();
      this.chime();
    }
    listeners.forEach((fn) => fn(on));
  },
  restore() {
    try {
      enabled = localStorage.getItem(KEY) === "1";
    } catch {
      enabled = false;
    }
    listeners.forEach((fn) => fn(enabled));
    return enabled;
  },
  subscribe(fn: (on: boolean) => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};
