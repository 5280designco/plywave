// Original looping chord sketches. Render once at build time, no streaming services.
import fs from "node:fs";
const rate = 22050,
  duration = 24;
for (const [index, chords] of [
  [
    [50, 57, 61, 64],
    [45, 52, 57, 61],
    [42, 49, 56, 61],
    [43, 50, 54, 57],
  ],
  [
    [48, 55, 59, 64],
    [52, 59, 62, 67],
    [45, 52, 55, 60],
    [41, 48, 55, 60],
  ],
  [
    [43, 50, 53, 58],
    [46, 53, 57, 62],
    [48, 55, 58, 63],
    [39, 46, 53, 58],
  ],
].entries()) {
  const n = rate * duration,
    w = Buffer.alloc(44 + n * 2);
  w.write("RIFF");
  w.writeUInt32LE(w.length - 8, 4);
  w.write("WAVEfmt ", 8);
  w.writeUInt32LE(16, 16);
  w.writeUInt16LE(1, 20);
  w.writeUInt16LE(1, 22);
  w.writeUInt32LE(rate, 24);
  w.writeUInt32LE(rate * 2, 28);
  w.writeUInt16LE(2, 32);
  w.writeUInt16LE(16, 34);
  w.write("data", 36);
  w.writeUInt32LE(n * 2, 40);
  const notes = new Float32Array(n);
  function play(midi, start, seconds, gain) {
    const f = 440 * 2 ** ((midi - 69) / 12);
    for (let j = 0; j < rate * seconds; j++) {
      const t = j / rate,
        phase = t * 2 * Math.PI * f;
      notes[(Math.round(rate * start) + j) % n] +=
        gain *
        Math.min(1, t * 28) *
        Math.exp((-3 * t) / seconds) *
        Math.min(1, (seconds - t) * 4) *
        (Math.sin(phase) + 0.12 * Math.sin(phase * 2.001));
    }
  }
  for (let m = 0; m < 8; m++) {
    const chord = chords[m % 4];
    chord.forEach((note, i) => play(note, m * 3 + i * 0.048, 3.6, 0.09));
    for (let j = 0; j < 8; j++) {
      const note = chord[[0, 2, 1, 3, 2, 1, 3, 1][j]];
      play(
        note + 12 + (m >= 4 && j === 6 ? 12 : 0),
        m * 3 + j * 0.375,
        1.4,
        j % 2 ? 0.041 : 0.085,
      );
    }
  }
  for (let j = 0; j < n; j++)
    w.writeInt16LE(Math.round(Math.tanh(notes[j]) * 30000), 44 + j * 2);
  fs.writeFileSync("dist/loop-" + index + ".wav", w);
}
