// A small, swung electric-piano loop. No audio is created until sound is requested.
const chords = [
  [38, 54, 57, 61, 64], [35, 54, 57, 62, 66],
  [40, 55, 59, 62, 66], [33, 55, 59, 61, 66],
];
const melody = [73,76,78,81, 78,76,74,73, 71,74,76,78, 76,73,71,69];
let ctx: AudioContext | undefined;
let timer: number;
let next = 0, beat = 0, playing = false;

function note(midi: number, at: number, length: number, gain: number, type: OscillatorType = 'sine') {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.value = 440 * 2 ** ((midi-69)/12);
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, at + .016);
  env.gain.exponentialRampToValueAtTime(.0001, at + length);
  osc.connect(env).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length);
}

function schedule() {
  if (!ctx) return;
  const step = .29;
  next = Math.max(next, ctx.currentTime);
  while (next < ctx.currentTime + .13) {
    const t = next + (beat % 2 ? .042 : 0);
    const [bass,...chord] = chords[Math.floor(beat / 8) % 4];
    if (beat % 4 === 0) note(bass + (beat % 8 === 4 ? 7 : 0), t, .68, .115);
    if ([0,3,6].includes(beat % 8)) chord.forEach((n,i)=>note(n,t+i*.014,.73,.034));
    if (beat % 64 < 32 && [0,3,5,6].includes(beat % 8)) {
      note(melody[Math.floor(beat/8)*4+[0,3,5,6].indexOf(beat%8)],t,.7,.054,'triangle');
    }
    beat = (beat+1) % 64;
    next += step;
  }
}

function update() {
  if (!ctx) return;
  window.clearInterval(timer);
  if (playing && !document.hidden) {
    void ctx.resume();
    schedule();
    timer = window.setInterval(schedule,80);
  } else void ctx.suspend();
}

export function soundtrack(toggle: HTMLButtonElement) {
  if (!window.AudioContext) toggle.hidden = true;
  toggle.onclick = () => {
    ctx ??= new AudioContext();
    playing = !playing;
    toggle.setAttribute('aria-pressed',String(playing));
    update();
  };
  document.addEventListener('visibilitychange',update);
  return () => {
    if (!ctx || !playing) return;
    note(81,ctx.currentTime,.28,.055);
    note(86,ctx.currentTime+.085,.45,.045);
  };
}
