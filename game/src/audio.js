// Gobble Dash — Turkey Run: procedural WebAudio sounds.
// No audio files at all: every sound is synthesized with oscillators
// and filtered noise, so the game stays silent on disk and loud in play.
// The context is created on the first user gesture (browsers require it).
export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;
  let hissNodes = null;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return false;
      context = new Ctor();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ensure() || muted) return;
    const t0 = context.currentTime + (delay || 0);
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, filterFreq, delay) {
    if (!ensure() || muted) return;
    const t0 = context.currentTime + (delay || 0);
    const length = Math.max(1, Math.floor(context.sampleRate * dur));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 1200;
    const gain = context.createGain();
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted() {
      return muted;
    },
    // The turkey's signature: three quick descending gobbles.
    gobble() {
      tone(520, 0.09, 'sawtooth', 0.12, 300, 0);
      tone(460, 0.09, 'sawtooth', 0.12, 260, 0.1);
      tone(600, 0.12, 'sawtooth', 0.1, 320, 0.2);
    },
    step() {
      // Footsteps vary a little each stride, like real feet.
      noiseBurst(0.05, 0.04 + Math.random() * 0.02, 600 + Math.random() * 200);
    },
    // Heavy farmer thud: low, dull, and a little louder.
    farmerStep() {
      noiseBurst(0.08, 0.1, 260);
      tone(90, 0.08, 'sine', 0.1, 60);
    },
    // Wing flap on take-off: a quick whoosh of air.
    flap() {
      noiseBurst(0.16, 0.1, 900);
      tone(300, 0.14, 'sine', 0.06, 520);
    },
    // The farmer's angry grunt the moment he spots the turkey.
    grunt() {
      tone(150, 0.18, 'square', 0.09, 95);
      tone(120, 0.14, 'square', 0.07, 80, 0.12);
    },
    // The garden dog's bark: two short low yaps.
    bark() {
      tone(240, 0.08, 'square', 0.12, 150, 0);
      tone(220, 0.1, 'square', 0.12, 130, 0.12);
    },
    // Pumpkin pie: a happy little three-note chime.
    pie() {
      tone(784, 0.1, 'triangle', 0.16, 784, 0);
      tone(988, 0.1, 'triangle', 0.16, 988, 0.09);
      tone(1175, 0.16, 'triangle', 0.16, 1175, 0.18);
    },
    // Golden feather: a bright rising shimmer — you are untouchable.
    gold() {
      tone(1047, 0.09, 'triangle', 0.14, 1047, 0);
      tone(1319, 0.09, 'triangle', 0.14, 1319, 0.08);
      tone(1568, 0.09, 'triangle', 0.14, 1568, 0.16);
      tone(2093, 0.18, 'triangle', 0.12, 2093, 0.24);
    },
    // Pepper shoes: a fast spicy zip, low to high.
    pepper() {
      tone(300, 0.08, 'sawtooth', 0.12, 900, 0);
      tone(600, 0.08, 'sawtooth', 0.12, 1400, 0.07);
      noiseBurst(0.12, 0.1, 3000);
    },
    // Corn magnet: a warm hum that pulls the cobs in.
    magnet() {
      tone(440, 0.2, 'sine', 0.12, 660, 0);
      tone(660, 0.2, 'sine', 0.1, 880, 0.15);
    },
    // Extra heart: a soft two-note bloom.
    heart() {
      tone(523, 0.12, 'triangle', 0.16, 523, 0);
      tone(784, 0.2, 'triangle', 0.16, 784, 0.11);
    },
    // Mousetrap snap: a sharp metallic clack.
    snap() {
      tone(1800, 0.05, 'square', 0.18, 900, 0);
      noiseBurst(0.08, 0.2, 2500);
    },
    // Scarecrow BOO: a low spooky wail.
    boo() {
      tone(180, 0.35, 'sawtooth', 0.12, 60, 0);
      tone(240, 0.3, 'sawtooth', 0.09, 90, 0.1);
    },
    // A falling pot clattering onto the kitchen floor.
    clatter() {
      tone(900, 0.05, 'square', 0.14, 500, 0);
      tone(620, 0.07, 'square', 0.12, 300, 0.05);
      noiseBurst(0.12, 0.18, 1800, 0.02);
      tone(420, 0.1, 'square', 0.08, 200, 0.12);
    },
    // Time slowing: a dreamy descending shimmer.
    slowmo() {
      tone(1200, 0.3, 'sine', 0.1, 500, 0);
      tone(1600, 0.3, 'sine', 0.08, 700, 0.06);
      tone(2000, 0.25, 'triangle', 0.07, 900, 0.12);
    },
    // The boss sprint: a low rising roar.
    bossRoar() {
      tone(110, 0.35, 'sawtooth', 0.16, 260, 0);
      tone(90, 0.3, 'square', 0.1, 180, 0.08);
      noiseBurst(0.25, 0.12, 400, 0.05);
    },
    // Slide-whistle telegraph before a knife drops or is thrown.
    warn() {
      tone(1250, 0.42, 'sine', 0.09, 480);
    },
    // Near-miss chime: two bright blips.
    nearMiss() {
      tone(1500, 0.07, 'triangle', 0.12, 1500, 0);
      tone(1900, 0.1, 'triangle', 0.1, 1900, 0.08);
    },
    jump() {
      tone(280, 0.16, 'sine', 0.14, 620);
    },
    dash() {
      noiseBurst(0.18, 0.12, 2400);
    },
    collect() {
      tone(880, 0.09, 'triangle', 0.16, 1320);
      tone(1320, 0.12, 'triangle', 0.12, 1760, 0.07);
    },
    feather() {
      tone(660, 0.1, 'triangle', 0.16, 990);
      tone(990, 0.1, 'triangle', 0.14, 1320, 0.08);
      tone(1320, 0.16, 'triangle', 0.12, 1980, 0.16);
    },
    // Two-tone alarm when the farmer spots the turkey.
    alarm() {
      tone(740, 0.16, 'square', 0.1, 740, 0);
      tone(560, 0.16, 'square', 0.1, 560, 0.18);
      tone(740, 0.16, 'square', 0.1, 740, 0.36);
    },
    hurt() {
      tone(220, 0.25, 'sawtooth', 0.2, 90);
      noiseBurst(0.15, 0.18, 500);
    },
    knife() {
      tone(1400, 0.08, 'sine', 0.08, 900);
      noiseBurst(0.06, 0.06, 4000);
    },
    // Looping oven hiss while the kitchen flames are up.
    hissStart() {
      if (!ensure() || muted || hissNodes) return;
      const length = context.sampleRate;
      const buffer = context.createBuffer(1, length, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 5200;
      filter.Q.value = 0.6;
      const gain = context.createGain();
      gain.gain.value = 0.05;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start();
      hissNodes = { source, gain };
    },
    hissStop() {
      if (!hissNodes) return;
      try {
        hissNodes.gain.gain.setTargetAtTime(0, context.currentTime, 0.05);
        hissNodes.source.stop(context.currentTime + 0.3);
      } catch {
        /* already stopped */
      }
      hissNodes = null;
    },
    // Escape jingle: a bright little arpeggio.
    jingle() {
      const notes = [523, 659, 784, 1047, 784, 1047, 1319];
      notes.forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.16, freq, i * 0.11));
    },
    caught() {
      const notes = [392, 330, 262, 196];
      notes.forEach((freq, i) => tone(freq, 0.3, 'sawtooth', 0.12, freq * 0.9, i * 0.16));
    },
  };
}
