/**
 * G0953: Chameleon Tachometer
 * Complete 2D HTML5 Canvas Game in Vanilla JavaScript
 *
 * Architecture:
 *  - Config & Spectrum definitions
 *  - AudioEngine (procedural Web Audio API sound effects & RPM synth)
 *  - JungleBackdrop (layered chromatic jungle, swaying vines, fireflies)
 *  - Tachometer (RPM dial, chromatic zones, spring needle, overheat gauge)
 *  - Chameleon (animated vector character, shifting skin, turret eye, elastic tongue)
 *  - BugManager & ParticleSystem (chromatic bugs, shadow wasps, prism butterflies, VFX)
 *  - GameApp (initialization system, state machine, responsive canvas, input & HUD)
 */

(function () {
  "use strict";

  /* ========================================================================
     1. Configuration & Chromatic Spectrum
     ======================================================================== */

  const SPECTRUM = [
    {
      id: "emerald",
      name: "EMERALD",
      minRpm: 0,
      maxRpm: 3000,
      hex: "#22f07d",
      soft: "#7affb5",
      dark: "#0a6b37",
      glow: "rgba(34, 240, 125, 0.55)"
    },
    {
      id: "amber",
      name: "AMBER",
      minRpm: 3000,
      maxRpm: 5000,
      hex: "#ffbe2e",
      soft: "#ffe082",
      dark: "#8c5b00",
      glow: "rgba(255, 190, 46, 0.55)"
    },
    {
      id: "magenta",
      name: "MAGENTA",
      minRpm: 5000,
      maxRpm: 7000,
      hex: "#ff3db4",
      soft: "#ff8fd4",
      dark: "#850d57",
      glow: "rgba(255, 61, 180, 0.55)"
    },
    {
      id: "cyan",
      name: "CYAN",
      minRpm: 7000,
      maxRpm: 8800,
      hex: "#18e4ff",
      soft: "#8af2ff",
      dark: "#086375",
      glow: "rgba(24, 228, 255, 0.55)"
    }
  ];

  const CONFIG = {
    IDLE_RPM: 1600,
    MAX_RPM: 10000,
    REDLINE_RPM: 8800,
    REV_RATE: 4500,
    COAST_RATE: 2300,
    BRAKE_RATE: 5800,
    HEAT_GAIN_RATE: 0.95,
    HEAT_COOL_RATE: 0.48,
    OVERHEAT_DURATION: 1.45,
    MAX_LIVES: 4,
    FEVER_TARGET: 5,
    FEVER_DURATION: 6.5,
    HIGHSCORE_KEY: "g0953_chameleon_tachometer_best"
  };

  const GAME_STATES = {
    MENU: "menu",
    INSTRUCTIONS: "instructions",
    PLAYING: "playing",
    PAUSED: "paused",
    GAMEOVER: "gameover",
    EXIT: "exit"
  };

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function getZoneForRpm(rpm) {
    for (let i = 0; i < SPECTRUM.length; i++) {
      if (rpm <= SPECTRUM[i].maxRpm) {
        return SPECTRUM[i];
      }
    }
    return SPECTRUM[SPECTRUM.length - 1];
  }

  /* ========================================================================
     2. Procedural Web Audio Engine
     ======================================================================== */

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.rpmOsc = null;
      this.rpmGain = null;
      this.rpmFilter = null;
      this.initialized = false;
    }

    unlock() {
      if (this.initialized) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(function () {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        this.ctx = new AudioCtx();
        this.rpmOsc = this.ctx.createOscillator();
        this.rpmFilter = this.ctx.createBiquadFilter();
        this.rpmGain = this.ctx.createGain();

        this.rpmOsc.type = "triangle";
        this.rpmOsc.frequency.value = 65;

        this.rpmFilter.type = "lowpass";
        this.rpmFilter.frequency.value = 260;

        this.rpmGain.gain.value = 0;

        this.rpmOsc.connect(this.rpmFilter);
        this.rpmFilter.connect(this.rpmGain);
        this.rpmGain.connect(this.ctx.destination);
        this.rpmOsc.start();
        this.initialized = true;
      } catch (_err) {
        this.ctx = null;
      }
    }

    setMuted(muted) {
      this.muted = muted;
      if (this.muted && this.rpmGain && this.ctx) {
        this.rpmGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      }
    }

    updateRpmHum(rpm, isPlaying, isRevving) {
      if (!this.initialized || !this.ctx || !this.rpmGain) return;
      const now = this.ctx.currentTime;
      if (this.muted || !isPlaying) {
        this.rpmGain.gain.setTargetAtTime(0, now, 0.05);
        return;
      }
      const ratio = clamp(rpm / CONFIG.MAX_RPM, 0, 1);
      const targetFreq = 58 + ratio * 155;
      const targetFilter = 200 + ratio * 650;
      const targetVol = isRevving ? 0.042 : 0.015;

      this.rpmOsc.frequency.setTargetAtTime(targetFreq, now, 0.04);
      this.rpmFilter.frequency.setTargetAtTime(targetFilter, now, 0.05);
      this.rpmGain.gain.setTargetAtTime(targetVol, now, 0.05);
    }

    playTone(freq, duration, type, volume, slideToFreq) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      if (slideToFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideToFreq), now + duration);
      }

      gain.gain.setValueAtTime(volume || 0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playClick() {
      this.unlock();
      this.playTone(540, 0.06, "triangle", 0.08, 780);
    }

    playTongueSnap() {
      this.playTone(320, 0.09, "sawtooth", 0.07, 920);
    }

    playCatch(combo, isPrism) {
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
      const base = pentatonic[Math.min(combo - 1, pentatonic.length - 1)];
      this.playTone(base, 0.14, "sine", 0.13, base * 1.15);
      if (isPrism) {
        setTimeout(() => this.playTone(base * 1.5, 0.22, "triangle", 0.12, base * 2), 60);
      }
    }

    playMismatch() {
      this.playTone(210, 0.16, "square", 0.07, 130);
    }

    playHazard() {
      this.playTone(150, 0.28, "sawtooth", 0.11, 70);
    }

    playOverheat() {
      this.playTone(680, 0.18, "sawtooth", 0.09, 280);
    }

    playFeverStart() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, 0.18, "triangle", 0.11), idx * 55);
      });
    }
  }

  /* ========================================================================
     3. Chromatic Jungle Backdrop
     ======================================================================== */

  class JungleBackdrop {
    constructor() {
      this.width = 1280;
      this.height = 720;
      this.fireflies = [];
      this.vines = [];
      this.flowers = [];
      this.trees = [];
      this.resize(1280, 720);
    }

    resize(w, h) {
      this.width = w;
      this.height = h;
      this.generateScene();
    }

    generateScene() {
      this.trees = [];
      const treeCount = Math.max(6, Math.ceil(this.width / 170));
      for (let i = 0; i < treeCount; i++) {
        this.trees.push({
          x: (i / (treeCount - 1)) * this.width + (Math.sin(i * 3.1) * 40),
          width: 38 + (i % 3) * 24,
          tint: i % 2 === 0 ? "#093c2d" : "#062b20",
          hueGlow: SPECTRUM[i % SPECTRUM.length].hex
        });
      }

      this.vines = [];
      const vineCount = Math.max(7, Math.ceil(this.width / 150));
      for (let i = 0; i < vineCount; i++) {
        this.vines.push({
          x: (i + 0.5) * (this.width / vineCount),
          length: this.height * (0.22 + ((i * 37) % 28) / 100),
          phase: i * 1.15,
          speed: 1.1 + (i % 4) * 0.22,
          color: SPECTRUM[i % SPECTRUM.length].hex,
          leaves: 4 + (i % 4)
        });
      }

      this.flowers = [];
      const flowerCount = Math.max(8, Math.ceil(this.width / 140));
      for (let i = 0; i < flowerCount; i++) {
        const spec = SPECTRUM[i % SPECTRUM.length];
        this.flowers.push({
          x: (i + 0.3) * (this.width / flowerCount),
          y: this.height - 16 - ((i * 23) % 34),
          size: 10 + (i % 4) * 4,
          petals: 5 + (i % 2),
          color: spec.hex,
          soft: spec.soft,
          phase: i * 0.8
        });
      }

      this.fireflies = [];
      const flyCount = 34;
      for (let i = 0; i < flyCount; i++) {
        const spec = SPECTRUM[i % SPECTRUM.length];
        this.fireflies.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height * 0.86,
          vx: (Math.random() - 0.5) * 26,
          vy: (Math.random() - 0.5) * 18,
          r: 1.8 + Math.random() * 2.8,
          color: spec.soft,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    update(dt) {
      for (let i = 0; i < this.fireflies.length; i++) {
        const f = this.fireflies[i];
        f.phase += dt * 2.4;
        f.x += f.vx * dt + Math.sin(f.phase * 0.7) * 8 * dt;
        f.y += f.vy * dt + Math.cos(f.phase) * 6 * dt;

        if (f.x < -10) f.x = this.width + 10;
        if (f.x > this.width + 10) f.x = -10;
        if (f.y < 10) f.y = this.height * 0.85;
        if (f.y > this.height * 0.9) f.y = 20;
      }
    }

    render(ctx, time, activeColorHex, isFever) {
      const w = this.width;
      const h = this.height;

      // Sky / Deep Canopy Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, "#05221a");
      skyGrad.addColorStop(0.45, "#0b4231");
      skyGrad.addColorStop(0.85, "#072c21");
      skyGrad.addColorStop(1, "#031610");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Sunbeams filtering through canopy
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const rayX = w * (0.22 + i * 0.22) + Math.sin(time * 0.3 + i) * 24;
        const beamGrad = ctx.createLinearGradient(rayX, 0, rayX + 120, h * 0.9);
        beamGrad.addColorStop(0, isFever ? "rgba(255, 120, 220, 0.14)" : "rgba(120, 255, 200, 0.10)");
        beamGrad.addColorStop(1, "rgba(120, 255, 200, 0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(rayX - 35, 0);
        ctx.lineTo(rayX + 55, 0);
        ctx.lineTo(rayX + 210, h);
        ctx.lineTo(rayX + 40, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Distant misty mountain / canopy hills
      ctx.fillStyle = "#083528";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 40; x += 60) {
        const ridge = h * 0.72 + Math.sin(x * 0.0055) * 44 + Math.cos(x * 0.012) * 18;
        ctx.lineTo(x, ridge);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Background jungle tree trunks
      for (let i = 0; i < this.trees.length; i++) {
        const t = this.trees[i];
        ctx.fillStyle = t.tint;
        ctx.fillRect(t.x - t.width * 0.5, 0, t.width, h);

        // Bioluminescent moss stripe
        ctx.fillStyle = t.hueGlow;
        ctx.globalAlpha = 0.08;
        ctx.fillRect(t.x - 3, h * 0.15, 6, h * 0.72);
        ctx.globalAlpha = 1;
      }

      // Hanging swaying chromatic vines
      for (let i = 0; i < this.vines.length; i++) {
        const v = this.vines[i];
        const sway = Math.sin(time * v.speed + v.phase) * 18;
        ctx.strokeStyle = "#145c43";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(v.x, 0);
        ctx.quadraticCurveTo(v.x + sway * 0.5, v.length * 0.5, v.x + sway, v.length);
        ctx.stroke();

        // Leaves & glowing bud along vine
        for (let l = 1; l <= v.leaves; l++) {
          const frac = l / (v.leaves + 1);
          const lx = v.x + sway * frac * frac;
          const ly = v.length * frac;
          const dir = l % 2 === 0 ? 1 : -1;
          ctx.fillStyle = l === v.leaves ? v.color : "#1ca36b";
          ctx.globalAlpha = l === v.leaves ? 0.85 : 0.75;
          ctx.beginPath();
          ctx.ellipse(lx + dir * 8, ly, 9, 4.2, dir * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Canopy floor foliage silhouette
      ctx.fillStyle = "#042118";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 40; x += 35) {
        const frond = h - 34 + Math.sin(x * 0.04 + time * 0.9) * 10;
        ctx.lineTo(x, frond);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Exotic chromatic flowers along the floor
      for (let i = 0; i < this.flowers.length; i++) {
        const fl = this.flowers[i];
        const bob = Math.sin(time * 1.8 + fl.phase) * 2.5;
        ctx.save();
        ctx.translate(fl.x, fl.y + bob);
        for (let p = 0; p < fl.petals; p++) {
          const ang = (p / fl.petals) * Math.PI * 2 + time * 0.15;
          ctx.fillStyle = fl.color;
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.ellipse(
            Math.cos(ang) * fl.size * 0.55,
            Math.sin(ang) * fl.size * 0.55,
            fl.size * 0.45,
            fl.size * 0.24,
            ang,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = fl.soft;
        ctx.beginPath();
        ctx.arc(0, 0, fl.size * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating fireflies / chromatic pollen
      for (let i = 0; i < this.fireflies.length; i++) {
        const f = this.fireflies[i];
        const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(f.phase));
        ctx.fillStyle = f.color;
        ctx.globalAlpha = pulse * 0.85;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Subtle atmospheric tint matching current tachometer zone
      if (activeColorHex) {
        const aura = ctx.createRadialGradient(w * 0.18, h * 0.62, 20, w * 0.18, h * 0.62, w * 0.42);
        aura.addColorStop(0, activeColorHex + "1c");
        aura.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, w, h);
      }
    }
  }

  /* ========================================================================
     4. Chromatic Tachometer Gauge
     ======================================================================== */

  class Tachometer {
    constructor() {
      this.rpm = CONFIG.IDLE_RPM;
      this.needleRpm = CONFIG.IDLE_RPM;
      this.needleVel = 0;
      this.heat = 0;
      this.overheated = false;
      this.overheatTimer = 0;
      this.cx = 148;
      this.cy = 580;
      this.radius = 96;
    }

    reset() {
      this.rpm = CONFIG.IDLE_RPM;
      this.needleRpm = CONFIG.IDLE_RPM;
      this.needleVel = 0;
      this.heat = 0;
      this.overheated = false;
      this.overheatTimer = 0;
    }

    setLayout(w, h) {
      const compact = w < 680 || h < 500;
      this.radius = compact ? clamp(Math.min(w, h) * 0.15, 56, 74) : clamp(Math.min(w, h) * 0.135, 78, 108);
      this.cx = this.radius + (compact ? 22 : 34);
      this.cy = h - this.radius - (compact ? 20 : 28);
    }

    update(dt, isRevving, isBraking) {
      if (this.overheated) {
        this.overheatTimer -= dt;
        this.rpm = Math.max(CONFIG.IDLE_RPM, this.rpm - CONFIG.BRAKE_RATE * 1.3 * dt);
        this.heat = clamp(this.overheatTimer / CONFIG.OVERHEAT_DURATION, 0, 1);
        if (this.overheatTimer <= 0) {
          this.overheated = false;
          this.heat = 0;
        }
      } else {
        if (isRevving) {
          this.rpm = Math.min(CONFIG.MAX_RPM, this.rpm + CONFIG.REV_RATE * dt);
        } else if (isBraking) {
          this.rpm = Math.max(800, this.rpm - CONFIG.BRAKE_RATE * dt);
        } else {
          if (this.rpm > CONFIG.IDLE_RPM) {
            this.rpm = Math.max(CONFIG.IDLE_RPM, this.rpm - CONFIG.COAST_RATE * dt);
          } else if (this.rpm < CONFIG.IDLE_RPM) {
            this.rpm = Math.min(CONFIG.IDLE_RPM, this.rpm + CONFIG.COAST_RATE * 0.8 * dt);
          }
        }

        if (this.rpm >= CONFIG.REDLINE_RPM) {
          this.heat = Math.min(1, this.heat + CONFIG.HEAT_GAIN_RATE * dt);
          if (this.heat >= 1) {
            this.overheated = true;
            this.overheatTimer = CONFIG.OVERHEAT_DURATION;
            return { triggeredOverheat: true };
          }
        } else {
          this.heat = Math.max(0, this.heat - CONFIG.HEAT_COOL_RATE * dt);
        }
      }

      // Spring-damper needle motion
      const stiffness = 140;
      const damping = 16;
      const force = (this.rpm - this.needleRpm) * stiffness;
      this.needleVel += (force - this.needleVel * damping) * dt;
      this.needleRpm = clamp(this.needleRpm + this.needleVel * dt, 0, CONFIG.MAX_RPM);

      return { triggeredOverheat: false };
    }

    nudge(deltaRpm) {
      if (this.overheated) return;
      this.rpm = clamp(this.rpm + deltaRpm, 800, CONFIG.MAX_RPM);
    }

    getActiveZone() {
      return getZoneForRpm(this.needleRpm);
    }

    rpmToAngle(rpm) {
      const startAngle = Math.PI * 0.75; // 135 deg (bottom-left)
      const sweep = Math.PI * 1.5;       // 270 deg sweep to bottom-right
      return startAngle + (clamp(rpm, 0, CONFIG.MAX_RPM) / CONFIG.MAX_RPM) * sweep;
    }

    render(ctx, time, isFever) {
      const cx = this.cx;
      const cy = this.cy;
      const r = this.radius;
      const zone = this.getActiveZone();
      const jitter = this.needleRpm > CONFIG.REDLINE_RPM && !this.overheated
        ? Math.sin(time * 55) * 2.2
        : 0;

      ctx.save();
      ctx.translate(cx + jitter, cy + jitter * 0.6);

      // Outer Jungle-Brass Bezel
      ctx.beginPath();
      ctx.arc(0, 0, r + 8, 0, Math.PI * 2);
      const bezelGrad = ctx.createLinearGradient(-r, -r, r, r);
      bezelGrad.addColorStop(0, "#1d684c");
      bezelGrad.addColorStop(0.5, "#0d3828");
      bezelGrad.addColorStop(1, "#2a845f");
      ctx.fillStyle = bezelGrad;
      ctx.fill();

      ctx.lineWidth = 3;
      ctx.strokeStyle = isFever ? "#ff3db4" : zone.hex;
      ctx.stroke();

      // Dark Dial Face
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(3, 20, 15, 0.94)";
      ctx.fill();

      // Chromatic Zone Arcs
      const arcRadius = r * 0.8;
      for (let i = 0; i < SPECTRUM.length; i++) {
        const seg = SPECTRUM[i];
        const a0 = this.rpmToAngle(seg.minRpm);
        const a1 = this.rpmToAngle(seg.maxRpm);
        const isCurrent = seg.id === zone.id && !this.overheated;

        ctx.beginPath();
        ctx.arc(0, 0, arcRadius, a0 + 0.02, a1 - 0.02);
        ctx.lineWidth = isCurrent ? r * 0.16 : r * 0.11;
        ctx.strokeStyle = seg.hex;
        ctx.globalAlpha = isCurrent ? 1 : 0.42;
        ctx.stroke();
      }

      // Redline Danger Arc (8800 - 10000)
      ctx.beginPath();
      ctx.arc(0, 0, arcRadius, this.rpmToAngle(CONFIG.REDLINE_RPM) + 0.02, this.rpmToAngle(CONFIG.MAX_RPM));
      ctx.lineWidth = r * 0.14;
      ctx.strokeStyle = "#ff4444";
      ctx.globalAlpha = this.needleRpm >= CONFIG.REDLINE_RPM ? 1 : 0.65;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Major & Minor Tick Marks
      for (let tick = 0; tick <= 10; tick++) {
        const rpmVal = tick * 1000;
        const ang = this.rpmToAngle(rpmVal);
        const inner = r * 0.64;
        const outer = r * 0.74;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
        ctx.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
        ctx.lineWidth = tick % 2 === 0 ? 2.4 : 1.3;
        ctx.strokeStyle = rpmVal >= CONFIG.REDLINE_RPM ? "#ff6666" : "rgba(235, 255, 245, 0.7)";
        ctx.stroke();

        if (tick % 2 === 0) {
          const labelR = r * 0.5;
          ctx.fillStyle = "rgba(210, 245, 232, 0.85)";
          ctx.font = "bold " + Math.round(r * 0.13) + "px 'Trebuchet MS', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(tick), Math.cos(ang) * labelR, Math.sin(ang) * labelR);
        }
      }

      // Zone Name & Digital RPM Readout
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = this.overheated ? "#ff5555" : (isFever ? "#ff8fd4" : zone.soft);
      ctx.font = "900 " + Math.round(r * 0.15) + "px 'Trebuchet MS', sans-serif";
      const labelText = this.overheated ? "OVERHEAT!" : (isFever ? "PRISM FEVER" : zone.name);
      ctx.fillText(labelText, 0, r * 0.34);

      ctx.fillStyle = "#f3fff9";
      ctx.font = "800 " + Math.round(r * 0.16) + "px 'Trebuchet MS', sans-serif";
      ctx.fillText(Math.round(this.needleRpm) + " RPM", 0, r * 0.56);

      // Needle
      const needleAng = this.rpmToAngle(this.needleRpm);
      ctx.save();
      ctx.rotate(needleAng);
      ctx.beginPath();
      ctx.moveTo(-r * 0.14, -3.5);
      ctx.lineTo(r * 0.76, 0);
      ctx.lineTo(-r * 0.14, 3.5);
      ctx.closePath();
      ctx.fillStyle = this.overheated ? "#ff5555" : "#fff5d6";
      ctx.shadowColor = zone.hex;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.restore();

      // Center Hub Cap
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = "#164e39";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = zone.hex;
      ctx.stroke();

      // Heat Warning Bar beneath Tachometer
      if (this.heat > 0.01 || this.overheated) {
        const bw = r * 1.25;
        const bh = 7;
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(-bw / 2, r + 14, bw, bh);
        ctx.fillStyle = this.overheated ? "#ff3b3b" : "#ff9d2e";
        ctx.fillRect(-bw / 2, r + 14, bw * this.heat, bh);
      }

      ctx.restore();
    }
  }

  /* ========================================================================
     5. Chameleon Character & Elastic Tongue
     ======================================================================== */

  class Chameleon {
    constructor() {
      this.x = 260;
      this.y = 400;
      this.scale = 1;
      this.skinRgb = hexToRgb(SPECTRUM[0].hex);
      this.skinColor = SPECTRUM[0].hex;
      this.targetHex = SPECTRUM[0].hex;
      this.aimX = 640;
      this.aimY = 300;
      this.mouthX = 310;
      this.mouthY = 390;
      this.puff = 0;
      this.blinkTimer = 2.5;
      this.tongue = {
        active: false,
        progress: 0,
        returning: false,
        startX: 0,
        startY: 0,
        targetX: 0,
        targetY: 0,
        tipX: 0,
        tipY: 0,
        hitChecked: false,
        color: "#ff5ca8"
      };
    }

    setLayout(w, h) {
      const compact = w < 680 || h < 500;
      this.scale = compact ? clamp(w / 520, 0.62, 0.85) : clamp(Math.min(w / 1280, h / 720), 0.78, 1.15);
      this.x = compact ? w * 0.28 : clamp(w * 0.21, 210, 320);
      this.y = compact ? h * 0.56 : h * 0.52;
      this.mouthX = this.x + 56 * this.scale;
      this.mouthY = this.y - 4 * this.scale;
    }

    shootTongue(tx, ty, colorHex) {
      if (this.tongue.active) return false;
      this.tongue.active = true;
      this.tongue.returning = false;
      this.tongue.progress = 0;
      this.tongue.hitChecked = false;
      this.tongue.startX = this.mouthX;
      this.tongue.startY = this.mouthY;
      this.tongue.targetX = tx;
      this.tongue.targetY = ty;
      this.tongue.tipX = this.mouthX;
      this.tongue.tipY = this.mouthY;
      this.tongue.color = colorHex;
      this.aimX = tx;
      this.aimY = ty;
      return true;
    }

    triggerPuff() {
      this.puff = 1;
    }

    update(dt, zoneHex, isFever, time) {
      const desired = isFever
        ? SPECTRUM[Math.floor(time * 8) % SPECTRUM.length].hex
        : zoneHex;

      // Smooth skin color shift without flicker
      const targetRgb = hexToRgb(desired);
      const blend = clamp(dt * 10, 0, 1);
      this.skinRgb.r = lerp(this.skinRgb.r, targetRgb.r, blend);
      this.skinRgb.g = lerp(this.skinRgb.g, targetRgb.g, blend);
      this.skinRgb.b = lerp(this.skinRgb.b, targetRgb.b, blend);
      this.skinColor = "rgb(" + Math.round(this.skinRgb.r) + "," + Math.round(this.skinRgb.g) + "," + Math.round(this.skinRgb.b) + ")";
      this.targetHex = desired;

      this.puff = Math.max(0, this.puff - dt * 3.5);
      this.blinkTimer -= dt;
      if (this.blinkTimer < -0.14) {
        this.blinkTimer = 2.4 + Math.random() * 2.5;
      }

      // Tongue extension & retraction
      if (this.tongue.active) {
        const speed = this.tongue.returning ? 6.8 : 8.5;
        this.tongue.progress += dt * speed;
        if (!this.tongue.returning && this.tongue.progress >= 1) {
          this.tongue.progress = 1;
          this.tongue.returning = true;
        } else if (this.tongue.returning && this.tongue.progress >= 2) {
          this.tongue.active = false;
          this.tongue.progress = 0;
        }

        const t = this.tongue.returning
          ? 2 - this.tongue.progress
          : this.tongue.progress;
        const eased = 1 - Math.pow(1 - clamp(t, 0, 1), 2);
        this.tongue.tipX = lerp(this.mouthX, this.tongue.targetX, eased);
        this.tongue.tipY = lerp(this.mouthY, this.tongue.targetY, eased);
      }
    }

    render(ctx, time, rpmRatio, isOverheated) {
      const x = this.x;
      const y = this.y;
      const s = this.scale;

      // Mossy Jungle Perch Branch extending from left
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-20, y + 52 * s);
      ctx.quadraticCurveTo(x * 0.55, y + 36 * s, x + 78 * s, y + 28 * s);
      ctx.quadraticCurveTo(x + 92 * s, y + 40 * s, x + 64 * s, y + 48 * s);
      ctx.quadraticCurveTo(x * 0.5, y + 58 * s, -20, y + 84 * s);
      ctx.closePath();
      const barkGrad = ctx.createLinearGradient(0, y + 20 * s, 0, y + 80 * s);
      barkGrad.addColorStop(0, "#4c3926");
      barkGrad.addColorStop(1, "#261a10");
      ctx.fillStyle = barkGrad;
      ctx.fill();

      // Moss highlight on branch
      ctx.strokeStyle = "#2dd47a";
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.moveTo(0, y + 50 * s);
      ctx.quadraticCurveTo(x * 0.55, y + 35 * s, x + 65 * s, y + 29 * s);
      ctx.stroke();
      ctx.restore();

      // Elastic Tongue (drawn behind/from mouth)
      if (this.tongue.active) {
        ctx.save();
        ctx.strokeStyle = this.tongue.color;
        ctx.lineWidth = 7 * s;
        ctx.lineCap = "round";
        ctx.shadowColor = this.tongue.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(this.mouthX, this.mouthY);
        const midX = (this.mouthX + this.tongue.tipX) * 0.5;
        const midY = (this.mouthY + this.tongue.tipY) * 0.5 - 16 * s;
        ctx.quadraticCurveTo(midX, midY, this.tongue.tipX, this.tongue.tipY);
        ctx.stroke();

        // Sticky Tongue Bulb
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(this.tongue.tipX, this.tongue.tipY, 8 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = this.tongue.color;
        ctx.beginPath();
        ctx.arc(this.tongue.tipX, this.tongue.tipY, 5.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Chameleon Body
      const breath = Math.sin(time * (2.5 + rpmRatio * 5)) * 2 * s;
      const vibrate = rpmRatio > 0.72 ? Math.sin(time * 48) * 1.6 * s : 0;

      ctx.save();
      ctx.translate(x + vibrate, y + breath * 0.4);
      ctx.scale(s, s);

      // Coiled Spiral Tail (tightens with RPM!)
      ctx.save();
      ctx.translate(-52, 8);
      ctx.strokeStyle = this.skinColor;
      ctx.lineWidth = 13;
      ctx.lineCap = "round";
      ctx.beginPath();
      const curlTight = 1 + rpmRatio * 0.55;
      for (let a = 0; a <= Math.PI * 2.8; a += 0.18) {
        const rad = Math.max(4, 28 - a * 3.1 * curlTight);
        const tx = -Math.cos(a) * rad + 18;
        const ty = Math.sin(a) * rad + 8;
        if (a === 0) ctx.moveTo(14, 2);
        else ctx.lineTo(tx, ty);
      }
      ctx.stroke();
      ctx.restore();

      // Back & Front Legs gripping branch
      ctx.strokeStyle = this.skinColor;
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-26, 14);
      ctx.lineTo(-22, 34);
      ctx.moveTo(18, 14);
      ctx.lineTo(24, 34);
      ctx.stroke();

      // Main Torso
      const bodyRadiusY = 25 + this.puff * 6;
      ctx.fillStyle = this.skinColor;
      ctx.beginPath();
      ctx.ellipse(-6, 4, 48, bodyRadiusY, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // Dorsal Crest Spines
      ctx.fillStyle = this.targetHex;
      for (let i = -3; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 12 - 5, -18);
        ctx.lineTo(i * 12, -31 - (i % 2) * 3);
        ctx.lineTo(i * 12 + 6, -18);
        ctx.closePath();
        ctx.fill();
      }

      // Chromatic Stripes on Torso
      ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
      for (let i = -2; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(i * 15, 2, 4.5, 16, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Head & Helmet Casque
      ctx.fillStyle = this.skinColor;
      ctx.beginPath();
      ctx.moveTo(22, -18);
      ctx.quadraticCurveTo(42, -38, 60, -18);
      ctx.quadraticCurveTo(72, -4, 62, 12);
      ctx.quadraticCurveTo(38, 22, 20, 12);
      ctx.closePath();
      ctx.fill();

      // Cheek / Smile line
      ctx.strokeStyle = "rgba(4, 24, 18, 0.65)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(38, 4);
      ctx.quadraticCurveTo(52, 8, 63, 2);
      ctx.stroke();

      // Rotating Turret Eye tracking pointer
      const eyeX = 44;
      const eyeY = -8;
      ctx.fillStyle = "#08291d";
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isOverheated ? "#ff6868" : this.targetHex;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 10, 0, Math.PI * 2);
      ctx.fill();

      if (this.blinkTimer < 0) {
        ctx.strokeStyle = "#052217";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(eyeX - 8, eyeY);
        ctx.lineTo(eyeX + 8, eyeY);
        ctx.stroke();
      } else {
        const ang = Math.atan2(this.aimY - (y + eyeY * s), this.aimX - (x + eyeX * s));
        const px = eyeX + Math.cos(ang) * 3.5;
        const py = eyeY + Math.sin(ang) * 3.5;

        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(px, py, 5.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#04120d";
        ctx.beginPath();
        ctx.arc(px + Math.cos(ang) * 1.2, py + Math.sin(ang) * 1.2, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  /* ========================================================================
     6. Bug Manager & Particle Effects
     ======================================================================== */

  class BugManager {
    constructor() {
      this.bugs = [];
      this.particles = [];
      this.popups = [];
      this.spawnTimer = 0.8;
    }

    reset() {
      this.bugs = [];
      this.particles = [];
      this.popups = [];
      this.spawnTimer = 0.6;
    }

    spawnBug(w, h, wave) {
      const roll = Math.random();
      let type = "standard";
      let spec = SPECTRUM[Math.floor(Math.random() * SPECTRUM.length)];

      if (wave >= 2 && roll < 0.14) {
        type = "wasp";
      } else if (roll > 0.90) {
        type = "prism";
      }

      const minY = Math.max(85, h * 0.14);
      const maxY = Math.min(h - 110, h * 0.78);
      const startY = minY + Math.random() * Math.max(60, maxY - minY);
      const baseSpeed = 88 + wave * 14 + Math.random() * 48;

      this.bugs.push({
        id: Math.random(),
        type: type,
        spec: spec,
        x: w + 42,
        y: startY,
        baseY: startY,
        vx: -(type === "prism" ? baseSpeed * 1.18 : (spec.id === "cyan" ? baseSpeed * 1.22 : baseSpeed)),
        radius: type === "prism" ? 23 : (type === "wasp" ? 20 : 21),
        amp: type === "wasp" ? 28 : 16 + Math.random() * 26,
        freq: 2 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        points: type === "prism" ? 400 : (100 + SPECTRUM.indexOf(spec) * 50)
      });
    }

    spawnBurst(x, y, colorHex, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 210;
        this.particles.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 30,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          r: 3 + Math.random() * 4,
          color: colorHex
        });
      }
    }

    addPopup(x, y, text, colorHex) {
      this.popups.push({
        x: x,
        y: y,
        text: text,
        color: colorHex,
        life: 0.95,
        maxLife: 0.95
      });
    }

    update(dt, w, h, wave, onEscape) {
      this.spawnTimer -= dt;
      const interval = Math.max(0.68, 1.85 - wave * 0.11);
      if (this.spawnTimer <= 0) {
        this.spawnBug(w, h, wave);
        this.spawnTimer = interval * (0.75 + Math.random() * 0.5);
      }

      for (let i = this.bugs.length - 1; i >= 0; i--) {
        const b = this.bugs[i];
        b.phase += dt * b.freq;
        b.x += b.vx * dt;
        b.y = clamp(b.baseY + Math.sin(b.phase) * b.amp, 76, h - 90);

        if (b.x < -36) {
          this.bugs.splice(i, 1);
          if (b.type !== "wasp") {
            onEscape(b);
          }
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }

      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life -= dt;
        pop.y -= 42 * dt;
        if (pop.life <= 0) {
          this.popups.splice(i, 1);
        }
      }
    }

    findBugAt(x, y, extraRadius) {
      let best = null;
      let bestDist = Infinity;
      for (let i = 0; i < this.bugs.length; i++) {
        const b = this.bugs[i];
        const dx = b.x - x;
        const dy = b.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist <= b.radius + extraRadius && dist < bestDist) {
          best = { bug: b, index: i };
          bestDist = dist;
        }
      }
      return best;
    }

    findAutoTarget(zoneId, isFever, chameleonX) {
      let match = null;
      let fallback = null;
      let matchDist = Infinity;
      let fallDist = Infinity;
      for (let i = 0; i < this.bugs.length; i++) {
        const b = this.bugs[i];
        if (b.type === "wasp") continue;
        const d = Math.abs(b.x - chameleonX);
        if (isFever || b.type === "prism" || b.spec.id === zoneId) {
          if (d < matchDist) {
            matchDist = d;
            match = b;
          }
        }
        if (d < fallDist) {
          fallDist = d;
          fallback = b;
        }
      }
      return match || fallback;
    }

    render(ctx, time, activeZoneId, isFever) {
      // Draw Bugs
      for (let i = 0; i < this.bugs.length; i++) {
        const b = this.bugs[i];
        const wingFlap = Math.sin(time * 28 + b.id * 10) * 0.55;
        const isMatch = b.type !== "wasp" && (isFever || b.type === "prism" || b.spec.id === activeZoneId);

        ctx.save();
        ctx.translate(b.x, b.y);

        if (b.type === "wasp") {
          // Dark Hazard Shadow Wasp
          ctx.fillStyle = "rgba(255, 45, 75, 0.25)";
          ctx.beginPath();
          ctx.arc(0, 0, b.radius + 7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255, 220, 220, 0.55)";
          ctx.beginPath();
          ctx.ellipse(3, -10, 11, 5, -0.4 + wingFlap * 0.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#1d1018";
          ctx.beginPath();
          ctx.ellipse(0, 0, 17, 11, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#ff4455";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-4, -9);
          ctx.lineTo(-4, 9);
          ctx.moveTo(4, -9);
          ctx.lineTo(4, 9);
          ctx.stroke();

          // Stinger
          ctx.fillStyle = "#ff4455";
          ctx.beginPath();
          ctx.moveTo(15, -3);
          ctx.lineTo(24, 0);
          ctx.lineTo(15, 3);
          ctx.closePath();
          ctx.fill();
        } else {
          const color = b.type === "prism"
            ? SPECTRUM[Math.floor(time * 7) % SPECTRUM.length].hex
            : b.spec.hex;
          const soft = b.type === "prism" ? "#ffffff" : b.spec.soft;

          // Target Match Halo when your Tachometer matches!
          if (isMatch) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.5;
            ctx.globalAlpha = 0.7 + 0.3 * Math.sin(time * 10);
            ctx.beginPath();
            ctx.arc(0, 0, b.radius + 7, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }

          // Translucent Wings
          ctx.fillStyle = soft;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.ellipse(2, -11, 13, 6.5, -0.45 + wingFlap * 0.5, 0, Math.PI * 2);
          ctx.ellipse(4, 9, 11, 5.5, 0.45 - wingFlap * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;

          // Glowing Bug Body
          ctx.fillStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = isMatch ? 16 : 8;
          ctx.beginPath();
          ctx.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          // Cute Eyes
          ctx.fillStyle = "#041b15";
          ctx.beginPath();
          ctx.arc(-8, -3, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(-8.6, -3.6, 1, 0, Math.PI * 2);
          ctx.fill();

          // Small Zone Initial Badge for colorblind accessibility
          ctx.fillStyle = "rgba(4, 24, 18, 0.78)";
          ctx.beginPath();
          ctx.arc(3, 0, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.font = "900 9px 'Trebuchet MS', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(b.type === "prism" ? "★" : b.spec.name[0], 3, 0.5);
        }

        ctx.restore();
      }

      // Draw Particles
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Draw Score Popups
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < this.popups.length; i++) {
        const pop = this.popups[i];
        ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
        ctx.font = "900 18px 'Trebuchet MS', sans-serif";
        ctx.strokeStyle = "rgba(2, 16, 11, 0.85)";
        ctx.lineWidth = 4;
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;
    }
  }

  /* ========================================================================
     7. Game Initialization & Main Application Controller
     ======================================================================== */

  class GameApp {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.ctx = this.canvas.getContext("2d");
      this.stage = document.getElementById("game-stage");
      this.appRoot = document.getElementById("game-app");

      // Screens & Overlays
      this.screens = {
        menu: document.getElementById("menu-screen"),
        instructions: document.getElementById("instructions-screen"),
        pause: document.getElementById("pause-screen"),
        gameover: document.getElementById("gameover-screen"),
        exit: document.getElementById("exit-screen")
      };

      this.hudOverlay = document.getElementById("hud-overlay");
      this.playControls = document.getElementById("play-controls");
      this.revPedal = document.getElementById("btn-rev-pedal");

      // HUD Value Elements
      this.elScore = document.getElementById("hud-score");
      this.elCombo = document.getElementById("hud-combo");
      this.elComboPill = document.getElementById("hud-combo-pill");
      this.elFeverBar = document.getElementById("hud-fever-bar");
      this.elFeverPill = document.getElementById("hud-fever-pill");
      this.elWave = document.getElementById("hud-wave");
      this.elLives = document.getElementById("hud-lives");
      this.elMenuBest = document.getElementById("menu-highscore");
      this.elMuteIcon = document.getElementById("mute-icon");
      this.elMenuSoundState = document.getElementById("menu-sound-state");

      // Subsystems
      this.audio = new AudioEngine();
      this.backdrop = new JungleBackdrop();
      this.tachometer = new Tachometer();
      this.chameleon = new Chameleon();
      this.bugs = new BugManager();

      // Viewport metrics
      this.viewWidth = 1280;
      this.viewHeight = 720;
      this.dpr = 1;

      // Input state
      this.keys = new Set();
      this.mouseRev = false;
      this.pedalRev = false;

      // Game session state
      this.state = GAME_STATES.MENU;
      this.score = 0;
      this.highScore = this.loadHighScore();
      this.combo = 1;
      this.maxCombo = 1;
      this.caughtCount = 0;
      this.lives = CONFIG.MAX_LIVES;
      this.wave = 1;
      this.feverCharge = 0;
      this.isFever = false;
      this.feverTimer = 0;
      this.shakeTimer = 0;

      this.lastTime = 0;
      this.elapsed = 0;
      this.rafId = null;
    }

    init() {
      this.bindUIEvents();
      this.bindInputEvents();
      this.handleResize();

      window.addEventListener("resize", () => this.handleResize());
      if (typeof ResizeObserver !== "undefined") {
        const observer = new ResizeObserver(() => this.handleResize());
        observer.observe(this.stage);
      }

      this.elMenuBest.textContent = String(this.highScore);
      this.setState(GAME_STATES.MENU);
      this.lastTime = performance.now();
      this.loop(this.lastTime);
    }

    loadHighScore() {
      try {
        return parseInt(localStorage.getItem(CONFIG.HIGHSCORE_KEY) || "0", 10) || 0;
      } catch (_err) {
        return 0;
      }
    }

    saveHighScore(val) {
      try {
        localStorage.setItem(CONFIG.HIGHSCORE_KEY, String(val));
      } catch (_err) {
        // Ignore storage errors in restricted contexts
      }
    }

    handleResize() {
      const rect = this.stage.getBoundingClientRect();
      this.viewWidth = Math.max(320, Math.floor(rect.width));
      this.viewHeight = Math.max(240, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.floor(this.viewWidth * this.dpr);
      this.canvas.height = Math.floor(this.viewHeight * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.backdrop.resize(this.viewWidth, this.viewHeight);
      this.tachometer.setLayout(this.viewWidth, this.viewHeight);
      this.chameleon.setLayout(this.viewWidth, this.viewHeight);
    }

    bindUIEvents() {
      const bindBtn = (id, fn) => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener("click", () => {
            this.audio.playClick();
            fn();
          });
        }
      };

      // Main Menu Buttons
      bindBtn("btn-play", () => this.startNewGame());
      bindBtn("btn-instructions", () => this.setState(GAME_STATES.INSTRUCTIONS));
      bindBtn("btn-exit", () => this.handleExit());

      // Instructions Buttons
      bindBtn("btn-inst-play", () => this.startNewGame());
      bindBtn("btn-inst-back", () => this.setState(GAME_STATES.MENU));

      // Pause / Resume / Restart
      bindBtn("btn-pause", () => this.togglePause());
      bindBtn("btn-resume", () => this.setState(GAME_STATES.PLAYING));
      bindBtn("btn-restart-pause", () => this.startNewGame());
      bindBtn("btn-quit-menu", () => this.setState(GAME_STATES.MENU));

      // Game Over Buttons
      bindBtn("btn-play-again", () => this.startNewGame());
      bindBtn("btn-go-menu", () => this.setState(GAME_STATES.MENU));

      // Exit Screen Re-enter
      bindBtn("btn-reenter", () => this.setState(GAME_STATES.MENU));

      // Sound Toggles
      bindBtn("btn-mute", () => this.toggleMute());
      bindBtn("btn-menu-mute", () => this.toggleMute());

      // On-Screen Rev Pedal (Pointer/Touch)
      const startPedal = (e) => {
        e.preventDefault();
        this.audio.unlock();
        this.pedalRev = true;
        this.revPedal.classList.add("active");
      };
      const stopPedal = () => {
        this.pedalRev = false;
        this.revPedal.classList.remove("active");
      };
      this.revPedal.addEventListener("pointerdown", startPedal);
      window.addEventListener("pointerup", stopPedal);
      window.addEventListener("pointercancel", stopPedal);
    }

    bindInputEvents() {
      window.addEventListener("keydown", (e) => {
        const code = e.code;
        if (["Space", "ArrowUp", "ArrowDown"].includes(code)) {
          e.preventDefault();
        }
        this.audio.unlock();
        this.keys.add(code);

        if (code === "KeyM") {
          this.toggleMute();
        } else if ((code === "Escape" || code === "KeyP") &&
          (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.PAUSED)) {
          this.togglePause();
        } else if (this.state === GAME_STATES.PLAYING && (code === "KeyF" || code === "Enter")) {
          this.autoSnapTongue();
        }
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.code);
      });

      this.canvas.addEventListener("mousemove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.chameleon.aimX = e.clientX - rect.left;
        this.chameleon.aimY = e.clientY - rect.top;
      });

      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.state !== GAME_STATES.PLAYING) return;
        this.audio.unlock();
        if (e.button === 2) {
          this.mouseRev = true;
          return;
        }
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        this.chameleon.aimX = px;
        this.chameleon.aimY = py;
        this.fireTongueAt(px, py);
      });

      window.addEventListener("pointerup", (e) => {
        if (e.button === 2) {
          this.mouseRev = false;
        }
      });

      this.canvas.addEventListener("wheel", (e) => {
        if (this.state !== GAME_STATES.PLAYING) return;
        e.preventDefault();
        this.tachometer.nudge(e.deltaY < 0 ? 650 : -650);
      }, { passive: false });
    }

    setState(nextState) {
      this.state = nextState;
      this.appRoot.setAttribute("data-state", nextState);

      Object.keys(this.screens).forEach((key) => {
        this.screens[key].classList.toggle("hidden", key !== nextState);
      });

      const showHud = nextState === GAME_STATES.PLAYING || nextState === GAME_STATES.PAUSED;
      this.hudOverlay.classList.toggle("hidden", !showHud);
      this.playControls.classList.toggle("hidden", nextState !== GAME_STATES.PLAYING);

      if (nextState !== GAME_STATES.PLAYING) {
        this.keys.clear();
        this.mouseRev = false;
        this.pedalRev = false;
        this.revPedal.classList.remove("active");
        this.audio.updateRpmHum(0, false, false);
      }

      if (nextState === GAME_STATES.MENU) {
        this.elMenuBest.textContent = String(this.highScore);
      }
    }

    toggleMute() {
      const next = !this.audio.muted;
      this.audio.setMuted(next);
      this.elMuteIcon.textContent = next ? "🔇" : "🔊";
      this.elMenuSoundState.textContent = next ? "OFF" : "ON";
    }

    togglePause() {
      if (this.state === GAME_STATES.PLAYING) {
        this.setState(GAME_STATES.PAUSED);
      } else if (this.state === GAME_STATES.PAUSED) {
        this.setState(GAME_STATES.PLAYING);
      }
    }

    handleExit() {
      this.setState(GAME_STATES.EXIT);
      // Browser tabs opened manually ignore window.close(), so our exit screen handles it gracefully.
      try {
        window.close();
      } catch (_err) {
        // Expected in standard browser tabs
      }
    }

    startNewGame() {
      this.score = 0;
      this.combo = 1;
      this.maxCombo = 1;
      this.caughtCount = 0;
      this.lives = CONFIG.MAX_LIVES;
      this.wave = 1;
      this.feverCharge = 0;
      this.isFever = false;
      this.feverTimer = 0;
      this.shakeTimer = 0;

      this.tachometer.reset();
      this.bugs.reset();
      this.updateHUD();
      this.setState(GAME_STATES.PLAYING);
    }

    autoSnapTongue() {
      const zone = this.tachometer.getActiveZone();
      const target = this.bugs.findAutoTarget(zone.id, this.isFever, this.chameleon.x);
      if (target) {
        this.fireTongueAt(target.x, target.y);
      } else {
        this.fireTongueAt(this.viewWidth * 0.65, this.viewHeight * 0.45);
      }
    }

    fireTongueAt(tx, ty) {
      const zone = this.tachometer.getActiveZone();
      const color = this.isFever ? "#ff66cc" : zone.hex;
      if (this.chameleon.shootTongue(tx, ty, color)) {
        this.audio.playTongueSnap();
      }
    }

    evaluateTongueHit() {
      const tongue = this.chameleon.tongue;
      if (!tongue.active || tongue.hitChecked) return;

      // Check collision along outer extension and at peak
      const hit = (!tongue.returning && tongue.progress >= 0.35)
        ? this.bugs.findBugAt(tongue.tipX, tongue.tipY, 24)
        : null;

      if (hit || tongue.progress >= 0.88) {
        const resolvedHit = hit || this.bugs.findBugAt(tongue.tipX, tongue.tipY, 28);
        if (!resolvedHit && tongue.progress < 0.88) return;
        tongue.hitChecked = true;
        if (!resolvedHit) return;
        tongue.returning = true;
        tongue.progress = Math.max(tongue.progress, 2 - tongue.progress);

        const bug = resolvedHit.bug;
        const activeZone = this.tachometer.getActiveZone();

        if (bug.type === "wasp") {
          this.bugs.bugs.splice(resolvedHit.index, 1);
          this.bugs.spawnBurst(bug.x, bug.y, "#ff4455", 18);
          this.bugs.addPopup(bug.x, bug.y, "OUCH! -1 LEAF", "#ff5566");
          this.audio.playHazard();
          this.loseLife();
          return;
        }

        const matched = this.isFever || bug.type === "prism" || bug.spec.id === activeZone.id;
        if (matched) {
          this.bugs.bugs.splice(resolvedHit.index, 1);
          const earned = bug.points * this.combo;
          this.score += earned;
          this.caughtCount += 1;
          this.combo = Math.min(12, this.combo + 1);
          this.maxCombo = Math.max(this.maxCombo, this.combo);
          this.wave = 1 + Math.floor(this.caughtCount / 7);

          const burstColor = bug.type === "prism" ? "#ffffff" : bug.spec.hex;
          this.bugs.spawnBurst(bug.x, bug.y, burstColor, bug.type === "prism" ? 26 : 16);
          this.bugs.addPopup(bug.x, bug.y, "+" + earned + (this.combo > 2 ? " x" + this.combo : ""), burstColor);

          this.chameleon.triggerPuff();
          this.audio.playCatch(this.combo, bug.type === "prism");

          if (!this.isFever) {
            this.feverCharge += bug.type === "prism" ? 3 : 1;
            if (this.feverCharge >= CONFIG.FEVER_TARGET) {
              this.isFever = true;
              this.feverCharge = CONFIG.FEVER_TARGET;
              this.feverTimer = CONFIG.FEVER_DURATION;
              this.shakeTimer = 0.25;
              this.audio.playFeverStart();
              this.bugs.addPopup(this.chameleon.x + 40, this.chameleon.y - 60, "PRISM FEVER!", "#ff8fd4");
            }
          }

          if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore(this.highScore);
          }
        } else {
          // Wrong color zone!
          this.combo = 1;
          this.bugs.spawnBurst(bug.x, bug.y, "#a7d7c5", 6);
          this.bugs.addPopup(bug.x, bug.y, "NEED " + bug.spec.name + "!", bug.spec.soft);
          this.audio.playMismatch();
        }

        this.updateHUD();
      }
    }

    loseLife() {
      this.lives = Math.max(0, this.lives - 1);
      this.combo = 1;
      this.shakeTimer = 0.3;
      this.updateHUD();

      if (this.lives <= 0) {
        this.triggerGameOver();
      }
    }

    triggerGameOver() {
      document.getElementById("go-score").textContent = String(this.score);
      document.getElementById("go-best").textContent = String(this.highScore);
      document.getElementById("go-combo").textContent = "x" + this.maxCombo;
      document.getElementById("go-caught").textContent = String(this.caughtCount);
      this.setState(GAME_STATES.GAMEOVER);
    }

    updateHUD() {
      this.elScore.textContent = String(this.score);
      this.elCombo.textContent = "x" + this.combo;
      this.elComboPill.classList.toggle("hot", this.combo >= 4);
      this.elWave.textContent = "LVL " + this.wave;

      const feverPct = this.isFever
        ? (this.feverTimer / CONFIG.FEVER_DURATION) * 100
        : (this.feverCharge / CONFIG.FEVER_TARGET) * 100;
      this.elFeverBar.style.width = clamp(feverPct, 0, 100) + "%";
      this.elFeverPill.classList.toggle("active", this.isFever);

      // Render canopy leaf icons
      let leavesHtml = "";
      for (let i = 0; i < CONFIG.MAX_LIVES; i++) {
        leavesHtml += '<span class="leaf-heart' + (i >= this.lives ? " lost" : "") + '">🍃</span>';
      }
      this.elLives.innerHTML = leavesHtml;
    }

    isRevvingInput() {
      return (
        this.keys.has("Space") ||
        this.keys.has("KeyW") ||
        this.keys.has("ArrowUp") ||
        this.mouseRev ||
        this.pedalRev
      );
    }

    isBrakingInput() {
      return this.keys.has("KeyS") || this.keys.has("ArrowDown");
    }

    update(dt) {
      this.elapsed += dt;
      this.backdrop.update(dt);

      const activeZone = this.tachometer.getActiveZone();

      if (this.state === GAME_STATES.PLAYING) {
        const revving = this.isRevvingInput();
        const braking = this.isBrakingInput();
        const tachResult = this.tachometer.update(dt, revving, braking);

        if (tachResult.triggeredOverheat) {
          this.audio.playOverheat();
          this.shakeTimer = 0.25;
          this.bugs.addPopup(this.tachometer.cx, this.tachometer.cy - this.tachometer.radius - 12, "OVERHEAT!", "#ff5555");
        }

        if (this.isFever) {
          this.feverTimer -= dt;
          if (this.feverTimer <= 0) {
            this.isFever = false;
            this.feverCharge = 0;
          }
          this.updateHUD();
        }

        this.chameleon.update(dt, activeZone.hex, this.isFever, this.elapsed);
        this.evaluateTongueHit();

        this.bugs.update(dt, this.viewWidth, this.viewHeight, this.wave, (escapedBug) => {
          this.bugs.addPopup(42, escapedBug.y, "ESCAPED!", "#ff7070");
          this.audio.playMismatch();
          this.loseLife();
        });

        this.audio.updateRpmHum(this.tachometer.needleRpm, true, revving && !this.tachometer.overheated);
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      } else if (this.state === GAME_STATES.MENU || this.state === GAME_STATES.INSTRUCTIONS) {
        // Gentle idle showcase animation behind menu
        const demoRpm = 2200 + Math.sin(this.elapsed * 0.9) * 1800 + 1800;
        this.tachometer.rpm = demoRpm;
        this.tachometer.needleRpm = lerp(this.tachometer.needleRpm, demoRpm, dt * 4);
        this.chameleon.aimX = this.viewWidth * 0.68 + Math.cos(this.elapsed) * 90;
        this.chameleon.aimY = this.viewHeight * 0.42 + Math.sin(this.elapsed * 1.4) * 60;
        this.chameleon.update(dt, this.tachometer.getActiveZone().hex, false, this.elapsed);
      }
    }

    render() {
      const ctx = this.ctx;
      const zone = this.tachometer.getActiveZone();

      ctx.save();
      if (this.shakeTimer > 0 && this.state === GAME_STATES.PLAYING) {
        const mag = this.shakeTimer * 18;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      this.backdrop.render(ctx, this.elapsed, zone.hex, this.isFever);

      if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.PAUSED || this.state === GAME_STATES.GAMEOVER) {
        this.bugs.render(ctx, this.elapsed, zone.id, this.isFever);
      }

      this.chameleon.render(
        ctx,
        this.elapsed,
        clamp(this.tachometer.needleRpm / CONFIG.MAX_RPM, 0, 1),
        this.tachometer.overheated
      );

      this.tachometer.render(ctx, this.elapsed, this.isFever);
      ctx.restore();
    }

    loop(timestamp) {
      const dt = Math.min(0.05, Math.max(0.001, (timestamp - this.lastTime) / 1000));
      this.lastTime = timestamp;

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
  }

  /* ========================================================================
     8. Bootstrap Initialization System
     ======================================================================== */

  function initializeGame() {
    const app = new GameApp();
    app.init();
    window.G0953Game = app;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeGame);
  } else {
    initializeGame();
  }
})();
