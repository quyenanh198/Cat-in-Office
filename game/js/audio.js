// Tiny synth. Sound is off until the player turns it on.
let ac, out, on = false;
export function sound(v) { on = v; if (v && !ac) { try { ac = new AudioContext(); out = ac.createGain(); out.gain.value = .35; out.connect(ac.destination); } catch { on = false; } } if (v) ac?.resume(); }
function env(g, v, d) { const t = ac.currentTime; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); }
function noise(d, f, v, type = 'bandpass', q = 1) { const n = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = n.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = n; b.type = type; b.frequency.value = f; b.Q.value = q; env(g, v, d); s.connect(b).connect(g).connect(out); s.start(); }
function tone(f, to, d, v, type = 'sine', at = 0) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, ac.currentTime); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d); }
let last = 0;
const FX = {
  jump: () => tone(280, 620, .16, .25), land: () => noise(.08, 180, .5, 'lowpass'), thud: () => { if (ac.currentTime - last > .06) { last = ac.currentTime; noise(.09, 240, .7, 'lowpass'); } },
  glass: n => { noise(.25, 3200, .5, 'highpass'); for (let i = 0; i < 3; i++) tone(1500 + n * 120 + i * 640, 1200 + i * 400, .22, .09, 'triangle', i * .03); }, fall: n => { noise(.12, 500, .7); tone(200 + n * 35, 130, .12, .2, 'triangle'); },
  boom: () => { noise(.6, 160, 1.3, 'lowpass'); tone(110, 35, .5, .7); }, skill: () => { tone(520, 980, .12, .16, 'sawtooth'); tone(980, 560, .2, .12, 'sawtooth', .12); }, box: () => { tone(520, 540, .1, .2); tone(780, 800, .16, .2, 'sine', .1); },
  goal: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .22, .16, 'triangle', i * .07)), star: n => tone(660 + n * 160, 680 + n * 160, .25, .2, 'triangle'), zap: () => { tone(1800, 200, .1, .16, 'square'); noise(.08, 4000, .3, 'highpass'); }, horn: () => { tone(440, 440, .16, .12, 'square'); tone(554, 554, .16, .1, 'square'); }, sing: () => { tone(330, 440, .18, .2, 'sawtooth'); tone(110, 60, .2, .4); }, caught: () => [440, 370, 294].forEach((f, i) => tone(f, f * .97, .16, .18, 'triangle', i * .12)), laser: () => tone(2200, 500, .2, .12, 'sawtooth'), rain: () => noise(1.2, 1400, .16),
  hiss: () => noise(.5, 2600, .25), click: () => tone(420, 380, .05, .12),
};
export function play(k, n = 0) { if (on && ac) FX[k]?.(n); }
