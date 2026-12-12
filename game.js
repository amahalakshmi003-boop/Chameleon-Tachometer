/**
 * G0953: Chameleon Tachometer
 * Complete 2D Chromatic Jungle Game — Vanilla HTML5 Canvas & JavaScript
 *
 * Central Mechanic: Five-Pigment Shift Tachometer (Green, Red, Blue, Yellow, Purple)
 *  - Shift Tachometer RPM & Pigment via Dial Drag, Color-Switch Buttons (1-5), Wheel, or Space
 *  - Shift Vine Pigment States via Click, Tongue Snap, or [Q]
 *  - Match Connected Vine Pigments & Tachometer Target Operating Ranges to Mechanical Flywheels
 *  - Matching combinations accelerate Flywheel Networks & stabilize the jungle;
 *    incorrect combinations increase Mechanical Instability
 */

(function () {
  "use strict";

  /* ========================================================================
     1. Unified Five-Pigment Spectrum & 5-Level Definitions
     ======================================================================== */

  const PIGMENTS = [
    {
      id: "green",
      name: "GREEN",
      minRpm: 0,
      maxRpm: 2000,
      presetRpm: 1200,
      hex: "#22f07d",
      soft: "#85ffba",
      dark: "#0c7c41",
      flower: "#aaffd2"
    },
    {
      id: "red",
      name: "RED",
      minRpm: 2000,
      maxRpm: 4000,
      presetRpm: 3000,
      hex: "#ff4d5a",
      soft: "#ff9ba3",
      dark: "#911420",
      flower: "#ffd1d5"
    },
    {
      id: "blue",
      name: "BLUE",
      minRpm: 4000,
      maxRpm: 6000,
      presetRpm: 5000,
      hex: "#29b6ff",
      soft: "#8fe0ff",
      dark: "#0b5e8f",
      flower: "#d4f3ff"
    },
    {
      id: "yellow",
      name: "YELLOW",
      minRpm: 6000,
      maxRpm: 7800,
      presetRpm: 6900,
      hex: "#ffd93d",
      soft: "#fff099",
      dark: "#9e7706",
      flower: "#fff8cc"
    },
    {
      id: "purple",
      name: "PURPLE",
      minRpm: 7800,
      maxRpm: 9200,
      presetRpm: 8500,
      hex: "#b85cff",
      soft: "#dca8ff",
      dark: "#5c1b8f",
      flower: "#f0dbff"
    }
  ];

  function getPigmentById(id) {
    return PIGMENTS.find((p) => p.id === id) || PIGMENTS[0];
  }

  function getPigmentIndex(id) {
    const idx = PIGMENTS.findIndex((p) => p.id === id);
    return idx >= 0 ? idx : 0;
  }

  function getZoneForRpm(rpm) {
    for (let i = 0; i < PIGMENTS.length; i++) {
      if (rpm <= PIGMENTS[i].maxRpm) {
        return PIGMENTS[i];
      }
    }
    return PIGMENTS[PIGMENTS.length - 1];
  }

  const LEVELS = [
    {
      id: 1,
      name: "Jungle Awakening",
      shortName: "JUNGLE AWAKENING",
      difficulty: "Starter",
      difficultyTier: 1,
      difficultyClass: "diff-starter",
      description: "1 Flywheel • 2 Pigments • Guided safe RPM training with calm canopy.",
      isStarter: true,
      showWalkway: false,
      simpleVineNetwork: true,
      availablePigments: ["green", "red"],
      timeLimit: 45,
      targetDuration: 18,
      targetCatches: 99,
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
        { nx: 0.68, ny: 0.27, rScale: 0.088, teeth: 12, speed: 1.0, targetPigment: "green", initialVine: "red" }
      ],
      platforms: [
        { nx: 0.44, ny: 0.48, nw: 0.16, kind: "wood_ledge" }
      ],
      obstacles: [],
      sentries: [],
      predators: [
        { nx: 0.88, ny: 0.19, color: "#22f07d", calm: true }
      ]
    },
    {
      id: 2,
      name: "Twin Vine Challenge",
      shortName: "TWIN VINE",
      difficulty: "Moderate",
      difficultyTier: 2,
      difficultyClass: "diff-moderate",
      description: "2 Coupled Flywheels • 3 Pigments • Sound-sensitive Sentry on the walkway.",
      isTwinChallenge: true,
      showWalkway: true,
      twoVineLanes: true,
      coupledFlywheels: true,
      availablePigments: ["green", "red", "blue"],
      timeLimit: 36,
      requiredStableTime: 10,
      speedPressure: 235,
      targetCatches: 99,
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
        { nx: 0.36, ny: 0.27, rScale: 0.08, teeth: 12, speed: 1.15, targetPigment: "red", initialVine: "green" },
        { nx: 0.64, ny: 0.27, rScale: 0.08, teeth: 12, speed: -1.15, targetPigment: "blue", initialVine: "red" }
      ],
      platforms: [
        { nx: 0.20, ny: 0.48, nw: 0.14, kind: "wood_ledge" },
        { nx: 0.66, ny: 0.48, nw: 0.14, kind: "moss_stone" }
      ],
      obstacles: [
        { nx: 0.48, ny: 0.11, nw: 0.04, nh: 0.12, kind: "bramble" }
      ],
      sentries: [
        { nx: 0.50, ny: "walkway", span: 0.22, sensitivity: 1.05, wakeOnFullAlert: true }
      ],
      predators: [
        { nx: 0.18, ny: 0.34, color: "#ff4d5a" },
        { nx: 0.84, ny: 0.34, color: "#29b6ff" }
      ]
    },
    {
      id: 3,
      name: "Camouflage Watchers",
      shortName: "WATCHERS",
      difficulty: "Challenging",
      difficultyTier: 3,
      difficultyClass: "diff-challenging",
      description: "3 Coupled Flywheels • 4 Pigments • Sweeping Predator Watchers & vines.",
      isWatchersLevel: true,
      showWalkway: true,
      coupledFlywheels: true,
      interconnectedVines: true,
      activeWatchers: true,
      availablePigments: ["green", "red", "blue", "yellow"],
      timeLimit: 36,
      requiredStableTime: 9,
      speedPressure: 280,
      instabilityMultiplier: 1.35,
      targetCatches: 99,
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
        { nx: 0.24, ny: 0.27, rScale: 0.072, teeth: 12, speed: 1.25, targetPigment: "blue", initialVine: "green" },
        { nx: 0.50, ny: 0.22, rScale: 0.068, teeth: 10, speed: -1.35, targetPigment: "yellow", initialVine: "red" },
        { nx: 0.77, ny: 0.26, rScale: 0.074, teeth: 12, speed: 1.2, targetPigment: "green", initialVine: "blue" }
      ],
      platforms: [
        { nx: 0.20, ny: 0.48, nw: 0.14, kind: "mushroom_pad" },
        { nx: 0.43, ny: 0.42, nw: 0.14, kind: "moss_stone" },
        { nx: 0.67, ny: 0.46, nw: 0.14, kind: "wood_ledge" }
      ],
      obstacles: [
        { nx: 0.37, ny: 0.51, nw: 0.036, nh: 0.15, kind: "totem" },
        { nx: 0.62, ny: 0.52, nw: 0.038, nh: 0.14, kind: "gear_post" }
      ],
      sentries: [],
      predators: [
        { nx: 0.32, ny: 0.12, color: "#ffd93d", watcher: true, initialSection: 0, cycleOffset: 0 },
        { nx: 0.70, ny: 0.12, color: "#29b6ff", watcher: true, initialSection: 2, cycleOffset: 3.1 }
      ]
    },
    {
      id: 4,
      name: "Silent Jungle",
      shortName: "SILENT JUNGLE",
      difficulty: "Expert",
      difficultyTier: 4,
      difficultyClass: "diff-expert",
      description: "4 Networks • All 5 Pigments • 2 Sentries, Camo Zones & 18 Adjustments.",
      isSilentLevel: true,
      showWalkway: true,
      coupledFlywheels: true,
      separateNetworks: true,
      activeWatchers: true,
      camouflageZones: true,
      availablePigments: ["green", "red", "blue", "yellow", "purple"],
      maxAdjustments: 18,
      timeLimit: 42,
      requiredStableTime: 8,
      speedPressure: 295,
      instabilityMultiplier: 1.45,
      targetCatches: 99,
      palette: {
        skyTop: "#1f1606",
        skyMid: "#3b280b",
        skyBot: "#1c1709",
        hillFar: "#2e2009",
        hillNear: "#1f1506",
        trunk: "#171005",
        rayColor: "rgba(255, 220, 110, 0.12)",
        walkwayWood: "#7a5324",
        walkwayTrim: "#ffd93d",
        accent: "#ffd93d"
      },
      flywheels: [
        { nx: 0.16, ny: 0.25, rScale: 0.068, teeth: 12, speed: 1.3, targetPigment: "yellow", initialVine: "green" },
        { nx: 0.39, ny: 0.22, rScale: 0.064, teeth: 10, speed: -1.4, targetPigment: "red", initialVine: "purple" },
        { nx: 0.62, ny: 0.22, rScale: 0.064, teeth: 10, speed: 1.3, targetPigment: "blue", initialVine: "yellow" },
        { nx: 0.85, ny: 0.25, rScale: 0.068, teeth: 12, speed: -1.35, targetPigment: "purple", initialVine: "red" }
      ],
      platforms: [
        { nx: 0.14, ny: 0.48, nw: 0.13, kind: "wood_ledge" },
        { nx: 0.43, ny: 0.46, nw: 0.14, kind: "moss_stone" },
        { nx: 0.73, ny: 0.48, nw: 0.13, kind: "mushroom_pad" }
      ],
      obstacles: [],
      sentries: [
        { nx: 0.30, ny: "walkway", span: 0.15, sensitivity: 1.08, wakeOnFullAlert: true },
        { nx: 0.70, ny: "walkway", span: 0.15, sensitivity: 1.08, wakeOnFullAlert: true }
      ],
      predators: [
        { nx: 0.28, ny: 0.11, color: "#ffd93d", watcher: true, initialSection: 0, cycleOffset: 0 },
        { nx: 0.72, ny: 0.11, color: "#b85cff", watcher: true, initialSection: 2, cycleOffset: 3.2 }
      ]
    },
    {
      id: 5,
      name: "Predator's Redline",
      shortName: "PREDATOR'S REDLINE",
      difficulty: "Extreme",
      difficultyTier: 5,
      difficultyClass: "diff-extreme",
      description: "5 Coupled Flywheels • Dynamic RPM waves, 3 Sentries & Fast Watchers.",
      isFinalLevel: true,
      showWalkway: true,
      coupledFlywheels: true,
      separateNetworks: true,
      interconnectedFive: true,
      activeWatchers: true,
      camouflageZones: true,
      dynamicFluctuations: true,
      availablePigments: ["green", "red", "blue", "yellow", "purple"],
      maxAdjustments: 22,
      timeLimit: 48,
      requiredStableTime: 8,
      speedPressure: 325,
      instabilityMultiplier: 1.55,
      targetCatches: 99,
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
        { nx: 0.12, ny: 0.25, rScale: 0.062, teeth: 10, speed: 1.4, targetPigment: "purple", initialVine: "blue" },
        { nx: 0.31, ny: 0.21, rScale: 0.060, teeth: 10, speed: -1.5, targetPigment: "green", initialVine: "yellow" },
        { nx: 0.50, ny: 0.19, rScale: 0.062, teeth: 12, speed: 1.45, targetPigment: "red", initialVine: "purple" },
        { nx: 0.69, ny: 0.21, rScale: 0.060, teeth: 10, speed: -1.5, targetPigment: "blue", initialVine: "green" },
        { nx: 0.88, ny: 0.25, rScale: 0.062, teeth: 10, speed: 1.4, targetPigment: "yellow", initialVine: "red" }
      ],
      platforms: [
        { nx: 0.14, ny: 0.48, nw: 0.13, kind: "mushroom_pad" },
        { nx: 0.43, ny: 0.42, nw: 0.14, kind: "moss_stone" },
        { nx: 0.74, ny: 0.48, nw: 0.13, kind: "wood_ledge" }
      ],
      obstacles: [],
      sentries: [
        { nx: 0.25, ny: "walkway", span: 0.14, sensitivity: 1.12, wakeOnFullAlert: true },
        { nx: 0.50, ny: 0.42, span: 0.04, sensitivity: 1.12, wakeOnFullAlert: true },
        { nx: 0.75, ny: "walkway", span: 0.14, sensitivity: 1.12, wakeOnFullAlert: true }
      ],
      predators: [
        { nx: 0.22, ny: 0.10, color: "#b85cff", watcher: true, advancedWatcher: true, initialSection: 0, cycleOffset: 0 },
        { nx: 0.50, ny: 0.10, color: "#ffd93d", watcher: true, advancedWatcher: true, initialSection: 1, cycleOffset: 1.8 },
        { nx: 0.78, ny: 0.10, color: "#ff4d5a", watcher: true, advancedWatcher: true, initialSection: 2, cycleOffset: 3.6 }
      ]
    }
  ];

  const CONFIG = {
    IDLE_RPM: 1200,
    MAX_RPM: 10000,
    REDLINE_RPM: 9200,
    REV_RATE: 4500,
    COAST_RATE: 2100,
    HEAT_GAIN_RATE: 1.0,
    HEAT_COOL_RATE: 0.5,
    OVERHEAT_DURATION: 1.45,
    MAX_LIVES: 4,
    FEVER_TARGET: 5,
    FEVER_DURATION: 6.5,
    GRAVITY: 1580,
    JUMP_VEL: -620,
    MUSHROOM_JUMP_VEL: -790,
    MOVE_SPEED: 310,
    FLYWHEEL_COOLDOWN: 3.8,
    FLYWHEEL_SURGE: 2.4,
    HIGHSCORE_KEY: "g0953_chameleon_tachometer_best",
    PROGRESS_KEY: "g0953_chameleon_progress_v1",
    MUTE_KEY: "g0953_chameleon_muted",
    INK: "#041812"
  };

  const GAME_STATES = {
    MENU: "menu",
    LEVEL_SELECT: "levelselect",
    INSTRUCTIONS: "instructions",
    PLAYING: "playing",
    PAUSED: "paused",
    VICTORY: "victory",
    STAGE_VICTORY: "stagevictory",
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

  function rgbStr(rgb) {
    return "rgb(" + Math.round(rgb.r) + "," + Math.round(rgb.g) + "," + Math.round(rgb.b) + ")";
  }

  function blendRgb(current, targetHex, t) {
    const target = hexToRgb(targetHex);
    current.r = lerp(current.r, target.r, t);
    current.g = lerp(current.g, target.g, t);
    current.b = lerp(current.b, target.b, t);
    return rgbStr(current);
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
    const steps = 14;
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

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  /* ========================================================================
     2. Procedural Web Audio Engine
     ======================================================================== */

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.masterGain = null;
      this.rpmOsc = null;
      this.rpmGain = null;
      this.rpmFilter = null;
      this.flywheelOsc = null;
      this.flywheelFilter = null;
      this.flywheelGain = null;
      this.ambientSource = null;
      this.ambientFilter = null;
      this.ambientGain = null;
      this.noiseBuffer = null;
      this.birdTimer = 2.4;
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
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 1;
        this.masterGain.connect(this.ctx.destination);

        // Shared 2s soft pink-ish noise buffer (reused for jungle wind & vine rustles)
        const bufLen = Math.floor(this.ctx.sampleRate * 2);
        this.noiseBuffer = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        for (let i = 0; i < bufLen; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.92 * b0 + white * 0.08;
          b1 = 0.72 * b1 + white * 0.12;
          data[i] = (b0 + b1) * 0.35;
        }

        // Jungle Canopy Ambient Wind Bed
        this.ambientSource = this.ctx.createBufferSource();
        this.ambientSource.buffer = this.noiseBuffer;
        this.ambientSource.loop = true;
        this.ambientFilter = this.ctx.createBiquadFilter();
        this.ambientFilter.type = "bandpass";
        this.ambientFilter.frequency.value = 460;
        this.ambientFilter.Q.value = 0.75;
        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 0;
        this.ambientSource.connect(this.ambientFilter);
        this.ambientFilter.connect(this.ambientGain);
        this.ambientGain.connect(this.masterGain);
        this.ambientSource.start();

        // Tachometer Dial Hum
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
        this.rpmGain.connect(this.masterGain);
        this.rpmOsc.start();

        // Continuous Mechanical Flywheel Rotation Whir
        this.flywheelOsc = this.ctx.createOscillator();
        this.flywheelFilter = this.ctx.createBiquadFilter();
        this.flywheelGain = this.ctx.createGain();
        this.flywheelOsc.type = "sawtooth";
        this.flywheelOsc.frequency.value = 54;
        this.flywheelFilter.type = "lowpass";
        this.flywheelFilter.frequency.value = 210;
        this.flywheelGain.gain.value = 0;
        this.flywheelOsc.connect(this.flywheelFilter);
        this.flywheelFilter.connect(this.flywheelGain);
        this.flywheelGain.connect(this.masterGain);
        this.flywheelOsc.start();

        this.initialized = true;
      } catch (_err) {
        this.ctx = null;
      }
    }

    setMuted(muted) {
      this.muted = muted;
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.03);
      }
      if (this.muted) {
        if (this.rpmGain) this.rpmGain.gain.setTargetAtTime(0, now, 0.03);
        if (this.flywheelGain) this.flywheelGain.gain.setTargetAtTime(0, now, 0.03);
        if (this.ambientGain) this.ambientGain.gain.setTargetAtTime(0, now, 0.04);
      }
    }

    updateAmbient(dt, isPlaying) {
      if (!this.initialized || !this.ctx || !this.ambientGain) return;
      const now = this.ctx.currentTime;
      if (this.muted) {
        this.ambientGain.gain.setTargetAtTime(0, now, 0.05);
        return;
      }
      const targetGain = isPlaying ? 0.022 : 0.008;
      this.ambientGain.gain.setTargetAtTime(targetGain, now, 0.18);

      if (isPlaying) {
        this.birdTimer -= dt;
        if (this.birdTimer <= 0) {
          this.birdTimer = 3.2 + Math.random() * 2.8;
          this.playCanopyBird();
        }
      }
    }

    playCanopyBird() {
      if (this.muted || !this.ctx || !this.masterGain) return;
      const root = 1150 + Math.random() * 480;
      this.playTone(root, 0.075, "sine", 0.028, root * 1.32);
      setTimeout(() => {
        this.playTone(root * 1.18, 0.09, "sine", 0.024, root * 0.92);
      }, 95);
    }

    updateRpmHum(rpm, isPlaying, isRevving, flywheelAvgRpm) {
      if (!this.initialized || !this.ctx || !this.rpmGain) return;
      const now = this.ctx.currentTime;
      if (this.muted || !isPlaying) {
        this.rpmGain.gain.setTargetAtTime(0, now, 0.05);
        if (this.flywheelGain) {
          this.flywheelGain.gain.setTargetAtTime(0, now, 0.05);
        }
        return;
      }
      const ratio = clamp(rpm / CONFIG.MAX_RPM, 0, 1);
      const targetFreq = 58 + ratio * 155;
      const targetFilter = 200 + ratio * 650;
      const targetVol = isRevving ? 0.036 : 0.012;

      this.rpmOsc.frequency.setTargetAtTime(targetFreq, now, 0.04);
      this.rpmFilter.frequency.setTargetAtTime(targetFilter, now, 0.05);
      this.rpmGain.gain.setTargetAtTime(targetVol, now, 0.05);

      if (this.flywheelOsc && this.flywheelFilter && this.flywheelGain) {
        const fwVal = typeof flywheelAvgRpm === "number" ? flywheelAvgRpm : rpm;
        const fwRatio = clamp(fwVal / CONFIG.MAX_RPM, 0, 1);
        this.flywheelOsc.frequency.setTargetAtTime(44 + fwRatio * 118, now, 0.06);
        this.flywheelFilter.frequency.setTargetAtTime(160 + fwRatio * 680, now, 0.06);
        this.flywheelGain.gain.setTargetAtTime(0.008 + fwRatio * 0.022, now, 0.06);
      }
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
      gain.connect(this.masterGain || this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playVineRustle(strength) {
      if (this.muted || !this.ctx || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      src.buffer = this.noiseBuffer;
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(980, now);
      filter.frequency.exponentialRampToValueAtTime(1650, now + 0.08);
      filter.Q.value = 1.8;

      const vol = clamp((strength || 0.5) * 0.09, 0.015, 0.09);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain || this.ctx.destination);
      src.start(now, Math.random() * 1.2, 0.12);
    }

    playClick() {
      this.unlock();
      this.playTone(540, 0.06, "triangle", 0.08, 780);
    }

    playShiftColor(zoneIndex) {
      const notes = [392, 440, 523.25, 659.25, 783.99];
      const base = notes[zoneIndex % notes.length];
      this.playTone(base, 0.1, "sine", 0.095, base * 1.15);
      this.playTone(base * 1.5, 0.08, "triangle", 0.045, base * 1.75);
    }

    playVineShift(matched) {
      this.playVineRustle(0.85);
      if (matched) {
        this.playTone(523.25, 0.12, "triangle", 0.11, 783.99);
        setTimeout(() => this.playTone(783.99, 0.16, "sine", 0.1, 1046.5), 60);
      } else {
        this.playTone(340, 0.1, "sine", 0.08, 260);
      }
    }

    playSentryStep(alertLevel) {
      const freq = 96 + (alertLevel || 0) * 38;
      this.playTone(freq, 0.055, "triangle", 0.032 + (alertLevel || 0) * 0.02, 44);
    }

    playPredatorAlert(isLock) {
      if (isLock) {
        this.playTone(420, 0.16, "sawtooth", 0.07, 940);
        setTimeout(() => this.playTone(880, 0.18, "triangle", 0.075, 520), 75);
      } else {
        this.playTone(480, 0.15, "sine", 0.055, 360);
      }
    }

    playJump(isMushroom) {
      this.playTone(isMushroom ? 280 : 220, 0.14, "sine", 0.09, isMushroom ? 660 : 440);
    }

    playTongueSnap() {
      this.playTone(320, 0.09, "sawtooth", 0.07, 920);
    }

    playObstacleClang() {
      this.playTone(260, 0.12, "square", 0.08, 140);
    }

    playInvalid() {
      this.playTone(175, 0.12, "square", 0.07, 120);
    }

    playFlywheelSurge() {
      this.playTone(330, 0.18, "triangle", 0.11, 660);
      setTimeout(() => this.playTone(660, 0.22, "sine", 0.1, 990), 70);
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

    playRedlineWarning(isCritical) {
      if (isCritical === false) {
        this.playTone(690, 0.075, "triangle", 0.045, 740);
      } else {
        this.playTone(880, 0.075, "square", 0.062, 1060);
        setTimeout(() => this.playTone(1040, 0.08, "square", 0.055, 880), 85);
      }
    }

    playCriticalFailure() {
      this.playTone(320, 0.45, "sawtooth", 0.15, 55);
      setTimeout(() => this.playTone(180, 0.4, "square", 0.12, 42), 90);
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

    playGrandVictory() {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      fanfare.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, 0.32, "triangle", 0.13, n * 1.04), idx * 95);
      });
    }
  }

  /* ========================================================================
     3. Chromatic Jungle Environment & Pigment-Linked Flywheel Network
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
      this.leafParticles = [];
      this.vineRustleCooldown = 0;
      this.flywheels = [];
      this.platforms = [];
      this.obstacles = [];
      this.predators = [];
      this.sentries = [];

      this.walkwayY = 480;
      this.walkwayLeft = 64;
      this.walkwayRight = 1200;

      this.flywheelSurgeTimer = 0;
      this.flywheelCooldown = 0;
      this.hoveredFlywheelIndex = -1;
      this.hoveredVineIndex = -1;
      this.instability = 0; // 0..100 mechanical instability
      this.watcherExposure = 0; // 0..1 predator detection buildup
      this.vineBridges = [];
      this.camoZones = [];
      this.inCamoZone = false;
      this.sentryCooldown = 0;
      this.bgCacheCanvas = null;

      this.configureLevel(LEVELS[0], 1280, 720);
    }

    configureLevel(levelDef, w, h) {
      this.level = levelDef;
      this.width = w;
      this.height = h;
      this.flywheelSurgeTimer = 0;
      this.flywheelCooldown = 0;
      this.hoveredFlywheelIndex = -1;
      this.hoveredVineIndex = -1;
      this.instability = 12;
      this.watcherExposure = 0;
      this.inCamoZone = false;
      this.rebuildLayout(true);
    }

    resize(w, h) {
      const preserveVines = this.vines.map((v) => v.pigmentId);
      const preserveSync = this.flywheels.map((fw) => ({
        rpm: fw.rpm,
        needleRpm: fw.needleRpm,
        overdriveTimer: fw.overdriveTimer,
        flashTimer: fw.flashTimer,
        mismatchTimer: fw.mismatchTimer,
        failed: fw.failed
      }));
      this.width = w;
      this.height = h;
      this.rebuildLayout(false, preserveVines, preserveSync);
    }

    rebuildLayout(isFreshLevel, preservedVines, preservedFw) {
      const w = this.width;
      const h = this.height;
      const lvl = this.level;
      const compact = w < 680 || h < 500;

      this.walkwayY = Math.round(h * (compact ? 0.65 : 0.66));
      this.walkwayLeft = Math.round(w * 0.05);
      this.walkwayRight = Math.round(w * 0.94);

      this.trees = [];
      const treeCount = Math.max(7, Math.ceil(w / 155));
      for (let i = 0; i < treeCount; i++) {
        this.trees.push({
          x: (i / (treeCount - 1)) * w + Math.sin(i * 2.7 + lvl.id) * 28,
          width: 44 + (i % 3) * 24,
          canopyR: 54 + (i % 4) * 18,
          hue: PIGMENTS[i % PIGMENTS.length].hex
        });
      }

      // Build Mechanical Flywheels with individual RPM management & safety thresholds
      this.flywheels = lvl.flywheels.map((fw, idx) => {
        const targetSpec = getPigmentById(fw.targetPigment);
        const prev = preservedFw && preservedFw[idx];
        const safeMin = 1600 + (idx % 2) * 400;
        const safeMax = 5600 + (idx % 2) * 400;
        const initialRpm = 3300 + idx * 420;
        return {
          index: idx,
          x: Math.round(fw.nx * w),
          y: Math.round(fw.ny * h),
          r: Math.max(28, Math.round(Math.min(w, h) * fw.rScale * 1.32)),
          teeth: fw.teeth,
          baseSpeed: fw.speed,
          currentSpeed: fw.speed,
          angle: idx * 0.6,
          targetPigment: fw.targetPigment,
          targetSpec: targetSpec,
          initialVine: fw.initialVine,
          connectedPigment: fw.initialVine,
          matched: false,
          inOperatingRange: false,
          rpm: prev ? prev.rpm : initialRpm,
          needleRpm: prev ? prev.needleRpm : initialRpm,
          needleVel: 0,
          safeMinRpm: safeMin,
          safeMaxRpm: safeMax,
          safeTargetRpm: Math.round((safeMin + safeMax) * 0.5),
          warnRpm: 6800,
          redlineRpm: 8000,
          criticalRpm: 10000,
          failed: prev ? Boolean(prev.failed) : false,
          overdriveTimer: prev ? prev.overdriveTimer : 0,
          flashTimer: prev ? prev.flashTimer : 0,
          mismatchTimer: prev ? prev.mismatchTimer : 0
        };
      });

      // Build Vines — L1: 1 simple; L2: 2 lanes; L3: 6 interconnected; L4: 4 separate control networks; L5: full
      this.vines = [];
      this.vineBridges = [];
      const vineCount = lvl.simpleVineNetwork ? 1 : (lvl.twoVineLanes ? 2 : (lvl.interconnectedVines ? 6 : (lvl.separateNetworks ? this.flywheels.length : Math.max(8, this.flywheels.length * 2 + 2))));
      const primaryAssigned = new Set();

      for (let i = 0; i < vineCount; i++) {
        let vx = (i + 0.5) * (w / vineCount);
        let linkedFlywheel = -1;
        let initialPigmentId = PIGMENTS[i % PIGMENTS.length].id;

        if (lvl.separateNetworks) {
          const fwIdx = i % this.flywheels.length;
          const fw = this.flywheels[fwIdx];
          linkedFlywheel = fwIdx;
          primaryAssigned.add(fwIdx);
          initialPigmentId = fw.initialVine;
          vx = clamp(fw.x + (fwIdx % 2 === 0 ? -fw.r * 1.55 : fw.r * 1.55), 28, w - 28);
        } else if (lvl.interconnectedVines) {
          // Pair vines (0,1 -> FW0), (2,3 -> FW1), (4,5 -> FW2) as interconnected vine pathways
          const fwIdx = Math.floor(i / 2) % this.flywheels.length;
          const fw = this.flywheels[fwIdx];
          linkedFlywheel = fwIdx;
          if (i % 2 === 0) primaryAssigned.add(fwIdx);
          initialPigmentId = fw.initialVine;
          vx = clamp(fw.x + (i % 2 === 0 ? -fw.r * 1.55 : fw.r * 1.55), 30, w - 30);
        } else {
          for (let f = 0; f < this.flywheels.length; f++) {
            if (!primaryAssigned.has(f)) {
              const fw = this.flywheels[f];
              if (lvl.simpleVineNetwork || lvl.twoVineLanes || Math.abs(vx - fw.x) <= (w / vineCount) * 0.75) {
                primaryAssigned.add(f);
                linkedFlywheel = f;
                initialPigmentId = fw.initialVine;
                if (lvl.twoVineLanes) {
                  vx = Math.round(w * (f === 0 ? 0.19 : 0.81));
                } else {
                  vx = clamp(fw.x + (f % 2 === 0 ? -fw.r * 1.58 : fw.r * 1.58), 32, w - 32);
                }
                break;
              }
            }
          }
        }

        if (!isFreshLevel && preservedVines && preservedVines[i]) {
          initialPigmentId = preservedVines[i];
        }

        const pSpec = getPigmentById(initialPigmentId);
        this.vines.push({
          index: i,
          x: vx,
          length: linkedFlywheel >= 0 ? Math.max(h * 0.30, this.flywheels[linkedFlywheel].y + 34) : h * (0.17 + ((i * 29 + lvl.id * 11) % 18) / 100),
          phase: i * 0.9 + lvl.id * 0.4,
          speed: 1.05 + (i % 4) * 0.2,
          leaves: linkedFlywheel >= 0 ? 6 : 4 + (i % 2),
          linkedFlywheel: linkedFlywheel,
          pigmentId: pSpec.id,
          rgb: hexToRgb(pSpec.hex),
          lightRgb: hexToRgb(pSpec.soft),
          flowerRgb: hexToRgb(pSpec.flower),
          shiftPulse: 0,
          endX: vx,
          endY: 160
        });
      }

      // Ensure every flywheel has a linked vine even on narrow screens
      for (let f = 0; f < this.flywheels.length; f++) {
        if (!primaryAssigned.has(f)) {
          const fw = this.flywheels[f];
          const v = this.vines[Math.min(this.vines.length - 1, f)];
          v.linkedFlywheel = f;
          v.x = clamp(fw.x + (f % 2 === 0 ? -fw.r * 1.55 : fw.r * 1.55), 30, w - 30);
          v.length = Math.max(h * 0.30, fw.y + 34);
          const pid = (!isFreshLevel && preservedVines && preservedVines[v.index]) ? preservedVines[v.index] : fw.initialVine;
          const pSpec = getPigmentById(pid);
          v.pigmentId = pSpec.id;
          v.rgb = hexToRgb(pSpec.hex);
          v.lightRgb = hexToRgb(pSpec.soft);
          v.flowerRgb = hexToRgb(pSpec.flower);
        }
      }

      // Build interconnected cross-vine pathway bridges in Level 3 & Level 5
      if ((lvl.interconnectedVines || lvl.interconnectedFive) && this.vines.length >= 5) {
        for (let i = 0; i < this.vines.length - 1; i++) {
          this.vineBridges.push({ a: i, b: i + 1 });
        }
      }

      // Build Temporary Camouflage Zones (Level 4+)
      this.camoZones = [];
      if (lvl.camouflageZones) {
        const slots = [0.20, 0.50, 0.80];
        this.camoZones.push({
          slotIndex: 0,
          slots: slots,
          x: Math.round(w * slots[0]),
          y: this.walkwayY,
          halfW: Math.max(54, Math.round(w * 0.068)),
          timer: 5.5,
          duration: 5.5
        });
        this.camoZones.push({
          slotIndex: 2,
          slots: slots,
          x: Math.round(w * slots[2]),
          y: this.walkwayY,
          halfW: Math.max(54, Math.round(w * 0.068)),
          timer: 3.2,
          duration: 5.5
        });
      }

      this.flowers = [];
      const flowerCount = Math.max(9, Math.ceil(w / 125));
      for (let i = 0; i < flowerCount; i++) {
        const vp = PIGMENTS[i % PIGMENTS.length];
        this.flowers.push({
          x: (i + 0.35) * (w / flowerCount),
          y: h - 18 - ((i * 19) % 28),
          size: 11 + (i % 3) * 4,
          petals: 5 + (i % 2),
          palette: vp,
          phase: i * 0.7
        });
      }

      if (this.fireflies.length === 0) {
        for (let i = 0; i < 36; i++) {
          const vp = PIGMENTS[i % PIGMENTS.length];
          this.fireflies.push({
            x: Math.random() * w,
            y: Math.random() * h * 0.85,
            vx: (Math.random() - 0.5) * 24,
            vy: (Math.random() - 0.5) * 16,
            r: 2 + Math.random() * 2.8,
            color: vp.soft,
            phase: Math.random() * Math.PI * 2
          });
        }
      }

      if (this.leafParticles.length === 0) {
        const leafPalette = ["#22f07d", "#6ef9a6", "#ffd93d", "#29b6ff", "#ff6b7a"];
        for (let i = 0; i < 24; i++) {
          this.leafParticles.push({
            x: Math.random() * w,
            y: Math.random() * h * 0.85,
            vx: -14 + Math.random() * 28,
            vy: 16 + Math.random() * 26,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 2.2,
            size: 5 + Math.random() * 4.5,
            swayPhase: Math.random() * Math.PI * 2,
            color: leafPalette[i % leafPalette.length],
            alpha: 0.48 + Math.random() * 0.35
          });
        }
      }

      this.platforms = lvl.platforms.map((pl) => ({
        x: Math.round(pl.nx * w),
        y: Math.round(pl.ny * h),
        w: Math.max(95, Math.round(pl.nw * w)),
        h: 22,
        kind: pl.kind,
        bounce: 0
      }));

      this.obstacles = lvl.obstacles.map((ob, idx) => ({
        x: Math.round(ob.nx * w),
        y: Math.round(ob.ny * h),
        w: Math.max(28, Math.round(ob.nw * w)),
        h: Math.max(66, Math.round(ob.nh * h)),
        kind: ob.kind,
        spin: idx * 0.9,
        bumpFlash: 0
      }));

      this.predators = lvl.predators.map((pr, idx) => ({
        x: Math.round(pr.nx * w),
        y: Math.round(pr.ny * h),
        color: pr.color,
        calm: Boolean(pr.calm),
        watcher: Boolean(pr.watcher),
        advancedWatcher: Boolean(pr.advancedWatcher),
        section: typeof pr.initialSection === "number" ? pr.initialSection : (idx % 3),
        cycleTimer: pr.cycleOffset || 0,
        watchState: "dormant", // dormant -> warning -> observing
        lastWatchState: "dormant",
        phase: idx * 1.7,
        blink: 2.2 + idx * 0.9,
        visibility: pr.calm ? 0.25 : 0.45
      }));

      this.sentries = lvl.sentries.map((st, idx) => ({
        baseX: Math.round(st.nx * w),
        x: Math.round(st.nx * w),
        y: st.ny === "walkway" ? this.walkwayY : Math.round(st.ny * h),
        span: Math.round(st.span * w),
        sensitivity: st.sensitivity,
        wakeOnFullAlert: Boolean(st.wakeOnFullAlert),
        phase: idx * 1.4,
        lastStepHalf: Math.floor((idx * 1.4 * 2) / Math.PI),
        alert: 0,
        pulseTimer: 0,
        ringRadius: 0
      }));

      this.syncFlywheelStates();
      this.rebuildBackgroundCache();
    }

    rebuildBackgroundCache() {
      if (typeof document === "undefined") return;
      const w = Math.max(1, this.width);
      const h = Math.max(1, this.height);
      if (!this.bgCacheCanvas) {
        this.bgCacheCanvas = document.createElement("canvas");
      }
      if (this.bgCacheCanvas.width !== w || this.bgCacheCanvas.height !== h) {
        this.bgCacheCanvas.width = w;
        this.bgCacheCanvas.height = h;
      }
      const bctx = this.bgCacheCanvas.getContext("2d");
      if (!bctx) return;

      const pal = this.level.palette;
      const skyGrad = bctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, pal.skyTop);
      skyGrad.addColorStop(0.48, pal.skyMid);
      skyGrad.addColorStop(0.85, pal.skyBot);
      skyGrad.addColorStop(1, "#03120d");
      bctx.fillStyle = skyGrad;
      bctx.fillRect(0, 0, w, h);

      bctx.fillStyle = pal.hillFar;
      bctx.beginPath();
      bctx.moveTo(0, h);
      for (let x = 0; x <= w + 40; x += 50) {
        const y = h * 0.62 + Math.sin(x * 0.005 + this.level.id) * 42 + Math.cos(x * 0.011) * 16;
        bctx.lineTo(x, y);
      }
      bctx.lineTo(w, h);
      bctx.closePath();
      bctx.fill();

      bctx.fillStyle = pal.hillNear;
      bctx.beginPath();
      bctx.moveTo(0, h);
      for (let x = 0; x <= w + 40; x += 44) {
        const y = h * 0.74 + Math.cos(x * 0.007 + this.level.id * 2) * 32;
        bctx.lineTo(x, y);
      }
      bctx.lineTo(w, h);
      bctx.closePath();
      bctx.fill();

      for (let i = 0; i < this.trees.length; i++) {
        const t = this.trees[i];
        bctx.fillStyle = pal.trunk;
        bctx.fillRect(t.x - t.width * 0.5, 0, t.width, h);

        bctx.fillStyle = "rgba(255, 255, 255, 0.04)";
        bctx.fillRect(t.x - t.width * 0.25, 0, 6, h);

        bctx.fillStyle = t.hue;
        bctx.globalAlpha = 0.09;
        bctx.fillRect(t.x - 4, h * 0.14, 8, h * 0.7);
        bctx.globalAlpha = 1;
      }
    }

    syncFlywheelStates() {
      for (let f = 0; f < this.flywheels.length; f++) {
        const fw = this.flywheels[f];
        const linkedVine = this.vines.find((v) => v.linkedFlywheel === f);
        if (linkedVine) {
          fw.connectedPigment = linkedVine.pigmentId;
          fw.matched = linkedVine.pigmentId === fw.targetPigment;
        }
      }
    }

    getNetworkSummary() {
      let synced = 0;
      for (let i = 0; i < this.flywheels.length; i++) {
        if (this.flywheels[i].matched) synced++;
      }
      return {
        synced: synced,
        total: this.flywheels.length,
        allSynced: synced === this.flywheels.length
      };
    }

    findVineAt(px, py) {
      for (let i = 0; i < this.vines.length; i++) {
        const v = this.vines[i];
        const d = distToSegment(px, py, v.x, 0, v.endX, v.endY);
        if (d <= 22) {
          return { index: i, vine: v };
        }
      }
      return null;
    }

    findNearestVine(px, py, maxRange) {
      let best = null;
      let bestDist = Infinity;
      for (let i = 0; i < this.vines.length; i++) {
        const v = this.vines[i];
        // Prioritize linked vines when equally close
        const d = distToSegment(px, py, v.x, 0, v.endX, v.endY);
        const weighted = v.linkedFlywheel >= 0 ? d * 0.85 : d;
        if (d <= maxRange && weighted < bestDist) {
          bestDist = weighted;
          best = { index: i, vine: v };
        }
      }
      return best;
    }

    shiftVinePigment(vine, newPigmentId) {
      const changed = vine.pigmentId !== newPigmentId;
      vine.pigmentId = newPigmentId;
      vine.shiftPulse = 1;

      // Propagate pigment state along interconnected vine pathways sharing the same flywheel network
      if (this.level.interconnectedVines && vine.linkedFlywheel >= 0) {
        for (let i = 0; i < this.vines.length; i++) {
          const sibling = this.vines[i];
          if (sibling.linkedFlywheel === vine.linkedFlywheel && sibling !== vine) {
            sibling.pigmentId = newPigmentId;
            sibling.shiftPulse = 1;
          }
        }
      }

      this.syncFlywheelStates();

      if (vine.linkedFlywheel >= 0) {
        const fw = this.flywheels[vine.linkedFlywheel];
        if (fw.matched) {
          fw.flashTimer = 1.0;
          fw.mismatchTimer = 0;
          // Correct pigment adjustment stabilizes and reduces excess RPM
          fw.rpm = Math.max(fw.safeTargetRpm, fw.rpm - 1250);
          this.instability = Math.max(0, this.instability - 16);
          return { linked: true, matched: true, flywheel: fw, changed: changed };
        } else {
          fw.mismatchTimer = 1.0;
          // Incorrect pigment adjustment spikes RPM toward redline
          fw.rpm = Math.min(fw.criticalRpm + 80, fw.rpm + (changed ? 1150 : 650));
          this.instability = Math.min(100, this.instability + 12);
          return { linked: true, matched: false, flywheel: fw, changed: changed };
        }
      }
      return { linked: false, matched: false, flywheel: null, changed: changed };
    }

    findFlywheelAt(px, py) {
      for (let i = 0; i < this.flywheels.length; i++) {
        const fw = this.flywheels[i];
        if (Math.hypot(px - fw.x, py - fw.y) <= fw.r + 6) {
          return { index: i, flywheel: fw };
        }
      }
      return null;
    }

    findNearestFlywheel(px, py, maxRange) {
      let best = null;
      let bestDist = Infinity;
      for (let i = 0; i < this.flywheels.length; i++) {
        const fw = this.flywheels[i];
        const d = Math.hypot(px - fw.x, py - fw.y);
        if (d <= fw.r + maxRange && d < bestDist) {
          bestDist = d;
          best = { index: i, flywheel: fw };
        }
      }
      return best;
    }

    engageFlywheel(fw, tachRpm, tachPigmentId) {
      if (this.flywheelCooldown > 0) {
        return { status: "cooldown" };
      }

      const inRange = tachRpm >= fw.targetSpec.minRpm && tachRpm <= fw.targetSpec.maxRpm;
      const pigmentMatch = fw.matched && tachPigmentId === fw.targetPigment;

      if (!fw.matched) {
        fw.mismatchTimer = 1.0;
        fw.rpm = Math.min(fw.criticalRpm + 80, fw.rpm + 1050);
        this.instability = Math.min(100, this.instability + 10);
        return { status: "wrong_vine", target: fw.targetSpec };
      }

      if (!inRange || !pigmentMatch) {
        fw.mismatchTimer = 1.0;
        fw.rpm = Math.min(fw.criticalRpm + 80, fw.rpm + 900);
        this.instability = Math.min(100, this.instability + 10);
        return { status: "wrong_rpm", target: fw.targetSpec };
      }

      // Correct pigment + operating range -> Harmonic Brake & Network Overdrive!
      fw.overdriveTimer = 3.2;
      fw.flashTimer = 1.2;
      fw.rpm = Math.max(fw.safeMinRpm + 300, Math.min(fw.safeTargetRpm, fw.rpm - 1800));
      this.flywheelSurgeTimer = CONFIG.FLYWHEEL_SURGE;
      this.flywheelCooldown = CONFIG.FLYWHEEL_COOLDOWN;
      this.instability = Math.max(0, this.instability - 24);

      for (let i = 0; i < this.sentries.length; i++) {
        this.sentries[i].alert = 0;
        this.sentries[i].pulseTimer = 0;
      }

      return { status: "surge", target: fw.targetSpec };
    }

    getFlywheelWarningState() {
      let maxRpm = 0;
      let state = "safe";
      let redlineCount = 0;
      let cautionCount = 0;
      for (let i = 0; i < this.flywheels.length; i++) {
        const fw = this.flywheels[i];
        if (fw.rpm > maxRpm) maxRpm = fw.rpm;
        if (fw.rpm >= fw.redlineRpm) {
          state = "critical";
          redlineCount++;
        } else if (fw.rpm >= fw.warnRpm) {
          if (state !== "critical") state = "caution";
          cautionCount++;
        }
      }
      return {
        state: state,
        maxRpm: maxRpm,
        redlineCount: redlineCount,
        cautionCount: cautionCount
      };
    }

    spawnLeafBurst(cx, cy, colorHex, count) {
      const cap = 34;
      const n = Math.min(count || 5, 8);
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        const spd = 45 + Math.random() * 90;
        const leaf = {
          x: cx + (Math.random() - 0.5) * 20,
          y: cy + (Math.random() - 0.5) * 16,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd * 0.6 + 24,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 5,
          size: 5 + Math.random() * 4,
          swayPhase: Math.random() * Math.PI * 2,
          color: colorHex || "#6ef9a6",
          alpha: 0.88
        };
        if (this.leafParticles.length < cap) {
          this.leafParticles.push(leaf);
        } else {
          this.leafParticles[Math.floor(Math.random() * cap)] = leaf;
        }
      }
    }

    update(dt, time, tachRpm, tachPigmentId, noiseLevel, targetX, targetY) {
      this.sentryCooldown = Math.max(0, this.sentryCooldown - dt);
      this.flywheelSurgeTimer = Math.max(0, this.flywheelSurgeTimer - dt);
      this.flywheelCooldown = Math.max(0, this.flywheelCooldown - dt);
      this.vineRustleCooldown = Math.max(0, this.vineRustleCooldown - dt);

      const rpmRatio = clamp(tachRpm / CONFIG.MAX_RPM, 0, 1);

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

      for (let i = 0; i < this.leafParticles.length; i++) {
        const lf = this.leafParticles[i];
        lf.swayPhase += dt * 2.4;
        lf.x += (lf.vx + Math.sin(lf.swayPhase) * 18) * dt;
        lf.y += lf.vy * dt;
        lf.rot += lf.vrot * dt;
        lf.vx *= Math.max(0.92, 1 - dt * 0.6);
        lf.vy = clamp(lerp(lf.vy, 24, dt * 0.9), -80, 62);
        if (lf.y > this.height + 14 || lf.x < -20 || lf.x > this.width + 20) {
          lf.x = Math.random() * this.width;
          lf.y = -10 - Math.random() * 20;
          lf.vx = -12 + Math.random() * 24;
          lf.vy = 18 + Math.random() * 22;
          lf.alpha = 0.5 + Math.random() * 0.35;
        }
      }

      // Smoothly animate vine pigment colors & sway positions
      const colorBlend = clamp(dt * 8, 0, 1);
      let vineMovedSound = false;
      for (let i = 0; i < this.vines.length; i++) {
        const v = this.vines[i];
        const pSpec = getPigmentById(v.pigmentId);
        blendRgb(v.rgb, pSpec.hex, colorBlend);
        blendRgb(v.lightRgb, pSpec.soft, colorBlend);
        blendRgb(v.flowerRgb, pSpec.flower, colorBlend);
        v.shiftPulse = Math.max(0, v.shiftPulse - dt * 2.4);

        const sway = Math.sin(time * v.speed + v.phase) * 16;
        v.endX = v.x + sway;
        v.endY = v.length;
        if (Math.abs(targetX - v.endX) < 55 && targetY < v.endY + 75 && this.vineRustleCooldown <= 0) {
          vineMovedSound = true;
          this.vineRustleCooldown = 0.95;
        }
      }

      // Evaluate Flywheel RPM physics, coupled torque transfer, safe range stabilization, redline & critical limits
      let mismatchedCount = 0;
      let matchedCount = 0;
      let criticalFailure = null;
      const lvlClimb = this.level.speedPressure || (175 + (this.level.id - 1) * 38);

      for (let i = 0; i < this.flywheels.length; i++) {
        const fw = this.flywheels[i];
        fw.flashTimer = Math.max(0, fw.flashTimer - dt * 1.4);
        fw.mismatchTimer = Math.max(0, fw.mismatchTimer - dt * 1.4);
        fw.overdriveTimer = Math.max(0, fw.overdriveTimer - dt);

        fw.inOperatingRange = tachRpm >= fw.targetSpec.minRpm && tachRpm <= fw.targetSpec.maxRpm;

        if (fw.matched) {
          matchedCount++;
          const stabilizeRate = fw.overdriveTimer > 0 ? 1500 : (fw.inOperatingRange ? 1150 : 780);
          if (fw.rpm > fw.safeTargetRpm) {
            fw.rpm = Math.max(fw.safeTargetRpm, fw.rpm - stabilizeRate * dt);
          } else if (fw.rpm < fw.safeTargetRpm) {
            fw.rpm = Math.min(fw.safeTargetRpm, fw.rpm + stabilizeRate * 0.55 * dt);
          }
        } else {
          mismatchedCount++;
          fw.rpm += lvlClimb * dt;
        }

        // Level 5 Dynamic RPM Fluctuations (harmonic torque waves across flywheels)
        if (this.level.dynamicFluctuations) {
          const wave = Math.sin(time * 2.1 + i * 1.65) * 220 + Math.cos(time * 4.0 + i * 0.85) * 110;
          fw.rpm = clamp(fw.rpm + wave * dt, 800, fw.criticalRpm);
        }
      }

      // Coupled flywheels exchange mechanical torque across the entire coupled network
      if (this.level.coupledFlywheels && this.flywheels.length >= 2) {
        for (let i = 0; i < this.flywheels.length; i++) {
          const src = this.flywheels[i];
          if (src.matched) continue;
          for (let j = 0; j < this.flywheels.length; j++) {
            if (i === j) continue;
            const dst = this.flywheels[j];
            if (dst.rpm < src.rpm) {
              dst.rpm += Math.max(0, (src.rpm - dst.safeTargetRpm) * 0.04) * dt;
            }
          }
        }
      }

      for (let i = 0; i < this.flywheels.length; i++) {
        const fw = this.flywheels[i];
        const force = (fw.rpm - fw.needleRpm) * 120;
        fw.needleVel += (force - fw.needleVel * 15) * dt;
        fw.needleRpm = clamp(fw.needleRpm + fw.needleVel * dt, 0, fw.criticalRpm);

        const dir = Math.sign(fw.baseSpeed) || 1;
        const rpmSpin = (fw.needleRpm / 2200) * 2.15;
        fw.currentSpeed = dir * (0.45 + rpmSpin);
        fw.angle += fw.currentSpeed * dt;

        if (fw.rpm >= fw.criticalRpm && !criticalFailure) {
          fw.rpm = fw.criticalRpm;
          fw.failed = true;
          criticalFailure = { flywheel: fw, index: i };
        }
      }

      // Update Mechanical Instability
      const instMult = this.level.instabilityMultiplier || 1;
      if (mismatchedCount > 0) {
        this.instability = Math.min(100, this.instability + mismatchedCount * 2.4 * instMult * dt);
      } else if (matchedCount > 0) {
        this.instability = Math.max(0, this.instability - 6.5 * dt);
      }

      let overloadTriggered = false;
      if (this.instability >= 100) {
        this.instability = 42;
        overloadTriggered = true;
      }

      for (let i = 0; i < this.platforms.length; i++) {
        this.platforms[i].bounce = Math.max(0, this.platforms[i].bounce - dt * 5);
      }

      for (let i = 0; i < this.obstacles.length; i++) {
        this.obstacles[i].spin += dt * (1.5 + rpmRatio * 2.5);
        this.obstacles[i].bumpFlash = Math.max(0, this.obstacles[i].bumpFlash - dt * 4);
      }

      let exposedThisFrame = false;
      let watcherWarningActive = false;
      let predatorWarningTriggered = false;
      let predatorLockTriggered = false;
      for (let i = 0; i < this.predators.length; i++) {
        const pr = this.predators[i];
        if (pr.calm) {
          pr.phase += dt * 0.3;
          pr.visibility = 0.22 + 0.12 * Math.sin(pr.phase);
          pr.blink -= dt * 0.6;
          if (pr.blink < -0.18) {
            pr.blink = 3.8;
          }
        } else if (pr.watcher && this.level.activeWatchers) {
          pr.cycleTimer += dt;
          const dormEnd = pr.advancedWatcher ? 1.8 : 2.6;
          const warnEnd = pr.advancedWatcher ? 3.4 : 4.5;
          const cycleLen = pr.advancedWatcher ? 5.4 : 6.4;
          const phaseT = pr.cycleTimer % cycleLen;
          if (phaseT < dormEnd) {
            if (pr.watchState === "observing") {
              pr.section = (pr.section + 1 + (i % 2)) % 3;
            }
            pr.watchState = "dormant";
            pr.visibility = 0.28;
          } else if (phaseT < warnEnd) {
            pr.watchState = "warning";
            pr.visibility = 0.94;
            watcherWarningActive = true;
          } else {
            pr.watchState = "observing";
            pr.visibility = 1.0;
            const secBounds = this.getSectionBounds(pr.section);
            if (targetX >= secBounds.x0 && targetX <= secBounds.x1) {
              exposedThisFrame = true;
            }
          }
          if (pr.watchState !== pr.lastWatchState) {
            if (pr.watchState === "warning") predatorWarningTriggered = true;
            if (pr.watchState === "observing") predatorLockTriggered = true;
            pr.lastWatchState = pr.watchState;
          }
          pr.blink = 1;
        } else {
          pr.phase += dt * 0.65;
          pr.visibility = 0.12 + 0.85 * Math.pow(0.5 + 0.5 * Math.sin(pr.phase), 1.4);
          pr.blink -= dt;
          if (pr.blink < -0.14) {
            pr.blink = 2.6 + (i % 3) * 1.1;
          }
        }
      }

      // Update Temporary Camouflage Zones & check if player is concealed
      this.inCamoZone = false;
      for (let i = 0; i < this.camoZones.length; i++) {
        const cz = this.camoZones[i];
        cz.timer -= dt;
        if (cz.timer <= 0) {
          cz.slotIndex = (cz.slotIndex + 1) % cz.slots.length;
          cz.x = Math.round(this.width * cz.slots[cz.slotIndex]);
          cz.timer = cz.duration;
        }
        if (Math.abs(targetX - cz.x) <= cz.halfW && targetY >= this.walkwayY - 110) {
          this.inCamoZone = true;
        }
      }

      let predatorDetected = false;
      if (this.level.activeWatchers) {
        if (exposedThisFrame && !this.inCamoZone) {
          this.watcherExposure = Math.min(1, this.watcherExposure + 1.25 * dt);
          if (this.watcherExposure >= 1) {
            predatorDetected = true;
          }
        } else {
          this.watcherExposure = Math.max(0, this.watcherExposure - (this.inCamoZone ? 3.8 : 2.6) * dt);
        }
      }

      let triggeredAlert = false;
      let sentryWoken = false;
      let sentryFootstep = false;
      let peakSentryAlert = 0;
      const camoMuffle = this.inCamoZone ? 0.42 : 1.0;
      const effectiveNoise = (this.flywheelSurgeTimer > 0 ? noiseLevel * 0.15 : noiseLevel) * camoMuffle;
      for (let i = 0; i < this.sentries.length; i++) {
        const s = this.sentries[i];
        s.phase += dt * 1.15;
        s.x = s.baseX + Math.sin(s.phase) * s.span;

        const stepHalf = Math.floor((s.phase * 2) / Math.PI);
        if (stepHalf !== s.lastStepHalf) {
          s.lastStepHalf = stepHalf;
          sentryFootstep = true;
        }

        const distToPlayer = Math.hypot(s.x - targetX, s.y - targetY);
        const proximityMult = distToPlayer < 250 ? 1.35 : 0.85;
        const gain = (effectiveNoise * s.sensitivity * proximityMult - 0.34) * 1.15;
        if (gain > 0) {
          s.alert = clamp(s.alert + gain * dt, 0, 1);
        } else {
          s.alert = clamp(s.alert - 0.38 * dt, 0, 1);
        }
        if (s.alert > peakSentryAlert) peakSentryAlert = s.alert;

        if (s.alert >= 0.99 && s.wakeOnFullAlert) {
          sentryWoken = true;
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

      this.trackX = targetX;
      this.trackY = targetY;

      return {
        sentryAlerted: triggeredAlert,
        sentryWoken: sentryWoken,
        sentryFootstep: sentryFootstep,
        peakSentryAlert: peakSentryAlert,
        vineMovedSound: vineMovedSound,
        predatorWarningTriggered: predatorWarningTriggered,
        predatorLockTriggered: predatorLockTriggered,
        overloadTriggered: overloadTriggered,
        criticalFailure: criticalFailure,
        predatorDetected: predatorDetected,
        watcherWarningActive: watcherWarningActive
      };
    }

    getSectionBounds(sectionIndex) {
      const w = this.width;
      const idx = ((sectionIndex % 3) + 3) % 3;
      if (idx === 0) return { x0: w * 0.04, x1: w * 0.34, label: "LEFT SECTION" };
      if (idx === 1) return { x0: w * 0.35, x1: w * 0.66, label: "CENTER SECTION" };
      return { x0: w * 0.67, x1: w * 0.96, label: "RIGHT SECTION" };
    }

    getWatcherStatusSummary() {
      let observing = null;
      let warning = null;
      for (let i = 0; i < this.predators.length; i++) {
        const pr = this.predators[i];
        if (!pr.watcher) continue;
        if (pr.watchState === "observing") observing = this.getSectionBounds(pr.section).label;
        if (pr.watchState === "warning") warning = this.getSectionBounds(pr.section).label;
      }
      return {
        observing: observing,
        warning: warning,
        exposure: this.watcherExposure
      };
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

    renderBackground(ctx, time, activeZoneHex, isFever, isPlaying) {
      const w = this.width;
      const h = this.height;
      const pal = this.level.palette;

      if (this.bgCacheCanvas && this.bgCacheCanvas.width === w && this.bgCacheCanvas.height === h) {
        ctx.drawImage(this.bgCacheCanvas, 0, 0, w, h);
      } else {
        this.rebuildBackgroundCache();
        if (this.bgCacheCanvas) ctx.drawImage(this.bgCacheCanvas, 0, 0, w, h);
      }

      ctx.save();
      for (let i = 0; i < 4; i++) {
        const rayX = w * (0.20 + i * 0.21) + Math.sin(time * 0.35 + i) * 22;
        ctx.fillStyle = isFever ? "rgba(255, 130, 230, 0.11)" : pal.rayColor;
        ctx.beginPath();
        ctx.moveTo(rayX - 36, 0);
        ctx.lineTo(rayX + 54, 0);
        ctx.lineTo(rayX + 200, h);
        ctx.lineTo(rayX + 36, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Dynamic mist ribbons drifting gently across canopy
      ctx.save();
      for (let m = 0; m < 2; m++) {
        const mistY = h * (0.44 + m * 0.16);
        const mistShift = Math.sin(time * (0.28 + m * 0.14) + m * 2) * 35;
        ctx.fillStyle = isFever ? "rgba(255, 160, 235, 0.06)" : "rgba(160, 255, 220, 0.045)";
        ctx.beginPath();
        ctx.moveTo(0, mistY + 26);
        for (let x = 0; x <= w + 40; x += 48) {
          ctx.lineTo(x, mistY + Math.sin((x + mistShift) * 0.01 + time * 0.7) * 9);
        }
        ctx.lineTo(w, mistY + 26);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      for (let i = 0; i < this.trees.length; i++) {
        const t = this.trees[i];
        const canopySwayX = Math.sin(time * 0.65 + i * 1.1) * 3.5;
        ctx.fillStyle = pal.hillNear;
        ctx.beginPath();
        ctx.arc(t.x + canopySwayX, 18, t.canopyR + Math.sin(time * 0.9 + i) * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      this.renderPredatorEyes(ctx, time);
      if (isPlaying && this.level.activeWatchers) {
        this.renderWatcherZones(ctx, time);
      }
      this.renderVineToFlywheelConduits(ctx, time);
      this.renderFlywheels(ctx, time, isPlaying);
      this.renderVines(ctx, time, isPlaying);
      this.renderCentralWalkway(ctx, time, pal);
      if (isPlaying && this.camoZones.length > 0) {
        this.renderCamoZones(ctx, time);
      }
      this.renderPlatforms(ctx, time);
      this.renderObstacles(ctx);
      this.renderSentries(ctx, time);
      this.renderFloorAndFireflies(ctx, time, activeZoneHex);
      if (isPlaying) {
        this.renderDetectionWarningOverlay(ctx, time);
      }
    }

    renderPredatorEyes(ctx, time) {
      const tx = this.trackX || this.width * 0.5;
      const ty = this.trackY || this.height * 0.5;
      const nowT = time || 0;

      for (let i = 0; i < this.predators.length; i++) {
        const pr = this.predators[i];
        if (pr.visibility <= 0.08) continue;

        ctx.save();
        ctx.translate(pr.x, pr.y);
        // Camouflage leaf bush framing predator eyes
        ctx.fillStyle = "rgba(2, 16, 11, 0.72)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 36, 19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(18, 62, 42, 0.55)";
        ctx.beginPath();
        ctx.ellipse(-22, -6, 12, 6, -0.45, 0, Math.PI * 2);
        ctx.ellipse(22, -6, 12, 6, 0.45, 0, Math.PI * 2);
        ctx.fill();

        const eyeColor = pr.watcher
          ? (pr.watchState === "observing" ? "#ff4d5a" : (pr.watchState === "warning" ? "#ffd93d" : pr.color))
          : pr.color;

        if (pr.watcher && pr.watchState !== "dormant") {
          const ringPulse = (nowT * (pr.watchState === "observing" ? 1.8 : 1.0)) % 1;
          ctx.strokeStyle = eyeColor;
          ctx.globalAlpha = (1 - ringPulse) * 0.55;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 0, 32 + ringPulse * 24, 18 + ringPulse * 14, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.globalAlpha = pr.visibility;
        let dx = pr.calm ? 0 : clamp((tx - pr.x) / 300, -1, 1) * 3.5;
        let dy = pr.calm ? 0 : clamp((ty - pr.y) / 300, -1, 1) * 2;
        if (pr.watcher && pr.watchState !== "dormant") {
          const sec = this.getSectionBounds(pr.section);
          const targetCenter = (sec.x0 + sec.x1) * 0.5;
          dx = clamp((targetCenter - pr.x) / 280, -1, 1) * 4;
          dy = 2.5;
        }
        const pupilW = pr.watcher && pr.watchState === "observing"
          ? 2.8 + Math.sin(nowT * 14) * 0.5
          : (pr.watcher && pr.watchState === "warning" ? 2.4 : 1.9);
        const eyeOffsets = [-12, 12];

        for (let e = 0; e < 2; e++) {
          const ex = eyeOffsets[e];
          if (pr.blink < 0) {
            ctx.strokeStyle = eyeColor;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(ex - 7, 0);
            ctx.lineTo(ex + 7, 0);
            ctx.stroke();
          } else {
            // Lightweight outer halo around predator sclera (avoids software shadowBlur cost)
            ctx.strokeStyle = eyeColor;
            ctx.globalAlpha = pr.visibility * 0.36;
            ctx.lineWidth = pr.watcher && pr.watchState !== "dormant" ? 5 : 3;
            ctx.beginPath();
            ctx.ellipse(ex, 0, 9.5, 6.2, e === 0 ? 0.16 : -0.16, 0, Math.PI * 2);
            ctx.stroke();

            ctx.globalAlpha = pr.visibility;
            ctx.fillStyle = eyeColor;
            ctx.beginPath();
            ctx.ellipse(ex, 0, 8.2, 5.2, e === 0 ? 0.16 : -0.16, 0, Math.PI * 2);
            ctx.fill();

            ctx.lineWidth = 1.8;
            ctx.strokeStyle = CONFIG.INK;
            ctx.stroke();

            ctx.fillStyle = CONFIG.INK;
            ctx.beginPath();
            ctx.ellipse(ex + dx, dy, pupilW, 4.3, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
            ctx.beginPath();
            ctx.arc(ex + dx - 1, dy - 1.5, 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (pr.watcher && (pr.watchState === "warning" || pr.watchState === "observing")) {
          ctx.fillStyle = eyeColor;
          ctx.font = "900 12px 'Trebuchet MS', sans-serif";
          ctx.textAlign = "center";
          ctx.strokeStyle = CONFIG.INK;
          ctx.lineWidth = 3;
          const tag = pr.watchState === "warning" ? "⚠ AIMING!" : "👁 WATCHING!";
          ctx.strokeText(tag, 0, -20);
          ctx.fillText(tag, 0, -20);
        }
        ctx.restore();
      }
    }

    renderWatcherZones(ctx, time) {
      const yTop = this.walkwayY - 120;
      const yBot = this.walkwayY + 26;

      for (let i = 0; i < this.predators.length; i++) {
        const pr = this.predators[i];
        if (!pr.watcher || pr.watchState === "dormant") continue;

        const sec = this.getSectionBounds(pr.section);
        const isWarn = pr.watchState === "warning";
        const pulse = 0.5 + 0.5 * Math.sin(time * (isWarn ? 10 : 16));

        ctx.save();
        // Translucent sight cone from Watcher eyes down to observed section
        const coneGrad = ctx.createLinearGradient(pr.x, pr.y, (sec.x0 + sec.x1) * 0.5, yBot);
        if (isWarn) {
          coneGrad.addColorStop(0, "rgba(255, 217, 61, 0.24)");
          coneGrad.addColorStop(1, "rgba(255, 217, 61, 0.08)");
        } else {
          coneGrad.addColorStop(0, "rgba(255, 77, 90, 0.34)");
          coneGrad.addColorStop(1, "rgba(255, 77, 90, 0.14)");
        }
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(pr.x, pr.y + 8);
        ctx.lineTo(sec.x1, yBot);
        ctx.lineTo(sec.x0, yBot);
        ctx.closePath();
        ctx.fill();

        // Section warning / danger frame along the walkway
        ctx.strokeStyle = isWarn ? "#ffd93d" : "#ff4d5a";
        ctx.lineWidth = isWarn ? 2.5 : 3.5;
        ctx.globalAlpha = 0.55 + pulse * 0.45;
        if (isWarn) ctx.setLineDash([8, 6]);
        drawRoundRect(ctx, sec.x0, yTop, sec.x1 - sec.x0, yBot - yTop, 10);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.globalAlpha = 1;
        ctx.font = "900 11px 'Trebuchet MS', sans-serif";
        ctx.textAlign = "center";
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 3;
        const msg = isWarn ? "⚠ MOVE OUT: WATCHER AIMING" : "👁 DANGER: PREDATOR SCANNING!";
        ctx.strokeText(msg, (sec.x0 + sec.x1) * 0.5, yTop - 10);
        ctx.fillStyle = isWarn ? "#ffe58f" : "#ff808b";
        ctx.fillText(msg, (sec.x0 + sec.x1) * 0.5, yTop - 10);
        ctx.restore();
      }
    }

    renderVineToFlywheelConduits(ctx, time) {
      // Interconnected cross-vine pathway bridges (Level 3+)
      for (let i = 0; i < this.vineBridges.length; i++) {
        const br = this.vineBridges[i];
        const va = this.vines[br.a];
        const vb = this.vines[br.b];
        if (!va || !vb) continue;

        ctx.save();
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(va.endX, va.endY * 0.62);
        ctx.quadraticCurveTo((va.endX + vb.endX) * 0.5, Math.min(va.endY, vb.endY) * 0.62 + 18, vb.endX, vb.endY * 0.62);
        ctx.stroke();

        ctx.strokeStyle = rgbStr(va.rgb);
        ctx.lineWidth = 2.6;
        ctx.globalAlpha = 0.75;
        ctx.stroke();
        ctx.restore();
      }

      for (let i = 0; i < this.vines.length; i++) {
        const v = this.vines[i];
        if (v.linkedFlywheel < 0) continue;
        const fw = this.flywheels[v.linkedFlywheel];
        if (!fw) continue;

        const color = rgbStr(v.rgb);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = fw.matched ? 4 : 2.8;
        ctx.globalAlpha = fw.matched ? 0.82 : 0.55;
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = -time * (fw.matched ? 54 : 18);
        ctx.beginPath();
        ctx.moveTo(v.endX, v.endY);
        ctx.quadraticCurveTo((v.endX + fw.x) * 0.5, Math.max(v.endY, fw.y) + 28, fw.x, fw.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    renderFlywheels(ctx, time, isPlaying) {
      const isSurging = this.flywheelSurgeTimer > 0;
      const coolingFrac = this.flywheelCooldown / CONFIG.FLYWHEEL_COOLDOWN;

      for (let i = 0; i < this.flywheels.length; i++) {
        const fw = this.flywheels[i];
        const isHovered = this.hoveredFlywheelIndex === i;
        const jitterX = !fw.matched ? Math.sin(time * 32 + i) * 1.4 : 0;
        const connSpec = getPigmentById(fw.connectedPigment);

        ctx.save();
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

        // Drive belt linking adjacent flywheels
        if (i + 1 < this.flywheels.length) {
          const next = this.flywheels[i + 1];
          const dist = Math.hypot(next.x - fw.x, next.y - fw.y);
          if (dist < this.width * 0.4) {
            const bothMatched = fw.matched && next.matched;
            ctx.strokeStyle = isSurging ? "#ffd93d" : (bothMatched ? "#85ffba" : "#2b1e16");
            ctx.lineWidth = isSurging ? 5.5 : 4;
            ctx.setLineDash([8, 6]);
            ctx.lineDashOffset = -time * (isSurging ? 95 : (bothMatched ? 48 : 16));
            ctx.beginPath();
            ctx.moveTo(fw.x, fw.y - fw.r * 0.65);
            ctx.lineTo(next.x, next.y - next.r * 0.65);
            ctx.moveTo(fw.x, fw.y + fw.r * 0.65);
            ctx.lineTo(next.x, next.y + next.r * 0.65);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.lineDashOffset = 0;
          }
        }

        // Glowing Flywheel Halo (lightweight additive-style layered rings — no heavy blur per frame)
        const isRedline = fw.rpm >= fw.redlineRpm;
        const isWarn = !isRedline && fw.rpm >= fw.warnRpm;
        if (fw.matched || isRedline || isWarn || fw.overdriveTimer > 0) {
          const haloColor = isRedline ? "#ff4d5a" : (isWarn ? "#ffd93d" : (fw.overdriveTimer > 0 ? "#ffe066" : fw.targetSpec.hex));
          const pulse = 0.5 + 0.5 * Math.sin(time * (isRedline ? 14 : 5) + i);
          ctx.save();
          ctx.strokeStyle = haloColor;
          ctx.globalAlpha = (isRedline ? 0.35 : 0.22) + pulse * 0.2;
          ctx.lineWidth = isRedline ? 10 : 7;
          ctx.beginPath();
          ctx.arc(fw.x + jitterX, fw.y, fw.r + 17 + pulse * 4, 0, Math.PI * 2);
          ctx.stroke();

          ctx.globalAlpha = 0.14 + pulse * 0.14;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(fw.x + jitterX, fw.y, fw.r + 25 + pulse * 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Target Operating Range Arc around Flywheel
        const arcR = fw.r + 13;
        ctx.beginPath();
        ctx.arc(fw.x + jitterX, fw.y, arcR, Math.PI * 0.72, Math.PI * 2.28);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(fw.x + jitterX, fw.y, arcR, Math.PI * 0.72, Math.PI * (fw.matched ? 2.28 : 1.35));
        ctx.strokeStyle = fw.targetSpec.hex;
        ctx.lineWidth = fw.inOperatingRange ? 6.5 : 4.5;
        ctx.stroke();

        // Hover / Mismatch / Surge Ring
        if (isHovered || fw.overdriveTimer > 0 || fw.mismatchTimer > 0) {
          ctx.beginPath();
          ctx.arc(fw.x + jitterX, fw.y, fw.r + 19, 0, Math.PI * 2);
          ctx.strokeStyle = fw.mismatchTimer > 0 ? "#ff4d5a" : (fw.overdriveTimer > 0 ? "#ffd93d" : "#85ffba");
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        if (this.flywheelCooldown > 0) {
          ctx.beginPath();
          ctx.arc(fw.x + jitterX, fw.y, fw.r + 7, -Math.PI / 2, -Math.PI / 2 + (1 - coolingFrac) * Math.PI * 2);
          ctx.strokeStyle = "#ffd93d";
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }

        ctx.translate(fw.x + jitterX, fw.y);
        ctx.rotate(fw.angle);

        ctx.fillStyle = fw.overdriveTimer > 0 ? "#ffe066" : (fw.matched ? "#d99d3b" : "#8c5c26");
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

        ctx.beginPath();
        ctx.arc(0, 0, fw.r, 0, Math.PI * 2);
        ctx.fillStyle = fw.matched ? "#c98b32" : "#784f22";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = CONFIG.INK;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, fw.r * 0.74, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(4, 24, 18, 0.86)";
        ctx.fill();
        ctx.stroke();

        // Motion-blur spin arcs when flywheel spins fast (> 6,200 RPM)
        if (fw.rpm > 6200) {
          ctx.strokeStyle = fw.rpm >= fw.redlineRpm ? "rgba(255, 77, 90, 0.48)" : "rgba(255, 224, 102, 0.36)";
          ctx.lineWidth = 3;
          for (let b = 0; b < 3; b++) {
            const ba = b * (Math.PI * 2 / 3);
            ctx.beginPath();
            ctx.arc(0, 0, fw.r * 0.56, ba, ba + 0.55);
            ctx.stroke();
          }
        }

        ctx.strokeStyle = fw.matched ? fw.targetSpec.soft : "#b58042";
        ctx.lineWidth = 6.5;
        for (let s = 0; s < 5; s++) {
          const ang = (s / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * fw.r * 0.74, Math.sin(ang) * fw.r * 0.74);
          ctx.stroke();
        }

        // Center Hub shows Current Connected Vine Pigment
        ctx.beginPath();
        ctx.arc(0, 0, fw.r * 0.27, 0, Math.PI * 2);
        ctx.fillStyle = connSpec.hex;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = CONFIG.INK;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, fw.r * 0.11, 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.fill();

        ctx.restore();

        // Clear Animated Flywheel Tachometer Meter, Safe Range & Redline Indicators
        if (isPlaying) {
          this.renderFlywheelTachometer(ctx, fw, connSpec, time, isHovered);
        }
      }
    }

    renderFlywheelTachometer(ctx, fw, connSpec, time, isHovered) {
      const meterX = fw.x;
      const meterY = fw.y + fw.r + 34;
      const mr = 24;
      const maxRpm = fw.criticalRpm;
      const startA = Math.PI * 0.78;
      const sweepA = Math.PI * 1.44;
      const rpmToA = (val) => startA + clamp(val / maxRpm, 0, 1) * sweepA;

      const isRedline = fw.rpm >= fw.redlineRpm;
      const isCaution = !isRedline && fw.rpm >= fw.warnRpm;
      const isSafe = fw.rpm >= fw.safeMinRpm && fw.rpm <= fw.safeMaxRpm;

      ctx.save();

      // Flashing Redline Warning Beacon above Flywheel Hub
      if (isRedline || isCaution) {
        const strobe = 0.5 + 0.5 * Math.sin(time * (isRedline ? 16 : 8));
        ctx.save();
        ctx.translate(fw.x, fw.y - fw.r - 16);
        ctx.globalAlpha = 0.55 + strobe * 0.45;
        ctx.fillStyle = isRedline ? "#ff4d5a" : "#ffd93d";
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(11, 8);
        ctx.lineTo(-11, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = CONFIG.INK;
        ctx.font = "900 10px 'Trebuchet MS', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("!", 0, 2);
        ctx.restore();
      }

      // Mini Tachometer Dial Pod
      drawRoundRect(ctx, meterX - 60, meterY - 26, 120, 62, 12);
      ctx.fillStyle = isRedline ? "rgba(62, 10, 18, 0.92)" : "rgba(4, 20, 15, 0.90)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isRedline ? "#ff4d5a" : (isCaution ? "#ffd93d" : (fw.matched ? fw.targetSpec.hex : "#ff4d5a"));
      ctx.stroke();

      // Dial Gauge on Left Side of Pod
      const dialX = meterX - 30;
      const dialY = meterY + 2;

      ctx.beginPath();
      ctx.arc(dialX, dialY, mr - 2, startA, startA + sweepA);
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.stroke();

      // Safe Operating Range Arc (Green)
      ctx.beginPath();
      ctx.arc(dialX, dialY, mr - 2, rpmToA(fw.safeMinRpm), rpmToA(fw.safeMaxRpm));
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#22f07d";
      ctx.stroke();

      // Caution Zone Arc (Amber)
      ctx.beginPath();
      ctx.arc(dialX, dialY, mr - 2, rpmToA(fw.warnRpm), rpmToA(fw.redlineRpm));
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#ffd93d";
      ctx.stroke();

      // Redline Threshold Arc (Crimson)
      ctx.beginPath();
      ctx.arc(dialX, dialY, mr - 2, rpmToA(fw.redlineRpm), rpmToA(maxRpm));
      ctx.lineWidth = 5.5;
      ctx.strokeStyle = "#ff4d5a";
      ctx.stroke();

      // Animated Tachometer Needle
      const nAng = rpmToA(fw.needleRpm);
      ctx.save();
      ctx.translate(dialX, dialY);
      ctx.rotate(nAng);
      ctx.beginPath();
      ctx.moveTo(-4, -1.8);
      ctx.lineTo(mr - 4, 0);
      ctx.lineTo(-4, 1.8);
      ctx.closePath();
      ctx.fillStyle = isRedline ? "#ff6b78" : "#fff";
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(dialX, dialY, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = fw.targetSpec.hex;
      ctx.fill();

      // Live RPM & Combination Status on Right Side of Pod
      const textX = meterX + 24;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 11px 'Trebuchet MS', sans-serif";
      ctx.fillStyle = isRedline ? "#ff808b" : (isCaution ? "#ffe58f" : "#f3fff9");
      ctx.fillText(Math.round(fw.rpm) + " RPM", textX, meterY - 12);

      ctx.font = "900 10px 'Trebuchet MS', sans-serif";
      ctx.fillStyle = fw.matched ? fw.targetSpec.soft : "#ff9ba3";
      const comboLabel = fw.matched ? "✓ " + fw.targetSpec.name : "✕ " + connSpec.name + "≠" + fw.targetSpec.name;
      ctx.fillText(comboLabel, textX, meterY + 2);

      ctx.font = "800 9px 'Trebuchet MS', sans-serif";
      const safeMinK = (fw.safeMinRpm / 1000).toFixed(1).replace(".0", "");
      const safeMaxK = (fw.safeMaxRpm / 1000).toFixed(1).replace(".0", "");
      let statusLabel = isSafe
        ? "SAFE " + safeMinK + "-" + safeMaxK + "k"
        : (isRedline ? "⚠ REDLINE!" : (isCaution ? "HIGH RPM!" : "TARGET " + safeMinK + "-" + safeMaxK + "k"));
      if (isHovered && fw.matched && fw.inOperatingRange) {
        statusLabel = "CLICK/[E] BRAKE";
      }
      ctx.fillStyle = isRedline ? "#ff4d5a" : (isCaution ? "#ffd93d" : "#85ffba");
      ctx.fillText(statusLabel, textX, meterY + 17);

      ctx.restore();
    }

    renderVines(ctx, time, isPlaying) {
      for (let i = 0; i < this.vines.length; i++) {
        const v = this.vines[i];
        const stemColor = rgbStr(v.rgb);
        const leafColor = rgbStr(v.lightRgb);
        const flowerColor = rgbStr(v.flowerRgb);
        const isHovered = this.hoveredVineIndex === i;

        ctx.save();

        const cpX = lerp(v.x, v.endX, 0.42) + Math.sin(time * 2.1 + v.phase) * 5;
        const cpY = v.length * 0.5;

        if (isHovered || v.shiftPulse > 0.05) {
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 11 + v.shiftPulse * 5;
          ctx.globalAlpha = isHovered ? 0.55 : v.shiftPulse * 0.65;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(v.x, -4);
          ctx.quadraticCurveTo(cpX, cpY, v.endX, v.endY);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = v.linkedFlywheel >= 0 ? 8.5 : 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(v.x, -4);
        ctx.quadraticCurveTo(cpX, cpY, v.endX, v.endY);
        ctx.stroke();

        ctx.strokeStyle = stemColor;
        ctx.lineWidth = v.linkedFlywheel >= 0 ? 4.8 : 3.8;
        ctx.stroke();

        // Traveling pigment pulse orb along the vine when shifted
        if (v.shiftPulse > 0.05) {
          const tOrb = clamp(1 - v.shiftPulse, 0, 1);
          const invT = 1 - tOrb;
          const orbX = invT * invT * v.x + 2 * invT * tOrb * cpX + tOrb * tOrb * v.endX;
          const orbY = invT * invT * -4 + 2 * invT * tOrb * cpY + tOrb * tOrb * v.endY;
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(orbX, orbY, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }

        for (let l = 1; l <= v.leaves; l++) {
          const frac = l / (v.leaves + 1);
          const invF = 1 - frac;
          const lx = invF * invF * v.x + 2 * invF * frac * cpX + frac * frac * v.endX;
          const ly = invF * invF * -4 + 2 * invF * frac * cpY + frac * frac * v.endY;
          const dir = l % 2 === 0 ? 1 : -1;
          const leafFlutter = Math.sin(time * 3.1 + l + v.phase) * 0.14;

          ctx.fillStyle = leafColor;
          ctx.strokeStyle = CONFIG.INK;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(lx + dir * 9, ly, 10, 4.8, dir * 0.52 + leafFlutter, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Chromatic Blossom Bulb at Vine Tip
        const bulbR = v.linkedFlywheel >= 0 ? 9 : 6.5;
        ctx.fillStyle = stemColor;
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(v.endX, v.endY, bulbR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = flowerColor;
        ctx.beginPath();
        ctx.arc(v.endX - 1.8, v.endY - 1.8, bulbR * 0.4, 0, Math.PI * 2);
        ctx.fill();

        if (isPlaying && isHovered) {
          ctx.font = "900 11px 'Trebuchet MS', sans-serif";
          ctx.textAlign = "center";
          ctx.strokeStyle = CONFIG.INK;
          ctx.lineWidth = 3;
          ctx.strokeText("CLICK / [Q] SHIFT VINE", v.endX, v.endY + 20);
          ctx.fillStyle = "#fff";
          ctx.fillText("CLICK / [Q] SHIFT VINE", v.endX, v.endY + 20);
        }

        ctx.restore();
      }
    }

    renderCamoZones(ctx, time) {
      for (let i = 0; i < this.camoZones.length; i++) {
        const cz = this.camoZones[i];
        const fading = cz.timer < 1.5;
        const alpha = fading ? (0.35 + 0.45 * Math.sin(time * 16)) : 0.85;
        const zx = cz.x - cz.halfW;
        const zy = cz.y - 76;
        const zw = cz.halfW * 2;
        const zh = 78;

        ctx.save();
        ctx.globalAlpha = alpha;
        const grad = ctx.createLinearGradient(0, zy, 0, cz.y);
        grad.addColorStop(0, "rgba(34, 240, 125, 0.04)");
        grad.addColorStop(1, "rgba(24, 228, 255, 0.32)");
        ctx.fillStyle = grad;
        drawRoundRect(ctx, zx, zy, zw, zh, 14);
        ctx.fill();

        ctx.strokeStyle = fading ? "#ffd93d" : "#22f07d";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = "900 10px 'Trebuchet MS', sans-serif";
        ctx.textAlign = "center";
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 3;
        const lbl = "CAMO ZONE " + cz.timer.toFixed(1) + "s";
        ctx.strokeText(lbl, cz.x, zy - 8);
        ctx.fillStyle = fading ? "#ffe58f" : "#85ffba";
        ctx.fillText(lbl, cz.x, zy - 8);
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
      if (this.level.showWalkway === false) {
        // Starter Level 1: Simple mossy forest branch instead of the full Central Jungle Walkway
        drawRoundRect(ctx, left + 20, y, totalW * 0.62, 20, 10);
        ctx.fillStyle = "#523720";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = CONFIG.INK;
        ctx.stroke();

        ctx.fillStyle = "#22d472";
        ctx.fillRect(left + 32, y + 2, totalW * 0.56, 5);
        ctx.restore();
        return;
      }

      const postCount = 5;
      for (let i = 0; i < postCount; i++) {
        const px = left + (i / (postCount - 1)) * totalW;
        ctx.fillStyle = "#3a2515";
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 2.5;
        drawRoundRect(ctx, px - 8, y + 10, 16, this.height - y, 4);
        ctx.fill();
        ctx.stroke();

        drawRoundRect(ctx, px - 6, y - 34, 12, 38, 4);
        ctx.fillStyle = "#5c3b22";
        ctx.fill();
        ctx.stroke();

        const bulbColor = PIGMENTS[i % PIGMENTS.length].hex;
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

      drawRoundRect(ctx, left - 8, y, totalW + 16, deckH, 8);
      ctx.fillStyle = pal.walkwayWood;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = CONFIG.INK;
      ctx.stroke();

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
        const squash = pl.bounce * 5;
        ctx.save();
        ctx.translate(0, squash);

        if (pl.kind === "mushroom_pad") {
          ctx.fillStyle = "#d9c2a3";
          ctx.strokeStyle = CONFIG.INK;
          ctx.lineWidth = 2.5;
          drawRoundRect(ctx, pl.x + pl.w * 0.38, pl.y + 12, pl.w * 0.24, 30, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ff4d94";
          ctx.beginPath();
          ctx.ellipse(pl.x + pl.w * 0.5, pl.y + 8, pl.w * 0.52, 16 - squash * 0.5, 0, Math.PI, Math.PI * 2);
          ctx.lineTo(pl.x + pl.w, pl.y + 13);
          ctx.lineTo(pl.x, pl.y + 13);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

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
          drawRoundRect(ctx, pl.x, pl.y, pl.w, pl.h, 9);
          ctx.fillStyle = "#3f5954";
          ctx.fill();
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = CONFIG.INK;
          ctx.stroke();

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

        if (ob.bumpFlash > 0) {
          ctx.strokeStyle = "#ffd93d";
          ctx.globalAlpha = ob.bumpFlash * 0.7;
          ctx.lineWidth = 6;
          drawRoundRect(ctx, ob.x - 3, ob.y - 3, ob.w + 6, ob.h + 6, 8);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        if (ob.kind === "gear_post") {
          drawRoundRect(ctx, ob.x, ob.y, ob.w, ob.h, 6);
          ctx.fillStyle = "#916125";
          ctx.fill();
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = CONFIG.INK;
          ctx.stroke();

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
          const cx = ob.x + ob.w * 0.5;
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
          drawRoundRect(ctx, ob.x, ob.y, ob.w, ob.h, 7);
          ctx.fillStyle = "#4d5e58";
          ctx.fill();
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = CONFIG.INK;
          ctx.stroke();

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
        const walkDir = Math.cos(s.phase) >= 0 ? 1 : -1;
        const stride = Math.sin(s.phase * 4.5);
        const hop = Math.abs(stride) * (s.alert > 0.75 ? 5.5 : 2.5);

        // Predictable patrol track boundary indicator
        ctx.save();
        ctx.strokeStyle = "rgba(255, 217, 61, 0.28)";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(s.baseX - s.span, sy + 2);
        ctx.lineTo(s.baseX + s.span, sy + 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(2, 14, 10, 0.42)";
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 16, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.translate(sx, sy - hop);

        // Articulated Sentry Walking Legs
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        const footL = stride * 7;
        const footR = -stride * 7;
        ctx.beginPath();
        ctx.moveTo(-6, -4);
        ctx.lineTo(-7 + footL, 4);
        ctx.moveTo(6, -4);
        ctx.lineTo(7 + footR, 4);
        ctx.stroke();
        ctx.strokeStyle = "#d99f44";
        ctx.lineWidth = 2.6;
        ctx.stroke();

        ctx.scale(walkDir, 1);
        ctx.rotate(walkDir * 0.04 * Math.abs(stride));

        if (s.pulseTimer > 0) {
          ctx.strokeStyle = "#ff4d5a";
          ctx.lineWidth = 3;
          ctx.globalAlpha = clamp(s.pulseTimer / 1.6, 0, 1);
          ctx.beginPath();
          ctx.arc(0, -18, s.ringRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        const auraColor = s.alert > 0.75 ? "#ff4d5a" : (s.alert > 0.38 ? "#ffd93d" : "#22f07d");
        ctx.strokeStyle = auraColor;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.28 + s.alert * 0.45;
        ctx.beginPath();
        ctx.arc(0, -18, 26 + Math.sin(time * 6) * 3, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 2.6;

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

        ctx.fillStyle = s.alert > 0.75 ? "#ff5c7c" : "#56b898";
        ctx.beginPath();
        ctx.ellipse(0, -16, 17, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#d9ffe8";
        ctx.beginPath();
        ctx.ellipse(0, -12, 10, 8, 0, 0, Math.PI * 2);
        ctx.fill();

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

      for (let i = 0; i < this.flowers.length; i++) {
        const fl = this.flowers[i];
        const bob = Math.sin(time * 1.8 + fl.phase) * 2.5;
        ctx.save();
        ctx.translate(fl.x, fl.y + bob);
        ctx.strokeStyle = CONFIG.INK;
        ctx.lineWidth = 1.6;
        for (let p = 0; p < fl.petals; p++) {
          const ang = (p / fl.petals) * Math.PI * 2 + time * 0.15;
          ctx.fillStyle = fl.palette.hex;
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

      for (let i = 0; i < this.fireflies.length; i++) {
        const f = this.fireflies[i];
        const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(f.phase));
        ctx.fillStyle = f.color;
        ctx.globalAlpha = pulse * 0.85;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Drifting Jungle Leaf Particles (fixed-cap lightweight canvas leaves)
      for (let i = 0; i < this.leafParticles.length; i++) {
        const lf = this.leafParticles[i];
        ctx.save();
        ctx.translate(lf.x, lf.y);
        ctx.rotate(lf.rot);
        ctx.globalAlpha = lf.alpha;
        ctx.fillStyle = lf.color;
        ctx.beginPath();
        ctx.moveTo(-lf.size, 0);
        ctx.quadraticCurveTo(0, -lf.size * 0.65, lf.size, 0);
        ctx.quadraticCurveTo(0, lf.size * 0.65, -lf.size, 0);
        ctx.fill();
        ctx.restore();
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

    renderDetectionWarningOverlay(ctx, time) {
      const w = this.width;
      const h = this.height;
      const ws = this.getWatcherStatusSummary();
      const fwWarn = this.getFlywheelWarningState();
      let peakSentry = 0;
      for (let i = 0; i < this.sentries.length; i++) {
        if (this.sentries[i].alert > peakSentry) peakSentry = this.sentries[i].alert;
      }

      const exposureDanger = (!this.inCamoZone && (this.watcherExposure > 0.06 || ws.observing))
        ? clamp(Math.max(this.watcherExposure, ws.observing ? 0.35 : 0), 0, 1)
        : 0;
      const redlineDanger = fwWarn.state === "critical" ? 0.65 : 0;
      const sentryDanger = peakSentry >= 0.65 ? (peakSentry - 0.65) * 1.4 : 0;
      const maxDanger = clamp(Math.max(exposureDanger, redlineDanger, sentryDanger), 0, 1);

      if (maxDanger > 0.05) {
        const pulse = 0.55 + 0.45 * Math.sin(time * 12);
        ctx.save();
        ctx.strokeStyle = "rgba(255, 77, 90, " + (0.28 + maxDanger * 0.42 * pulse).toFixed(2) + ")";
        ctx.lineWidth = 10 + maxDanger * 12;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.restore();
      } else if (ws.warning || fwWarn.state === "caution") {
        const pulse = 0.5 + 0.5 * Math.sin(time * 7);
        ctx.save();
        ctx.strokeStyle = "rgba(255, 217, 61, " + (0.14 + pulse * 0.16).toFixed(2) + ")";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, w - 6, h - 6);
        ctx.restore();
      }
    }
  }

  /* ========================================================================
     4. Five-Pigment Interactive Tachometer Gauge
     ======================================================================== */

  class Tachometer {
    constructor() {
      this.rpm = CONFIG.IDLE_RPM;
      this.needleRpm = CONFIG.IDLE_RPM;
      this.needleVel = 0;
      this.heat = 0;
      this.overheated = false;
      this.overheatTimer = 0;
      this.isDragging = false;
      this.isHovered = false;
      this.cx = 135;
      this.cy = 580;
      this.radius = 90;
      this.arcRgb = hexToRgb(PIGMENTS[0].hex);
      this.allowedPigments = PIGMENTS.map((p) => p.id);
      this.maxAllowedRpm = CONFIG.MAX_RPM;
      this.bezelGrad = null;
      this.bezelGradR = 0;
    }

    setAllowedPigments(list) {
      this.allowedPigments = (list && list.length > 0) ? list.slice() : PIGMENTS.map((p) => p.id);
      let maxR = 4000;
      if (this.allowedPigments.length >= PIGMENTS.length) {
        maxR = CONFIG.MAX_RPM;
      } else {
        maxR = 0;
        for (let i = 0; i < this.allowedPigments.length; i++) {
          const spec = getPigmentById(this.allowedPigments[i]);
          if (spec.maxRpm > maxR) maxR = spec.maxRpm;
        }
      }
      this.maxAllowedRpm = maxR;
      this.rpm = clamp(this.rpm, 600, this.maxAllowedRpm);
    }

    reset() {
      this.rpm = CONFIG.IDLE_RPM;
      this.needleRpm = CONFIG.IDLE_RPM;
      this.needleVel = 0;
      this.heat = 0;
      this.overheated = false;
      this.overheatTimer = 0;
      this.isDragging = false;
    }

    setLayout(w, h) {
      const compact = w < 680 || h < 500;
      this.radius = compact ? clamp(Math.min(w, h) * 0.145, 54, 72) : clamp(Math.min(w, h) * 0.125, 74, 100);
      this.cx = this.radius + (compact ? 20 : 32);
      this.cy = h - this.radius - (compact ? 18 : 24);
    }

    containsPoint(px, py) {
      return Math.hypot(px - this.cx, py - this.cy) <= this.radius + 16;
    }

    setRpmFromPointer(px, py) {
      if (this.overheated) return false;
      const startAngle = Math.PI * 0.75;
      const sweep = Math.PI * 1.5;
      const ang = Math.atan2(py - this.cy, px - this.cx);
      let rel = ang - startAngle;
      while (rel < 0) rel += Math.PI * 2;
      while (rel >= Math.PI * 2) rel -= Math.PI * 2;

      if (rel > sweep) {
        rel = rel < sweep + (Math.PI * 2 - sweep) * 0.5 ? sweep : 0;
      }

      const ratio = clamp(rel / sweep, 0.06, 0.96);
      this.rpm = clamp(ratio * CONFIG.MAX_RPM, 600, this.maxAllowedRpm);
      return true;
    }

    setZonePreset(zoneId) {
      if (this.overheated) return { ok: false, reason: "overheat" };
      if (!this.allowedPigments.includes(zoneId)) {
        return { ok: false, reason: "locked" };
      }
      const found = PIGMENTS.find((z) => z.id === zoneId);
      if (!found) return { ok: false, reason: "invalid" };
      this.rpm = found.presetRpm;
      return { ok: true };
    }

    update(dt, isRevving) {
      if (this.overheated) {
        this.overheatTimer -= dt;
        this.rpm = Math.max(CONFIG.IDLE_RPM, this.rpm - 5800 * 1.3 * dt);
        this.heat = clamp(this.overheatTimer / CONFIG.OVERHEAT_DURATION, 0, 1);
        if (this.overheatTimer <= 0) {
          this.overheated = false;
          this.heat = 0;
        }
      } else {
        if (isRevving) {
          this.rpm = Math.min(this.maxAllowedRpm, this.rpm + CONFIG.REV_RATE * dt);
        } else if (!this.isDragging) {
          if (this.rpm > CONFIG.IDLE_RPM) {
            this.rpm = Math.max(CONFIG.IDLE_RPM, this.rpm - CONFIG.COAST_RATE * 0.25 * dt);
          } else if (this.rpm < CONFIG.IDLE_RPM) {
            this.rpm = Math.min(CONFIG.IDLE_RPM, this.rpm + CONFIG.COAST_RATE * 0.8 * dt);
          }
        }

        if (this.rpm >= CONFIG.REDLINE_RPM) {
          this.heat = Math.min(1, this.heat + CONFIG.HEAT_GAIN_RATE * dt);
          if (this.heat >= 1) {
            this.overheated = true;
            this.isDragging = false;
            this.overheatTimer = CONFIG.OVERHEAT_DURATION;
            return { triggeredOverheat: true };
          }
        } else {
          this.heat = Math.max(0, this.heat - CONFIG.HEAT_COOL_RATE * dt);
        }
      }

      const stiffness = 190;
      const damping = 18;
      const force = (this.rpm - this.needleRpm) * stiffness;
      this.needleVel += (force - this.needleVel * damping) * dt;
      this.needleRpm = clamp(this.needleRpm + this.needleVel * dt, 0, CONFIG.MAX_RPM);

      const zone = this.getActiveZone();
      blendRgb(this.arcRgb, zone.hex, clamp(dt * 10, 0, 1));

      return { triggeredOverheat: false };
    }

    nudge(deltaRpm) {
      if (this.overheated) return false;
      this.rpm = clamp(this.rpm + deltaRpm, 600, this.maxAllowedRpm);
      return true;
    }

    getActiveZone() {
      return getZoneForRpm(this.rpm);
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
      const smoothColor = rgbStr(this.arcRgb);
      const jitter = this.needleRpm > CONFIG.REDLINE_RPM && !this.overheated
        ? Math.sin(time * 55) * 2.2
        : 0;

      ctx.save();
      ctx.translate(cx + jitter, cy + jitter * 0.6);

      if (this.isHovered || this.isDragging) {
        ctx.beginPath();
        ctx.arc(0, 0, r + 13, 0, Math.PI * 2);
        ctx.strokeStyle = this.overheated ? "#ff5555" : "#85ffba";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(0, 0, r + 8, 0, Math.PI * 2);
      if (!this.bezelGrad || this.bezelGradR !== r) {
        this.bezelGrad = ctx.createLinearGradient(-r, -r, r, r);
        this.bezelGrad.addColorStop(0, "#1d684c");
        this.bezelGrad.addColorStop(0.5, "#0d3828");
        this.bezelGrad.addColorStop(1, "#2a845f");
        this.bezelGradR = r;
      }
      ctx.fillStyle = this.bezelGrad;
      ctx.fill();

      ctx.lineWidth = 3.2;
      ctx.strokeStyle = isFever ? "#ff3db4" : smoothColor;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(3, 20, 15, 0.94)";
      ctx.fill();

      // Five Pigment Zone Arcs (dimmed when locked in starter stage)
      const arcRadius = r * 0.8;
      for (let i = 0; i < PIGMENTS.length; i++) {
        const seg = PIGMENTS[i];
        const a0 = this.rpmToAngle(seg.minRpm);
        const a1 = this.rpmToAngle(seg.maxRpm);
        const isAllowed = this.allowedPigments.includes(seg.id);
        const isCurrent = seg.id === zone.id && !this.overheated;

        ctx.beginPath();
        ctx.arc(0, 0, arcRadius, a0 + 0.02, a1 - 0.02);
        ctx.lineWidth = isCurrent ? r * 0.17 : r * 0.11;
        ctx.strokeStyle = seg.hex;
        ctx.globalAlpha = !isAllowed ? 0.13 : (isCurrent ? 1 : 0.48);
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

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = this.overheated ? "#ff5555" : (isFever ? "#ff8fd4" : zone.soft);
      ctx.font = "900 " + Math.round(r * 0.145) + "px 'Trebuchet MS', sans-serif";
      const labelText = this.overheated ? "OVERHEAT!" : (isFever ? "PRISM FEVER" : zone.name);
      ctx.fillText(labelText, 0, r * 0.34);

      ctx.fillStyle = "#f3fff9";
      ctx.font = "800 " + Math.round(r * 0.16) + "px 'Trebuchet MS', sans-serif";
      ctx.fillText(Math.round(this.needleRpm) + " RPM", 0, r * 0.56);

      const needleAng = this.rpmToAngle(this.needleRpm);
      ctx.save();
      ctx.rotate(needleAng);
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, -4.2);
      ctx.lineTo(r * 0.76, 0);
      ctx.lineTo(-r * 0.22, 4.2);
      ctx.closePath();
      ctx.fillStyle = this.overheated ? "#ff5555" : "#fff5d6";
      ctx.fill();
      ctx.strokeStyle = smoothColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (this.isHovered || this.isDragging) {
        ctx.beginPath();
        ctx.arc(r * 0.8, 0, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = smoothColor;
        ctx.stroke();
      }
      ctx.restore();

      // Subtle glossy glass specular glint across tachometer face
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, -Math.PI * 0.82, -Math.PI * 0.25);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = "#164e39";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = smoothColor;
      ctx.stroke();

      if (this.heat > 0.01 || this.overheated) {
        const bw = r * 1.25;
        const bh = 7;
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(-bw / 2, r + 13, bw, bh);
        ctx.fillStyle = this.overheated ? "#ff3b3b" : "#ff9d2e";
        ctx.fillRect(-bw / 2, r + 13, bw * this.heat, bh);
      }

      if (this.isHovered && !this.isDragging) {
        ctx.fillStyle = "#85ffba";
        ctx.font = "900 10px 'Trebuchet MS', sans-serif";
        ctx.fillText("DRAG DIAL", 0, -r - 16);
      }

      ctx.restore();
    }
  }

  /* ========================================================================
     5. Cartoon Chameleon Character (2D Physics, Collisions & Elastic Tongue)
     ======================================================================== */

  class Chameleon {
    constructor() {
      this.x = 240;
      this.feetY = 472;
      this.y = 440;
      this.vx = 0;
      this.vy = 0;
      this.onGround = true;
      this.jumpsLeft = 2;
      this.coyoteTimer = 0;
      this.dropThroughTimer = 0;
      this.facing = 1;

      this.minX = 90;
      this.maxX = 1100;
      this.walkPhase = 0;
      this.scale = 1;
      this.squashX = 1;
      this.squashY = 1;

      this.skinRgb = hexToRgb(PIGMENTS[0].hex);
      this.skinColor = PIGMENTS[0].hex;
      this.targetHex = PIGMENTS[0].hex;
      this.aimX = 640;
      this.aimY = 260;
      this.mouthX = 296;
      this.mouthY = 435;
      this.puff = 0;
      this.blinkTimer = 2.5;
      this.shiftWaveTimer = 0;
      this.shiftWaveColor = PIGMENTS[0].hex;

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
      this.minX = Math.max(walkwayLeft + 36, 70);
      this.maxX = Math.min(walkwayRight - 42, w - 70);
      this.x = clamp(this.x || w * 0.24, this.minX, this.maxX);
      if (this.onGround) {
        this.feetY = Math.min(this.feetY, walkwayY);
        if (this.feetY > walkwayY - 6) this.feetY = walkwayY;
      }
      this.y = this.feetY - 32 * this.scale;
      this.updateMouth();
    }

    resetPosition(w, walkwayY) {
      this.x = clamp(w * 0.24, this.minX, this.maxX);
      this.feetY = walkwayY;
      this.vx = 0;
      this.vy = 0;
      this.onGround = true;
      this.jumpsLeft = 2;
      this.coyoteTimer = 0;
      this.dropThroughTimer = 0;
      this.facing = 1;
      this.squashX = 1;
      this.squashY = 1;
      this.puff = 0;
      this.shiftWaveTimer = 0;
      this.skinRgb = hexToRgb(PIGMENTS[0].hex);
      this.skinColor = PIGMENTS[0].hex;
      this.targetHex = PIGMENTS[0].hex;
      this.tongue.active = false;
      this.tongue.progress = 0;
      this.tongue.returning = false;
      this.y = this.feetY - 32 * this.scale;
      this.updateMouth();
    }

    updateMouth() {
      this.y = this.feetY - 32 * this.scale;
      this.mouthX = this.x + this.facing * 54 * this.scale;
      this.mouthY = this.y - 4 * this.scale;
    }

    requestJump() {
      if (this.onGround || this.coyoteTimer > 0 || this.jumpsLeft > 0) {
        this.vy = CONFIG.JUMP_VEL;
        this.onGround = false;
        this.coyoteTimer = 0;
        this.jumpsLeft = Math.max(0, this.jumpsLeft - 1);
        this.squashX = 0.84;
        this.squashY = 1.22;
        return true;
      }
      return false;
    }

    requestDropDown(walkwayY) {
      if (this.onGround && this.feetY < walkwayY - 8) {
        this.dropThroughTimer = 0.24;
        this.onGround = false;
        this.vy = 140;
        return true;
      }
      if (!this.onGround) {
        this.vy = Math.max(this.vy, 380);
      }
      return false;
    }

    shootTongue(tx, ty, colorHex) {
      if (this.tongue.active) return false;
      this.facing = tx >= this.x ? 1 : -1;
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

    updatePhysics(dt, moveDir, environment, callbacks) {
      const prevFeetY = this.feetY;
      const halfW = 24 * this.scale;
      const bodyH = 44 * this.scale;

      if (moveDir !== 0) {
        this.vx = lerp(this.vx, moveDir * CONFIG.MOVE_SPEED, clamp(dt * 16, 0, 1));
        this.facing = moveDir > 0 ? 1 : -1;
        if (this.onGround) {
          this.walkPhase += dt * 14;
        }
      } else {
        this.vx = lerp(this.vx, 0, clamp(dt * 14, 0, 1));
      }

      this.dropThroughTimer = Math.max(0, this.dropThroughTimer - dt);
      if (this.onGround) {
        this.coyoteTimer = 0.1;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
        this.vy += CONFIG.GRAVITY * dt;
      }

      this.x = clamp(this.x + this.vx * dt, this.minX, this.maxX);
      for (let i = 0; i < environment.obstacles.length; i++) {
        const ob = environment.obstacles[i];
        const vertOverlap = this.feetY > ob.y + 6 && (this.feetY - bodyH) < (ob.y + ob.h);
        if (vertOverlap && (this.x + halfW) > ob.x && (this.x - halfW) < (ob.x + ob.w)) {
          const pushLeft = (this.x - ob.x) < (ob.x + ob.w - this.x);
          if (pushLeft) {
            this.x = ob.x - halfW;
          } else {
            this.x = ob.x + ob.w + halfW;
          }
          ob.bumpFlash = 1;
          if (ob.kind === "bramble") {
            this.vx = pushLeft ? -230 : 230;
            callbacks.onBrambleHit(this.x, this.feetY - 20);
          } else {
            this.vx = 0;
          }
        }
      }

      this.feetY += this.vy * dt;
      let landed = false;

      if (this.vy >= 0 && this.dropThroughTimer <= 0) {
        for (let i = 0; i < environment.platforms.length; i++) {
          const pl = environment.platforms[i];
          const horiz = (this.x + halfW * 0.7) > pl.x && (this.x - halfW * 0.7) < (pl.x + pl.w);
          if (horiz && prevFeetY <= pl.y + 8 && this.feetY >= pl.y) {
            if (pl.kind === "mushroom_pad") {
              this.feetY = pl.y;
              this.vy = CONFIG.MUSHROOM_JUMP_VEL;
              this.onGround = false;
              this.jumpsLeft = 1;
              pl.bounce = 1;
              this.squashX = 0.8;
              this.squashY = 1.25;
              callbacks.onMushroomBounce(this.x, pl.y);
              landed = false;
              break;
            } else {
              this.feetY = pl.y;
              this.vy = 0;
              landed = true;
              break;
            }
          }
        }
      }

      if (!landed && this.vy >= 0) {
        for (let i = 0; i < environment.obstacles.length; i++) {
          const ob = environment.obstacles[i];
          const horiz = (this.x + halfW * 0.65) > ob.x && (this.x - halfW * 0.65) < (ob.x + ob.w);
          if (horiz && prevFeetY <= ob.y + 8 && this.feetY >= ob.y) {
            if (ob.kind === "bramble") {
              this.feetY = ob.y;
              this.vy = -420;
              ob.bumpFlash = 1;
              callbacks.onBrambleHit(this.x, ob.y);
            } else {
              this.feetY = ob.y;
              this.vy = 0;
              landed = true;
            }
            break;
          }
        }
      }

      if (!landed && this.vy >= 0 && this.feetY >= environment.walkwayY) {
        this.feetY = environment.walkwayY;
        this.vy = 0;
        landed = true;
      }

      if (this.feetY - bodyH < 24) {
        this.feetY = 24 + bodyH;
        if (this.vy < 0) this.vy = 0;
      }

      if (landed && !this.onGround) {
        this.squashX = 1.18;
        this.squashY = 0.82;
        callbacks.onLand(this.x, this.feetY);
      }

      this.onGround = landed;
      if (this.onGround) {
        this.jumpsLeft = 2;
      }

      this.squashX = lerp(this.squashX, 1, clamp(dt * 12, 0, 1));
      this.squashY = lerp(this.squashY, 1, clamp(dt * 12, 0, 1));

      this.updateMouth();
    }

    triggerShiftWave(colorHex) {
      this.shiftWaveTimer = 0.55;
      this.shiftWaveColor = colorHex || this.targetHex;
      this.puff = 0.9;
    }

    updateVisuals(dt, zoneHex, isFever, time) {
      const desired = isFever
        ? PIGMENTS[Math.floor(time * 8) % PIGMENTS.length].hex
        : zoneHex;

      this.skinColor = blendRgb(this.skinRgb, desired, clamp(dt * 10, 0, 1));
      this.targetHex = desired;

      this.puff = Math.max(0, this.puff - dt * 3.5);
      this.shiftWaveTimer = Math.max(0, this.shiftWaveTimer - dt * 1.8);
      this.blinkTimer -= dt;
      if (this.blinkTimer < -0.14) {
        this.blinkTimer = 2.4 + Math.random() * 2.5;
      }

      if (this.tongue.active) {
        const speed = this.tongue.returning ? 7.2 : 9.2;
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

    render(ctx, time, rpmRatio, isOverheated, isStealthed) {
      const x = this.x;
      const y = this.y;
      const s = this.scale;

      // Chromatic color-shifting ripple around Camo
      if (this.shiftWaveTimer > 0.02) {
        const prog = 1 - this.shiftWaveTimer;
        ctx.save();
        ctx.globalAlpha = clamp(this.shiftWaveTimer * 0.85, 0, 1);
        ctx.strokeStyle = this.shiftWaveColor;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(x, y, (34 + prog * 48) * s, (24 + prog * 34) * s, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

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
        ctx.stroke();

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

      const breath = Math.sin(time * (2.5 + rpmRatio * 5)) * 2 * s;
      const vibrate = rpmRatio > 0.72 ? Math.sin(time * 48) * 1.6 * s : 0;
      const isMoving = Math.abs(this.vx) > 20;
      const stepBob = (this.onGround && isMoving) ? Math.abs(Math.sin(this.walkPhase)) * 3.5 * s : 0;
      const runTilt = clamp(this.vx / CONFIG.MOVE_SPEED, -1, 1) * 0.07;

      // Ground contact shadow
      ctx.save();
      ctx.fillStyle = "rgba(2, 12, 9, 0.34)";
      const shadowScale = this.onGround ? 1 : 0.65;
      ctx.beginPath();
      ctx.ellipse(x, this.feetY + 2, 36 * s * shadowScale, 8 * s * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      if (isStealthed) {
        ctx.globalAlpha = 0.56 + 0.12 * Math.sin(time * 6);
      }
      ctx.translate(x + vibrate, y + breath * 0.4 - stepBob);
      ctx.scale(s * this.facing * this.squashX, s * this.squashY);
      ctx.rotate(runTilt);
      ctx.strokeStyle = CONFIG.INK;
      ctx.lineWidth = 3;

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

      const legStride = (this.onGround && isMoving) ? Math.sin(this.walkPhase) * 8 : (this.onGround ? 0 : 5);
      ctx.lineCap = "round";
      [
        { x1: -26, x2: -22 + legStride },
        { x1: -14, x2: -11 - legStride * 0.75 },
        { x1: 12, x2: 15 + legStride * 0.75 },
        { x1: 20, x2: 24 - legStride }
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

      const bodyRadiusY = 25 + this.puff * 6;
      ctx.fillStyle = this.skinColor;
      ctx.beginPath();
      ctx.ellipse(-6, 4, 48, bodyRadiusY, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = CONFIG.INK;
      ctx.stroke();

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

      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      for (let i = -2; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(i * 15, 2, 4.5, 16, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = this.skinColor;
      ctx.beginPath();
      ctx.moveTo(22, -18);
      ctx.quadraticCurveTo(42, -38, 60, -18);
      ctx.quadraticCurveTo(72, -4, 62, 12);
      ctx.quadraticCurveTo(38, 22, 20, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = CONFIG.INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(38, 4);
      ctx.quadraticCurveTo(52, 8, 63, 2);
      ctx.stroke();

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
        const localDx = (this.aimX - x) * this.facing;
        const localDy = this.aimY - y;
        const ang = Math.atan2(localDy - eyeY * s, localDx - eyeX * s);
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
     6. Bug Manager & Cartoon VFX / Feedback Rings
     ======================================================================== */

  class BugManager {
    constructor() {
      this.bugs = [];
      this.particles = [];
      this.popups = [];
      this.rings = [];
      this.spawnTimer = 0.8;
    }

    reset() {
      this.bugs = [];
      this.particles = [];
      this.popups = [];
      this.rings = [];
      this.spawnTimer = 0.6;
    }

    spawnBug(w, h, lvlDef) {
      const levelId = lvlDef.id;
      const poolIds = lvlDef.availablePigments || PIGMENTS.map((p) => p.id);
      const chosenId = poolIds[Math.floor(Math.random() * poolIds.length)];
      const spec = getPigmentById(chosenId);

      const roll = Math.random();
      let type = "standard";
      if (!lvlDef.isStarter && levelId >= 2 && roll < 0.14) {
        type = "wasp";
      } else if (!lvlDef.isStarter && roll > 0.90) {
        type = "prism";
      }

      const minY = Math.max(88, h * 0.14);
      const maxY = Math.min(h - 125, h * 0.62);
      const startY = minY + Math.random() * Math.max(60, maxY - minY);
      const baseSpeed = (82 + levelId * 14 + Math.random() * 42) * (lvlDef.isStarter ? 0.72 : 1);

      this.bugs.push({
        id: Math.random(),
        type: type,
        spec: spec,
        x: w + 42,
        y: startY,
        baseY: startY,
        vx: -(type === "prism" ? baseSpeed * 1.18 : (spec.id === "purple" ? baseSpeed * 1.18 : baseSpeed)),
        radius: type === "prism" ? 23 : (type === "wasp" ? 20 : 21),
        amp: type === "wasp" ? 26 : 14 + Math.random() * 24,
        freq: 2 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        points: type === "prism" ? 400 : (100 + getPigmentIndex(spec.id) * 40)
      });
    }

    spawnBurst(x, y, colorHex, count) {
      const maxParticles = 160;
      for (let i = 0; i < count; i++) {
        if (this.particles.length >= maxParticles) {
          this.particles.shift();
        }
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

    spawnRing(x, y, colorHex, maxRadius) {
      if (this.rings.length >= 32) {
        this.rings.shift();
      }
      this.rings.push({
        x: x,
        y: y,
        r: 8,
        maxR: maxRadius || 72,
        life: 0.42,
        maxLife: 0.42,
        color: colorHex
      });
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

    update(dt, w, h, lvlDef, startledTimer, surgeSlowActive, onEscape) {
      this.spawnTimer -= dt;
      const levelId = lvlDef.id;
      const interval = lvlDef.isStarter ? 2.4 : Math.max(0.75, 1.9 - levelId * 0.14);
      if (this.spawnTimer <= 0) {
        this.spawnBug(w, h, lvlDef);
        this.spawnTimer = interval * (0.75 + Math.random() * 0.5);
      }

      const speedMult = surgeSlowActive ? 0.52 : (startledTimer > 0 ? 1.42 : 1);
      for (let i = this.bugs.length - 1; i >= 0; i--) {
        const b = this.bugs[i];
        b.phase += dt * b.freq;
        b.x += b.vx * speedMult * dt;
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
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const rg = this.rings[i];
        rg.life -= dt;
        const frac = 1 - clamp(rg.life / rg.maxLife, 0, 1);
        rg.r = lerp(10, rg.maxR, frac);
        if (rg.life <= 0) this.rings.splice(i, 1);
      }

      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life -= dt;
        pop.y -= 42 * dt;
        if (pop.life <= 0) this.popups.splice(i, 1);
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
            ? PIGMENTS[Math.floor(time * 7) % PIGMENTS.length].hex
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

      for (let i = 0; i < this.rings.length; i++) {
        const rg = this.rings[i];
        ctx.save();
        ctx.globalAlpha = clamp(rg.life / rg.maxLife, 0, 1);
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.stroke();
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
        levelselect: document.getElementById("level-select-screen"),
        instructions: document.getElementById("instructions-screen"),
        pause: document.getElementById("pause-screen"),
        stagevictory: document.getElementById("victory-screen"),
        gameover: document.getElementById("gameover-screen"),
        exit: document.getElementById("exit-screen")
      };

      this.hudOverlay = document.getElementById("hud-overlay");
      this.playControls = document.getElementById("play-controls");
      this.revPedal = document.getElementById("btn-rev-pedal");
      this.switchBar = document.getElementById("pigment-switch-bar");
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
      this.elTimerPill = document.getElementById("hud-timer-pill");
      this.elTimer = document.getElementById("hud-timer");
      this.elProgressPill = document.getElementById("hud-progress-pill");
      this.elProgressBar = document.getElementById("hud-progress-bar");
      this.elProgressText = document.getElementById("hud-progress-text");
      this.elPigmentDot = document.getElementById("hud-pigment-dot");
      this.elPigmentName = document.getElementById("hud-pigment-name");
      this.elNetworkSync = document.getElementById("hud-network-sync");
      this.elComboDisplay = document.getElementById("hud-combo-display");
      this.elSentryPill = document.getElementById("hud-sentry-pill");
      this.elSentryBar = document.getElementById("hud-sentry-bar");
      this.elSentryVal = document.getElementById("hud-sentry-val");
      this.elPredatorPill = document.getElementById("hud-predator-pill");
      this.elPredatorBar = document.getElementById("hud-predator-bar");
      this.elPredatorVal = document.getElementById("hud-predator-val");
      this.elAdjPill = document.getElementById("hud-adj-pill");
      this.elAdjVal = document.getElementById("hud-adj-val");
      this.elInstabilityBar = document.getElementById("hud-instability-bar");
      this.elInstabilityPill = document.getElementById("hud-instability-pill");
      this.elNoiseBar = document.getElementById("hud-noise-bar");
      this.elNoisePill = document.getElementById("hud-noise-pill");
      this.elRedlineAlert = document.getElementById("hud-redline-alert");
      this.elRedlineText = document.getElementById("hud-redline-text");
      this.elLives = document.getElementById("hud-lives");
      this.hudTachometersDock = document.getElementById("hud-tachometers-dock");
      this.elFlywheelGauges = document.getElementById("hud-flywheel-gauges");
      this.hudGaugeItems = [];
      this.elMenuBest = document.getElementById("menu-highscore");
      this.elMuteBtn = document.getElementById("btn-mute");
      this.elMuteIcon = document.getElementById("mute-icon");
      this.elMenuSoundState = document.getElementById("menu-sound-state");
      this.elPauseSoundState = document.getElementById("pause-sound-state");
      this.elLevelPreview = document.getElementById("menu-level-preview");
      this.elLevelCardsGrid = document.getElementById("level-cards-grid");
      this.elLevelSelectSummary = document.getElementById("level-select-summary");
      this.elVictoryBadge = document.getElementById("victory-badge");
      this.elVictoryTitle = document.getElementById("victory-title");
      this.elVictoryReason = document.getElementById("victory-reason");
      this.elVictoryThreatCheck = document.getElementById("victory-threat-check");
      this.elVicBonus = document.getElementById("vic-bonus");
      this.elVicScore = document.getElementById("vic-score");
      this.elVicTime = document.getElementById("vic-time");
      this.elVicBest = document.getElementById("vic-best");
      this.btnVictoryContinue = document.getElementById("btn-victory-continue");
      this.elGameoverBadge = document.getElementById("gameover-badge");
      this.elGameoverTitle = document.getElementById("gameover-title");
      this.elGameoverReason = document.getElementById("gameover-reason");
      this.elGoLevel = document.getElementById("go-level");
      this.lastVictoryBonus = 0;
      this.lastCompletedLevelIndex = 0;
      this.lastVictoryIsFinal = false;
      this.tutorialCard = document.getElementById("guided-tutorial-card");
      this.elTutStep1 = document.getElementById("tut-step-1");
      this.elTutStep2 = document.getElementById("tut-step-2");
      this.elTutStep3 = document.getElementById("tut-step-3");
      this.elTutTimerText = document.getElementById("tut-timer-text");
      this.elTutTimerBar = document.getElementById("tut-timer-bar");
      this.level2Card = document.getElementById("level2-objective-card");
      this.elL2Badge = document.getElementById("l2-badge");
      this.elL2Title = document.getElementById("l2-title");
      this.elL2HoldLabel = document.getElementById("l2-hold-label");
      this.elL2ThreatLabel = document.getElementById("l2-threat-label");
      this.elL2Tip = document.getElementById("l2-tip");
      this.elL2Countdown = document.getElementById("l2-countdown-text");
      this.elL2HoldText = document.getElementById("l2-hold-text");
      this.elL2HoldBar = document.getElementById("l2-hold-bar");
      this.elL2SentryState = document.getElementById("l2-sentry-state");
      this.elL4MetersBox = document.getElementById("l4-meters-box");
      this.elL4SoundText = document.getElementById("l4-sound-text");
      this.elL4SoundBar = document.getElementById("l4-sound-bar");
      this.elL4DetectText = document.getElementById("l4-detect-text");
      this.elL4DetectBar = document.getElementById("l4-detect-bar");
      this.elL4AdjText = document.getElementById("l4-adj-text");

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
      this.pointerX = 640;
      this.pointerY = 300;
      this.pointerInside = false;
      this.brambleCooldown = 0;
      this.redlineBeepTimer = 0;

      this.state = GAME_STATES.MENU;
      this.selectedStartLevel = 1;
      this.currentLevelIndex = 0;
      this.levelCatches = 0;
      this.level1SafeTimer = 0;
      this.level2Countdown = 32;
      this.level2StableHold = 0;
      this.adjustmentsLeft = Infinity;
      this.dragStartZoneId = null;
      this.lastNoiseLevel = 0;
      this.bannerTimer = 0;
      this.startledTimer = 0;
      this.snapNoiseSpike = 0;
      this.victoryTimer = 0;
      this.victoryFireworkTimer = 0;
      this.transitionAlpha = 0;
      this.defeatPulse = 0;

      this.score = 0;
      this.highScore = this.loadHighScore();
      this.progress = this.loadProgress();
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
      this.loopGeneration = 0;
      this._initialized = false;
      this._uiBound = false;
      this._inputBound = false;
      this._resizeBound = false;
    }

    init() {
      if (this._initialized) return;
      this._initialized = true;

      this.bindUIEvents();
      this.bindInputEvents();
      this.handleResize();

      if (!this._resizeBound) {
        this._resizeBound = true;
        window.addEventListener("resize", () => this.handleResize());
        if (typeof ResizeObserver !== "undefined") {
          const observer = new ResizeObserver(() => this.handleResize());
          observer.observe(this.stage);
        }
      }

      this.elMenuBest.textContent = String(this.highScore);
      this.applyStoredMuteState();
      this.selectStartLevel(1);
      this.setState(GAME_STATES.MENU);
      this.startLoop();
    }

    startLoop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.loopGeneration += 1;
      const gen = this.loopGeneration;
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts, gen));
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

    loadProgress() {
      const fallback = { unlockedLevel: 1, completedLevels: [], levelBestScores: {} };
      try {
        const raw = localStorage.getItem(CONFIG.PROGRESS_KEY);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return fallback;

        const completed = Array.isArray(parsed.completedLevels)
          ? parsed.completedLevels
            .map((n) => parseInt(n, 10))
            .filter((n) => n >= 1 && n <= LEVELS.length)
          : [];
        const uniqueCompleted = Array.from(new Set(completed)).sort((a, b) => a - b);
        const maxFromCompleted = uniqueCompleted.length > 0
          ? Math.min(LEVELS.length, Math.max(...uniqueCompleted) + 1)
          : 1;
        const unlocked = clamp(Math.max(parseInt(parsed.unlockedLevel, 10) || 1, maxFromCompleted), 1, LEVELS.length);

        const bestScores = {};
        if (parsed.levelBestScores && typeof parsed.levelBestScores === "object") {
          for (let i = 1; i <= LEVELS.length; i++) {
            const val = parseInt(parsed.levelBestScores[String(i)], 10);
            if (val > 0) bestScores[String(i)] = val;
          }
        }
        return {
          unlockedLevel: unlocked,
          completedLevels: uniqueCompleted,
          levelBestScores: bestScores
        };
      } catch (_err) {
        return fallback;
      }
    }

    saveProgress() {
      try {
        localStorage.setItem(CONFIG.PROGRESS_KEY, JSON.stringify(this.progress));
      } catch (_err) {
        // Ignore storage errors
      }
    }

    isLevelUnlocked(levelId) {
      return levelId === 1
        || levelId <= this.progress.unlockedLevel
        || this.progress.completedLevels.includes(levelId);
    }

    isLevelCompleted(levelId) {
      return this.progress.completedLevels.includes(levelId);
    }

    recordLevelCompletion(levelId, scoreVal) {
      if (!this.progress.completedLevels.includes(levelId)) {
        this.progress.completedLevels.push(levelId);
        this.progress.completedLevels.sort((a, b) => a - b);
      }
      const nextUnlock = Math.min(LEVELS.length, levelId + 1);
      if (nextUnlock > this.progress.unlockedLevel) {
        this.progress.unlockedLevel = nextUnlock;
      }
      const key = String(levelId);
      const prevBest = this.progress.levelBestScores[key] || 0;
      if (scoreVal > prevBest) {
        this.progress.levelBestScores[key] = scoreVal;
      }
      this.saveProgress();
      this.renderLevelSelectScreen();
    }

    renderLevelSelectScreen() {
      if (!this.elLevelCardsGrid) return;
      const unlockedCount = LEVELS.filter((lvl) => this.isLevelUnlocked(lvl.id)).length;
      const completedCount = this.progress.completedLevels.length;

      if (this.elLevelSelectSummary) {
        this.elLevelSelectSummary.textContent =
          "Unlocked " + unlockedCount + " / " + LEVELS.length + " Stages  •  Completed " +
          completedCount + " / " + LEVELS.length + "  •  Replay cleared levels anytime!";
      }

      this.elLevelCardsGrid.innerHTML = "";
      LEVELS.forEach((lvl) => {
        const unlocked = this.isLevelUnlocked(lvl.id);
        const completed = this.isLevelCompleted(lvl.id);
        const bestScore = this.progress.levelBestScores[String(lvl.id)] || 0;

        const card = document.createElement("article");
        card.className = "level-card " + (completed ? "unlocked completed" : (unlocked ? "unlocked" : "locked"));

        const top = document.createElement("div");
        top.className = "lc-top";

        const num = document.createElement("span");
        num.className = "lc-num";
        num.textContent = "LEVEL " + lvl.id;

        const status = document.createElement("span");
        status.className = "lc-status " + (completed ? "status-completed" : (unlocked ? "status-unlocked" : "status-locked"));
        status.textContent = completed ? "CLEARED ✓" : (unlocked ? "UNLOCKED" : "🔒 LOCKED");

        top.appendChild(num);
        top.appendChild(status);

        const title = document.createElement("h3");
        title.className = "lc-title";
        title.textContent = lvl.name;

        const diffRow = document.createElement("div");
        diffRow.className = "lc-difficulty-row";

        const diffBadge = document.createElement("span");
        diffBadge.className = "lc-diff-badge " + (lvl.difficultyClass || "diff-starter");
        diffBadge.textContent = lvl.difficulty || "Starter";

        const pips = document.createElement("div");
        pips.className = "lc-diff-pips";
        pips.setAttribute("aria-label", "Difficulty " + (lvl.difficultyTier || 1) + " of 5");
        for (let p = 1; p <= 5; p++) {
          const pip = document.createElement("span");
          pip.className = "lc-pip" + (p <= (lvl.difficultyTier || 1) ? " filled" : "");
          pips.appendChild(pip);
        }
        diffRow.appendChild(diffBadge);
        diffRow.appendChild(pips);

        const desc = document.createElement("p");
        desc.className = "lc-desc";
        desc.textContent = lvl.description || "";

        const meta = document.createElement("div");
        meta.className = "lc-meta";

        const swatches = document.createElement("div");
        swatches.className = "lc-swatches";
        lvl.availablePigments.forEach((pid) => {
          const dot = document.createElement("span");
          dot.className = "lc-dot";
          dot.style.background = getPigmentById(pid).hex;
          dot.title = getPigmentById(pid).name;
          swatches.appendChild(dot);
        });

        const best = document.createElement("span");
        best.className = "lc-best";
        if (!unlocked) {
          best.textContent = "Locked";
        } else if (bestScore > 0) {
          best.textContent = "Best: " + bestScore;
        } else {
          best.textContent = completed ? "Cleared" : "Ready";
        }
        meta.appendChild(swatches);
        meta.appendChild(best);

        const actionBtn = document.createElement("button");
        actionBtn.type = "button";
        actionBtn.className = "jungle-btn lc-action-btn " + (completed ? "btn-secondary" : (unlocked ? "btn-primary" : "btn-danger"));
        if (unlocked) {
          actionBtn.textContent = completed ? "↻ Replay Level" : "▶ Play Level";
          actionBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.audio.playClick();
            this.startNewGame(lvl.id);
          });
        } else {
          actionBtn.disabled = true;
          actionBtn.textContent = "🔒 Clear Lv " + (lvl.id - 1);
        }

        const bodyWrap = document.createElement("div");
        bodyWrap.appendChild(top);
        bodyWrap.appendChild(title);
        bodyWrap.appendChild(diffRow);
        bodyWrap.appendChild(desc);

        const bottomWrap = document.createElement("div");
        bottomWrap.style.display = "flex";
        bottomWrap.style.flexDirection = "column";
        bottomWrap.style.gap = "8px";
        bottomWrap.appendChild(meta);
        bottomWrap.appendChild(actionBtn);

        card.appendChild(bodyWrap);
        card.appendChild(bottomWrap);
        this.elLevelCardsGrid.appendChild(card);
      });
    }

    selectStartLevel(lvlNum) {
      const requested = clamp(lvlNum, 1, LEVELS.length);
      const chosen = this.isLevelUnlocked(requested) ? requested : 1;
      this.selectedStartLevel = chosen;
      this.currentLevelIndex = chosen - 1;
      const lvlDef = LEVELS[this.currentLevelIndex];

      document.querySelectorAll("#level-pills .level-pill").forEach((btn) => {
        const num = Number(btn.dataset.level);
        const unlocked = this.isLevelUnlocked(num);
        const completed = this.isLevelCompleted(num);
        btn.classList.toggle("active", unlocked && num === this.selectedStartLevel);
        btn.classList.toggle("locked", !unlocked);
        btn.classList.toggle("completed", completed);
        btn.disabled = !unlocked;
        btn.title = unlocked
          ? ("Level " + num + (completed ? " (Completed - Click to Replay)" : " (Unlocked)"))
          : ("Complete Level " + (num - 1) + " to unlock");
      });
      if (this.elLevelPreview) {
        this.elLevelPreview.textContent = "Level " + lvlDef.id + ": " + lvlDef.name + " • " + (lvlDef.difficulty || "");
      }
      this.tachometer.setAllowedPigments(lvlDef.availablePigments);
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
      if (this._uiBound) return;
      this._uiBound = true;
      const bindBtn = (id, fn) => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener("click", (e) => {
            e.stopPropagation();
            this.audio.playClick();
            fn();
          });
        }
      };

      bindBtn("btn-play", () => this.startNewGame());
      bindBtn("btn-levels", () => this.setState(GAME_STATES.LEVEL_SELECT));
      bindBtn("btn-levels-back", () => this.setState(GAME_STATES.MENU));
      bindBtn("btn-instructions", () => this.setState(GAME_STATES.INSTRUCTIONS));
      bindBtn("btn-exit", () => this.handleExit());

      bindBtn("btn-inst-play", () => this.startNewGame());
      bindBtn("btn-inst-back", () => this.setState(GAME_STATES.MENU));

      bindBtn("btn-pause", () => this.togglePause());
      bindBtn("btn-resume", () => this.setState(GAME_STATES.PLAYING));
      bindBtn("btn-restart-pause", () => this.retryCurrentLevel());
      bindBtn("btn-quit-menu", () => this.setState(GAME_STATES.MENU));

      bindBtn("btn-victory-continue", () => this.continueAfterVictory());
      bindBtn("btn-victory-retry", () => this.retryCompletedLevel());
      bindBtn("btn-victory-levels", () => this.setState(GAME_STATES.LEVEL_SELECT));
      bindBtn("btn-victory-menu", () => this.setState(GAME_STATES.MENU));

      bindBtn("btn-retry-level", () => this.retryCurrentLevel());
      bindBtn("btn-go-continue", () => this.setState(GAME_STATES.LEVEL_SELECT));
      bindBtn("btn-go-menu", () => this.setState(GAME_STATES.MENU));
      bindBtn("btn-reenter", () => this.setState(GAME_STATES.MENU));

      bindBtn("btn-mute", () => this.toggleMute());
      bindBtn("btn-menu-mute", () => this.toggleMute());
      bindBtn("btn-pause-mute", () => this.toggleMute());

      document.querySelectorAll("#level-pills .level-pill").forEach((pill) => {
        pill.addEventListener("click", (e) => {
          e.stopPropagation();
          const lvlNum = Number(pill.dataset.level) || 1;
          if (!this.isLevelUnlocked(lvlNum)) return;
          this.audio.playClick();
          this.selectStartLevel(lvlNum);
        });
      });

      document.querySelectorAll("#pigment-switch-bar .color-switch-btn").forEach((btn) => {
        btn.addEventListener("pointerdown", (e) => e.stopPropagation());
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (this.state !== GAME_STATES.PLAYING) return;
          this.audio.unlock();
          this.shiftPigmentZone(btn.dataset.zone);
        });
      });

      const startPedal = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.audio.unlock();
        if (this.state !== GAME_STATES.PLAYING) return;
        if (this.tachometer.overheated) {
          this.triggerInvalidFeedback(this.tachometer.cx, this.tachometer.cy - this.tachometer.radius - 12, "COOLING DOWN!");
          return;
        }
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
      if (this._inputBound) return;
      this._inputBound = true;
      window.addEventListener("keydown", (e) => {
        const code = e.code;
        if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(code)) {
          e.preventDefault();
        }
        this.audio.unlock();
        const firstPress = !this.keys.has(code);
        this.keys.add(code);

        if (code === "KeyM") {
          this.toggleMute();
          return;
        }
        if ((code === "Escape" || code === "KeyP") &&
          (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.PAUSED)) {
          this.togglePause();
          return;
        }

        if (this.state !== GAME_STATES.PLAYING) return;

        if (firstPress && (code === "KeyW" || code === "ArrowUp")) {
          if (this.chameleon.requestJump()) {
            this.audio.playJump(false);
            this.emitAdjustmentSound(0.16, this.chameleon.x, this.chameleon.feetY);
            this.bugs.spawnBurst(this.chameleon.x, this.chameleon.feetY, "#85ffba", 6);
          }
        } else if (firstPress && (code === "KeyS" || code === "ArrowDown")) {
          this.chameleon.requestDropDown(this.environment.walkwayY);
        } else if (firstPress && code === "Digit1") {
          this.shiftPigmentZone("green");
        } else if (firstPress && code === "Digit2") {
          this.shiftPigmentZone("red");
        } else if (firstPress && code === "Digit3") {
          this.shiftPigmentZone("blue");
        } else if (firstPress && code === "Digit4") {
          this.shiftPigmentZone("yellow");
        } else if (firstPress && code === "Digit5") {
          this.shiftPigmentZone("purple");
        } else if (firstPress && (code === "KeyQ" || code === "KeyV")) {
          this.tryShiftNearbyVine();
        } else if (firstPress && code === "KeyE") {
          this.tryInteractNearbyFlywheel();
        } else if (firstPress && (code === "KeyF" || code === "Enter")) {
          this.autoSnapTongue();
        }
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.code);
      });

      this.canvas.addEventListener("pointermove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        this.pointerX = px;
        this.pointerY = py;
        this.pointerInside = true;
        this.chameleon.aimX = px;
        this.chameleon.aimY = py;

        if (this.state !== GAME_STATES.PLAYING) return;

        if (this.tachometer.isDragging) {
          this.tachometer.setRpmFromPointer(px, py);
          this.updateColorSwitchUI();
        }

        this.tachometer.isHovered = this.tachometer.containsPoint(px, py);
        const fwHit = this.environment.findFlywheelAt(px, py);
        this.environment.hoveredFlywheelIndex = fwHit ? fwHit.index : -1;
        const vineHit = (!fwHit && !this.tachometer.isHovered) ? this.environment.findVineAt(px, py) : null;
        this.environment.hoveredVineIndex = vineHit ? vineHit.index : -1;

        if (this.tachometer.isDragging) {
          this.canvas.style.cursor = "grabbing";
        } else if (this.tachometer.isHovered) {
          this.canvas.style.cursor = "grab";
        } else if (fwHit || vineHit) {
          this.canvas.style.cursor = "pointer";
        } else {
          this.canvas.style.cursor = "crosshair";
        }
      });

      this.canvas.addEventListener("pointerleave", () => {
        this.pointerInside = false;
        this.tachometer.isHovered = false;
        this.environment.hoveredFlywheelIndex = -1;
        this.environment.hoveredVineIndex = -1;
      });

      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
      });

      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.state === GAME_STATES.VICTORY) {
          if (this.victoryTimer >= 1.0) {
            this.finishVictoryToEndScreen();
          }
          return;
        }
        if (this.state !== GAME_STATES.PLAYING) return;
        this.audio.unlock();
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;

        if (e.button === 2) {
          if (this.tachometer.overheated) {
            this.triggerInvalidFeedback(this.tachometer.cx, this.tachometer.cy - this.tachometer.radius - 12, "COOLING DOWN!");
            return;
          }
          this.mouseRev = true;
          return;
        }

        // 1. Mouse Drag/Click on Pigment-Shift Tachometer Dial
        if (this.tachometer.containsPoint(px, py)) {
          if (this.tachometer.overheated) {
            this.triggerInvalidFeedback(px, py - 24, "OVERHEATED!");
            return;
          }
          this.tachometer.isDragging = true;
          this.dragStartZoneId = this.tachometer.getActiveZone().id;
          this.tachometer.setRpmFromPointer(px, py);
          const z = this.tachometer.getActiveZone();
          this.bugs.spawnRing(this.tachometer.cx, this.tachometer.cy, z.hex, this.tachometer.radius + 26);
          this.audio.playShiftColor(getPigmentIndex(z.id));
          this.updateColorSwitchUI();
          return;
        }

        // 2. Click on Mechanical Flywheel to Engage/Tune Network
        const fwHit = this.environment.findFlywheelAt(px, py);
        if (fwHit) {
          this.activateFlywheelNetwork(fwHit.flywheel);
          return;
        }

        // 3. Click on Vine to Shift Vine Pigment State
        const vineHit = this.environment.findVineAt(px, py);
        if (vineHit) {
          this.applyPigmentToVine(vineHit.vine);
          return;
        }

        // 4. Otherwise Snap Chameleon's Tongue
        this.chameleon.aimX = px;
        this.chameleon.aimY = py;
        this.fireTongueAt(px, py);
      });

      const finalizeDrag = (e) => {
        if (!e || e.button === 2 || e.type === "blur" || e.type === "pointercancel") {
          this.mouseRev = false;
        }
        if (this.tachometer.isDragging) {
          this.tachometer.isDragging = false;
          const endZoneId = this.tachometer.getActiveZone().id;
          if (this.dragStartZoneId && endZoneId !== this.dragStartZoneId) {
            if (!this.consumeAdjustment(this.tachometer.cx, this.tachometer.cy - this.tachometer.radius - 12)) {
              this.tachometer.setZonePreset(this.dragStartZoneId);
            } else {
              this.emitAdjustmentSound(0.24, this.tachometer.cx, this.tachometer.cy);
            }
            this.updateColorSwitchUI();
          }
          this.dragStartZoneId = null;
        }
      };

      window.addEventListener("pointerup", finalizeDrag);
      window.addEventListener("pointercancel", finalizeDrag);
      window.addEventListener("blur", () => {
        this.keys.clear();
        this.pedalRev = false;
        if (this.revPedal) this.revPedal.classList.remove("active");
        finalizeDrag({ type: "blur" });
      });

      this.canvas.addEventListener("wheel", (e) => {
        if (this.state !== GAME_STATES.PLAYING) return;
        e.preventDefault();
        if (!this.tachometer.nudge(e.deltaY < 0 ? 650 : -650)) {
          this.triggerInvalidFeedback(this.tachometer.cx, this.tachometer.cy - this.tachometer.radius - 12, "OVERHEATED!");
        } else {
          this.emitAdjustmentSound(0.16, this.tachometer.cx, this.tachometer.cy);
        }
      }, { passive: false });
    }

    triggerInvalidFeedback(x, y, message) {
      this.audio.playInvalid();
      this.bugs.addPopup(x, y, message, "#ff7070");
      if (this.switchBar) {
        this.switchBar.classList.remove("invalid-shake");
        void this.switchBar.offsetWidth;
        this.switchBar.classList.add("invalid-shake");
      }
    }

    emitAdjustmentSound(amount, x, y) {
      this.snapNoiseSpike = Math.min(1, this.snapNoiseSpike + amount);
      if (this.environment.sentries.length > 0) {
        this.bugs.spawnRing(x || this.chameleon.x, y || this.chameleon.y, "#ffd93d", 42);
      }
    }

    consumeAdjustment(x, y) {
      if (!Number.isFinite(this.adjustmentsLeft)) return true;
      if (this.adjustmentsLeft <= 0) {
        this.triggerInvalidFeedback(x, y, "NO ADJUSTMENTS LEFT!");
        return false;
      }
      this.adjustmentsLeft -= 1;
      return true;
    }

    shiftPigmentZone(zoneId) {
      const currentZoneId = this.tachometer.getActiveZone().id;
      if (zoneId !== currentZoneId && !this.consumeAdjustment(this.tachometer.cx, this.tachometer.cy - this.tachometer.radius - 12)) {
        return;
      }
      const res = this.tachometer.setZonePreset(zoneId);
      if (!res.ok) {
        const msg = res.reason === "locked" ? "UNLOCKS IN LVL 2+!" : "COOLING DOWN!";
        this.triggerInvalidFeedback(this.tachometer.cx, this.tachometer.cy - this.tachometer.radius - 12, msg);
        return;
      }
      const idx = getPigmentIndex(zoneId);
      const spec = PIGMENTS[idx];
      this.audio.playShiftColor(idx);
      this.emitAdjustmentSound(0.32, this.tachometer.cx, this.tachometer.cy);
      this.chameleon.triggerShiftWave(spec.hex);
      this.bugs.spawnRing(this.chameleon.x, this.chameleon.y, spec.hex, 66);
      this.bugs.spawnRing(this.tachometer.cx, this.tachometer.cy, spec.hex, this.tachometer.radius + 22);
      this.updateColorSwitchUI();
    }

    tryShiftNearbyVine() {
      const near = this.environment.findNearestVine(this.chameleon.x, this.chameleon.y - 40, 250);
      if (!near) {
        this.triggerInvalidFeedback(this.chameleon.x, this.chameleon.y - 54, "MOVE CLOSER TO A VINE");
        return;
      }
      this.applyPigmentToVine(near.vine);
    }

    applyPigmentToVine(vine) {
      if (this.tachometer.overheated) {
        this.triggerInvalidFeedback(vine.endX, vine.endY, "DIAL OVERHEATED!");
        return;
      }
      const activeZone = this.tachometer.getActiveZone();
      if (vine.pigmentId !== activeZone.id && !this.consumeAdjustment(vine.endX, vine.endY)) {
        return;
      }
      const res = this.environment.shiftVinePigment(vine, activeZone.id);
      this.emitAdjustmentSound(0.36, vine.endX, vine.endY);

      this.bugs.spawnBurst(vine.endX, vine.endY, activeZone.hex, 12);
      this.bugs.spawnRing(vine.endX, vine.endY, activeZone.hex, 48);
      this.environment.spawnLeafBurst(vine.endX, vine.endY, activeZone.soft || activeZone.hex, 6);

      if (res.linked) {
        if (res.matched) {
          this.score += res.changed ? 150 : 25;
          this.audio.playVineShift(true);
          this.bugs.spawnBurst(res.flywheel.x, res.flywheel.y, activeZone.hex, 16);
          this.bugs.spawnRing(res.flywheel.x, res.flywheel.y, activeZone.hex, res.flywheel.r + 34);
          this.bugs.addPopup(
            res.flywheel.x,
            res.flywheel.y - res.flywheel.r - 12,
            "✓ " + activeZone.name + " SYNC! +150",
            activeZone.soft
          );
          if (this.environment.getNetworkSummary().allSynced) {
            this.bugs.addPopup(this.viewWidth * 0.5, 110, "ALL FLYWHEELS HARMONIZED!", "#85ffba");
          }
          this.checkLevelCompletion();
        } else {
          this.audio.playVineShift(false);
          this.bugs.spawnRing(res.flywheel.x, res.flywheel.y, "#ff4d5a", res.flywheel.r + 28);
          this.bugs.addPopup(
            res.flywheel.x,
            res.flywheel.y - res.flywheel.r - 12,
            "✕ NEED " + res.flywheel.targetSpec.name + "!",
            "#ff9ba3"
          );
        }
      } else {
        this.audio.playShiftColor(getPigmentIndex(activeZone.id));
        this.bugs.addPopup(vine.endX, vine.endY - 12, activeZone.name + " VINE!", activeZone.soft);
      }

      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.saveHighScore(this.highScore);
      }
      this.updateHUD();
    }

    tryInteractNearbyFlywheel() {
      const near = this.environment.findNearestFlywheel(this.chameleon.x, this.chameleon.y, 260);
      if (!near) {
        this.triggerInvalidFeedback(this.chameleon.x, this.chameleon.y - 54, "MOVE CLOSER TO FLYWHEEL");
        return;
      }
      this.activateFlywheelNetwork(near.flywheel);
    }

    activateFlywheelNetwork(fw) {
      const zone = this.tachometer.getActiveZone();
      const res = this.environment.engageFlywheel(fw, this.tachometer.needleRpm, zone.id);

      if (res.status === "cooldown") {
        this.triggerInvalidFeedback(fw.x, fw.y + fw.r + 12, "RECHARGING!");
        return;
      }
      if (res.status === "wrong_vine") {
        this.triggerInvalidFeedback(fw.x, fw.y - fw.r - 12, "SHIFT VINE TO " + res.target.name + "!");
        this.updateHUD();
        return;
      }
      if (res.status === "wrong_rpm") {
        const minK = (res.target.minRpm / 1000).toFixed(1).replace(".0", "");
        const maxK = (res.target.maxRpm / 1000).toFixed(1).replace(".0", "");
        this.triggerInvalidFeedback(fw.x, fw.y - fw.r - 12, "SET DIAL " + res.target.name + " (" + minK + "-" + maxK + "k)");
        this.updateHUD();
        return;
      }

      if (!this.consumeAdjustment(fw.x, fw.y - fw.r - 12)) {
        return;
      }
      this.score += 180;
      this.levelCatches += 1;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.saveHighScore(this.highScore);
      }
      this.audio.playFlywheelSurge();
      this.shakeTimer = 0.16;
      this.environment.flywheels.forEach((wheel) => {
        this.bugs.spawnBurst(wheel.x, wheel.y, "#ffd93d", 14);
        this.bugs.spawnRing(wheel.x, wheel.y, "#ffd93d", wheel.r + 36);
      });
      this.bugs.addPopup(fw.x, fw.y - fw.r - 12, "NETWORK OVERDRIVE! +180", "#ffd93d");
      this.updateHUD();
      this.checkLevelCompletion();
    }

    setState(nextState) {
      this.state = nextState;
      this.appRoot.setAttribute("data-state", nextState);

      Object.keys(this.screens).forEach((key) => {
        this.screens[key].classList.toggle("hidden", key !== nextState);
      });

      const showHud = nextState === GAME_STATES.PLAYING || nextState === GAME_STATES.PAUSED;
      this.hudOverlay.classList.toggle("hidden", !showHud);
      if (this.hudTachometersDock) {
        this.hudTachometersDock.classList.toggle("hidden", !showHud);
      }
      this.playControls.classList.toggle("hidden", nextState !== GAME_STATES.PLAYING);

      if (nextState !== GAME_STATES.PLAYING) {
        this.keys.clear();
        this.mouseRev = false;
        this.pedalRev = false;
        this.tachometer.isDragging = false;
        this.revPedal.classList.remove("active");
        this.levelBanner.classList.add("hidden");
        if (this.tutorialCard) this.tutorialCard.classList.add("hidden");
        if (this.level2Card) this.level2Card.classList.add("hidden");
        this.audio.updateRpmHum(0, false, false);
      } else {
        this.updateTutorialCard();
        this.updateLevel2Card();
      }

      if (nextState === GAME_STATES.MENU) {
        this.elMenuBest.textContent = String(this.highScore);
        this.selectStartLevel(this.selectedStartLevel);
      } else if (nextState === GAME_STATES.LEVEL_SELECT) {
        this.renderLevelSelectScreen();
      }
    }

    applyStoredMuteState() {
      let savedMuted = false;
      try {
        savedMuted = localStorage.getItem(CONFIG.MUTE_KEY) === "1";
      } catch (_err) {
        savedMuted = false;
      }
      this.syncMuteUI(savedMuted);
    }

    syncMuteUI(muted) {
      this.audio.setMuted(muted);
      if (this.elMuteIcon) this.elMuteIcon.textContent = muted ? "🔇" : "🔊";
      if (this.elMenuSoundState) this.elMenuSoundState.textContent = muted ? "OFF" : "ON";
      if (this.elPauseSoundState) this.elPauseSoundState.textContent = muted ? "OFF (MUTED)" : "ON";
      if (this.elMuteBtn) {
        this.elMuteBtn.classList.toggle("muted", muted);
        this.elMuteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
        this.elMuteBtn.title = muted ? "Unmute Sound (M)" : "Mute Sound (M)";
      }
    }

    toggleMute() {
      const next = !this.audio.muted;
      this.syncMuteUI(next);
      try {
        localStorage.setItem(CONFIG.MUTE_KEY, next ? "1" : "0");
      } catch (_err) {
        // Ignore storage errors
      }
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
      this.level1SafeTimer = 0;
      this.level2Countdown = lvl.timeLimit || 32;
      this.level2StableHold = 0;
      this.adjustmentsLeft = typeof lvl.maxAdjustments === "number" ? lvl.maxAdjustments : Infinity;
      this.dragStartZoneId = null;
      this.tachometer.setAllowedPigments(lvl.availablePigments);
      this.environment.configureLevel(lvl, this.viewWidth, this.viewHeight);
      this.chameleon.setLayout(
        this.viewWidth,
        this.viewHeight,
        this.environment.walkwayY,
        this.environment.walkwayLeft,
        this.environment.walkwayRight
      );
      this.chameleon.resetPosition(this.viewWidth, this.environment.walkwayY);
      this.transitionAlpha = 0.85;
      this.defeatPulse = 0;
      this.buildHudTachometerGauges();
      this.showLevelBanner(lvl);
      this.updateHUD();
      this.updateTutorialCard();
      this.updateLevel2Card();
    }

    buildHudTachometerGauges() {
      if (!this.elFlywheelGauges) return;
      this.elFlywheelGauges.innerHTML = "";
      this.hudGaugeItems = [];

      const svgNS = "http://www.w3.org/2000/svg";
      const radius = 22;
      const circumference = 2 * Math.PI * radius;
      const sweepLen = circumference * 0.75; // 270 degree gauge arc

      this.environment.flywheels.forEach((fw, idx) => {
        const card = document.createElement("div");
        card.className = "fw-gauge-card";

        const hdr = document.createElement("div");
        hdr.className = "fw-gauge-hdr";

        const label = document.createElement("span");
        label.textContent = "FW " + (idx + 1);

        const colors = document.createElement("div");
        colors.className = "fw-gauge-colors";
        colors.title = "Vine Color → Target Color";

        const vineDot = document.createElement("span");
        vineDot.className = "fw-dot";
        const targetDot = document.createElement("span");
        targetDot.className = "fw-dot";
        targetDot.style.background = fw.targetSpec.hex;
        targetDot.style.boxShadow = "0 0 6px " + fw.targetSpec.hex;

        colors.appendChild(vineDot);
        colors.appendChild(targetDot);
        hdr.appendChild(label);
        hdr.appendChild(colors);

        const svgWrap = document.createElement("div");
        svgWrap.className = "fw-gauge-svg-wrap";

        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("viewBox", "0 0 62 50");
        svg.setAttribute("class", "fw-gauge-svg");
        svg.setAttribute("aria-hidden", "true");

        const bgCircle = document.createElementNS(svgNS, "circle");
        bgCircle.setAttribute("cx", "31");
        bgCircle.setAttribute("cy", "28");
        bgCircle.setAttribute("r", String(radius));
        bgCircle.setAttribute("class", "fw-gauge-bg");
        bgCircle.setAttribute("stroke-dasharray", sweepLen.toFixed(2) + " " + circumference.toFixed(2));
        bgCircle.setAttribute("transform", "rotate(135 31 28)");

        const redFrac = clamp(1 - fw.redlineRpm / CONFIG.MAX_RPM, 0.05, 0.35);
        const redLen = sweepLen * redFrac;
        const redStartDeg = 135 + 270 * (1 - redFrac);
        const redCircle = document.createElementNS(svgNS, "circle");
        redCircle.setAttribute("cx", "31");
        redCircle.setAttribute("cy", "28");
        redCircle.setAttribute("r", String(radius));
        redCircle.setAttribute("class", "fw-gauge-redzone");
        redCircle.setAttribute("stroke-dasharray", redLen.toFixed(2) + " " + circumference.toFixed(2));
        redCircle.setAttribute("transform", "rotate(" + redStartDeg.toFixed(1) + " 31 28)");

        const arcCircle = document.createElementNS(svgNS, "circle");
        arcCircle.setAttribute("cx", "31");
        arcCircle.setAttribute("cy", "28");
        arcCircle.setAttribute("r", String(radius));
        arcCircle.setAttribute("class", "fw-gauge-arc");
        arcCircle.setAttribute("stroke-dasharray", "0 " + circumference.toFixed(2));
        arcCircle.setAttribute("transform", "rotate(135 31 28)");

        const needle = document.createElementNS(svgNS, "line");
        needle.setAttribute("x1", "31");
        needle.setAttribute("y1", "28");
        needle.setAttribute("x2", "31");
        needle.setAttribute("y2", "9");
        needle.setAttribute("class", "fw-gauge-needle");

        const hub = document.createElementNS(svgNS, "circle");
        hub.setAttribute("cx", "31");
        hub.setAttribute("cy", "28");
        hub.setAttribute("r", "3.2");
        hub.setAttribute("class", "fw-gauge-hub");

        svg.appendChild(bgCircle);
        svg.appendChild(redCircle);
        svg.appendChild(arcCircle);
        svg.appendChild(needle);
        svg.appendChild(hub);

        const rpmText = document.createElement("span");
        rpmText.className = "fw-gauge-rpm";
        rpmText.textContent = "0";

        svgWrap.appendChild(svg);
        svgWrap.appendChild(rpmText);

        const statusBadge = document.createElement("span");
        statusBadge.className = "fw-gauge-status";
        statusBadge.textContent = "SAFE";

        card.appendChild(hdr);
        card.appendChild(svgWrap);
        card.appendChild(statusBadge);
        this.elFlywheelGauges.appendChild(card);

        this.hudGaugeItems.push({
          card,
          vineDot,
          arcCircle,
          needle,
          rpmText,
          statusBadge,
          circumference,
          sweepLen
        });
      });
    }

    startNewGame(startLevelId) {
      if (typeof startLevelId === "number") {
        const clamped = clamp(startLevelId, 1, LEVELS.length);
        if (this.isLevelUnlocked(clamped)) {
          this.selectedStartLevel = clamped;
        }
      }
      if (!this.isLevelUnlocked(this.selectedStartLevel)) {
        this.selectedStartLevel = 1;
      }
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
      this.brambleCooldown = 0;
      this.redlineBeepTimer = 0;
      this.level1SafeTimer = 0;
      this.level2Countdown = 32;
      this.level2StableHold = 0;
      this.victoryTimer = 0;
      this.victoryFireworkTimer = 0;
      this.transitionAlpha = 0;
      this.defeatPulse = 0;
      this.lastNoiseLevel = 0;
      this.dragStartZoneId = null;

      this.keys.clear();
      this.mouseRev = false;
      this.pedalRev = false;
      if (this.revPedal) this.revPedal.classList.remove("active");
      this.tachometer.reset();
      this.bugs.reset();
      this.loadLevel(this.selectedStartLevel - 1);
      this.setState(GAME_STATES.PLAYING);
      this.lastTime = performance.now();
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
      if (this.chameleon.tongue.active) return;
      const zone = this.tachometer.getActiveZone();
      const color = this.isFever ? "#ff66cc" : zone.hex;
      if (this.chameleon.shootTongue(tx, ty, color)) {
        this.snapNoiseSpike = 0.25;
        this.audio.playTongueSnap();
      }
    }

    retryCurrentLevel() {
      this.startNewGame(this.currentLevelIndex + 1);
    }

    retryCompletedLevel() {
      this.startNewGame(this.lastCompletedLevelIndex + 1);
    }

    continueAfterVictory() {
      if (this.lastVictoryIsFinal || this.lastCompletedLevelIndex + 1 >= LEVELS.length) {
        this.setState(GAME_STATES.LEVEL_SELECT);
        return;
      }
      this.bugs.reset();
      this.tachometer.reset();
      this.keys.clear();
      this.mouseRev = false;
      this.pedalRev = false;
      this.isFever = false;
      this.feverCharge = 0;
      this.feverTimer = 0;
      this.startledTimer = 0;
      this.snapNoiseSpike = 0;
      this.redlineBeepTimer = 0;
      this.brambleCooldown = 0;
      this.lives = Math.min(CONFIG.MAX_LIVES, this.lives + 1);
      this.loadLevel(this.lastCompletedLevelIndex + 1);
      this.setState(GAME_STATES.PLAYING);
      this.lastTime = performance.now();
    }

    areWinConditionsMet() {
      const currentLvl = LEVELS[this.currentLevelIndex];
      if (this.lives <= 0 || this.environment.instability >= 100) return false;

      // Predator detection must remain strictly below critical limit (1.0)
      if (this.environment.watcherExposure >= 1) return false;

      // All active sentries must remain asleep (not triggered awake)
      for (let i = 0; i < this.environment.sentries.length; i++) {
        const s = this.environment.sentries[i];
        if (s.wakeOnFullAlert && s.alert >= 0.99) return false;
      }

      // All required flywheels must stay below redline and not failed
      for (let i = 0; i < this.environment.flywheels.length; i++) {
        const fw = this.environment.flywheels[i];
        if (fw.failed || fw.rpm >= fw.redlineRpm) return false;
      }

      // Level-specific operating conditions & objective timer
      if (currentLvl.isStarter) {
        return this.level1SafeTimer >= currentLvl.targetDuration;
      }

      if (currentLvl.isTwinChallenge || currentLvl.isWatchersLevel || currentLvl.isSilentLevel || currentLvl.isFinalLevel) {
        for (let i = 0; i < this.environment.flywheels.length; i++) {
          const fw = this.environment.flywheels[i];
          if (!fw.matched || fw.rpm > fw.safeMaxRpm) return false;
        }
        return this.level2StableHold >= currentLvl.requiredStableTime;
      }

      const net = this.environment.getNetworkSummary();
      return net.allSynced && this.levelCatches >= currentLvl.targetCatches;
    }

    checkLevelCompletion() {
      if (!this.areWinConditionsMet()) return;

      const currentLvl = LEVELS[this.currentLevelIndex];
      const base = currentLvl.isStarter
        ? 300
        : (currentLvl.isFinalLevel
          ? 1500
          : (currentLvl.isSilentLevel ? 800 : (currentLvl.isWatchersLevel ? 600 : 450)));
      const timeMult = currentLvl.isFinalLevel ? 15 : 10;
      const bonus = base + Math.round(Math.max(0, this.level2Countdown) * (currentLvl.isStarter ? 5 : timeMult));

      this.score += bonus;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.saveHighScore(this.highScore);
      }
      this.recordLevelCompletion(currentLvl.id, this.score);
      this.lastCompletedLevelIndex = this.currentLevelIndex;
      this.lastVictoryBonus = bonus;

      if (currentLvl.isFinalLevel) {
        this.startVictorySequence(bonus);
        return;
      }

      this.audio.playLevelUp();
      this.bugs.bugs = [];
      this.triggerVictoryScreen(currentLvl, bonus, Math.max(0, this.level2Countdown), false);
    }

    evaluateTongueHit() {
      const tongue = this.chameleon.tongue;
      if (!tongue.active || tongue.hitChecked) return;

      // 1. Obstacle deflection
      if (!tongue.returning && tongue.progress >= 0.14) {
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
          obsHit.obstacle.bumpFlash = 1;
          this.bugs.spawnBurst(obsHit.hitPoint.x, obsHit.hitPoint.y, "#ffd93d", 9);
          this.bugs.spawnRing(obsHit.hitPoint.x, obsHit.hitPoint.y, "#ffd93d", 36);
          this.bugs.addPopup(obsHit.hitPoint.x, obsHit.hitPoint.y - 14, "BLOCKED!", "#ffd93d");
          this.audio.playObstacleClang();
          return;
        }
      }

      // 2. Snap onto a Flywheel hub
      if (!tongue.returning && tongue.progress >= 0.3) {
        const fwHit = this.environment.findFlywheelAt(tongue.tipX, tongue.tipY);
        if (fwHit) {
          tongue.hitChecked = true;
          tongue.returning = true;
          tongue.progress = Math.max(tongue.progress, 2 - tongue.progress);
          this.activateFlywheelNetwork(fwHit.flywheel);
          return;
        }
      }

      // 3. Snap onto a Vine to shift its pigment state
      if (!tongue.returning && tongue.progress >= 0.3) {
        const vineHit = this.environment.findVineAt(tongue.tipX, tongue.tipY);
        if (vineHit) {
          tongue.hitChecked = true;
          tongue.returning = true;
          tongue.progress = Math.max(tongue.progress, 2 - tongue.progress);
          this.applyPigmentToVine(vineHit.vine);
          return;
        }
      }

      // 4. Bug capture
      const hit = (!tongue.returning && tongue.progress >= 0.18)
        ? this.bugs.findBugAt(tongue.tipX, tongue.tipY, 26)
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
          this.bugs.spawnRing(bug.x, bug.y, "#ff4455", 54);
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
          this.bugs.spawnRing(bug.x, bug.y, burstColor, 58);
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

          this.checkLevelCompletion();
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
        this.triggerEndScreen(false, "All canopy leaves were lost!");
      }
    }

    triggerVictoryScreen(lvlDef, bonus, timeLeftSec, isFinalCampaign) {
      this.lastVictoryIsFinal = Boolean(isFinalCampaign);
      if (this.elVictoryBadge) {
        this.elVictoryBadge.textContent = isFinalCampaign
          ? "ALL 5 LEVELS CLEARED!"
          : ("LEVEL " + lvlDef.id + " OF " + LEVELS.length + " CLEARED!");
      }
      if (this.elVictoryTitle) {
        this.elVictoryTitle.textContent = isFinalCampaign
          ? "Jungle Champion!"
          : (lvlDef.name + " Complete!");
      }
      if (this.elVictoryReason) {
        this.elVictoryReason.textContent = isFinalCampaign
          ? "You harmonized all 5 coupled flywheels, outsmarted the sentries, and evaded the Predator Watchers!"
          : ("Next stage unlocked: Level " + (lvlDef.id + 1) + " — " + LEVELS[lvlDef.id].name + ".");
      }
      if (this.elVictoryThreatCheck) {
        const threatMsg = lvlDef.sentries.length > 0 && lvlDef.activeWatchers
          ? "Sentries remained asleep & predator detection stayed safe"
          : (lvlDef.sentries.length > 0
            ? "Walkway sentries remained asleep"
            : (lvlDef.activeWatchers
              ? "Camouflage Watchers stayed below critical detection"
              : "Canopy harmony maintained without threat escalation"));
        const textSpan = this.elVictoryThreatCheck.querySelector("span:last-child");
        if (textSpan) textSpan.textContent = threatMsg;
      }
      if (this.elVicBonus) this.elVicBonus.textContent = "+" + bonus;
      if (this.elVicScore) this.elVicScore.textContent = String(this.score);
      if (this.elVicTime) this.elVicTime.textContent = Math.max(0, timeLeftSec).toFixed(1) + "s";
      if (this.elVicBest) this.elVicBest.textContent = String(this.highScore);
      if (this.btnVictoryContinue) {
        this.btnVictoryContinue.textContent = isFinalCampaign
          ? "Continue → Level Map"
          : ("Continue → Level " + (lvlDef.id + 1));
      }
      this.setState(GAME_STATES.STAGE_VICTORY);
    }

    triggerEndScreen(isVictory, reasonText, customBadge, customTitle) {
      if (isVictory) {
        const lvl = LEVELS[this.currentLevelIndex];
        this.triggerVictoryScreen(lvl, this.lastVictoryBonus || 0, Math.max(0, this.level2Countdown), Boolean(lvl.isFinalLevel));
        return;
      }
      const lvl = LEVELS[this.currentLevelIndex];
      this.elGameoverBadge.textContent = customBadge || ("LEVEL " + lvl.id + " FAILED • GAME OVER");
      this.elGameoverTitle.textContent = customTitle || "Canopy Overrun!";
      if (this.elGameoverReason) {
        this.elGameoverReason.textContent = reasonText || "A critical threshold was exceeded before the stage stabilized.";
      }
      if (this.elGoLevel) this.elGoLevel.textContent = "LVL " + lvl.id + "/5";
      this.defeatPulse = 1.0;
      document.getElementById("go-score").textContent = String(this.score);
      document.getElementById("go-best").textContent = String(this.highScore);
      document.getElementById("go-combo").textContent = "x" + this.maxCombo;
      document.getElementById("go-caught").textContent = String(this.caughtCount);
      this.setState(GAME_STATES.GAMEOVER);
    }

    startVictorySequence(bonus) {
      this.victoryTimer = 0;
      this.victoryFireworkTimer = 0;
      this.transitionAlpha = 0;
      this.defeatPulse = 0;
      this.lastVictoryBonus = bonus;
      this.lastCompletedLevelIndex = this.currentLevelIndex;
      this.lastVictoryIsFinal = true;
      this.setState(GAME_STATES.VICTORY);
      this.audio.playGrandVictory();
      this.bugs.bugs = [];

      for (let i = 0; i < this.environment.flywheels.length; i++) {
        const fw = this.environment.flywheels[i];
        fw.matched = true;
        fw.rpm = Math.round((fw.safeMinRpm + fw.safeMaxRpm) * 0.5);
        fw.glow = 1;
        this.bugs.spawnBurst(fw.x, fw.y, fw.targetSpec.hex, 26);
        this.bugs.spawnRing(fw.x, fw.y, fw.targetSpec.hex, fw.r + 58);
      }
      this.bugs.addPopup(
        this.viewWidth * 0.5,
        this.viewHeight * 0.28,
        "PREDATOR'S REDLINE CONQUERED! +" + bonus,
        "#ffd93d"
      );
    }

    finishVictoryToEndScreen() {
      this.triggerVictoryScreen(LEVELS[4], this.lastVictoryBonus || 1500, Math.max(0, this.level2Countdown), true);
    }

    updateColorSwitchUI() {
      const zone = this.tachometer.getActiveZone();
      const locked = this.tachometer.overheated;
      const allowed = this.tachometer.allowedPigments;
      document.querySelectorAll("#pigment-switch-bar .color-switch-btn").forEach((btn) => {
        const isAllowed = allowed.includes(btn.dataset.zone);
        btn.classList.toggle("active", !locked && isAllowed && btn.dataset.zone === zone.id);
        btn.classList.toggle("locked", locked);
        btn.classList.toggle("unavailable", !isAllowed);
        btn.disabled = !isAllowed;
      });
      this.revPedal.classList.toggle("locked", locked);
    }

    updateTutorialCard() {
      if (!this.tutorialCard) return;
      const lvl = LEVELS[this.currentLevelIndex];
      const visible = this.state === GAME_STATES.PLAYING && Boolean(lvl.isStarter);
      this.tutorialCard.classList.toggle("hidden", !visible);
      if (!visible) return;

      const fw = this.environment.flywheels[0];
      const activeZone = this.tachometer.getActiveZone();
      const step1Done = activeZone.id === "green" || (fw && fw.matched);
      const step2Done = Boolean(fw && fw.matched);
      const step3Done = this.level1SafeTimer >= lvl.targetDuration;

      this.elTutStep1.classList.toggle("done", step1Done);
      this.elTutStep1.classList.toggle("active", !step1Done);

      this.elTutStep2.classList.toggle("done", step2Done);
      this.elTutStep2.classList.toggle("active", step1Done && !step2Done);

      this.elTutStep3.classList.toggle("done", step3Done);
      this.elTutStep3.classList.toggle("active", step2Done && !step3Done);

      const remaining = Math.max(0, lvl.targetDuration - this.level1SafeTimer);
      const belowRedline = fw && fw.rpm < fw.redlineRpm;
      this.elTutTimerText.textContent = belowRedline
        ? remaining.toFixed(1) + "s LEFT"
        : "⚠ ABOVE REDLINE!";
      this.elTutTimerBar.style.width = Math.round(clamp(this.level1SafeTimer / lvl.targetDuration, 0, 1) * 100) + "%";
    }

    updateLevel2Card() {
      if (!this.level2Card) return;
      // Unified top HUD telemetry + bottom circular gauges cover Levels 1–5 consistently
      this.level2Card.classList.add("hidden");
    }

    updateHUD(noiseLevel) {
      const lvl = LEVELS[this.currentLevelIndex];
      const net = this.environment.getNetworkSummary();
      const activeZone = this.tachometer.getActiveZone();

      // 1. Score, Combo, Current Level
      this.elScore.textContent = String(this.score);
      this.elCombo.textContent = "x" + this.combo;
      this.elComboPill.classList.toggle("hot", this.combo >= 4);
      this.elLevelName.textContent = lvl.shortName;
      this.elWave.textContent = "LVL " + lvl.id + "/5";

      // 2. Countdown Timer (consistent across all 5 levels)
      const remainingSec = typeof lvl.timeLimit === "number"
        ? Math.max(0, this.level2Countdown)
        : Math.max(0, (lvl.targetDuration || 18) - this.level1SafeTimer);
      if (this.elTimer && this.elTimerPill) {
        this.elTimer.textContent = remainingSec.toFixed(1) + "s";
        this.elTimerPill.classList.toggle("critical", remainingSec <= 5);
        this.elTimerPill.classList.toggle("warn", remainingSec > 5 && remainingSec <= 10);
      }

      // 3. Stage Stability Progress (consistent across all 5 levels)
      if (this.elProgressBar && this.elProgressText) {
        const curHold = lvl.isStarter ? this.level1SafeTimer : this.level2StableHold;
        const reqHold = lvl.isStarter ? lvl.targetDuration : (lvl.requiredStableTime || 8);
        const pct = clamp(curHold / Math.max(0.1, reqHold), 0, 1) * 100;
        this.elProgressBar.style.width = Math.round(pct) + "%";
        this.elProgressText.textContent = curHold.toFixed(1) + " / " + reqHold.toFixed(1) + "s";
      }

      // 4. Active Pigment & Flywheel Network Sync Dots
      if (this.elPigmentDot && this.elPigmentName) {
        this.elPigmentDot.style.background = activeZone.hex;
        this.elPigmentDot.style.color = activeZone.hex;
        this.elPigmentName.textContent = activeZone.name.toUpperCase();
        this.elPigmentName.style.color = activeZone.soft || activeZone.hex;
      }

      this.elNetworkSync.textContent = net.synced + "/" + net.total;
      let dotsHtml = "";
      for (let i = 0; i < this.environment.flywheels.length; i++) {
        const fw = this.environment.flywheels[i];
        const cls = fw.matched ? "match" : "mismatch";
        const bg = fw.targetSpec.hex;
        const sym = fw.matched ? "✓" : "✕";
        dotsHtml += '<span class="combo-dot ' + cls + '" style="background:' + bg + '" title="' +
          (fw.matched ? fw.targetSpec.name + " Synced" : "Needs " + fw.targetSpec.name) + '">' + sym + "</span>";
      }
      this.elComboDisplay.innerHTML = dotsHtml;

      // 5. Sentry Alert Meter (consistent across all 5 levels)
      if (this.elSentryPill && this.elSentryBar && this.elSentryVal) {
        let peakAlert = 0;
        for (let i = 0; i < this.environment.sentries.length; i++) {
          if (this.environment.sentries[i].alert > peakAlert) peakAlert = this.environment.sentries[i].alert;
        }
        const sentryPct = Math.round(clamp(peakAlert, 0, 1) * 100);
        this.elSentryBar.style.width = sentryPct + "%";
        this.elSentryPill.classList.toggle("danger", sentryPct >= 72);
        this.elSentryPill.classList.toggle("warn", sentryPct >= 35 && sentryPct < 72);
        if (this.environment.sentries.length === 0) {
          this.elSentryVal.textContent = "0% CALM";
        } else if (sentryPct >= 72) {
          this.elSentryVal.textContent = sentryPct + "% WAKING!";
        } else if (sentryPct >= 35) {
          this.elSentryVal.textContent = sentryPct + "% ALERT";
        } else {
          this.elSentryVal.textContent = sentryPct + "% QUIET";
        }
      }

      // 6. Predator Detection Meter (consistent across all 5 levels)
      if (this.elPredatorPill && this.elPredatorBar && this.elPredatorVal) {
        const ws = this.environment.getWatcherStatusSummary();
        const detectPct = Math.round(clamp(this.environment.watcherExposure, 0, 1) * 100);
        const visualPct = detectPct > 0 ? detectPct : (ws.observing ? 18 : (ws.warning ? 8 : 0));
        this.elPredatorBar.style.width = visualPct + "%";
        const isDanger = detectPct >= 35 || (Boolean(ws.observing) && !this.environment.inCamoZone);
        const isWarn = !isDanger && (Boolean(ws.warning) || detectPct > 0);
        this.elPredatorPill.classList.toggle("danger", isDanger);
        this.elPredatorPill.classList.toggle("warn", isWarn);

        if (this.environment.inCamoZone) {
          this.elPredatorVal.textContent = "CAMO HIDDEN";
        } else if (detectPct >= 10) {
          this.elPredatorVal.textContent = detectPct + "% SPOTTED!";
        } else if (ws.observing) {
          this.elPredatorVal.textContent = "SCAN LOCK";
        } else if (ws.warning) {
          this.elPredatorVal.textContent = "EYE AIMING";
        } else {
          this.elPredatorVal.textContent = "0% SAFE";
        }
      }

      // 7. Instability, Noise, Prism, Adjustments
      const inst = clamp(this.environment.instability, 0, 100);
      this.elInstabilityBar.style.width = Math.round(inst) + "%";
      this.elInstabilityPill.classList.toggle("danger", inst >= 70);

      const feverPct = this.isFever
        ? (this.feverTimer / CONFIG.FEVER_DURATION) * 100
        : (this.feverCharge / CONFIG.FEVER_TARGET) * 100;
      this.elFeverBar.style.width = clamp(feverPct, 0, 100) + "%";
      this.elFeverPill.classList.toggle("active", this.isFever);

      if (typeof noiseLevel === "number") {
        this.elNoiseBar.style.width = Math.round(clamp(noiseLevel, 0, 1) * 100) + "%";
        this.elNoisePill.classList.toggle("loud", noiseLevel > 0.72);
      }

      if (this.elAdjPill && this.elAdjVal) {
        const finiteAdj = Number.isFinite(this.adjustmentsLeft);
        this.elAdjVal.textContent = finiteAdj ? String(this.adjustmentsLeft) : "∞";
        this.elAdjPill.classList.toggle("low", finiteAdj && this.adjustmentsLeft <= 5);
      }

      // 8. Redline Warning Banner & Animated Circular Flywheel Tachometers
      const warn = this.environment.getFlywheelWarningState();
      if (this.elRedlineAlert) {
        this.elRedlineAlert.classList.remove("hidden", "safe", "critical");
        if (warn.state === "critical") {
          this.elRedlineAlert.classList.add("critical");
        } else if (warn.state === "safe") {
          this.elRedlineAlert.classList.add("safe");
        }
        if (this.elRedlineText) {
          if (warn.state === "critical") {
            this.elRedlineText.textContent = warn.redlineCount > 1
              ? "⚠ " + warn.redlineCount + " REDLINES • " + Math.round(warn.maxRpm) + " RPM!"
              : "⚠ REDLINE • " + Math.round(warn.maxRpm) + " RPM!";
          } else if (warn.state === "caution") {
            this.elRedlineText.textContent = warn.cautionCount > 1
              ? "⚠ " + warn.cautionCount + " HIGH RPM • " + Math.round(warn.maxRpm)
              : "⚠ HIGH RPM • " + Math.round(warn.maxRpm);
          } else {
            this.elRedlineText.textContent = "SAFE • " + Math.round(warn.maxRpm) + " RPM";
          }
        }
      }

      this.updateHudTachometerGauges();

      let leavesHtml = "";
      for (let i = 0; i < CONFIG.MAX_LIVES; i++) {
        leavesHtml += '<span class="leaf-heart' + (i >= this.lives ? " lost" : "") + '">🍃</span>';
      }
      this.elLives.innerHTML = leavesHtml;
      this.updateColorSwitchUI();
    }

    updateHudTachometerGauges() {
      if (!this.hudGaugeItems || this.hudGaugeItems.length === 0) return;
      for (let i = 0; i < this.environment.flywheels.length; i++) {
        const fw = this.environment.flywheels[i];
        const g = this.hudGaugeItems[i];
        if (!fw || !g) continue;

        const frac = clamp(fw.rpm / CONFIG.MAX_RPM, 0, 1);
        const arcLen = g.sweepLen * frac;
        const deg = -135 + frac * 270;
        const isRedline = fw.rpm >= fw.redlineRpm;
        const isWarn = !isRedline && fw.rpm >= fw.warnRpm;

        g.arcCircle.setAttribute("stroke-dasharray", arcLen.toFixed(2) + " " + g.circumference.toFixed(2));
        g.arcCircle.style.stroke = isRedline ? "#ff4d5a" : (isWarn ? "#ffd93d" : (fw.matched ? "#22f07d" : fw.targetSpec.hex));
        g.needle.style.transform = "rotate(" + deg.toFixed(1) + "deg)";
        g.rpmText.textContent = String(Math.round(fw.rpm));

        const vineSpec = getPigmentById(fw.connectedPigment || fw.targetPigment);
        g.vineDot.style.background = vineSpec.hex;

        g.card.classList.toggle("critical", isRedline);
        g.card.classList.toggle("warn", isWarn);
        g.card.classList.toggle("synced", !isRedline && !isWarn && fw.matched);

        if (isRedline) {
          g.statusBadge.textContent = "REDLINE!";
        } else if (isWarn) {
          g.statusBadge.textContent = "HIGH RPM";
        } else if (fw.matched) {
          g.statusBadge.textContent = "SYNC OK";
        } else {
          g.statusBadge.textContent = "MATCH " + fw.targetSpec.name.slice(0, 3).toUpperCase();
        }
      }
    }

    isRevvingInput() {
      return this.keys.has("Space") || this.mouseRev || this.pedalRev;
    }

    getWalkwayMoveDir() {
      const left = this.keys.has("KeyA") || this.keys.has("ArrowLeft");
      const right = this.keys.has("KeyD") || this.keys.has("ArrowRight");
      return (right ? 1 : 0) - (left ? 1 : 0);
    }

    update(dt) {
      if (this.transitionAlpha > 0) {
        this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 2.2);
      }
      if (this.state === GAME_STATES.PAUSED || this.state === GAME_STATES.GAMEOVER || this.state === GAME_STATES.STAGE_VICTORY) {
        // Completely freeze timer, sentry movement, predator detection, and flywheel physics while paused or ended
        if (this.state === GAME_STATES.GAMEOVER && this.defeatPulse > 0) {
          this.defeatPulse = Math.max(0, this.defeatPulse - dt * 1.4);
        }
        this.audio.updateAmbient(dt, false);
        this.audio.updateRpmHum(0, false, false, 0);
        return;
      }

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
        this.brambleCooldown = Math.max(0, this.brambleCooldown - dt);

        const revving = this.isRevvingInput() && !this.tachometer.overheated;
        const tachResult = this.tachometer.update(dt, revving);

        if (tachResult.triggeredOverheat) {
          this.audio.playOverheat();
          this.shakeTimer = 0.25;
          this.bugs.addPopup(this.tachometer.cx, this.tachometer.cy - this.tachometer.radius - 12, "OVERHEAT!", "#ff5555");
        }

        this.snapNoiseSpike = Math.max(0, this.snapNoiseSpike - dt * 1.4);
        const dragNoise = this.tachometer.isDragging ? 0.30 : 0;
        const noiseLevel = clamp(rpmRatio * 0.24 + (revving ? 0.36 : 0) + dragNoise + this.snapNoiseSpike, 0, 1);
        this.lastNoiseLevel = noiseLevel;

        const envEvents = this.environment.update(
          dt,
          this.elapsed,
          this.tachometer.needleRpm,
          activeZone.id,
          noiseLevel,
          this.chameleon.x,
          this.chameleon.y
        );

        if (envEvents.predatorDetected) {
          this.audio.playCriticalFailure();
          this.bugs.spawnBurst(this.chameleon.x, this.chameleon.y, "#ff4d5a", 28);
          this.triggerEndScreen(
            false,
            "A Camouflage Watcher spotted you inside its active crimson observation zone!",
            "PREDATOR DETECTED!",
            "Spotted by Watchers!"
          );
          return;
        }

        if (envEvents.sentryWoken) {
          this.audio.playCriticalFailure();
          this.triggerEndScreen(
            false,
            "Your adjustments made too much noise and woke the patrolling Walkway Sentry!",
            "SENTRY AWOKEN!",
            "Detected on the Walkway!"
          );
          return;
        }

        if (envEvents.sentryAlerted) {
          this.startledTimer = 1.8;
          this.audio.playSentryAlert();
          this.bugs.addPopup(this.chameleon.x + 20, this.chameleon.y - 68, "SENTRY ALERT!", "#ff4d5a");
        }
        if (envEvents.sentryFootstep) {
          this.audio.playSentryStep(envEvents.peakSentryAlert);
        }
        if (envEvents.vineMovedSound) {
          this.audio.playVineRustle(0.35);
        }
        if (envEvents.predatorWarningTriggered) {
          this.audio.playPredatorAlert(false);
        }
        if (envEvents.predatorLockTriggered) {
          this.audio.playPredatorAlert(true);
        }

        if (envEvents.overloadTriggered) {
          this.audio.playOverheat();
          this.bugs.addPopup(this.viewWidth * 0.5, 130, "INSTABILITY OVERLOAD! -1 LEAF", "#ff4d5a");
          this.loseLife();
          if (this.state !== GAME_STATES.PLAYING) return;
        }

        if (envEvents.criticalFailure) {
          const cf = envEvents.criticalFailure;
          this.audio.playCriticalFailure();
          this.bugs.spawnBurst(cf.flywheel.x, cf.flywheel.y, "#ff4d5a", 34);
          this.bugs.spawnRing(cf.flywheel.x, cf.flywheel.y, "#ff4d5a", cf.flywheel.r + 65);
          this.triggerEndScreen(
            false,
            "Flywheel #" + (cf.index + 1) + " (" + cf.flywheel.targetSpec.name + ") exceeded its 10,000 RPM critical limit!",
            "CRITICAL LIMIT EXCEEDED!",
            "Flywheel Failure!"
          );
          return;
        }

        const fwWarn = this.environment.getFlywheelWarningState();
        this.redlineBeepTimer = Math.max(0, this.redlineBeepTimer - dt);
        if (fwWarn.state === "critical" && this.redlineBeepTimer <= 0) {
          this.audio.playRedlineWarning(true);
          this.redlineBeepTimer = 0.72;
        } else if (fwWarn.state === "caution" && this.redlineBeepTimer <= 0) {
          this.audio.playRedlineWarning(false);
          this.redlineBeepTimer = 1.45;
        }

        this.startledTimer = Math.max(0, this.startledTimer - dt);

        if (this.isFever) {
          this.feverTimer -= dt;
          if (this.feverTimer <= 0) {
            this.isFever = false;
            this.feverCharge = 0;
          }
        }

        this.chameleon.updatePhysics(dt, this.getWalkwayMoveDir(), this.environment, {
          onLand: (lx, ly) => {
            this.emitAdjustmentSound(0.14, lx, ly);
            this.bugs.spawnBurst(lx, ly, "#85ffba", 5);
          },
          onMushroomBounce: (mx, my) => {
            this.audio.playJump(true);
            this.bugs.spawnBurst(mx, my, "#ff4d94", 12);
            this.bugs.spawnRing(mx, my, "#ff99d8", 44);
          },
          onBrambleHit: (bx, by) => {
            if (this.brambleCooldown <= 0) {
              this.brambleCooldown = 0.45;
              this.audio.playObstacleClang();
              this.bugs.spawnBurst(bx, by, "#ff4d5a", 10);
              this.bugs.addPopup(bx, by - 16, "THORN!", "#ff7070");
            }
          }
        });

        this.chameleon.updateVisuals(dt, activeZone.hex, this.isFever, this.elapsed);
        this.evaluateTongueHit();
        if (this.state !== GAME_STATES.PLAYING) return;

        const currentLvl = LEVELS[this.currentLevelIndex];
        this.bugs.update(
          dt,
          this.viewWidth,
          this.viewHeight,
          currentLvl,
          this.startledTimer,
          this.environment.flywheelSurgeTimer > 0,
          (escapedBug) => {
            this.bugs.addPopup(42, escapedBug.y, "ESCAPED!", "#ff7070");
            this.audio.playMismatch();
            this.loseLife();
          }
        );
        if (this.state !== GAME_STATES.PLAYING) return;

        // Level 1: Jungle Awakening win & countdown check
        if (currentLvl.isStarter && this.environment.flywheels.length > 0) {
          this.level2Countdown -= dt;
          const fw0 = this.environment.flywheels[0];
          if (fw0.rpm < fw0.redlineRpm && !fw0.failed) {
            this.level1SafeTimer = Math.min(currentLvl.targetDuration, this.level1SafeTimer + dt);
          }
          this.updateTutorialCard();
          if (this.areWinConditionsMet()) {
            this.checkLevelCompletion();
            return;
          }
          if (this.level2Countdown <= 0) {
            this.audio.playCriticalFailure();
            this.triggerEndScreen(
              false,
              "The starter countdown reached zero before keeping the flywheel below redline for 18 seconds!",
              "TIME EXPIRED!",
              "Countdown Reached Zero!"
            );
            return;
          }
        }

        // Level 2–5: Timed Coupled Flywheel Stability Challenges
        if ((currentLvl.isTwinChallenge || currentLvl.isWatchersLevel || currentLvl.isSilentLevel || currentLvl.isFinalLevel) && this.environment.flywheels.length >= 2) {
          this.level2Countdown -= dt;
          let allStable = true;
          for (let i = 0; i < this.environment.flywheels.length; i++) {
            const fw = this.environment.flywheels[i];
            if (!fw.matched || fw.rpm > fw.safeMaxRpm || fw.rpm >= fw.redlineRpm) {
              allStable = false;
              break;
            }
          }

          if (allStable) {
            this.level2StableHold = Math.min(currentLvl.requiredStableTime, this.level2StableHold + dt);
          } else {
            this.level2StableHold = Math.max(0, this.level2StableHold - dt * 0.5);
          }
          this.updateLevel2Card();

          if (this.areWinConditionsMet()) {
            this.checkLevelCompletion();
            return;
          }
          if ((currentLvl.isSilentLevel || currentLvl.isFinalLevel) && this.adjustmentsLeft <= 0 && !this.environment.getNetworkSummary().allSynced) {
            this.audio.playCriticalFailure();
            this.triggerEndScreen(
              false,
              currentLvl.isFinalLevel
                ? "You ran out of adjustment opportunities before harmonizing all five Predator's Redline flywheels!"
                : "You ran out of adjustment opportunities before syncing all four flywheel networks!",
              "OUT OF ADJUSTMENTS!",
              currentLvl.isFinalLevel ? "Predator's Redline Failed!" : "Silent Jungle Failed!"
            );
            return;
          }
          if (this.level2Countdown <= 0) {
            this.audio.playCriticalFailure();
            this.triggerEndScreen(
              false,
              currentLvl.isFinalLevel
                ? "Time expired before all five coupled flywheels held steady in Predator's Redline!"
                : (currentLvl.isSilentLevel
                  ? "Time expired before all four flywheels stabilized in the Silent Jungle!"
                  : (currentLvl.isWatchersLevel
                    ? "Time expired before all three coupled flywheels stabilized!"
                    : "The countdown expired before both coupled flywheels stabilized!")),
              "TIME EXPIRED!",
              currentLvl.isFinalLevel
                ? "Redline Uncontrolled!"
                : (currentLvl.isSilentLevel ? "Silent Jungle Overrun!" : (currentLvl.isWatchersLevel ? "Watchers Overran!" : "Twin Vines Unstable!"))
            );
            return;
          }
        }

        this.updateHUD(noiseLevel);
        let avgFwRpm = this.tachometer.needleRpm;
        if (this.environment.flywheels.length > 0) {
          let sum = 0;
          for (let i = 0; i < this.environment.flywheels.length; i++) {
            sum += this.environment.flywheels[i].rpm;
          }
          avgFwRpm = sum / this.environment.flywheels.length;
        }
        this.audio.updateAmbient(dt, true);
        this.audio.updateRpmHum(this.tachometer.needleRpm, true, revving, avgFwRpm);
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      } else if (this.state === GAME_STATES.VICTORY) {
        this.victoryTimer += dt;
        this.victoryFireworkTimer -= dt;

        // Calm all flywheels into golden harmony while launching chromatic fireworks
        const wheelCount = this.environment.flywheels.length;
        for (let i = 0; i < wheelCount; i++) {
          const fw = this.environment.flywheels[i];
          fw.angle += dt * (4 + i * 0.45);
          fw.rpm = lerp(fw.rpm, (fw.safeMinRpm + fw.safeMaxRpm) * 0.5, dt * 3);
          fw.glow = 0.8 + Math.sin(this.elapsed * 6 + i) * 0.2;
        }
        this.environment.instability = lerp(this.environment.instability, 0, dt * 4);
        this.environment.watcherExposure = lerp(this.environment.watcherExposure, 0, dt * 4);

        const cycleIdx = Math.floor(this.victoryTimer * 5) % PIGMENT_ZONES.length;
        const celebrationZone = PIGMENT_ZONES[cycleIdx];
        this.chameleon.x = lerp(this.chameleon.x, this.viewWidth * 0.5, dt * 3);
        const hopHeight = Math.abs(Math.sin(this.victoryTimer * 5.2)) * 52;
        this.chameleon.y = this.environment.walkwayY - hopHeight;
        this.chameleon.updateVisuals(dt, celebrationZone.hex, true, this.elapsed);

        if (this.victoryFireworkTimer <= 0) {
          this.victoryFireworkTimer = 0.34;
          const burstX = this.viewWidth * (0.14 + Math.random() * 0.72);
          const burstY = this.viewHeight * (0.14 + Math.random() * 0.44);
          const spec = PIGMENT_ZONES[Math.floor(Math.random() * PIGMENT_ZONES.length)];
          this.bugs.spawnBurst(burstX, burstY, spec.hex, 22);
          this.bugs.spawnRing(burstX, burstY, "#ffd93d", 54);
        }

        this.bugs.update(dt, this.elapsed, this.tachometer.needleRpm, true);
        this.audio.updateAmbient(dt, false);
        this.audio.updateRpmHum(0, false, false, 0);

        if (this.victoryTimer >= 5.6) {
          this.finishVictoryToEndScreen();
        }
      } else {
        const rawDemo = 2000 + Math.sin(this.elapsed * 0.9) * 1400 + 1400;
        const demoRpm = clamp(rawDemo, 600, this.tachometer.maxAllowedRpm);
        this.tachometer.rpm = demoRpm;
        this.tachometer.needleRpm = lerp(this.tachometer.needleRpm, demoRpm, dt * 4);
        const demoRatio = clamp(this.tachometer.needleRpm / CONFIG.MAX_RPM, 0, 1);
        const demoZone = this.tachometer.getActiveZone();
        this.chameleon.aimX = this.viewWidth * 0.68 + Math.cos(this.elapsed) * 90;
        this.chameleon.aimY = this.viewHeight * 0.40 + Math.sin(this.elapsed * 1.4) * 60;
        this.environment.update(
          dt,
          this.elapsed,
          this.tachometer.needleRpm,
          demoZone.id,
          demoRatio * 0.4,
          this.chameleon.aimX,
          this.chameleon.aimY
        );
        this.chameleon.updateVisuals(dt, demoZone.hex, false, this.elapsed);
        this.audio.updateAmbient(dt, false);
        this.audio.updateRpmHum(0, false, false, 0);
      }
    }

    renderAimReticle(ctx, zoneHex) {
      if (this.state !== GAME_STATES.PLAYING || !this.pointerInside) return;
      if (
        this.tachometer.isHovered ||
        this.tachometer.isDragging ||
        this.environment.hoveredFlywheelIndex >= 0 ||
        this.environment.hoveredVineIndex >= 0
      ) {
        return;
      }

      const obsHit = this.environment.findObstacleHit(
        this.chameleon.mouthX,
        this.chameleon.mouthY,
        this.pointerX,
        this.pointerY
      );

      ctx.save();
      ctx.setLineDash([5, 7]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = obsHit ? "rgba(255, 95, 95, 0.55)" : zoneHex + "66";
      ctx.beginPath();
      ctx.moveTo(this.chameleon.mouthX, this.chameleon.mouthY);
      ctx.lineTo(obsHit ? obsHit.hitPoint.x : this.pointerX, obsHit ? obsHit.hitPoint.y : this.pointerY);
      ctx.stroke();
      ctx.setLineDash([]);

      if (obsHit) {
        const ix = obsHit.hitPoint.x;
        const iy = obsHit.hitPoint.y;
        ctx.strokeStyle = "#ff5566";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ix - 6, iy - 6);
        ctx.lineTo(ix + 6, iy + 6);
        ctx.moveTo(ix + 6, iy - 6);
        ctx.lineTo(ix - 6, iy + 6);
        ctx.stroke();
      } else {
        ctx.strokeStyle = zoneHex;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.pointerX, this.pointerY, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    renderVictoryOverlay(ctx) {
      const w = this.viewWidth;
      const h = this.viewHeight;
      const progress = clamp(this.victoryTimer / 5.6, 0, 1);
      const cx = w * 0.5;
      const cy = h * 0.34;

      ctx.save();

      // Rotating 5-pigment chromatic sunburst rays behind the celebratory banner
      const rayCount = 15;
      for (let i = 0; i < rayCount; i++) {
        const angle = (Math.PI * 2 * i) / rayCount + this.elapsed * 0.42;
        const spec = PIGMENT_ZONES[i % PIGMENT_ZONES.length];
        ctx.fillStyle = spec.hex;
        ctx.globalAlpha = 0.14 + 0.06 * Math.sin(this.elapsed * 4 + i);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, Math.max(w, h) * 0.65, angle - 0.08, angle + 0.08);
        ctx.closePath();
        ctx.fill();
      }

      // Harmonic rainbow arcs connecting all 5 flywheels
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 4;
      for (let i = 0; i < this.environment.flywheels.length - 1; i++) {
        const a = this.environment.flywheels[i];
        const b = this.environment.flywheels[i + 1];
        const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        grad.addColorStop(0, a.targetSpec.hex);
        grad.addColorStop(0.5, "#ffd93d");
        grad.addColorStop(1, b.targetSpec.hex);
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo((a.x + b.x) * 0.5, Math.min(a.y, b.y) - 42, b.x, b.y);
        ctx.stroke();
      }

      // Center victory title card with smooth pop-in scale
      const pop = clamp(this.victoryTimer / 0.55, 0, 1);
      const scale = 0.72 + Math.sin(pop * Math.PI * 0.5) * 0.28;
      ctx.globalAlpha = 1;
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      const boxW = Math.min(620, w * 0.84);
      const boxH = 148;
      ctx.fillStyle = "rgba(8, 28, 22, 0.88)";
      ctx.strokeStyle = "#ffd93d";
      ctx.lineWidth = 4;
      drawRoundRect(ctx, -boxW * 0.5, -boxH * 0.5, boxW, boxH, 24);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.font = "900 15px 'Nunito', system-ui, sans-serif";
      ctx.fillStyle = "#85ffba";
      ctx.fillText("CHROMATIC HARMONY ACHIEVED • ALL 5 LEVELS CLEARED", 0, -34);

      ctx.font = "900 36px 'Fredoka', 'Nunito', system-ui, sans-serif";
      ctx.fillStyle = "#ffd93d";
      ctx.fillText("JUNGLE CHAMPION!", 0, 12);

      ctx.font = "800 16px 'Nunito', system-ui, sans-serif";
      ctx.fillStyle = "#e8fff3";
      ctx.fillText(
        "Score: " + this.score + (this.victoryTimer >= 1.0 ? "   •   Click anywhere to view summary (" + Math.ceil((1 - progress) * 5.6) + "s)" : ""),
        0,
        46
      );

      ctx.restore();
    }

    render() {
      const ctx = this.ctx;
      const zone = this.tachometer.getActiveZone();
      const isPlaying = this.state === GAME_STATES.PLAYING;
      const isVictory = this.state === GAME_STATES.VICTORY;

      ctx.save();
      const instabilityShake = isPlaying && this.environment.instability > 75
        ? ((this.environment.instability - 75) / 25) * 2.5
        : 0;
      const totalMag = (this.shakeTimer > 0 && isPlaying ? this.shakeTimer * 18 : 0) + instabilityShake;
      if (totalMag > 0) {
        ctx.translate((Math.random() - 0.5) * totalMag, (Math.random() - 0.5) * totalMag);
      }

      this.environment.renderBackground(ctx, this.elapsed, zone.hex, this.isFever || isVictory, isPlaying || isVictory);

      if (isPlaying || isVictory || this.state === GAME_STATES.PAUSED || this.state === GAME_STATES.GAMEOVER) {
        this.bugs.render(ctx, this.elapsed, zone.id, this.isFever || isVictory);
      }

      this.renderAimReticle(ctx, zone.hex);

      this.chameleon.render(
        ctx,
        this.elapsed,
        clamp(this.tachometer.needleRpm / CONFIG.MAX_RPM, 0, 1),
        this.tachometer.overheated,
        this.environment.inCamoZone
      );

      this.tachometer.render(ctx, this.elapsed, this.isFever || isVictory);

      if (isVictory) {
        this.renderVictoryOverlay(ctx);
      }

      if (this.state === GAME_STATES.GAMEOVER && this.defeatPulse > 0.01) {
        ctx.fillStyle = "rgba(180, 20, 35, " + (this.defeatPulse * 0.28).toFixed(2) + ")";
        ctx.fillRect(0, 0, this.viewWidth, this.viewHeight);
      }

      if (this.transitionAlpha > 0.01) {
        ctx.fillStyle = "rgba(4, 24, 18, " + this.transitionAlpha.toFixed(2) + ")";
        ctx.fillRect(0, 0, this.viewWidth, this.viewHeight);
      }

      ctx.restore();
    }

    loop(timestamp, gen) {
      if (typeof gen === "number" && gen !== this.loopGeneration) {
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (timestamp - this.lastTime) / 1000));
      this.lastTime = timestamp;

      this.update(dt);
      this.render();

      const activeGen = typeof gen === "number" ? gen : this.loopGeneration;
      this.rafId = requestAnimationFrame((ts) => this.loop(ts, activeGen));
    }
  }

  /* ========================================================================
     8. Bootstrap Initialization System
     ======================================================================== */

  function initializeGame() {
    if (window.G0953Game) {
      window.G0953Game.init();
      return window.G0953Game;
    }
    const app = new GameApp();
    window.G0953Game = app;
    app.init();
    return app;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeGame);
  } else {
    initializeGame();
  }
})();
