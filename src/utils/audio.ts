export type SoundscapeType = 'none' | 'rain' | 'alpha' | 'white';

let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => undefined);
  }
  return sharedCtx;
}

export function playTactile(enabled: boolean, kind: 'click' | 'flip' | 'success' | 'warn' | 'chime' = 'click') {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (kind === 'click') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.start(now);
    osc.stop(now + 0.055);
  } else if (kind === 'flip') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (kind === 'success') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.07);
    osc.frequency.setValueAtTime(783.99, now + 0.14);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.31);
  } else if (kind === 'warn') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.setValueAtTime(190, now + 0.09);
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.start(now);
    osc.stop(now + 0.21);
  } else {
    // gentle completion chime
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(554.37, now + 0.12);
    osc.frequency.setValueAtTime(659.25, now + 0.24);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    osc.start(now);
    osc.stop(now + 0.68);
  }
}

export class AmbientEngine {
  private nodes: AudioNode[] = [];
  private sources: (AudioScheduledSourceNode)[] = [];
  private masterGain: GainNode | null = null;
  private activeType: SoundscapeType = 'none';

  start(type: SoundscapeType, volume = 0.25) {
    this.stop();
    if (type === 'none') return;
    const ctx = getCtx();
    if (!ctx) return;

    this.activeType = type;
    const master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
    this.masterGain = master;
    this.nodes.push(master);

    if (type === 'white' || type === 'rain') {
      const length = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      if (type === 'white') {
        for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * 0.35;
      } else {
        // Pink-ish noise smoothed for gentle rainfall
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
          b6 = white * 0.115926;
        }
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = type === 'rain' ? 950 : 2800;

      noise.connect(filter);
      filter.connect(master);
      noise.start();
      this.sources.push(noise);
      this.nodes.push(filter);
    } else if (type === 'alpha') {
      // 10 Hz binaural alpha waves (200 Hz left, 210 Hz right) + soft warm harmonic
      const merger = ctx.createChannelMerger(2);
      const leftOsc = ctx.createOscillator();
      const rightOsc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      oscGain.gain.value = 0.18;

      leftOsc.type = 'sine';
      leftOsc.frequency.value = 200;
      rightOsc.type = 'sine';
      rightOsc.frequency.value = 210;

      leftOsc.connect(merger, 0, 0);
      rightOsc.connect(merger, 0, 1);
      merger.connect(oscGain);
      oscGain.connect(master);

      leftOsc.start();
      rightOsc.start();
      this.sources.push(leftOsc, rightOsc);
      this.nodes.push(merger, oscGain);
    }
  }

  setVolume(volume: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = volume;
    }
  }

  getActive(): SoundscapeType {
    return this.activeType;
  }

  stop() {
    this.sources.forEach((s) => {
      try {
        s.stop();
      } catch {
        // already stopped
      }
    });
    this.nodes.forEach((n) => {
      try {
        n.disconnect();
      } catch {
        // ignore
      }
    });
    this.sources = [];
    this.nodes = [];
    this.masterGain = null;
    this.activeType = 'none';
  }
}

export const ambientEngine = new AmbientEngine();
