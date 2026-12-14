// ============================================================================
// SUPER OPTI WORLD — 16-Bit Web Audio Chiptune Synthesizer & Retro SFX Engine
// ============================================================================

(function () {
  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bgmTimer = null;
      this.currentTrack = null;
      this.step = 0;
    }

    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    setMuted(m) {
      this.muted = m;
      if (m) {
        this.stopBgm();
      } else if (this.currentTrack) {
        const t = this.currentTrack;
        this.currentTrack = null;
        this.playBgm(t);
      }
    }

    noteFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    tone(freq, dur, type = 'square', vol = 0.08, delay = 0, slideTo = null) {
      if (this.muted || !this.ctx || freq <= 0) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    noise(dur, vol = 0.08, delay = 0) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
    }

    // ---- RETRO SOUND EFFECTS ----
    sfxJump(superForm = false) {
      this.unlock();
      this.tone(superForm ? 260 : 320, 0.16, 'square', 0.08, 0, superForm ? 680 : 780);
    }

    sfxCoin() {
      this.unlock();
      this.tone(987.77, 0.07, 'square', 0.08, 0);
      this.tone(1318.51, 0.22, 'square', 0.09, 0.065);
    }

    sfxBump() {
      this.unlock();
      this.tone(180, 0.09, 'triangle', 0.12, 0, 75);
    }

    sfxBrick() {
      this.unlock();
      this.noise(0.11, 0.12, 0);
      this.tone(240, 0.08, 'sawtooth', 0.09, 0, 90);
      this.tone(140, 0.1, 'square', 0.07, 0.04, 60);
    }

    sfxStomp(combo = 1) {
      this.unlock();
      const base = 240 + Math.min(combo, 6) * 55;
      this.tone(base, 0.07, 'square', 0.09, 0, base * 1.9);
      this.noise(0.05, 0.06, 0);
    }

    sfxKick() {
      this.unlock();
      this.tone(420, 0.09, 'triangle', 0.12, 0, 140);
      this.tone(580, 0.06, 'square', 0.07, 0.02, 820);
    }

    sfxPowerupSpawn() {
      this.unlock();
      const notes = [523, 587, 659, 784, 880, 1046];
      notes.forEach((f, i) => this.tone(f, 0.06, 'square', 0.06, i * 0.045));
    }

    sfxPowerupGet() {
      this.unlock();
      const notes = [523, 659, 784, 1046, 784, 1046, 1318];
      notes.forEach((f, i) => this.tone(f, 0.08, 'square', 0.08, i * 0.055));
    }

    sfxShot() {
      this.unlock();
      this.tone(920, 0.08, 'square', 0.07, 0, 280);
    }

    sfxHurt() {
      this.unlock();
      this.tone(420, 0.08, 'sawtooth', 0.09, 0, 200);
      this.tone(300, 0.12, 'sawtooth', 0.09, 0.08, 120);
    }

    sfxDie() {
      this.unlock();
      this.stopBgm();
      const notes = [659, 622, 587, 523, 440, 349, 261];
      notes.forEach((f, i) => this.tone(f, 0.12, 'square', 0.09, i * 0.09));
    }

    sfxCheckpoint() {
      this.unlock();
      [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.11, i * 0.07));
    }

    sfxBossHit() {
      this.unlock();
      this.noise(0.16, 0.14, 0);
      this.tone(180, 0.18, 'sawtooth', 0.12, 0, 70);
      this.tone(520, 0.1, 'square', 0.09, 0.05, 840);
    }

    sfxFlagpole() {
      this.unlock();
      this.stopBgm();
      const melody = [
        [523, 0.09], [659, 0.09], [784, 0.09], [1046, 0.14],
        [784, 0.09], [1046, 0.34],
      ];
      let t = 0;
      melody.forEach(([f, d]) => {
        this.tone(f, d, 'square', 0.09, t);
        this.tone(f * 0.5, d, 'triangle', 0.08, t);
        t += d + 0.02;
      });
    }

    sfxVictory() {
      this.unlock();
      this.stopBgm();
      const melody = [
        [523, 0.1], [659, 0.1], [784, 0.1], [1046, 0.15],
        [880, 0.1], [1046, 0.1], [1175, 0.1], [1319, 0.22],
        [1046, 0.1], [1319, 0.12], [1568, 0.45],
      ];
      let t = 0;
      melody.forEach(([f, d]) => {
        this.tone(f, d, 'square', 0.09, t);
        this.tone(f * 0.5, d, 'triangle', 0.08, t);
        t += d + 0.025;
      });
    }

    // ---- 16-BIT LOOPING BGM TRACKS ----
    playBgm(trackName) {
      if (this.currentTrack === trackName && this.bgmTimer) return;
      this.stopBgm();
      this.currentTrack = trackName;
      if (this.muted) return;

      const TRACKS = {
        meadow: {
          bpm: 156,
          lead: [
            76, 0, 76, 0, 79, 0, 76, 72, 74, 0, 79, 0, 74, 0, 0, 0,
            72, 0, 76, 0, 79, 81, 79, 76, 74, 76, 72, 0, 74, 0, 0, 0,
            81, 0, 79, 0, 76, 0, 72, 74, 76, 0, 79, 0, 81, 0, 79, 0,
            76, 74, 72, 0, 74, 76, 79, 0, 72, 0, 0, 0, 0, 0, 0, 0,
          ],
          bass: [
            48, 0, 55, 0, 48, 0, 55, 0, 50, 0, 55, 0, 43, 0, 55, 0,
            48, 0, 55, 0, 45, 0, 52, 0, 50, 0, 55, 0, 43, 0, 50, 0,
            45, 0, 52, 0, 48, 0, 55, 0, 41, 0, 48, 0, 43, 0, 50, 0,
            48, 0, 43, 0, 45, 0, 43, 0, 48, 0, 55, 0, 48, 0, 0, 0,
          ],
        },
        coral: {
          bpm: 126,
          lead: [
            69, 72, 76, 0, 79, 76, 72, 0, 67, 71, 74, 0, 76, 74, 71, 0,
            65, 69, 72, 0, 76, 72, 69, 0, 64, 68, 71, 76, 74, 0, 71, 0,
          ],
          bass: [
            45, 0, 52, 45, 0, 52, 45, 0, 43, 0, 50, 43, 0, 50, 43, 0,
            41, 0, 48, 41, 0, 48, 41, 0, 40, 0, 47, 40, 43, 0, 47, 0,
          ],
        },
        lighthouse: {
          bpm: 162,
          lead: [
            74, 0, 74, 77, 81, 0, 79, 77, 76, 0, 72, 0, 74, 0, 0, 0,
            77, 0, 77, 81, 86, 0, 84, 81, 79, 77, 76, 79, 81, 0, 0, 0,
          ],
          bass: [
            50, 50, 57, 50, 53, 53, 57, 53, 48, 48, 55, 48, 50, 50, 57, 50,
            46, 46, 53, 46, 48, 48, 55, 48, 50, 50, 53, 55, 57, 0, 45, 0,
          ],
        },
        boss: {
          bpm: 184,
          lead: [
            64, 67, 70, 64, 71, 70, 67, 64, 64, 67, 70, 72, 71, 0, 67, 0,
            69, 72, 75, 69, 76, 75, 72, 69, 71, 70, 67, 66, 64, 0, 0, 0,
          ],
          bass: [
            40, 40, 40, 43, 40, 40, 46, 45, 40, 40, 40, 43, 47, 46, 43, 40,
            45, 45, 45, 48, 45, 45, 51, 50, 47, 46, 43, 42, 40, 40, 47, 40,
          ],
        },
        star: {
          bpm: 205,
          lead: [
            76, 76, 76, 72, 76, 79, 0, 74, 74, 74, 71, 74, 79, 0,
            76, 79, 84, 81, 79, 76, 74, 76, 79, 81, 84, 0, 79, 0,
          ],
          bass: [
            48, 55, 48, 55, 48, 55, 48, 43, 50, 43, 50, 43, 50, 43,
            45, 52, 45, 52, 41, 48, 41, 43, 50, 43, 50, 48, 55, 48,
          ],
        },
      };

      const tr = TRACKS[trackName] || TRACKS.meadow;
      const stepMs = (60 / tr.bpm / 2) * 1000;
      this.step = 0;

      const tick = () => {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        const i = this.step % tr.lead.length;
        const nL = tr.lead[i];
        const nB = tr.bass[i % tr.bass.length];
        if (nL > 0) {
          this.tone(
            this.noteFreq(nL),
            (stepMs / 1000) * 0.85,
            trackName === 'coral' ? 'triangle' : 'square',
            trackName === 'boss' ? 0.055 : 0.045
          );
        }
        if (nB > 0) {
          this.tone(
            this.noteFreq(nB),
            (stepMs / 1000) * 0.9,
            'triangle',
            0.06
          );
        }
        if (i % 4 === 2) {
          this.noise(0.03, 0.022);
        }
        this.step++;
      };

      this.bgmTimer = setInterval(tick, stepMs);
    }

    stopBgm() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  window.AUDIO = new RetroAudio();
})();
