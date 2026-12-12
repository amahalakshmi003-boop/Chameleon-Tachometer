/**
 * G0953: Chameleon Tachometer
 * Complete 2D Chromatic Jungle Game — Vanilla HTML5 Canvas & JavaScript
 *
 * Modules:
 *  1. Spectrum, Vine Colors & 5-Level Definitions
 *  2. Procedural Web Audio Engine
 *  3. Chromatic Jungle Environment (Background, 5-Color Vines, Flywheels,
 *     Central Walkway, Platforms, Obstacles, Camouflage Predator Eyes, Sound Sentries)
 *  4. Chromatic Tachometer Gauge
 *  5. Chameleon Character & Elastic Tongue
 *  6. Bug Manager & Cartoon VFX
 *  7. GameApp Controller & Initialization System
 */

(function () {
  "use strict";

  /* ========================================================================
     1. Spectrum, 5-Color Vines & 5-Level Definitions
     ======================================================================== */

  const SPECTRUM = [
    {
      id: "emerald",
      name: "EMERALD",
      minRpm: 0,
      maxRpm: 3000,
      hex: "#22f07d",
      soft: "#8bffbe",
      dark: "#0a6b37"
    },
    {
      id: "amber",
      name: "AMBER",
      minRpm: 3000,
      maxRpm: 5000,
      hex: "#ffbe2e",
      soft: "#ffe58f",
      dark: "#8c5b00"
    },
    {
      id: "magenta",
      name: "MAGENTA",
      minRpm: 5000,
      maxRpm: 7000,
      hex: "#ff3db4",
      soft: "#ff99d8",
      dark: "#850d57"
    },
    {
      id: "cyan",
      name: "CYAN",
      minRpm: 7000,
      maxRpm: 8800,
      hex: "#18e4ff",
      soft: "#96f4ff",
      dark: "#086375"
    }
  ];

  // Five required chromatic vine colors: Green, Red, Blue, Yellow, Purple
  const VINE_PALETTE = [
    { name: "green", main: "#22f07d", light: "#85ffba", dark: "#0c7c41", flower: "#aaffd2" },
    { name: "red", main: "#ff4d5a", light: "#ff9ba3", dark: "#911420", flower: "#ffd1d5" },
    { name: "blue", main: "#29b6ff", light: "#8fe0ff", dark: "#0b5e8f", flower: "#d4f3ff" },
    { name: "yellow", main: "#ffd93d", light: "#fff099", dark: "#9e7706", flower: "#fff8cc" },
    { name: "purple", main: "#b85cff", light: "#dca8ff", dark: "#5c1b8f", flower: "#f0dbff" }
  ];

  const LEVELS = [
    {
      id: 1,
      name: "Emerald Canopy Gate",
      shortName: "EMERALD GATE",
      targetCatches: 6,
      palette: {
        skyTop: "#062c22",
        skyMid: "#0f543e",
        skyBot: "#083427",
        hillFar: "#0b4634",
        hillNear: "#073527",
        trunk: "#06271d",
        rayColor: "rgba(130, 255, 200, 0.11)",
        walkwayWood: "#7a5130",
        walkwayTrim: "#28d977",
        accent: "#22f07d"
      },
      flywheels: [
        { nx: 0.14, ny: 0.24, rScale: 0.075, teeth: 10, speed: 1.0 },
        { nx: 0.86, ny: 0.22, rScale: 0.085, teeth: 12, speed: -0.85 }
      ],
      platforms: [
        { nx: 0.44, ny: 0.36, nw: 0.16, kind: "moss_stone" },
        { nx: 0.74, ny: 0.45, nw: 0.15, kind: "mushroom_pad" }
      ],
      obstacles: [
        { nx: 0.56, ny: 0.52, nw: 0.036, nh: 0.14, kind: "totem" }
      ],
      sentries: [
        { nx: 0.48, ny: 0.36, span: 0.05, sensitivity: 0.85 }
      ],
      predators: [
        { nx: 0.30, ny: 0.24, color: "#ffd93d" },
        { nx: 0.68, ny: 0.20, color: "#22f07d" },
        { nx: 0.90, ny: 0.50, color: "#ff4d5a" }
      ]
    },
    {
      id: 2,
      name: "Crimson Vine Foundry",
      shortName: "CRIMSON FOUNDRY",
      targetCatches: 7,
      palette: {
        skyTop: "#240e1a",
        skyMid: "#471b2d",
        skyBot: "#1e1620",
        hillFar: "#331424",
        hillNear: "#21121c",
        trunk: "#190c15",
        rayColor: "rgba(255, 130, 145, 0.11)",
        walkwayWood: "#844734",
        walkwayTrim: "#ff5564",
        accent: "#ff4d5a"
      },
      flywheels: [
        { nx: 0.18, ny: 0.23, rScale: 0.085, teeth: 12, speed: 1.15 },
        { nx: 0.33, ny: 0.17, rScale: 0.052, teeth: 8, speed: -1.8 },
        { nx: 0.83, ny: 0.28, rScale: 0.09, teeth: 14, speed: 0.9 }
      ],
      platforms: [
        { nx: 0.46, ny: 0.32, nw: 0.15, kind: "wood_ledge" },
        { nx: 0.68, ny: 0.43, nw: 0.16, kind: "moss_stone" }
      ],
      obstacles: [
        { nx: 0.53, ny: 0.50, nw: 0.036, nh: 0.16, kind: "gear_post" },
        { nx: 0.77, ny: 0.28, nw: 0.042, nh: 0.14, kind: "bramble" }
      ],
      sentries: [
        { nx: 0.52, ny: 0.32, span: 0.05, sensitivity: 1.0 },
        { nx: 0.74, ny: 0.43, span: 0.05, sensitivity: 0.95 }
      ],
      predators: [
        { nx: 0.24, ny: 0.37, color: "#ff4d5a" },
        { nx: 0.60, ny: 0.20, color: "#ffd93d" },
        { nx: 0.92, ny: 0.42, color: "#b85cff" }
      ]
    },
    {
      id: 3,
      name: "Sapphire Mist Walkways",
      shortName: "SAPPHIRE MIST",
      targetCatches: 8,
      palette: {
        skyTop: "#052036",
        skyMid: "#0c4263",
        skyBot: "#07283b",
        hillFar: "#0a3652",
        hillNear: "#06273d",
        trunk: "#051d2e",
        rayColor: "rgba(95, 220, 255, 0.12)",
        walkwayWood: "#4f6d7a",
        walkwayTrim: "#29b6ff",
        accent: "#29b6ff"
      },
      flywheels: [
        { nx: 0.13, ny: 0.28, rScale: 0.08, teeth: 12, speed: 1.25 },
        { nx: 0.63, ny: 0.19, rScale: 0.072, teeth: 10, speed: -1.3 },
        { nx: 0.87, ny: 0.22, rScale: 0.085, teeth: 12, speed: 1.1 }
      ],
      platforms: [
        { nx: 0.38, ny: 0.34, nw: 0.15, kind: "mushroom_pad" },
        { nx: 0.60, ny: 0.42, nw: 0.15, kind: "moss_stone" },
        { nx: 0.80, ny: 0.32, nw: 0.14, kind: "wood_ledge" }
      ],
      obstacles: [
        { nx: 0.49, ny: 0.51, nw: 0.036, nh: 0.15, kind: "totem" },
        { nx: 0.72, ny: 0.52, nw: 0.04, nh: 0.14, kind: "gear_post" }
      ],
      sentries: [
        { nx: 0.43, ny: 0.34, span: 0.045, sensitivity: 1.05 },
        { nx: 0.66, ny: 0.42, span: 0.045, sensitivity: 1.05 }
      ],
      predators: [
        { nx: 0.26, ny: 0.20, color: "#29b6ff" },
        { nx: 0.54, ny: 0.23, color: "#22f07d" },
        { nx: 0.91, ny: 0.48, color: "#ffd93d" }
      ]
    },
    {
      id: 4,
      name: "Amber Sun-Gear Ruins",
      shortName: "AMBER RUINS",
      targetCatches: 9,
      palette: {
        skyTop: "#2b1d07",
        skyMid: "#57390e",
        skyBot: "#2b210b",
        hillFar: "#422c0c",
        hillNear: "#2c1e09",
        trunk: "#1f1507",
        rayColor: "rgba(255, 220, 110, 0.13)",
        walkwayWood: "#8f6229",
        walkwayTrim: "#ffd93d",
        accent: "#ffd93d"
      },
      flywheels: [
        { nx: 0.15, ny: 0.22, rScale: 0.088, teeth: 14, speed: 1.35 },
        { nx: 0.29, ny: 0.26, rScale: 0.054, teeth: 8, speed: -2.0 },
        { nx: 0.76, ny: 0.20, rScale: 0.082, teeth: 12, speed: 1.25 },
        { nx: 0.89, ny: 0.27, rScale: 0.06, teeth: 10, speed: -1.6 }
      ],
      platforms: [
        { nx: 0.40, ny: 0.30, nw: 0.14, kind: "wood_ledge" },
        { nx: 0.59, ny: 0.44, nw: 0.16, kind: "moss_stone" },
        { nx: 0.79, ny: 0.35, nw: 0.14, kind: "mushroom_pad" }
      ],
      obstacles: [
        { nx: 0.47, ny: 0.50, nw: 0.038, nh: 0.16, kind: "gear_post" },
        { nx: 0.67, ny: 0.24, nw: 0.04, nh: 0.14, kind: "bramble" },
        { nx: 0.74, ny: 0.52, nw: 0.038, nh: 0.14, kind: "totem" }
      ],
      sentries: [
        { nx: 0.45, ny: 0.30, span: 0.04, sensitivity: 1.15 },
        { nx: 0.65, ny: 0.44, span: 0.05, sensitivity: 1.15 },
        { nx: 0.84, ny: 0.35, span: 0.04, sensitivity: 1.1 }
      ],
      predators: [
        { nx: 0.20, ny: 0.38, color: "#ffd93d" },
        { nx: 0.53, ny: 0.20, color: "#ff4d5a" },
        { nx: 0.88, ny: 0.48, color: "#29b6ff" }
      ]
    },
    {
      id: 5,
      name: "Violet Apex Sanctum",
      shortName: "VIOLET SANCTUM",
      targetCatches: 10,
      palette: {
        skyTop: "#1a0a2e",
        skyMid: "#361659",
        skyBot: "#16112e",
        hillFar: "#281145",
        hillNear: "#1b0c30",
        trunk: "#120821",
        rayColor: "rgba(210, 140, 255, 0.13)",
        walkwayWood: "#61467d",
        walkwayTrim: "#b85cff",
        accent: "#b85cff"
      },
      flywheels: [
        { nx: 0.14, ny: 0.22, rScale: 0.09, teeth: 14, speed: 1.5 },
        { nx: 0.28, ny: 0.18, rScale: 0.055, teeth: 8, speed: -2.2 },
        { nx: 0.58, ny: 0.16, rScale: 0.068, teeth: 10, speed: 1.4 },
        { nx: 0.84, ny: 0.23, rScale: 0.09, teeth: 14, speed: -1.45 }
      ],
      platforms: [
        { nx: 0.38, ny: 0.33, nw: 0.14, kind: "mushroom_pad" },
        { nx: 0.57, ny: 0.42, nw: 0.15, kind: "moss_stone" },
        { nx: 0.77, ny: 0.31, nw: 0.15, kind: "wood_ledge" }
      ],
      obstacles: [
        { nx: 0.46, ny: 0.50, nw: 0.038, nh: 0.16, kind: "gear_post" },
        { nx: 0.65, ny: 0.22, nw: 0.04, nh: 0.14, kind: "bramble" },
        { nx: 0.72, ny: 0.51, nw: 0.038, nh: 0.15, kind: "totem" }
      ],
      sentries: [
        { nx: 0.43, ny: 0.33, span: 0.045, sensitivity: 1.25 },
        { nx: 0.63, ny: 0.42, span: 0.05, sensitivity: 1.25 },
        { nx: 0.83, ny: 0.31, span: 0.045, sensitivity: 1.2 }
      ],
      predators: [
        { nx: 0.22, ny: 0.36, color: "#b85cff" },
        { nx: 0.48, ny: 0.18, color: "#22f07d" },
        { nx: 0.70, ny: 0.38, color: "#ffd93d" },
        { nx: 0.92, ny: 0.49, color: "#ff4d5a" }
      ]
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
    HIGHSCORE_KEY: "g0953_chameleon_tachometer_best",
    INK: "#041812"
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

  function drawRoundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function lineIntersectsRect(x1, y1, x2, y2, rect) {
    const steps = 10;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const px = lerp(x1, x2, t);
      const py = lerp(y1, y2, t);
      if (px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h) {
        return { x: px, y: py };
      }
    }
    return null;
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

    playObstacleClang() {
      this.playTone(260, 0.12, "square", 0.08, 140);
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

    playSentryAlert() {
      this.playTone(760, 0.11, "triangle", 0.08, 980);
      setTimeout(() => this.playTone(980, 0.13, "triangle", 0.08, 660), 90);
    }

    playLevelUp() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, 0.2, "triangle", 0.11), idx * 70);
      });
    }

    playFeverStart() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, 0.18, "triangle", 0.11), idx * 55);
      });
    }
  }

  /* ========================================================================
     3. Complete 2D Chromatic Jungle Environment (5 Levels)
     ======================================================================== */

  class JungleEnvironment {
    constructor() {
      this.width = 1280;
      this.height = 720;
      this.level = LEVELS[0];

      this.trees = [];
      this.vines = [];
      this.flowers = [];
      this.fireflies = [];
      this.flywheels = [];
      this.platforms = [];
      this.obstacles = [];
      this.predators = [];
      this.sentries = [];

      this.walkwayY = 480;
      this.walkwayLeft = 100;
      this.walkwayRight = 1000;

      this.sentryCooldown = 0;
      this.configureLevel(LEVELS[0], 1280, 720);
    }

    configureLevel(levelDef, w, h) {
      this.level = levelDef;
      this.width = w;
      this.height = h;
      this.rebuildLayout();
    }

    resize(w, h) {
      this.width = w;
      this.height = h;
      this.rebuildLayout();
    }

    rebuildLayout() {
      const w = this.width;
      const h = this.height;
      const lvl = this.level;
      const compact = w < 680 || h < 500;

      // Central Jungle Walkway span
      this.walkwayY = Math.round(h * (compact ? 0.65 : 0.66));
      this.walkwayLeft = Math.round(w * 0.05);
      this.walkwayRight = Math.round(w * 0.94);

      // Background tropical tree silhouettes
      this.trees = [];
      const treeCount = Math.max(7, Math.ceil(w / 155));
      for (let i = 0; i < treeCount; i++) {
        this.trees.push({
          x: (i / (treeCount - 1)) * w + Math.sin(i * 2.7 + lvl.id) * 28,
          width: 44 + (i % 3) * 24,
          canopyR: 54 + (i % 4) * 18,
          hue: VINE_PALETTE[i % VINE_PALETTE.length].main
        });
      }

      // Five-Color Chromatic Vines (Green, Red, Blue, Yellow, Purple)
      this.vines = [];
      const vineCount = Math.max(10, Math.ceil(w / 115));
      for (let i = 0; i < vineCount; i++) {
        const vineColor = VINE_PALETTE[i % VINE_PALETTE.length];
        this.vines.push({
          x: (i + 0.45) * (w / vineCount),
          length: h * (0.16 + ((i * 29 + lvl.id * 11) % 24) / 100),
          phase: i * 0.9 + lvl.id * 0.4,
          speed: 1.05 + (i % 4) * 0.22,
          palette: vineColor,
          leaves: 4 + (i % 3)
        });
      }

      // Exotic Floor Flowers
      this.flowers = [];
      const flowerCount = Math.max(9, Math.ceil(w / 125));
      for (let i = 0; i < flowerCount; i++) {
        const vp = VINE_PALETTE[i % VINE_PALETTE.length];
        this.flowers.push({
          x: (i + 0.35) * (w / flowerCount),
          y: h - 18 - ((i * 19) % 28),
          size: 11 + (i % 3) * 4,
          petals: 5 + (i % 2),
          palette: vp,
          phase: i * 0.7
        });
      }

      // Floating Fireflies / Pollen
      if (this.fireflies.length === 0) {
        for (let i = 0; i < 36; i++) {
          const vp = VINE_PALETTE[i % VINE_PALETTE.length];
          this.fireflies.push({
            x: Math.random() * w,
            y: Math.random() * h * 0.85,
            vx: (Math.random() - 0.5) * 24,
            vy: (Math.random() - 0.5) * 16,
            r: 2 + Math.random() * 2.8,
            color: vp.light,
            phase: Math.random() * Math.PI * 2
          });
        }
      }

      // Mechanical Flywheel Structures
      this.flywheels = lvl.flywheels.map((fw, idx) => ({
        x: Math.round(fw.nx * w),
        y: Math.round(fw.ny * h),
        r: Math.max(28, Math.round(Math.min(w, h) * fw.rScale * 1.35)),
        teeth: fw.teeth,
        speed: fw.speed,
        angle: idx * 0.6
      }));

      // Jungle Platforms
      this.platforms = lvl.platforms.map((pl) => ({
        x: Math.round(pl.nx * w),
        y: Math.round(pl.ny * h),
        w: Math.max(95, Math.round(pl.nw * w)),
        h: 22,
        kind: pl.kind
      }));

      // Jungle Obstacles
      this.obstacles = lvl.obstacles.map((ob, idx) => ({
        x: Math.round(ob.nx * w),
        y: Math.round(ob.ny * h),
        w: Math.max(28, Math.round(ob.nw * w)),
        h: Math.max(66, Math.round(ob.nh * h)),
        kind: ob.kind,
        spin: idx * 0.9
      }));

      // Hidden Camouflage Predator Eyes
      this.predators = lvl.predators.map((pr, idx) => ({
        x: Math.round(pr.nx * w),
        y: Math.round(pr.ny * h),
        color: pr.color,
        phase: idx * 1.7,
        blink: 2.2 + idx * 0.9,
        visibility: 0.25
      }));

      // Sound-Sensitive Sentry Characters
      this.sentries = lvl.sentries.map((st, idx) => ({
        baseX: Math.round(st.nx * w),
        x: Math.round(st.nx * w),
        y: Math.round(st.ny * h),
        span: Math.round(st.span * w),
        sensitivity: st.sensitivity,
        phase: idx * 1.4,
        alert: 0,
        pulseTimer: 0,
        ringRadius: 0
      }));
    }

    update(dt, time, rpmRatio, noiseLevel, targetX, targetY) {
      this.sentryCooldown = Math.max(0, this.sentryCooldown - dt);

      // Update Fireflies
      for (let i = 0; i < this.fireflies.length; i++) {
        const f = this.fireflies[i];
        f.phase += dt * 2.3;
        f.x += f.vx * dt + Math.sin(f.phase * 0.7) * 8 * dt;
        f.y += f.vy * dt + Math.cos(f.phase) * 6 * dt;
        if (f.x < -10) f.x = this.width + 10;
        if (f.x > this.width + 10) f.x = -10;
        if (f.y < 10) f.y = this.height * 0.85;
        if (f.y > this.height * 0.9) f.y = 20;
      }

      // Spin Mechanical Flywheels coupled to Tachometer RPM
      const machineDrive = 0.55 + rpmRatio * 3.1;
      for (let i = 0; i < this.flywheels.length; i++) {
        const fw = this.flywheels[i];
        fw.angle += fw.speed * machineDrive * dt;
      }

      // Spin gear-post obstacles
      for (let i = 0; i < this.obstacles.length; i++) {
        this.obstacles[i].spin += dt * (1.5 + rpmRatio * 2.5);
      }

      // Camouflage Predator Eyes blink & peek cycle
      for (let i = 0; i < this.predators.length; i++) {
        const pr = this.predators[i];
        pr.phase += dt * 0.65;
        pr.visibility = 0.12 + 0.85 * Math.pow(0.5 + 0.5 * Math.sin(pr.phase), 1.4);
        pr.blink -= dt;
        if (pr.blink < -0.14) {
          pr.blink = 2.6 + (i % 3) * 1.1;
        }
      }

      // Sound-Sensitive Sentries patrol & react to Noise
      let triggeredAlert = false;
      for (let i = 0; i < this.sentries.length; i++) {
        const s = this.sentries[i];
        s.phase += dt * 1.25;
        s.x = s.baseX + Math.sin(s.phase) * s.span;

        const gain = (noiseLevel * s.sensitivity - 0.36) * 1.15;
        if (gain > 0) {
          s.alert = clamp(s.alert + gain * dt, 0, 1);
        } else {
          s.alert = clamp(s.alert - 0.38 * dt, 0, 1);
        }

        if (s.alert >= 0.96 && s.pulseTimer <= 0) {
          s.pulseTimer = 1.6;
          s.ringRadius = 10;
          if (this.sentryCooldown <= 0) {
            triggeredAlert = true;
            this.sentryCooldown = 2.2;
          }
        }

        if (s.pulseTimer > 0) {
          s.pulseTimer -= dt;
          s.ringRadius += 190 * dt;
        }
      }

      // Store tracking point for predator eyes
      this.trackX = targetX;
      this.trackY = targetY;
      this.currentTime = time;

      return { sentryAlerted: triggeredAlert };
    }

    findObstacleHit(x1, y1, x2, y2) {
      for (let i = 0; i < this.obstacles.length; i++) {
        const hit = lineIntersectsRect(x1, y1, x2, y2, this.obstacles[i]);
        if (hit) {
          return { hitPoint: hit, obstacle: this.obstacles[i] };
        }
      }
      return null;
    }

    renderBackground(ctx, time, activeZoneHex, isFever) {
      const w = this.width;
      const h = this.height;
      const pal = this.level.palette;

      // 1. Colorful Tropical Jungle Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, pal.skyTop);
      skyGrad.addColorStop(0.48, pal.skyMid);
      skyGrad.addColorStop(0.85, pal.skyBot);
      skyGrad.addColorStop(1, "#03120d");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Tropical Volumetric Sunbeams
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const rayX = w * (0.20 + i * 0.21) + Math.sin(time * 0.35 + i) * 22;
        const beamGrad = ctx.createLinearGradient(rayX, 0, rayX + 120, h * 0.92);
        beamGrad.addColorStop(0, isFever ? "rgba(255, 130, 230, 0.16)" : pal.rayColor);
        beamGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(rayX - 36, 0);
        ctx.lineTo(rayX + 54, 0);
        ctx.lineTo(rayX + 200, h);
        ctx.lineTo(rayX + 36, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Distant Cartoon Jungle Ridges (Far + Near)
      ctx.fillStyle = pal.hillFar;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 40; x += 50) {
        const y = h * 0.62 + Math.sin(x * 0.005 + this.level.id) * 42 + Math.cos(x * 0.011) * 16;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.hillNear;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 40; x += 44) {
        const y = h * 0.74 + Math.cos(x * 0.007 + this.level.id * 2) * 32;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // 4. Cartoon Jungle Trees & Foliage Pockets
      for (let i = 0; i < this.trees.length; i++) {
        const t = this.trees[i];
        ctx.fillStyle = pal.trunk;
        ctx.fillRect(t.x - t.width * 0.5, 0, t.width, h);

        // Cartoon bark stripes
        ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
        ctx.fillRect(t.x - t.width * 0.25, 0, 6, h);

        // Upper leafy canopy puffs
        ctx.fillStyle = pal.hillNear;
        ctx.beginPath();
        ctx.arc(t.x, 18, t.canopyR, 0, Math.PI * 2);
        ctx.fill();

        // Subtle chromatic moss accent
        ctx.fillStyle = t.hue;
        ctx.globalAlpha = 0.09;
        ctx.fillRect(t.x - 4, h * 0.14, 8, h * 0.7);
        ctx.globalAlpha = 1;
      }

      // 5. Camouflage Predator Eyes Hidden in the Background Foliage
      this.renderPredatorEyes(ctx);

      // 6. Mechanical Flywheel Structures
      this.renderFlywheels(ctx, pal);

      // 7. Green, Red, Blue, Yellow & Purple Hanging Vines
      this.renderVines(ctx, time);

      // 8. Central Jungle Walkway
      this.renderCentralWalkway(ctx, time, pal);

      // 9. Jungle Platforms & Obstacles
      this.renderPlatforms(ctx, time);
      this.renderObstacles(ctx);

      // 10. Sound-Sensitive Sentry Characters
      this.renderSentries(ctx, time);

      // 11. Foreground Canopy Fronds & Exotic Tropical Flowers
      this.renderFloorAndFireflies(ctx, time, activeZoneHex);
    }

    renderPredatorEyes(ctx) {
      const tx = this.trackX || this.width * 0.5;
      const ty = this.trackY || this.height * 0.5;

      for (let i = 0; i < this.predators.length; i++) {
        const pr = this.predators[i];
        if (pr.visibility <= 0.08) continue;

        ctx.save();
        ctx.translate(pr.x, pr.y);

        // Shadowy leaf bush hiding the predator
        ctx.fillStyle = "rgba(2, 14, 10, 0.65)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 34, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = pr.visibility;
        const dx = clamp((tx - pr.x) / 300, -1, 1) * 3.5;
        const dy = clamp((ty - pr.y) / 300, -1, 1) * 2;
        const eyeOffsets = [-12, 12];

        for (let e = 0; e < 2; e++) {
          const ex = eyeOffsets[e];
          if (pr.blink < 0) {
            ctx.strokeStyle = pr.color;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(ex - 7, 0);
            ctx.lineTo(ex + 7, 0);
            ctx.stroke();
          } else {
            // Almond predator eye with dark cartoon outline
            ctx.fillStyle = pr.color;
            ctx.shadowColor = pr.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.ellipse(ex, 0, 8, 5, e === 0 ? 0.16 : -0.16, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.lineWidth = 1.8;
            ctx.strokeStyle = CONFIG.INK;
            ctx.stroke();

            // Vertical slit pupil tracking movement
            ctx.fillStyle = CONFIG.INK;
            ctx.beginPath();
            ctx.ellipse(ex + dx, dy, 2, 4.2, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
    }

    renderFlywheels(ctx, pal) {
      // Draw connecting structural struts & drive belt lines behind wheels
      for (let i = 0; i < this.flywheels.length; i++) {
        const fw = this.flywheels[i];
        ctx.save();

        // Support beam from top canopy
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(fw.x, 0);
        ctx.lineTo(fw.x, fw.y);
        ctx.stroke();

        ctx.strokeStyle = "#5c4228";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(fw.x, 0);
        ctx.lineTo(fw.x, fw.y);
        ctx.stroke();

        // Optional belt linking adjacent flywheels
        if (i + 1 < this.flywheels.length) {
          const next = this.flywheels[i + 1];
          const dist = Math.hypot(next.x - fw.x, next.y - fw.y);
          if (dist < this.width * 0.35) {
            ctx.strokeStyle = "#2b1e16";
            ctx.lineWidth = 4;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(fw.x, fw.y - fw.r * 0.65);
            ctx.lineTo(next.x, next.y - next.r * 0.65);
            ctx.moveTo(fw.x, fw.y + fw.r * 0.65);
            ctx.lineTo(next.x, next.y + next.r * 0.65);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }

        // Rotating Cartoon Flywheel
        ctx.translate(fw.x, fw.y);
        ctx.rotate(fw.angle);

        // Gear teeth around outer rim
        ctx.fillStyle = "#c98b32";
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 2.5;
        for (let t = 0; t < fw.teeth; t++) {
          const ang = (t / fw.teeth) * Math.PI * 2;
          ctx.save();
          ctx.rotate(ang);
          drawRoundRect(ctx, fw.r - 3, -6, 11, 12, 3);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Outer Rim Ring
        ctx.beginPath();
        ctx.arc(0, 0, fw.r, 0, Math.PI * 2);
        ctx.fillStyle = "#b07424";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = CONFIG.INK;
        ctx.stroke();

        // Inner Cutout Ring
        ctx.beginPath();
        ctx.arc(0, 0, fw.r * 0.74, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(4, 24, 18, 0.85)";
        ctx.fill();
        ctx.stroke();

        // Spokes
        ctx.strokeStyle = "#e3a849";
        ctx.lineWidth = 7;
        for (let s = 0; s < 5; s++) {
          const ang = (s / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * fw.r * 0.74, Math.sin(ang) * fw.r * 0.74);
          ctx.stroke();
        }

        // Highlight Rivets on Rim
        ctx.fillStyle = "#ffe299";
        for (let s = 0; s < 5; s++) {
          const ang = (s / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * fw.r * 0.87, Math.sin(ang) * fw.r * 0.87, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Center Brass Hub
        ctx.beginPath();
        ctx.arc(0, 0, fw.r * 0.24, 0, Math.PI * 2);
        ctx.fillStyle = pal.accent;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = CONFIG.INK;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, fw.r * 0.1, 0, Math.PI * 2);
        ctx.fillStyle = "#fff4cc";
        ctx.fill();

        ctx.restore();
      }
    }

    renderVines(ctx, time) {
      for (let i = 0; i < this.vines.length; i++) {
        const v = this.vines[i];
        const pal = v.palette;
        const sway = Math.sin(time * v.speed + v.phase) * 18;
        const endX = v.x + sway;
        const endY = v.length;

        ctx.save();
        // Dark cartoon ink outline behind vine
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(v.x, -4);
        ctx.quadraticCurveTo(v.x + sway * 0.45, v.length * 0.5, endX, endY);
        ctx.stroke();

        // Chromatic vine stem
        ctx.strokeStyle = pal.main;
        ctx.lineWidth = 3.8;
        ctx.stroke();

        // Leaves along vine
        for (let l = 1; l <= v.leaves; l++) {
          const frac = l / (v.leaves + 1);
          const lx = lerp(v.x, endX, frac * frac);
          const ly = v.length * frac;
          const dir = l % 2 === 0 ? 1 : -1;

          ctx.fillStyle = pal.light;
          ctx.strokeStyle = CONFIG.INK;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(lx + dir * 9, ly, 10, 4.8, dir * 0.52, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Glowing chromatic blossom at vine tip
        ctx.fillStyle = pal.main;
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(endX, endY, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.flower;
        ctx.beginPath();
        ctx.arc(endX - 1.5, endY - 1.5, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    renderCentralWalkway(ctx, time, pal) {
      const left = this.walkwayLeft;
      const right = this.walkwayRight;
      const y = this.walkwayY;
      const totalW = right - left;
      const deckH = 24;

      ctx.save();

      // Support Pillars under the Central Walkway
      const postCount = 5;
      for (let i = 0; i < postCount; i++) {
        const px = left + (i / (postCount - 1)) * totalW;
        ctx.fillStyle = "#3a2515";
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 2.5;
        drawRoundRect(ctx, px - 8, y + 10, 16, this.height - y, 4);
        ctx.fill();
        ctx.stroke();

        // Handrail Posts above deck
        drawRoundRect(ctx, px - 6, y - 34, 12, 38, 4);
        ctx.fillStyle = "#5c3b22";
        ctx.fill();
        ctx.stroke();

        // Glowing Chromatic Post Lanterns
        const bulbColor = VINE_PALETTE[i % VINE_PALETTE.length].main;
        const glow = 0.75 + 0.25 * Math.sin(time * 3 + i);
        ctx.fillStyle = bulbColor;
        ctx.globalAlpha = glow;
        ctx.beginPath();
        ctx.arc(px, y - 38, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      // Rope / Vine Railings connecting posts
      ctx.strokeStyle = CONFIG.INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      for (let i = 0; i < postCount - 1; i++) {
        const x0 = left + (i / (postCount - 1)) * totalW;
        const x1 = left + ((i + 1) / (postCount - 1)) * totalW;
        ctx.moveTo(x0, y - 22);
        ctx.quadraticCurveTo((x0 + x1) * 0.5, y - 10, x1, y - 22);
      }
      ctx.stroke();

      ctx.strokeStyle = pal.walkwayTrim;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Main Walkway Timber Deck with Cartoon Outline
      drawRoundRect(ctx, left - 8, y, totalW + 16, deckH, 8);
      ctx.fillStyle = pal.walkwayWood;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = CONFIG.INK;
      ctx.stroke();

      // Top Plank Highlight & Individual Plank Seams
      ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
      ctx.fillRect(left, y + 3, totalW, 5);

      const plankStep = 34;
      ctx.strokeStyle = "rgba(4, 20, 14, 0.55)";
      ctx.lineWidth = 2;
      for (let x = left + plankStep; x < right; x += plankStep) {
        ctx.beginPath();
        ctx.moveTo(x, y + 2);
        ctx.lineTo(x, y + deckH - 2);
        ctx.stroke();
      }

      // Moss Trim along walkway underside
      ctx.fillStyle = "#22d472";
      ctx.strokeStyle = CONFIG.INK;
      ctx.lineWidth = 2;
      for (let x = left + 18; x < right - 24; x += 62) {
        ctx.beginPath();
        ctx.arc(x, y + deckH, 10, 0, Math.PI);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    renderPlatforms(ctx, time) {
      for (let i = 0; i < this.platforms.length; i++) {
        const pl = this.platforms[i];
        ctx.save();

        if (pl.kind === "mushroom_pad") {
          // Giant Glowing Cartoon Mushroom Cap Platform
          ctx.fillStyle = "#d9c2a3";
          ctx.strokeStyle = CONFIG.INK;
          ctx.lineWidth = 2.5;
          drawRoundRect(ctx, pl.x + pl.w * 0.38, pl.y + 12, pl.w * 0.24, 30, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ff4d94";
          ctx.beginPath();
          ctx.ellipse(pl.x + pl.w * 0.5, pl.y + 8, pl.w * 0.52, 16, 0, Math.PI, Math.PI * 2);
          ctx.lineTo(pl.x + pl.w, pl.y + 13);
          ctx.lineTo(pl.x, pl.y + 13);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Cream spots
          ctx.fillStyle = "#fff1cc";
          ctx.beginPath();
          ctx.arc(pl.x + pl.w * 0.28, pl.y + 3, 5, 0, Math.PI * 2);
          ctx.arc(pl.x + pl.w * 0.52, pl.y - 1, 6.5, 0, Math.PI * 2);
          ctx.arc(pl.x + pl.w * 0.74, pl.y + 4, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (pl.kind === "wood_ledge") {
          drawRoundRect(ctx, pl.x, pl.y, pl.w, pl.h, 8);
          ctx.fillStyle = "#7d5029";
          ctx.fill();
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = CONFIG.INK;
          ctx.stroke();

          ctx.fillStyle = "#ffd93d";
          ctx.globalAlpha = 0.25 + 0.1 * Math.sin(time * 2 + i);
          ctx.fillRect(pl.x + 8, pl.y + 4, pl.w - 16, 4);
          ctx.globalAlpha = 1;
        } else {
          // Mossy Stone Jungle Platform
          drawRoundRect(ctx, pl.x, pl.y, pl.w, pl.h, 9);
          ctx.fillStyle = "#3f5954";
          ctx.fill();
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = CONFIG.INK;
          ctx.stroke();

          // Lush moss cap
          drawRoundRect(ctx, pl.x - 2, pl.y - 3, pl.w + 4, 10, 6);
          ctx.fillStyle = "#26e37b";
          ctx.fill();
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    renderObstacles(ctx) {
      for (let i = 0; i < this.obstacles.length; i++) {
        const ob = this.obstacles[i];
        ctx.save();

        if (ob.kind === "gear_post") {
          drawRoundRect(ctx, ob.x, ob.y, ob.w, ob.h, 6);
          ctx.fillStyle = "#916125";
          ctx.fill();
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = CONFIG.INK;
          ctx.stroke();

          // Spinning brass collar
          ctx.translate(ob.x + ob.w * 0.5, ob.y + ob.h * 0.35);
          ctx.rotate(ob.spin);
          ctx.fillStyle = "#ffbe2e";
          for (let t = 0; t < 6; t++) {
            ctx.rotate(Math.PI / 3);
            drawRoundRect(ctx, -6, -20, 12, 40, 3);
            ctx.fill();
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fillStyle = "#ff4d5a";
          ctx.fill();
          ctx.stroke();
        } else if (ob.kind === "bramble") {
          // Thorny Chromatic Bramble Barrier
          const cx = ob.x + ob.w * 0.5;
          const cy = ob.y + ob.h * 0.5;
          ctx.fillStyle = "#3a1e47";
          ctx.strokeStyle = CONFIG.INK;
          ctx.lineWidth = 2.8;

          for (let p = 0; p < 4; p++) {
            const py = ob.y + (p + 0.5) * (ob.h / 4);
            ctx.beginPath();
            ctx.arc(cx + (p % 2 === 0 ? -4 : 4), py, ob.w * 0.52, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }

          // Spikes
          ctx.fillStyle = "#ff4d5a";
          for (let p = 0; p < 5; p++) {
            const sy = ob.y + p * (ob.h / 4.5) + 8;
            const dir = p % 2 === 0 ? -1 : 1;
            ctx.beginPath();
            ctx.moveTo(cx + dir * ob.w * 0.35, sy - 5);
            ctx.lineTo(cx + dir * (ob.w * 0.78), sy);
            ctx.lineTo(cx + dir * ob.w * 0.35, sy + 5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        } else {
          // Carved Jungle Totem Obstacle
          drawRoundRect(ctx, ob.x, ob.y, ob.w, ob.h, 7);
          ctx.fillStyle = "#4d5e58";
          ctx.fill();
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = CONFIG.INK;
          ctx.stroke();

          // Carved glowing mask stripes
          ctx.fillStyle = "#29b6ff";
          ctx.fillRect(ob.x + 5, ob.y + 14, ob.w - 10, 7);
          ctx.fillStyle = "#ffd93d";
          ctx.fillRect(ob.x + 5, ob.y + ob.h * 0.5, ob.w - 10, 7);
        }

        ctx.restore();
      }
    }

    renderSentries(ctx, time) {
      for (let i = 0; i < this.sentries.length; i++) {
        const s = this.sentries[i];
        const sx = s.x;
        const sy = s.y;
        const hop = Math.abs(Math.sin(s.phase * 2)) * (s.alert > 0.75 ? 6 : 2);

        ctx.save();
        ctx.translate(sx, sy - hop);

        // Sonar Alert Ring if triggered
        if (s.pulseTimer > 0) {
          ctx.strokeStyle = "#ff4d5a";
          ctx.lineWidth = 3;
          ctx.globalAlpha = clamp(s.pulseTimer / 1.6, 0, 1);
          ctx.beginPath();
          ctx.arc(0, -18, s.ringRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Acoustic Sensitivity Aura
        const auraColor = s.alert > 0.75 ? "#ff4d5a" : (s.alert > 0.38 ? "#ffd93d" : "#22f07d");
        ctx.strokeStyle = auraColor;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.28 + s.alert * 0.45;
        ctx.beginPath();
        ctx.arc(0, -18, 26 + Math.sin(time * 6) * 3, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Cartoon Sound-Sensitive Sentry Body (Acoustic Jungle Toad-Bot)
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 2.6;

        // Ear-dish antennas (wiggle faster when noise rises)
        const earWiggle = Math.sin(time * (4 + s.alert * 18)) * 0.2;
        [-1, 1].forEach((dir) => {
          ctx.save();
          ctx.translate(dir * 13, -30);
          ctx.rotate(dir * (0.35 + earWiggle));
          ctx.fillStyle = "#e3a849";
          ctx.beginPath();
          ctx.ellipse(0, -6, 6, 10, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });

        // Torso
        ctx.fillStyle = s.alert > 0.75 ? "#ff5c7c" : "#56b898";
        ctx.beginPath();
        ctx.ellipse(0, -16, 17, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Belly plate
        ctx.fillStyle = "#d9ffe8";
        ctx.beginPath();
        ctx.ellipse(0, -12, 10, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Expressive Eyes
        [-6, 6].forEach((ex) => {
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(ex, -22, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = CONFIG.INK;
          ctx.beginPath();
          ctx.arc(ex, -22, 2, 0, Math.PI * 2);
          ctx.fill();
        });

        // Alertness Bar above Sentry
        const bw = 30;
        ctx.fillStyle = "rgba(4, 20, 14, 0.82)";
        ctx.fillRect(-bw / 2, -46, bw, 5);
        ctx.fillStyle = auraColor;
        ctx.fillRect(-bw / 2, -46, bw * s.alert, 5);

        if (s.alert > 0.42) {
          ctx.fillStyle = auraColor;
          ctx.font = "900 13px 'Trebuchet MS', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(s.alert > 0.78 ? "!" : "?", 0, -52);
        }

        ctx.restore();
      }
    }

    renderFloorAndFireflies(ctx, time, activeZoneHex) {
      const w = this.width;
      const h = this.height;

      // Foreground Silhouette Fronds
      ctx.fillStyle = "#031a12";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 40; x += 34) {
        const frond = h - 32 + Math.sin(x * 0.042 + time * 0.9) * 10;
        ctx.lineTo(x, frond);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Exotic Cartoon Jungle Flowers
      for (let i = 0; i < this.flowers.length; i++) {
        const fl = this.flowers[i];
        const bob = Math.sin(time * 1.8 + fl.phase) * 2.5;
        ctx.save();
        ctx.translate(fl.x, fl.y + bob);
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 1.6;
        for (let p = 0; p < fl.petals; p++) {
          const ang = (p / fl.petals) * Math.PI * 2 + time * 0.15;
          ctx.fillStyle = fl.palette.main;
          ctx.beginPath();
          ctx.ellipse(
            Math.cos(ang) * fl.size * 0.54,
            Math.sin(ang) * fl.size * 0.54,
            fl.size * 0.44,
            fl.size * 0.24,
            ang,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = fl.palette.flower;
        ctx.beginPath();
        ctx.arc(0, 0, fl.size * 0.26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating Fireflies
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

      if (activeZoneHex) {
        const aura = ctx.createRadialGradient(w * 0.22, h * 0.62, 20, w * 0.22, h * 0.62, w * 0.42);
        aura.addColorStop(0, activeZoneHex + "1a");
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
      this.cx = 135;
      this.cy = 580;
      this.radius = 90;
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
      this.radius = compact ? clamp(Math.min(w, h) * 0.145, 54, 72) : clamp(Math.min(w, h) * 0.125, 74, 100);
      this.cx = this.radius + (compact ? 20 : 32);
      this.cy = h - this.radius - (compact ? 18 : 24);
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
      const startAngle = Math.PI * 0.75;
      const sweep = Math.PI * 1.5;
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

      // Outer Jungle-Brass Bezel with cartoon ink border
      ctx.beginPath();
      ctx.arc(0, 0, r + 8, 0, Math.PI * 2);
      const bezelGrad = ctx.createLinearGradient(-r, -r, r, r);
      bezelGrad.addColorStop(0, "#1d684c");
      bezelGrad.addColorStop(0.5, "#0d3828");
      bezelGrad.addColorStop(1, "#2a845f");
      ctx.fillStyle = bezelGrad;
      ctx.fill();

      ctx.lineWidth = 3.2;
      ctx.strokeStyle = isFever ? "#ff3db4" : zone.hex;
      ctx.stroke();

      // Dial Face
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

      // Redline Arc
      ctx.beginPath();
      ctx.arc(0, 0, arcRadius, this.rpmToAngle(CONFIG.REDLINE_RPM) + 0.02, this.rpmToAngle(CONFIG.MAX_RPM));
      ctx.lineWidth = r * 0.14;
      ctx.strokeStyle = "#ff4444";
      ctx.globalAlpha = this.needleRpm >= CONFIG.REDLINE_RPM ? 1 : 0.65;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Tick Marks
      for (let tick = 0; tick <= 10; tick++) {
        const rpmVal = tick * 1000;
        const ang = this.rpmToAngle(rpmVal);
        const inner = r * 0.64;
        const outer = r * 0.74;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
        ctx.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
        ctx.lineWidth = tick % 2 === 0 ? 2.4 : 1.3;
        ctx.strokeStyle = rpmVal >= CONFIG.REDLINE_RPM ? "#ff6666" : "rgba(235, 255, 245, 0.72)";
        ctx.stroke();

        if (tick % 2 === 0) {
          const labelR = r * 0.5;
          ctx.fillStyle = "rgba(210, 245, 232, 0.88)";
          ctx.font = "bold " + Math.round(r * 0.13) + "px 'Trebuchet MS', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(tick), Math.cos(ang) * labelR, Math.sin(ang) * labelR);
        }
      }

      // Zone Name & RPM
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = this.overheated ? "#ff5555" : (isFever ? "#ff8fd4" : zone.soft);
      ctx.font = "900 " + Math.round(r * 0.145) + "px 'Trebuchet MS', sans-serif";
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

      // Center Cap
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = "#164e39";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = zone.hex;
      ctx.stroke();

      if (this.heat > 0.01 || this.overheated) {
        const bw = r * 1.25;
        const bh = 7;
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(-bw / 2, r + 13, bw, bh);
        ctx.fillStyle = this.overheated ? "#ff3b3b" : "#ff9d2e";
        ctx.fillRect(-bw / 2, r + 13, bw * this.heat, bh);
      }

      ctx.restore();
    }
  }

  /* ========================================================================
     5. Cartoon Chameleon Character on the Central Jungle Walkway
     ======================================================================== */

  class Chameleon {
    constructor() {
      this.x = 260;
      this.y = 440;
      this.minX = 120;
      this.maxX = 760;
      this.walkPhase = 0;
      this.scale = 1;
      this.skinRgb = hexToRgb(SPECTRUM[0].hex);
      this.skinColor = SPECTRUM[0].hex;
      this.targetHex = SPECTRUM[0].hex;
      this.aimX = 640;
      this.aimY = 260;
      this.mouthX = 310;
      this.mouthY = 435;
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

    setLayout(w, h, walkwayY, walkwayLeft, walkwayRight) {
      const compact = w < 680 || h < 500;
      this.scale = compact ? clamp(w / 540, 0.62, 0.84) : clamp(Math.min(w / 1280, h / 720), 0.78, 1.08);
      this.minX = Math.max(walkwayLeft + 60, w * 0.14);
      this.maxX = Math.min(walkwayRight - 90, w * 0.68);
      this.x = clamp(this.x || w * 0.24, this.minX, this.maxX);
      this.y = walkwayY - 32 * this.scale;
      this.updateMouth();
    }

    updateMouth() {
      this.mouthX = this.x + 56 * this.scale;
      this.mouthY = this.y - 4 * this.scale;
    }

    shootTongue(tx, ty, colorHex) {
      if (this.tongue.active) return false;
      this.updateMouth();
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

    update(dt, zoneHex, isFever, time, moveDir) {
      if (moveDir !== 0 && !this.tongue.active) {
        this.x = clamp(this.x + moveDir * 280 * dt, this.minX, this.maxX);
        this.walkPhase += dt * 13;
      }
      this.updateMouth();

      const desired = isFever
        ? SPECTRUM[Math.floor(time * 8) % SPECTRUM.length].hex
        : zoneHex;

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

      if (this.tongue.active) {
        const speed = this.tongue.returning ? 7.0 : 8.8;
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

      // Elastic Tongue
      if (this.tongue.active) {
        ctx.save();
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 10 * s;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(this.mouthX, this.mouthY);
        const midX = (this.mouthX + this.tongue.tipX) * 0.5;
        const midY = (this.mouthY + this.tongue.tipY) * 0.5 - 16 * s;
        ctx.quadraticCurveTo(midX, midY, this.tongue.tipX, this.tongue.tipY);
        ctx.stroke();

        ctx.strokeStyle = this.tongue.color;
        ctx.lineWidth = 6 * s;
        ctx.shadowColor = this.tongue.color;
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = "#fff";
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.arc(this.tongue.tipX, this.tongue.tipY, 8.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = this.tongue.color;
        ctx.beginPath();
        ctx.arc(this.tongue.tipX, this.tongue.tipY, 5.5 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Cartoon Chameleon Body
      const breath = Math.sin(time * (2.5 + rpmRatio * 5)) * 2 * s;
      const vibrate = rpmRatio > 0.72 ? Math.sin(time * 48) * 1.6 * s : 0;
      const stepBob = Math.abs(Math.sin(this.walkPhase)) * 3 * s;

      ctx.save();
      ctx.translate(x + vibrate, y + breath * 0.4 - stepBob);
      ctx.scale(s, s);
      ctx.strokeStyle = CONFIG.INK;
      ctx.lineWidth = 3;

      // Coiled Spiral Tail
      ctx.save();
      ctx.translate(-52, 8);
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
      ctx.strokeStyle = CONFIG.INK;
      ctx.lineWidth = 17;
      ctx.stroke();
      ctx.strokeStyle = this.skinColor;
      ctx.lineWidth = 11;
      ctx.stroke();
      ctx.restore();

      // Stepping Legs gripping central walkway
      const legStride = Math.sin(this.walkPhase) * 6;
      ctx.lineCap = "round";
      [
        { x1: -26, x2: -22 + legStride },
        { x1: 18, x2: 24 - legStride }
      ].forEach((leg) => {
        ctx.beginPath();
        ctx.moveTo(leg.x1, 14);
        ctx.lineTo(leg.x2, 33);
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.strokeStyle = this.skinColor;
        ctx.lineWidth = 8.5;
        ctx.stroke();
      });

      // Main Torso
      const bodyRadiusY = 25 + this.puff * 6;
      ctx.fillStyle = this.skinColor;
      ctx.beginPath();
      ctx.ellipse(-6, 4, 48, bodyRadiusY, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = CONFIG.INK;
      ctx.stroke();

      // Dorsal Crest Spines
      ctx.fillStyle = this.targetHex;
      for (let i = -3; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 12 - 5, -18);
        ctx.lineTo(i * 12, -31 - (i % 2) * 3);
        ctx.lineTo(i * 12 + 6, -18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Chromatic Stripes
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      for (let i = -2; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(i * 15, 2, 4.5, 16, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Head & Casque
      ctx.fillStyle = this.skinColor;
      ctx.beginPath();
      ctx.moveTo(22, -18);
      ctx.quadraticCurveTo(42, -38, 60, -18);
      ctx.quadraticCurveTo(72, -4, 62, 12);
      ctx.quadraticCurveTo(38, 22, 20, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Smile Line
      ctx.strokeStyle = CONFIG.INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(38, 4);
      ctx.quadraticCurveTo(52, 8, 63, 2);
      ctx.stroke();

      // Rotating Turret Eye
      const eyeX = 44;
      const eyeY = -8;
      ctx.fillStyle = isOverheated ? "#ff6868" : this.targetHex;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (this.blinkTimer < 0) {
        ctx.beginPath();
        ctx.moveTo(eyeX - 7, eyeY);
        ctx.lineTo(eyeX + 7, eyeY);
        ctx.stroke();
      } else {
        const ang = Math.atan2(this.aimY - (y + eyeY * s), this.aimX - (x + eyeX * s));
        const px = eyeX + Math.cos(ang) * 3.2;
        const py = eyeY + Math.sin(ang) * 3.2;

        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(px, py, 5.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = CONFIG.INK;
        ctx.beginPath();
        ctx.arc(px + Math.cos(ang) * 1.2, py + Math.sin(ang) * 1.2, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  /* ========================================================================
     6. Bug Manager & Cartoon Particles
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

    spawnBug(w, h, levelId) {
      const roll = Math.random();
      let type = "standard";
      const spec = SPECTRUM[Math.floor(Math.random() * SPECTRUM.length)];

      if (levelId >= 2 && roll < 0.14) {
        type = "wasp";
      } else if (roll > 0.90) {
        type = "prism";
      }

      const minY = Math.max(88, h * 0.14);
      const maxY = Math.min(h - 125, h * 0.62);
      const startY = minY + Math.random() * Math.max(60, maxY - minY);
      const baseSpeed = 86 + levelId * 16 + Math.random() * 44;

      this.bugs.push({
        id: Math.random(),
        type: type,
        spec: spec,
        x: w + 42,
        y: startY,
        baseY: startY,
        vx: -(type === "prism" ? baseSpeed * 1.18 : (spec.id === "cyan" ? baseSpeed * 1.2 : baseSpeed)),
        radius: type === "prism" ? 23 : (type === "wasp" ? 20 : 21),
        amp: type === "wasp" ? 26 : 14 + Math.random() * 24,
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

    update(dt, w, h, levelId, startledTimer, onEscape) {
      this.spawnTimer -= dt;
      const interval = Math.max(0.72, 1.85 - levelId * 0.14);
      if (this.spawnTimer <= 0) {
        this.spawnBug(w, h, levelId);
        this.spawnTimer = interval * (0.75 + Math.random() * 0.5);
      }

      const speedBoost = startledTimer > 0 ? 1.45 : 1;
      for (let i = this.bugs.length - 1; i >= 0; i--) {
        const b = this.bugs[i];
        b.phase += dt * b.freq;
        b.x += b.vx * speedBoost * dt;
        b.y = clamp(b.baseY + Math.sin(b.phase) * b.amp, 76, h - 105);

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
        const dist = Math.hypot(b.x - x, b.y - y);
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
      for (let i = 0; i < this.bugs.length; i++) {
        const b = this.bugs[i];
        const wingFlap = Math.sin(time * 28 + b.id * 10) * 0.55;
        const isMatch = b.type !== "wasp" && (isFever || b.type === "prism" || b.spec.id === activeZoneId);

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 2.2;

        if (b.type === "wasp") {
          ctx.fillStyle = "rgba(255, 45, 75, 0.25)";
          ctx.beginPath();
          ctx.arc(0, 0, b.radius + 7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255, 225, 225, 0.65)";
          ctx.beginPath();
          ctx.ellipse(3, -10, 11, 5, -0.4 + wingFlap * 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#1d1018";
          ctx.beginPath();
          ctx.ellipse(0, 0, 17, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = "#ff4455";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-4, -9);
          ctx.lineTo(-4, 9);
          ctx.moveTo(4, -9);
          ctx.lineTo(4, 9);
          ctx.stroke();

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

          if (isMatch) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.6;
            ctx.globalAlpha = 0.72 + 0.28 * Math.sin(time * 10);
            ctx.beginPath();
            ctx.arc(0, 0, b.radius + 7, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = CONFIG.INK;
            ctx.lineWidth = 2.2;
          }

          ctx.fillStyle = soft;
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.ellipse(2, -11, 13, 6.5, -0.45 + wingFlap * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(4, 9, 11, 5.5, 0.45 - wingFlap * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.globalAlpha = 1;

          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = CONFIG.INK;
          ctx.beginPath();
          ctx.arc(-8, -3, 2.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(-8.6, -3.6, 1, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(4, 24, 18, 0.82)";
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

      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < this.popups.length; i++) {
        const pop = this.popups[i];
        ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
        ctx.font = "900 18px 'Trebuchet MS', sans-serif";
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 4;
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;
    }
  }

  /* ========================================================================
     7. GameApp Controller & Initialization System
     ======================================================================== */

  class GameApp {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.ctx = this.canvas.getContext("2d");
      this.stage = document.getElementById("game-stage");
      this.appRoot = document.getElementById("game-app");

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
      this.levelBanner = document.getElementById("level-banner");
      this.elBannerSub = document.getElementById("level-banner-sub");
      this.elBannerTitle = document.getElementById("level-banner-title");

      this.elScore = document.getElementById("hud-score");
      this.elCombo = document.getElementById("hud-combo");
      this.elComboPill = document.getElementById("hud-combo-pill");
      this.elFeverBar = document.getElementById("hud-fever-bar");
      this.elFeverPill = document.getElementById("hud-fever-pill");
      this.elWave = document.getElementById("hud-wave");
      this.elLevelName = document.getElementById("hud-level-name");
      this.elNoiseBar = document.getElementById("hud-noise-bar");
      this.elNoisePill = document.getElementById("hud-noise-pill");
      this.elLives = document.getElementById("hud-lives");
      this.elMenuBest = document.getElementById("menu-highscore");
      this.elMuteIcon = document.getElementById("mute-icon");
      this.elMenuSoundState = document.getElementById("menu-sound-state");
      this.elLevelPreview = document.getElementById("menu-level-preview");
      this.elGameoverBadge = document.getElementById("gameover-badge");
      this.elGameoverTitle = document.getElementById("gameover-title");

      this.audio = new AudioEngine();
      this.environment = new JungleEnvironment();
      this.tachometer = new Tachometer();
      this.chameleon = new Chameleon();
      this.bugs = new BugManager();

      this.viewWidth = 1280;
      this.viewHeight = 720;
      this.dpr = 1;

      this.keys = new Set();
      this.mouseRev = false;
      this.pedalRev = false;

      this.state = GAME_STATES.MENU;
      this.selectedStartLevel = 1;
      this.currentLevelIndex = 0;
      this.levelCatches = 0;
      this.bannerTimer = 0;
      this.startledTimer = 0;
      this.snapNoiseSpike = 0;

      this.score = 0;
      this.highScore = this.loadHighScore();
      this.combo = 1;
      this.maxCombo = 1;
      this.caughtCount = 0;
      this.lives = CONFIG.MAX_LIVES;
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
      this.selectStartLevel(1);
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
        // Ignore storage errors
      }
    }

    selectStartLevel(lvlNum) {
      this.selectedStartLevel = clamp(lvlNum, 1, LEVELS.length);
      this.currentLevelIndex = this.selectedStartLevel - 1;
      const lvlDef = LEVELS[this.currentLevelIndex];

      document.querySelectorAll("#level-pills .level-pill").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.level) === this.selectedStartLevel);
      });
      if (this.elLevelPreview) {
        this.elLevelPreview.textContent = "Level " + lvlDef.id + ": " + lvlDef.name;
      }
      this.environment.configureLevel(lvlDef, this.viewWidth, this.viewHeight);
    }

    handleResize() {
      const rect = this.stage.getBoundingClientRect();
      this.viewWidth = Math.max(320, Math.floor(rect.width));
      this.viewHeight = Math.max(240, Math.floor(rect.height));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.floor(this.viewWidth * this.dpr);
      this.canvas.height = Math.floor(this.viewHeight * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      this.environment.resize(this.viewWidth, this.viewHeight);
      this.tachometer.setLayout(this.viewWidth, this.viewHeight);
      this.chameleon.setLayout(
        this.viewWidth,
        this.viewHeight,
        this.environment.walkwayY,
        this.environment.walkwayLeft,
        this.environment.walkwayRight
      );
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

      bindBtn("btn-play", () => this.startNewGame());
      bindBtn("btn-instructions", () => this.setState(GAME_STATES.INSTRUCTIONS));
      bindBtn("btn-exit", () => this.handleExit());

      bindBtn("btn-inst-play", () => this.startNewGame());
      bindBtn("btn-inst-back", () => this.setState(GAME_STATES.MENU));

      bindBtn("btn-pause", () => this.togglePause());
      bindBtn("btn-resume", () => this.setState(GAME_STATES.PLAYING));
      bindBtn("btn-restart-pause", () => this.startNewGame());
      bindBtn("btn-quit-menu", () => this.setState(GAME_STATES.MENU));

      bindBtn("btn-play-again", () => this.startNewGame());
      bindBtn("btn-go-menu", () => this.setState(GAME_STATES.MENU));
      bindBtn("btn-reenter", () => this.setState(GAME_STATES.MENU));

      bindBtn("btn-mute", () => this.toggleMute());
      bindBtn("btn-menu-mute", () => this.toggleMute());

      document.querySelectorAll("#level-pills .level-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          this.audio.playClick();
          this.selectStartLevel(Number(pill.dataset.level) || 1);
        });
      });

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
        this.levelBanner.classList.add("hidden");
        this.audio.updateRpmHum(0, false, false);
      }

      if (nextState === GAME_STATES.MENU) {
        this.elMenuBest.textContent = String(this.highScore);
        this.selectStartLevel(this.selectedStartLevel);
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
      try {
        window.close();
      } catch (_err) {
        // Expected in standard browser tabs
      }
    }

    showLevelBanner(levelDef) {
      this.elBannerSub.textContent = "LEVEL " + levelDef.id + " OF " + LEVELS.length;
      this.elBannerTitle.textContent = levelDef.name;
      this.levelBanner.classList.remove("hidden");
      this.bannerTimer = 2.4;
    }

    loadLevel(index) {
      this.currentLevelIndex = clamp(index, 0, LEVELS.length - 1);
      const lvl = LEVELS[this.currentLevelIndex];
      this.levelCatches = 0;
      this.environment.configureLevel(lvl, this.viewWidth, this.viewHeight);
      this.chameleon.setLayout(
        this.viewWidth,
        this.viewHeight,
        this.environment.walkwayY,
        this.environment.walkwayLeft,
        this.environment.walkwayRight
      );
      this.showLevelBanner(lvl);
      this.updateHUD();
    }

    startNewGame() {
      this.score = 0;
      this.combo = 1;
      this.maxCombo = 1;
      this.caughtCount = 0;
      this.lives = CONFIG.MAX_LIVES;
      this.feverCharge = 0;
      this.isFever = false;
      this.feverTimer = 0;
      this.shakeTimer = 0;
      this.startledTimer = 0;
      this.snapNoiseSpike = 0;

      this.tachometer.reset();
      this.bugs.reset();
      this.loadLevel(this.selectedStartLevel - 1);
      this.setState(GAME_STATES.PLAYING);
    }

    autoSnapTongue() {
      const zone = this.tachometer.getActiveZone();
      const target = this.bugs.findAutoTarget(zone.id, this.isFever, this.chameleon.x);
      if (target) {
        this.fireTongueAt(target.x, target.y);
      } else {
        this.fireTongueAt(this.viewWidth * 0.65, this.viewHeight * 0.42);
      }
    }

    fireTongueAt(tx, ty) {
      const zone = this.tachometer.getActiveZone();
      const color = this.isFever ? "#ff66cc" : zone.hex;
      if (this.chameleon.shootTongue(tx, ty, color)) {
        this.snapNoiseSpike = 0.25;
        this.audio.playTongueSnap();
      }
    }

    evaluateTongueHit() {
      const tongue = this.chameleon.tongue;
      if (!tongue.active || tongue.hitChecked) return;

      // Check solid obstacle collision first
      if (!tongue.returning && tongue.progress >= 0.15) {
        const obsHit = this.environment.findObstacleHit(
          this.chameleon.mouthX,
          this.chameleon.mouthY,
          tongue.tipX,
          tongue.tipY
        );
        if (obsHit) {
          tongue.hitChecked = true;
          tongue.returning = true;
          tongue.progress = Math.max(tongue.progress, 2 - tongue.progress);
          this.bugs.spawnBurst(obsHit.hitPoint.x, obsHit.hitPoint.y, "#ffd93d", 8);
          this.bugs.addPopup(obsHit.hitPoint.x, obsHit.hitPoint.y - 12, "BLOCKED!", "#ffd93d");
          this.audio.playObstacleClang();
          return;
        }
      }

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
          this.levelCatches += 1;
          this.combo = Math.min(12, this.combo + 1);
          this.maxCombo = Math.max(this.maxCombo, this.combo);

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

          // Check 5-level progression
          const currentLvl = LEVELS[this.currentLevelIndex];
          if (this.levelCatches >= currentLvl.targetCatches) {
            if (this.currentLevelIndex + 1 < LEVELS.length) {
              this.audio.playLevelUp();
              this.bugs.bugs = [];
              this.loadLevel(this.currentLevelIndex + 1);
            } else {
              this.audio.playLevelUp();
              this.triggerEndScreen(true);
              return;
            }
          }
        } else {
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
        this.triggerEndScreen(false);
      }
    }

    triggerEndScreen(isVictory) {
      this.elGameoverBadge.textContent = isVictory ? "ALL 5 LEVELS CLEARED!" : "EXPEDITION COMPLETE";
      this.elGameoverTitle.textContent = isVictory ? "Jungle Champion!" : "Canopy Overrun!";
      document.getElementById("go-score").textContent = String(this.score);
      document.getElementById("go-best").textContent = String(this.highScore);
      document.getElementById("go-combo").textContent = "x" + this.maxCombo;
      document.getElementById("go-caught").textContent = String(this.caughtCount);
      this.setState(GAME_STATES.GAMEOVER);
    }

    updateHUD(noiseLevel) {
      const lvl = LEVELS[this.currentLevelIndex];
      this.elScore.textContent = String(this.score);
      this.elCombo.textContent = "x" + this.combo;
      this.elComboPill.classList.toggle("hot", this.combo >= 4);
      this.elLevelName.textContent = lvl.shortName;
      this.elWave.textContent = "LVL " + lvl.id + "/5";

      const feverPct = this.isFever
        ? (this.feverTimer / CONFIG.FEVER_DURATION) * 100
        : (this.feverCharge / CONFIG.FEVER_TARGET) * 100;
      this.elFeverBar.style.width = clamp(feverPct, 0, 100) + "%";
      this.elFeverPill.classList.toggle("active", this.isFever);

      if (typeof noiseLevel === "number") {
        this.elNoiseBar.style.width = Math.round(clamp(noiseLevel, 0, 1) * 100) + "%";
        this.elNoisePill.classList.toggle("loud", noiseLevel > 0.72);
      }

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

    getWalkwayMoveDir() {
      const left = this.keys.has("KeyA") || this.keys.has("ArrowLeft");
      const right = this.keys.has("KeyD") || this.keys.has("ArrowRight");
      return (right ? 1 : 0) - (left ? 1 : 0);
    }

    update(dt) {
      this.elapsed += dt;
      const activeZone = this.tachometer.getActiveZone();
      const rpmRatio = clamp(this.tachometer.needleRpm / CONFIG.MAX_RPM, 0, 1);

      if (this.state === GAME_STATES.PLAYING) {
        if (this.bannerTimer > 0) {
          this.bannerTimer -= dt;
          if (this.bannerTimer <= 0) {
            this.levelBanner.classList.add("hidden");
          }
        }

        const revving = this.isRevvingInput();
        const braking = this.isBrakingInput();
        const tachResult = this.tachometer.update(dt, revving, braking);

        if (tachResult.triggeredOverheat) {
          this.audio.playOverheat();
          this.shakeTimer = 0.25;
          this.bugs.addPopup(this.tachometer.cx, this.tachometer.cy - this.tachometer.radius - 12, "OVERHEAT!", "#ff5555");
        }

        this.snapNoiseSpike = Math.max(0, this.snapNoiseSpike - dt * 1.4);
        const noiseLevel = clamp(rpmRatio * 0.85 + (revving ? 0.12 : 0) + this.snapNoiseSpike, 0, 1);

        const envEvents = this.environment.update(
          dt,
          this.elapsed,
          rpmRatio,
          noiseLevel,
          this.chameleon.x,
          this.chameleon.y
        );

        if (envEvents.sentryAlerted) {
          this.startledTimer = 1.8;
          this.audio.playSentryAlert();
          this.bugs.addPopup(this.chameleon.x + 20, this.chameleon.y - 68, "SENTRY ALERT!", "#ff4d5a");
        }
        this.startledTimer = Math.max(0, this.startledTimer - dt);

        if (this.isFever) {
          this.feverTimer -= dt;
          if (this.feverTimer <= 0) {
            this.isFever = false;
            this.feverCharge = 0;
          }
        }

        this.chameleon.update(dt, activeZone.hex, this.isFever, this.elapsed, this.getWalkwayMoveDir());
        this.evaluateTongueHit();

        const lvlId = LEVELS[this.currentLevelIndex].id;
        this.bugs.update(dt, this.viewWidth, this.viewHeight, lvlId, this.startledTimer, (escapedBug) => {
          this.bugs.addPopup(42, escapedBug.y, "ESCAPED!", "#ff7070");
          this.audio.playMismatch();
          this.loseLife();
        });

        this.updateHUD(noiseLevel);
        this.audio.updateRpmHum(this.tachometer.needleRpm, true, revving && !this.tachometer.overheated);
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      } else {
        // Showcase animation behind Menu / Instructions / Pause
        const demoRpm = 2200 + Math.sin(this.elapsed * 0.9) * 1800 + 1800;
        this.tachometer.rpm = demoRpm;
        this.tachometer.needleRpm = lerp(this.tachometer.needleRpm, demoRpm, dt * 4);
        const demoRatio = clamp(this.tachometer.needleRpm / CONFIG.MAX_RPM, 0, 1);
        this.chameleon.aimX = this.viewWidth * 0.68 + Math.cos(this.elapsed) * 90;
        this.chameleon.aimY = this.viewHeight * 0.40 + Math.sin(this.elapsed * 1.4) * 60;
        this.environment.update(dt, this.elapsed, demoRatio, demoRatio * 0.4, this.chameleon.aimX, this.chameleon.aimY);
        this.chameleon.update(dt, this.tachometer.getActiveZone().hex, false, this.elapsed, 0);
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

      this.environment.renderBackground(ctx, this.elapsed, zone.hex, this.isFever);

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
