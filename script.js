(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  // HUD elements
  const levelSubtitle = document.getElementById("level-subtitle");
  const levelNumVal = document.getElementById("level-num-val");
  const scoreVal = document.getElementById("score-val");
  const livesVal = document.getElementById("lives-val");
  const vesselsVal = document.getElementById("vessels-val");
  const timerVal = document.getElementById("timer-val");
  const btnPause = document.getElementById("btn-pause");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayDesc = document.getElementById("overlay-desc");
  const overlayAction = document.getElementById("overlay-action");

  const btnPrev = document.getElementById("btn-prev-level");
  const btnReset = document.getElementById("btn-reset");
  const btnNext = document.getElementById("btn-next-level");
  const btnSound = document.getElementById("btn-sound");
  const btnHelp = document.getElementById("btn-help");

  // Main Menu elements
  const mainMenu = document.getElementById("main-menu");
  const menuBgCanvas = document.getElementById("menu-bg-canvas");
  const menuCtx = menuBgCanvas.getContext("2d");
  const menuPlay = document.getElementById("menu-play");
  const menuLevels = document.getElementById("menu-levels");
  const menuInstructions = document.getElementById("menu-instructions");
  const menuSound = document.getElementById("menu-sound");
  const menuSettings = document.getElementById("menu-settings");
  const menuModal = document.getElementById("menu-modal");
  const menuModalTitle = document.getElementById("menu-modal-title");
  const menuModalBody = document.getElementById("menu-modal-body");
  const menuModalClose = document.getElementById("menu-modal-close");
  const overlayMenuBtn = document.getElementById("overlay-menu-btn");

  // Audio synthesizer (zero external assets)
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.volume = 1.0;
      this.musicVolume = 0.45;
      this.ambienceStarted = false;
      this.musicGain = null;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      if (this.ctx && !this.ambienceStarted) {
        this.startAmbience();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    startAmbience() {
      this.ambienceStarted = true;
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.muted ? 0 : this.musicVolume * 0.18;
      this.musicGain.connect(this.ctx.destination);

      // Ocean waves (filtered noise)
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 340;
      noise.connect(filter);
      filter.connect(this.musicGain);
      noise.start();

      // Gentle ambient music pad
      [130.81, 196.0, 261.63].forEach(freq => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        g.gain.value = 0.08;
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    updateMusicVolume() {
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(this.muted ? 0 : this.musicVolume * 0.18, this.ctx.currentTime, 0.05);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    playTone(freq, duration = 0.12, type = "sine", vol = 0.08) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(vol * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    drip() {
      this.playTone(620 + Math.random() * 180, 0.08, "sine", 0.03);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    energize(supercharged) {
      this.playTone(supercharged ? 987.77 : 783.99, 0.14, "triangle", 0.06);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    vesselFill() {
      this.playTone(523.25, 0.18, "sine", 0.07);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        setTimeout(() => this.playTone(n, 0.28, "triangle", 0.09), i * 95);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    fail() {
      this.playTone(220, 0.35, "sawtooth", 0.06);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
  const sfx = new SoundFX();

  // Level Definitions
  const LEVELS = [
    {
      name: "I. First Light",
      timeLimit: 75,
      hint: "1. Drag/rotate the Splitter & Mirror to light both water streams  •  2. Match both vessel levels to open the Gate!",
      emitters: [{ x: 110, y: 210, angle: 0.05, color: "#4ef2ff" }],
      spouts: [
        { x: 470, y: 55, rate: 0.6 },
        { x: 760, y: 55, rate: 0.6 }
      ],
      vessels: [
        { x: 470, y: 560, w: 92, h: 72, target: 100, drain: 1.2 },
        { x: 760, y: 560, w: 92, h: 72, target: 100, drain: 1.2 }
      ],
      optics: [
        { type: "splitter", x: 330, y: 220, angle: 0.7, len: 110, movable: true },
        { type: "mirror", x: 615, y: 220, angle: 0.65, len: 110, movable: true }
      ],
      walls: []
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  },
    {
      name: "II. The Fresnel Focus",
      timeLimit: 85,
      hint: "Balance all 3 chambers (different capacities!) using Siphons & the Fresnel Lens to unlock the Gate.",
      emitters: [{ x: 100, y: 290, angle: -0.08, color: "#4ef2ff" }],
      spouts: [
        { x: 430, y: 55, rate: 0.55 },
        { x: 650, y: 55, rate: 0.5 },
        { x: 870, y: 55, rate: 0.6 }
      ],
      vessels: [
        { x: 430, y: 560, w: 86, h: 70, target: 80, drain: 1.6 },
        { x: 650, y: 560, w: 86, h: 70, target: 130, drain: 2.0 },
        { x: 870, y: 560, w: 86, h: 70, target: 100, drain: 1.8 }
      ],
      optics: [
        { type: "fresnel", x: 280, y: 270, angle: 0.04, len: 120, movable: true },
        { type: "splitter", x: 520, y: 220, angle: 0.68, len: 110, movable: true },
        { type: "mirror", x: 760, y: 220, angle: 0.65, len: 105, movable: true }
      ],
      walls: [
        { x1: 540, y1: 390, x2: 540, y2: 640 }
      ],
      movingPlatforms: [
        { x: 310, y: 470, w: 110, h: 14, baseX: 310, baseY: 470, axis: "x", range: 70, speed: 1.4 },
        { x: 760, y: 440, w: 100, h: 14, baseX: 760, baseY: 440, axis: "y", range: 45, speed: 1.6 }
      ],
      hazards: [
        { x: 540, y: 310, r: 14, baseX: 540, baseY: 310, axis: "y", range: 65, speed: 2.1 }
      ],
      dangerZones: [
        { x: 495, y: 622, w: 95, h: 18 },
        { x: 715, y: 622, w: 95, h: 18 }
      ],
      timedGate: 12
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  },
    {
      name: "III. Sea Fog & Prisms",
      timeLimit: 90,
      hint: "Fast sea fog! Reach the Checkpoint, balance 3 vessels with the Prism & Fresnel, and beat the 6s Gate.",
      fog: true,
      fogFast: true,
      hiddenTargets: true,
      timedGate: 6,
      emitters: [{ x: 110, y: 170, angle: 0.05, color: "#4ef2ff" }],
      spouts: [
        { x: 420, y: 55, rate: 0.55 },
        { x: 660, y: 55, rate: 0.55 },
        { x: 900, y: 55, rate: 0.55 }
      ],
      vessels: [
        { x: 420, y: 560, w: 84, h: 70, target: 90, drain: 1.9 },
        { x: 660, y: 560, w: 84, h: 70, target: 110, drain: 2.0 },
        { x: 900, y: 560, w: 84, h: 70, target: 90, drain: 1.9 }
      ],
      optics: [
        { type: "prism", x: 310, y: 190, angle: 0.12, len: 60, movable: true },
        { type: "fresnel", x: 530, y: 200, angle: 0.05, len: 115, movable: true },
        { type: "mirror", x: 780, y: 210, angle: 0.68, len: 110, movable: true }
      ],
      walls: [
        { x1: 540, y1: 420, x2: 540, y2: 640 }
      ],
      checkpoint: { x: 560, y: 595, reached: false }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  },
    {
      name: "IV. The Target Lighthouse",
      timeLimit: 95,
      hint: "Interconnected chambers! Vessel 1 feeds Vessel 2 above 60%—align the Prism, Fresnel & Mirror in sequence.",
      targetLighthouse: { x: 970, y: 185 },
      timedGate: 5,
      emitters: [{ x: 100, y: 470, angle: -0.45, color: "#4ef2ff" }],
      spouts: [
        { x: 420, y: 55, rate: 0.38 },
        { x: 650, y: 55, rate: 0.45 },
        { x: 880, y: 55, rate: 0.4 }
      ],
      vessels: [
        { x: 420, y: 560, w: 86, h: 70, target: 110, drain: 2.5, linkedTo: 1 },
        { x: 650, y: 560, w: 86, h: 70, target: 130, drain: 2.8 },
        { x: 880, y: 560, w: 86, h: 70, target: 110, drain: 2.6 }
      ],
      optics: [
        { type: "fresnel", x: 260, y: 360, angle: -0.4, len: 120, movable: true },
        { type: "prism", x: 470, y: 220, angle: 0.1, len: 60, movable: true, autoRotate: 0.22 },
        { type: "splitter", x: 650, y: 220, angle: 0.65, len: 110, movable: true },
        { type: "mirror", x: 820, y: 220, angle: 0.7, len: 110, movable: true }
      ],
      walls: [
        { x1: 350, y1: 420, x2: 350, y2: 640 },
        { x1: 760, y1: 340, x2: 760, y2: 510 }
      ],
      movingPlatforms: [
        { x: 540, y: 470, w: 105, h: 14, baseX: 540, baseY: 470, axis: "x", range: 65, speed: 1.6 },
        { x: 760, y: 390, w: 95, h: 14, baseX: 760, baseY: 390, axis: "y", range: 50, speed: 1.8 }
      ]
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  },
    {
      name: "V. Chromatic Clockwork",
      timeLimit: 110,
      hint: "FINAL STORM: Activate both Storm Relays (F) & fill all 3 vessels to restore the Main Beacon!",
      fog: true,
      fogFast: true,
      fogUnpredictable: true,
      storm: true,
      hiddenTargets: true,
      timedGate: 6,
      targetLighthouse: { x: 995, y: 185 },
      relays: [
        { x: 250, y: 605, active: false },
        { x: 710, y: 605, active: false }
      ],
      emitters: [
        { x: 100, y: 150, angle: 0.15, color: "#4ef2ff" },
        { x: 100, y: 460, angle: -0.25, color: "#ffcf5c" }
      ],
      spouts: [
        { x: 410, y: 55, rate: 0.45 },
        { x: 650, y: 55, rate: 0.45 },
        { x: 890, y: 55, rate: 0.45 }
      ],
      vessels: [
        { x: 410, y: 560, w: 84, h: 70, target: 110, drain: 2.2, linkedTo: 1 },
        { x: 650, y: 560, w: 84, h: 70, target: 120, drain: 2.3, linkedTo: 2 },
        { x: 890, y: 560, w: 84, h: 70, target: 110, drain: 2.2 }
      ],
      optics: [
        { type: "prism", x: 300, y: 200, angle: 0.15, len: 60, movable: true, autoRotate: 0.18 },
        { type: "fresnel", x: 330, y: 400, angle: -0.2, len: 120, movable: true },
        { type: "prism", x: 530, y: 240, angle: -0.25, len: 60, movable: true, autoRotate: -0.15 },
        { type: "mirror", x: 770, y: 260, angle: 0.68, len: 110, movable: true }
      ],
      walls: [
        { x1: 530, y1: 400, x2: 530, y2: 640 },
        { x1: 770, y1: 370, x2: 770, y2: 520 }
      ],
      movingPlatforms: [
        { x: 310, y: 480, w: 100, h: 14, baseX: 310, baseY: 480, axis: "x", range: 60, speed: 1.5 },
        { x: 770, y: 440, w: 95, h: 14, baseX: 770, baseY: 440, axis: "y", range: 45, speed: 1.7 }
      ],
      hazards: [
        { x: 650, y: 310, r: 14, baseX: 650, baseY: 310, axis: "x", range: 70, speed: 2.0 }
      ],
      dangerZones: [
        { x: 485, y: 622, w: 90, h: 18 }
      ],
      checkpoint: { x: 560, y: 595, reached: false }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
  ];

  // Game State
  let currentLevelIdx = 0;
  let unlockedLevel = 0;
  let levelStars = LEVELS.map(() => 0);
  let score = 0;
  let lives = 3;
  let totalTimeSpent = 0;
  let transitionAlpha = 0;
  let timeLeft = 60;
  let gameState = "menu"; // menu | playing | won | lost
  let levelData = null;
  let droplets = [];
  let particles = [];
  let raySegments = [];
  let selectedOptic = null;
  let draggingOptic = null;
  let dragOffset = { x: 0, y: 0 };
  let keys = {};
  let touchInput = { left: false, right: false, jump: false };
  let lastTime = performance.now();

  // Playable Character (Lighthouse Keeper)
  const player = {
    x: 170,
    y: 580,
    vx: 0,
    vy: 0,
    w: 26,
    h: 42,
    facing: 1,
    grounded: false,
    coyoteTimer: 0,
    walkPhase: 0
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };

  function resetPlayer() {
    if (levelData && levelData.checkpoint && levelData.checkpoint.reached) {
      player.x = levelData.checkpoint.x;
      player.y = levelData.checkpoint.y - 25;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else {
      player.x = 170;
      player.y = 580;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.grounded = false;
    player.coyoteTimer = 0;
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  // Deep clone level
  function loadLevel(idx) {
    currentLevelIdx = (idx + LEVELS.length) % LEVELS.length;
    const src = LEVELS[currentLevelIdx];
    levelData = {
      name: src.name,
      timeLimit: src.timeLimit,
      hint: src.hint || "",
      emitters: src.emitters.map(e => ({ ...e })),
      spouts: src.spouts.map(s => ({ ...s, timer: Math.random() * 0.4, flowMode: 1 })), // 0=paused, 1=normal, 2=fast
      vessels: src.vessels.map(v => ({ ...v, fill: 0, illuminated: false })),
      optics: src.optics.map(o => ({ ...o })),
      walls: src.walls.map(w => ({ ...w })),
      movingPlatforms: (src.movingPlatforms || []).map(p => ({ ...p })),
      hazards: (src.hazards || []).map(h => ({ ...h })),
      dangerZones: (src.dangerZones || []).map(z => ({ ...z })),
      timedGate: src.timedGate || 0,
      fog: !!src.fog,
      fogFast: !!src.fogFast,
      fogUnpredictable: !!src.fogUnpredictable,
      storm: !!src.storm,
      hiddenTargets: !!src.hiddenTargets,
      checkpoint: src.checkpoint ? { ...src.checkpoint } : null,
      targetLighthouse: src.targetLighthouse ? { ...src.targetLighthouse } : null,
      relays: (src.relays || []).map(r => ({ ...r })),
      gate: src.vessels.length > 1 ? { x: W - 90, y: 540, open: false, timer: 0 } : null
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
    timeLeft = src.timeLimit;
    lives = 3;
    droplets = [];
    particles = [];
    transitionAlpha = 1;
    selectedOptic = levelData.optics[0] || null;
    draggingOptic = null;
    resetPlayer();
    levelSubtitle.textContent = levelData.name;
    updateHUD();
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  function updateHUD() {
    scoreVal.textContent = Math.floor(score);
    const fullCount = levelData.vessels.filter(v => v.fill >= v.target).length;
    vesselsVal.textContent = `${fullCount} / ${levelData.vessels.length}`;
    timerVal.textContent = `${Math.ceil(Math.max(0, timeLeft))}s`;
    timerVal.style.color = timeLeft < 12 ? "#ff6b6b" : "#4ef2ff";
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  function showOverlay(title, desc, btnText, nextStateAction) {
    overlayTitle.textContent = title;
    overlayDesc.innerHTML = desc;
    overlayAction.textContent = btnText;
    overlay.classList.remove("hidden");
    overlayAction.onclick = () => {
      sfx.init();
      overlay.classList.add("hidden");
      nextStateAction();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  // Ray-segment intersection
  function intersectRaySegment(rx, ry, rdx, rdy, x1, y1, x2, y2) {
    const v1x = rx - x1;
    const v1y = ry - y1;
    const v2x = x2 - x1;
    const v2y = y2 - y1;
    const v3x = -rdy;
    const v3y = rdx;

    const dot = v2x * v3x + v2y * v3y;
    if (Math.abs(dot) < 1e-6) return null;

    const t1 = (v2x * v1y - v2y * v1x) / dot;
    const t2 = (v1x * v3x + v1y * v3y) / dot;

    if (t1 > 0.5 && t2 >= 0 && t2 <= 1) {
      return {
        t: t1,
        x: rx + rdx * t1,
        y: ry + rdy * t1,
        u: t2 // 0..1 along segment
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    return null;
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  function opticEndpoints(o) {
    const half = o.len / 2;
    const cos = Math.cos(o.angle);
    const sin = Math.sin(o.angle);
    return {
      x1: o.x - cos * half,
      y1: o.y - sin * half,
      x2: o.x + cos * half,
      y2: o.y + sin * half,
      nx: -sin,
      ny: cos
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  // Trace all light rays
  function traceRays() {
    raySegments = [];
    levelData.vessels.forEach(v => (v.illuminated = false));

    const queue = levelData.emitters.map(e => ({
      x: e.x,
      y: e.y,
      dx: Math.cos(e.angle),
      dy: Math.sin(e.angle),
      color: e.color,
      power: 1,
      depth: 0
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }));

    while (queue.length > 0) {
      const ray = queue.shift();
      if (ray.depth > 8) continue;

      let closest = { t: 1600, x: ray.x + ray.dx * 1600, y: ray.y + ray.dy * 1600, type: "none" };

      // Check walls
      for (const w of levelData.walls) {
        const hit = intersectRaySegment(ray.x, ray.y, ray.dx, ray.dy, w.x1, w.y1, w.x2, w.y2);
        if (hit && hit.t < closest.t) {
          closest = { ...hit, type: "wall" };
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

      // Check optics
      for (const o of levelData.optics) {
        const ep = opticEndpoints(o);
        const hit = intersectRaySegment(ray.x, ray.y, ray.dx, ray.dy, ep.x1, ep.y1, ep.x2, ep.y2);
        if (hit && hit.t < closest.t) {
          closest = { ...hit, type: "optic", optic: o, ep };
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

      // Check vessels (illuminate if hit)
      for (const v of levelData.vessels) {
        const hit = intersectRaySegment(
          ray.x, ray.y, ray.dx, ray.dy,
          v.x - v.w / 2, v.y - v.h / 2,
          v.x + v.w / 2, v.y - v.h / 2
        );
        if (hit && hit.t < closest.t) {
          v.illuminated = true;
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

      raySegments.push({
        x1: ray.x,
        y1: ray.y,
        x2: closest.x,
        y2: closest.y,
        color: ray.power > 1 ? "#ffd86b" : ray.color,
        power: ray.power
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });

      if (closest.type === "optic") {
        const o = closest.optic;
        const ep = closest.ep;
        let nx = ep.nx;
        let ny = ep.ny;
        // Ensure normal faces incoming ray
        if (ray.dx * nx + ray.dy * ny > 0) {
          nx = -nx;
          ny = -ny;
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

        if (o.type === "mirror") {
          const dot = ray.dx * nx + ray.dy * ny;
          const rdx = ray.dx - 2 * dot * nx;
          const rdy = ray.dy - 2 * dot * ny;
          queue.push({
            x: closest.x + rdx * 1.5,
            y: closest.y + rdy * 1.5,
            dx: rdx,
            dy: rdy,
            color: ray.color,
            power: ray.power,
            depth: ray.depth + 1
            // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (o.type === "fresnel") {
          // Fresnel lens: bends ray toward focal axis & amplifies power
          const offset = (closest.u - 0.5) * 2; // -1 to 1
          const bendAngle = -offset * 0.28;
          const baseAngle = Math.atan2(ray.dy, ray.dx) + bendAngle;
          const ndx = Math.cos(baseAngle);
          const ndy = Math.sin(baseAngle);
          queue.push({
            x: closest.x + ndx * 2,
            y: closest.y + ndy * 2,
            dx: ndx,
            dy: ndy,
            color: "#ffd86b",
            power: Math.min(2, ray.power + 1),
            depth: ray.depth + 1
            // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (o.type === "prism") {
          // Beacon Prism: redirects beam along prism axis + refracts secondary caustic ray
          const primaryAngle = o.angle + 0.55;
          const secondaryAngle = o.angle - 0.55;
          for (const [ang, col] of [[primaryAngle, "#4ef2ff"], [secondaryAngle, "#ffd86b"]]) {
            const ndx = Math.cos(ang);
            const ndy = Math.sin(ang);
            queue.push({
              x: closest.x + ndx * 2,
              y: closest.y + ndy * 2,
              dx: ndx,
              dy: ndy,
              color: col,
              power: Math.min(2, ray.power + 1),
              depth: ray.depth + 1
              // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });
            // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (o.type === "prism") {
        // Faceted crystal Beacon Prism
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.rotate(o.angle);
        ctx.fillStyle = "rgba(120, 235, 255, 0.25)";
        ctx.strokeStyle = "#4ef2ff";
        ctx.shadowColor = "#4ef2ff";
        ctx.shadowBlur = 16;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.lineTo(20, 16);
        ctx.lineTo(-20, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (o.type === "splitter") {
          // Reflect + Transmit
          const dot = ray.dx * nx + ray.dy * ny;
          const rdx = ray.dx - 2 * dot * nx;
          const rdy = ray.dy - 2 * dot * ny;
          queue.push({
            x: closest.x + rdx * 1.5,
            y: closest.y + rdy * 1.5,
            dx: rdx,
            dy: rdy,
            color: ray.color,
            power: ray.power,
            depth: ray.depth + 1
            // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });
          queue.push({
            x: closest.x + ray.dx * 2,
            y: closest.y + ray.dy * 2,
            dx: ray.dx,
            dy: ray.dy,
            color: ray.color,
            power: ray.power,
            depth: ray.depth + 1
            // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  // Distance from point to segment
  function distPointToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  function spawnParticles(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * 85;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 25,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  // Update simulation
  function update(dt) {
    if (gameState !== "playing") return;

    // Keyboard rotation for selected optic (Q / E) + auto-rotating prisms
    if (selectedOptic) {
      if (keys["KeyQ"]) selectedOptic.angle -= 1.8 * dt;
      if (keys["KeyE"]) selectedOptic.angle += 1.8 * dt;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    for (const o of levelData.optics) {
      if (o.autoRotate && o !== draggingOptic) {
        o.angle += o.autoRotate * dt;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Player movement, jump, gravity & collisions
    const moveLeft = keys["KeyA"] || keys["ArrowLeft"] || touchInput.left;
    const moveRight = keys["KeyD"] || keys["ArrowRight"] || touchInput.right;
    const wantJump = keys["KeyW"] || keys["Space"] || keys["ArrowUp"] || touchInput.jump;

    const accel = 1650;
    const maxSpeed = 270;
    if (moveLeft && !moveRight) {
      player.vx = Math.max(-maxSpeed, player.vx - accel * dt);
      player.facing = -1;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (moveRight && !moveLeft) {
      player.vx = Math.min(maxSpeed, player.vx + accel * dt);
      player.facing = 1;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else {
      player.vx *= Math.pow(0.001, dt);
      if (Math.abs(player.vx) < 4) player.vx = 0;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    if (player.grounded) {
      player.coyoteTimer = 0.1;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    if (wantJump && player.coyoteTimer > 0) {
      player.vy = -470;
      player.grounded = false;
      player.coyoteTimer = 0;
      sfx.playTone(340, 0.09, "sine", 0.05);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    player.vy = Math.min(720, player.vy + 1150 * dt); // gravity

    // Horizontal move + wall bounds
    player.x += player.vx * dt;
    player.x = Math.max(player.w / 2 + 8, Math.min(W - player.w / 2 - 8, player.x));

    // Vertical move + platform/floor collision
    const prevBottom = player.y + player.h / 2;
    player.y += player.vy * dt;
    player.grounded = false;

    const floorY = 636;
    if (player.y + player.h / 2 >= floorY) {
      player.y = floorY - player.h / 2;
      player.vy = 0;
      player.grounded = true;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Update moving platforms
    const nowSec = performance.now() / 1000;
    for (const p of levelData.movingPlatforms) {
      if (p.axis === "x") {
        p.x = p.baseX + Math.sin(nowSec * p.speed) * p.range;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else {
        p.y = p.baseY + Math.sin(nowSec * p.speed) * p.range;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Update moving hazards & check player collision
    for (const h of levelData.hazards) {
      if (h.axis === "x") h.x = h.baseX + Math.sin(nowSec * h.speed) * h.range;
      else h.y = h.baseY + Math.sin(nowSec * h.speed) * h.range;

      if (Math.hypot(player.x - h.x, player.y - h.y) < h.r + 14) {
        timeLeft = Math.max(1, timeLeft - 3);
        resetPlayer();
        sfx.fail();
        spawnParticles(h.x, h.y, "#ff6b6b", 10);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Check dangerous water zones
    for (const z of levelData.dangerZones) {
      if (
        player.x + player.w / 2 > z.x &&
        player.x - player.w / 2 < z.x + z.w &&
        player.y + player.h / 2 >= z.y
      ) {
        timeLeft = Math.max(1, timeLeft - 3);
        resetPlayer();
        sfx.fail();
        spawnParticles(z.x + z.w / 2, z.y, "#ff6b6b", 10);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Coastal vessel platforms & moving platforms (one-way from above)
    if (player.vy >= 0) {
      for (const v of levelData.vessels) {
        const platLeft = v.x - v.w / 2 - 10;
        const platRight = v.x + v.w / 2 + 10;
        const platTop = v.y + v.h / 2 + 2;
        if (
          player.x + player.w / 2 > platLeft &&
          player.x - player.w / 2 < platRight &&
          prevBottom <= platTop + 6 &&
          player.y + player.h / 2 >= platTop
        ) {
          player.y = platTop - player.h / 2;
          player.vy = 0;
          player.grounded = true;
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      for (const p of levelData.movingPlatforms) {
        const platLeft = p.x - p.w / 2;
        const platRight = p.x + p.w / 2;
        const platTop = p.y - p.h / 2;
        if (
          player.x + player.w / 2 > platLeft &&
          player.x - player.w / 2 < platRight &&
          prevBottom <= platTop + 8 &&
          player.y + player.h / 2 >= platTop
        ) {
          player.y = platTop - player.h / 2;
          player.vy = 0;
          player.grounded = true;
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    if (Math.abs(player.vx) > 15 && player.grounded) {
      player.walkPhase += dt * 12;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Checkpoint activation
    if (levelData.checkpoint && !levelData.checkpoint.reached) {
      if (Math.hypot(player.x - levelData.checkpoint.x, player.y - levelData.checkpoint.y) < 40) {
        levelData.checkpoint.reached = true;
        sfx.energize(true);
        spawnParticles(levelData.checkpoint.x, levelData.checkpoint.y - 20, "#4ef2ff", 12);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    timeLeft -= dt;
    totalTimeSpent += dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      gameState = "lost";
      sfx.fail();
      updateHUD();
      showOverlay(
        "Clepsydra Drained",
        "Time ran out before all vessels reached full chronon resonance.",
        "Retry Level",
        () => {
          loadLevel(currentLevelIdx);
          gameState = "playing";
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      );
      return;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    traceRays();

    // Spawn droplets from water-drip siphons
    for (const s of levelData.spouts) {
      if (s.flowMode === 0) continue; // paused
      s.timer -= dt;
      if (s.timer <= 0) {
        s.timer = s.flowMode === 2 ? s.rate * 0.5 : s.rate;
        droplets.push({
          x: s.x + (Math.random() - 0.5) * 6,
          y: s.y + 18,
          vx: (Math.random() - 0.5) * 10,
          vy: 40,
          energized: 0 // 0 = normal, 1 = energized, 2 = supercharged (Fresnel)
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });
        sfx.drip();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Update droplets
    for (let i = droplets.length - 1; i >= 0; i--) {
      const d = droplets[i];
      d.vy += 310 * dt; // gravity
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      // Check if droplet intersects any ray
      for (const seg of raySegments) {
        if (distPointToSeg(d.x, d.y, seg.x1, seg.y1, seg.x2, seg.y2) < 12) {
          if (d.energized < seg.power) {
            d.energized = seg.power;
            sfx.energize(seg.power > 1);
            spawnParticles(d.x, d.y, seg.power > 1 ? "#ffd86b" : "#4ef2ff", 5);
            // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

      // Check vessel collection
      let collected = false;
      for (const v of levelData.vessels) {
        if (
          d.x >= v.x - v.w / 2 &&
          d.x <= v.x + v.w / 2 &&
          d.y >= v.y - v.h / 2 &&
          d.y <= v.y + v.h / 2
        ) {
          if (d.energized > 0) {
            const gain = d.energized === 2 ? 18 : 10;
            v.fill = Math.min(v.target, v.fill + gain);
            score += d.energized === 2 ? 25 : 10;
            sfx.vesselFill();
            spawnParticles(d.x, v.y - v.h / 2, d.energized === 2 ? "#ffd86b" : "#4ef2ff", 7);
            // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else {
            spawnParticles(d.x, v.y - v.h / 2, "#3a5678", 3);
            // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
          collected = true;
          break;
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

      if (collected || d.y > H + 20) {
        droplets.splice(i, 1);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Drain vessels slowly (slower if illuminated) + interconnected overflow
    for (const v of levelData.vessels) {
      if (v.fill > 0 && v.fill < v.target) {
        const drainRate = v.illuminated ? v.drain * 0.35 : v.drain;
        v.fill = Math.max(0, v.fill - drainRate * dt);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      if (typeof v.linkedTo === "number" && v.fill > v.target * 0.6) {
        const targetVessel = levelData.vessels[v.linkedTo];
        if (targetVessel && targetVessel.fill < targetVessel.target) {
          const transfer = 4.5 * dt;
          v.fill = Math.max(0, v.fill - transfer);
          targetVessel.fill = Math.min(targetVessel.target, targetVessel.fill + transfer);
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Check if vessel levels match to open the Chronon Gate
    if (levelData.gate) {
      const pcts = levelData.vessels.map(v => v.fill / v.target);
      const minPct = Math.min(...pcts);
      const maxPct = Math.max(...pcts);
      const matched = minPct >= 0.25 && (maxPct - minPct) <= 0.12;
      if (matched && !levelData.gate.open) {
        levelData.gate.open = true;
        levelData.gate.timer = levelData.timedGate || 0;
        sfx.win();
        spawnParticles(levelData.gate.x, levelData.gate.y, "#ffd86b", 14);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (levelData.gate.open && levelData.timedGate > 0) {
        levelData.gate.timer -= dt;
        if (levelData.gate.timer <= 0) {
          levelData.gate.open = false;
          sfx.fail();
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (!matched) {
        levelData.gate.open = false;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Check win condition (all vessels full + all storm relays activated if present)
    const relaysDone = levelData.relays.length === 0 || levelData.relays.every(r => r.active);
    if (relaysDone && levelData.vessels.every(v => v.fill >= v.target)) {
      gameState = "won";
      const timeBonus = Math.ceil(timeLeft) * 15;
      score += timeBonus;

      // Calculate 1-3 stars based on remaining time
      const timeRatio = timeLeft / levelData.timeLimit;
      const stars = timeRatio >= 0.45 ? 3 : timeRatio >= 0.2 ? 2 : 1;
      levelStars[currentLevelIdx] = Math.max(levelStars[currentLevelIdx], stars);

      // Unlock next level
      if (currentLevelIdx + 1 < LEVELS.length) {
        unlockedLevel = Math.max(unlockedLevel, currentLevelIdx + 1);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

      // Victory particle burst
      for (const v of levelData.vessels) {
        spawnParticles(v.x, v.y - v.h / 2, "#ffd86b", 14);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      if (levelData.gate) {
        spawnParticles(levelData.gate.x, levelData.gate.y, "#4ef2ff", 16);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

      sfx.win();
      updateHUD();
      const starStr = "★".repeat(stars) + "☆".repeat(3 - stars);
      const isLast = currentLevelIdx === LEVELS.length - 1;
      const totalStars = levelStars.reduce((a, b) => a + b, 0);
      const mins = Math.floor(totalTimeSpent / 60);
      const secs = Math.floor(totalTimeSpent % 60).toString().padStart(2, "0");

      showOverlay(
        isLast ? "Lighthouse Beacon Restored!" : "Level Complete!",
        `<div class="victory-stars">${starStr}</div>
         ${isLast
           ? `Congratulations! You braved the storm and synchronized all Clepsydras.<br/><br/>
              <strong>Total Score:</strong> ${Math.floor(score)}<br/>
              <strong>Completion Time:</strong> ${mins}:${secs}<br/>
              <strong>Collected Stars:</strong> ${totalStars} / ${LEVELS.length * 3} ★`
           : `Time Bonus: <strong>+${timeBonus}</strong> • Total Score: <strong>${Math.floor(score)}</strong>`}`,
        isLast ? "Play Again" : "Next Level",
        () => {
          loadLevel(isLast ? 0 : currentLevelIdx + 1);
          if (isLast) {
            score = 0;
            totalTimeSpent = 0;
            // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
          gameState = "playing";
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      );
      return;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    updateHUD();
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  // Coastal environment state for in-game canvas
  const gameStars = Array.from({ length: 45 }, () => ({
    x: Math.random() * W,
    y: Math.random() * (H * 0.55),
    r: 0.6 + Math.random() * 1.3,
    phase: Math.random() * Math.PI * 2
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }));
  let lightningAlpha = 0;
  let nextLightning = 5 + Math.random() * 7;

  // Render scene
  function draw() {
    const t = performance.now() / 1000;
    ctx.clearRect(0, 0, W, H);

    // Coastal twilight sky
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#050a14");
    sky.addColorStop(0.55, "#0c192c");
    sky.addColorStop(1, "#122942");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Atmospheric lightning flash (more frequent in storm)
    if (t > nextLightning) {
      lightningAlpha = levelData && levelData.storm ? 0.45 + Math.random() * 0.25 : 0.28 + Math.random() * 0.22;
      nextLightning = t + (levelData && levelData.storm ? 2.5 + Math.random() * 3.5 : 6 + Math.random() * 9);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    if (lightningAlpha > 0.005) {
      ctx.fillStyle = `rgba(180, 225, 255, ${lightningAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H * 0.65);
      lightningAlpha *= 0.88;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Twinkling stars
    for (const s of gameStars) {
      const a = 0.25 + 0.45 * Math.sin(t * 1.4 + s.phase);
      ctx.fillStyle = `rgba(210, 235, 255, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Distant coastal headland silhouette
    ctx.fillStyle = "rgba(8, 15, 26, 0.72)";
    ctx.beginPath();
    ctx.moveTo(0, 500);
    ctx.lineTo(140, 440);
    ctx.lineTo(310, 475);
    ctx.lineTo(480, 455);
    ctx.lineTo(660, 490);
    ctx.lineTo(860, 445);
    ctx.lineTo(W, 480);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Animated ocean waves at the bottom
    const oceanLayers = [
      { y: 585, amp: 6, freq: 0.015, speed: 1.2, color: "rgba(12, 42, 74, 0.75)" },
      { y: 612, amp: 8, freq: 0.02, speed: 1.7, color: "rgba(18, 66, 110, 0.85)" }
    ];
    for (const w of oceanLayers) {
      ctx.fillStyle = w.color;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 20) {
        ctx.lineTo(x, w.y + Math.sin(x * w.freq + t * w.speed) * w.amp);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Subtle optical grid
    ctx.strokeStyle = "rgba(78, 242, 255, 0.035)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    for (let y = 0; y < H; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    if (!levelData) return;

    // Draw walls
    for (const w of levelData.walls) {
      ctx.save();
      ctx.strokeStyle = "#4b5b73";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
      ctx.stroke();

      ctx.strokeStyle = "#1d2636";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw moving platforms
    for (const p of levelData.movingPlatforms) {
      ctx.save();
      ctx.fillStyle = "#1c2b40";
      ctx.strokeStyle = "#d4a853";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw light rays with glow & prism-refraction bands
    for (const seg of raySegments) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      if (levelData.fog) {
        // Glowing prism-refraction band
        const bandGrad = ctx.createLinearGradient(seg.x1, seg.y1, seg.x2, seg.y2);
        bandGrad.addColorStop(0, "rgba(78, 242, 255, 0.14)");
        bandGrad.addColorStop(0.5, "rgba(255, 216, 107, 0.18)");
        bandGrad.addColorStop(1, "rgba(180, 120, 255, 0.14)");
        ctx.strokeStyle = bandGrad;
        ctx.lineWidth = seg.power > 1 ? 26 : 18;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

      ctx.strokeStyle = seg.color;
      ctx.shadowColor = seg.color;
      ctx.shadowBlur = seg.power > 1 ? 20 : 12;
      ctx.lineWidth = seg.power > 1 ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = seg.power > 1 ? 1.8 : 1;
      ctx.stroke();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw Lighthouse Beacon Prisms (emitters)
    for (const e of levelData.emitters) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);

      // Stone/brass pedestal ring
      ctx.fillStyle = "#1b2738";
      ctx.strokeStyle = "#d4a853";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Prism housing
      ctx.fillStyle = "#d4a853";
      ctx.beginPath();
      ctx.roundRect(-14, -10, 28, 20, 5);
      ctx.fill();

      // Glowing beacon core
      ctx.fillStyle = e.color;
      ctx.shadowColor = e.color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(6, -7);
      ctx.lineTo(6, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw Water-Drip Siphons (spouts with flow valve indicator)
    for (const s of levelData.spouts) {
      ctx.save();
      ctx.fillStyle = "#2b3a52";
      ctx.strokeStyle = s.flowMode === 2 ? "#ffd86b" : s.flowMode === 1 ? "#4ef2ff" : "#64748b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(s.x - 18, s.y - 16);
      ctx.lineTo(s.x + 18, s.y - 16);
      ctx.lineTo(s.x + 8, s.y + 12);
      ctx.lineTo(s.x - 8, s.y + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Valve indicator dot
      ctx.fillStyle = s.flowMode === 2 ? "#ffd86b" : s.flowMode === 1 ? "#4ef2ff" : "#475569";
      ctx.beginPath();
      ctx.arc(s.x, s.y - 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw Chronon Gate (opens when vessel levels match)
    if (levelData.gate) {
      const g = levelData.gate;
      ctx.save();
      ctx.strokeStyle = g.open ? "#ffd86b" : "#4b5b73";
      ctx.lineWidth = 4;
      ctx.strokeRect(g.x - 22, g.y - 48, 44, 96);
      if (!g.open) {
        ctx.fillStyle = "rgba(75, 91, 115, 0.45)";
        ctx.fillRect(g.x - 18, g.y - 44, 36, 88);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else {
        ctx.fillStyle = "rgba(255, 216, 107, 0.18)";
        ctx.fillRect(g.x - 18, g.y - 44, 36, 88);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      ctx.fillStyle = g.open ? "#ffd86b" : "#8fa3bf";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      const label = g.open && levelData.timedGate > 0 ? `OPEN ${Math.ceil(g.timer)}s` : g.open ? "OPEN" : "MATCH";
      ctx.fillText(label, g.x, g.y - 54);
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw dangerous water zones
    for (const z of levelData.dangerZones) {
      ctx.save();
      ctx.fillStyle = "rgba(255, 82, 82, 0.35)";
      ctx.strokeStyle = "#ff6b6b";
      ctx.lineWidth = 2;
      ctx.fillRect(z.x, z.y, z.w, z.h);
      ctx.beginPath();
      ctx.moveTo(z.x, z.y);
      ctx.lineTo(z.x + z.w, z.y);
      ctx.stroke();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw moving obstacles (hazards)
    for (const h of levelData.hazards) {
      ctx.save();
      ctx.fillStyle = "#ff6b6b";
      ctx.shadowColor = "#ff6b6b";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffd86b";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw Target Lighthouse if present
    if (levelData.targetLighthouse) {
      const tl = levelData.targetLighthouse;
      ctx.save();
      ctx.fillStyle = "#1c283b";
      ctx.strokeStyle = "#d4a853";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tl.x - 18, tl.y + 95);
      ctx.lineTo(tl.x - 12, tl.y + 16);
      ctx.lineTo(tl.x + 12, tl.y + 16);
      ctx.lineTo(tl.x + 18, tl.y + 95);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffd86b";
      ctx.shadowColor = "#ffd86b";
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(tl.x, tl.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw coastal platforms & Clepsydra vessels
    for (const v of levelData.vessels) {
      const x = v.x - v.w / 2;
      const y = v.y - v.h / 2;
      const pct = Math.min(1, v.fill / v.target);

      ctx.save();
      // Stone & brass coastal platform beneath vessel
      ctx.fillStyle = "#182334";
      ctx.strokeStyle = "#7a5f2c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x - 10, y + v.h + 2, v.w + 20, 14, 5);
      ctx.fill();
      ctx.stroke();

      // Glass body
      ctx.fillStyle = "rgba(12, 22, 36, 0.85)";
      ctx.strokeStyle = pct >= 1 ? "#ffd86b" : v.illuminated ? "#4ef2ff" : "#d4a853";
      ctx.lineWidth = pct >= 1 ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(x, y, v.w, v.h, 10);
      ctx.fill();
      ctx.stroke();

      // Liquid fill
      if (pct > 0) {
        const fillH = (v.h - 6) * pct;
        const grad = ctx.createLinearGradient(0, y + v.h - fillH, 0, y + v.h);
        grad.addColorStop(0, pct >= 1 ? "#ffd86b" : "#4ef2ff");
        grad.addColorStop(1, pct >= 1 ? "#b87f1e" : "#155e8a");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x + 3, y + v.h - 3 - fillH, v.w - 6, fillH, 7);
        ctx.fill();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

      // Percentage text & side water-level gauge (hidden in thick fog unless illuminated)
      const fogDensity = levelData.fog ? 0.5 + 0.5 * Math.sin(t * 0.7) : 0;
      const showTarget = !levelData.hiddenTargets || v.illuminated || fogDensity < 0.45;
      ctx.fillStyle = "#e8eef7";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(showTarget ? `${Math.round(pct * 100)}%` : "??%", v.x, v.y + 5);

      // Side water-level indicator ticks
      const gx = x + v.w + 5;
      ctx.strokeStyle = "rgba(212, 168, 83, 0.55)";
      ctx.lineWidth = 1.5;
      for (let k = 0; k <= 4; k++) {
        const ty = y + (v.h * k) / 4;
        ctx.beginPath();
        ctx.moveTo(gx, ty);
        ctx.lineTo(gx + (k % 2 === 0 ? 6 : 3), ty);
        ctx.stroke();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw droplets
    for (const d of droplets) {
      ctx.save();
      const color = d.energized === 2 ? "#ffd86b" : d.energized === 1 ? "#4ef2ff" : "#4c6d94";
      ctx.fillStyle = color;
      if (d.energized > 0) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.energized === 2 ? 6.5 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw optics
    for (const o of levelData.optics) {
      const ep = opticEndpoints(o);
      const isSel = o === selectedOptic;
      ctx.save();

      if (isSel) {
        ctx.strokeStyle = "rgba(78, 242, 255, 0.28)";
        ctx.lineWidth = 16;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ep.x1, ep.y1);
        ctx.lineTo(ep.x2, ep.y2);
        ctx.stroke();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

      if (o.type === "mirror") {
        ctx.strokeStyle = "#d4a853";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ep.x1, ep.y1);
        ctx.lineTo(ep.x2, ep.y2);
        ctx.stroke();

        ctx.strokeStyle = "#b8f6ff";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (o.type === "fresnel") {
        ctx.strokeStyle = "#ffd86b";
        ctx.lineWidth = 8;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.moveTo(ep.x1, ep.y1);
        ctx.lineTo(ep.x2, ep.y2);
        ctx.stroke();
        ctx.setLineDash([]);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (o.type === "prism") {
        // Faceted crystal Beacon Prism
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.rotate(o.angle);
        ctx.fillStyle = "rgba(120, 235, 255, 0.25)";
        ctx.strokeStyle = "#4ef2ff";
        ctx.shadowColor = "#4ef2ff";
        ctx.shadowBlur = 16;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.lineTo(20, 16);
        ctx.lineTo(-20, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (o.type === "splitter") {
        ctx.strokeStyle = "#7be8ff";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(ep.x1, ep.y1);
        ctx.lineTo(ep.x2, ep.y2);
        ctx.stroke();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

      // Center pivot
      ctx.fillStyle = isSel ? "#4ef2ff" : "#d4a853";
      ctx.beginPath();
      ctx.arc(o.x, o.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw particles
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw Storm Relays if present
    for (const r of levelData.relays) {
      ctx.save();
      ctx.fillStyle = "#182334";
      ctx.strokeStyle = r.active ? "#4ef2ff" : "#ff6b6b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(r.x - 14, r.y - 22, 28, 36, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = r.active ? "#4ef2ff" : "#ff6b6b";
      ctx.shadowColor = r.active ? "#4ef2ff" : "#ff6b6b";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(r.x, r.y - 6, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw playable character (Lighthouse Keeper)
    drawPlayer();

    // Driving Storm Rain
    if (levelData.storm) {
      ctx.save();
      ctx.strokeStyle = "rgba(160, 215, 255, 0.28)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 55; i++) {
        const rx = ((i * 97 + t * 420) % (W + 80)) - 40;
        const ry = ((i * 61 + t * 680) % (H + 40)) - 20;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 18);
        ctx.stroke();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Draw Checkpoint flag if present
    if (levelData.checkpoint) {
      const cp = levelData.checkpoint;
      ctx.save();
      ctx.strokeStyle = cp.reached ? "#4ef2ff" : "#7a5f2c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cp.x, cp.y + 38);
      ctx.lineTo(cp.x, cp.y - 18);
      ctx.stroke();

      ctx.fillStyle = cp.reached ? "#4ef2ff" : "#d4a853";
      ctx.beginPath();
      ctx.moveTo(cp.x, cp.y - 18);
      ctx.lineTo(cp.x + 18, cp.y - 10);
      ctx.lineTo(cp.x, cp.y - 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Drifting Sea Fog (dynamic visibility, faster/unpredictable in later levels)
    if (levelData.fog) {
      const speedMult = levelData.fogFast ? 1.85 : 1.0;
      const fogWave = levelData.fogUnpredictable
        ? 0.5 * Math.sin(t * 1.1) + 0.35 * Math.cos(t * 2.3)
        : Math.sin(t * 0.7 * speedMult);
      const fogAlpha = Math.max(0.08, Math.min(0.55, 0.28 + 0.24 * fogWave));
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const fx = ((t * (22 + i * 9) * speedMult + i * 310) % (W + 320)) - 160;
        const fy = 180 + i * 110;
        const grad = ctx.createRadialGradient(fx, fy, 30, fx, fy, 260);
        grad.addColorStop(0, `rgba(170, 210, 235, ${fogAlpha.toFixed(3)})`);
        grad.addColorStop(1, "rgba(170, 210, 235, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Warning indicator when gate timer < 3s or level timer < 12s
    if ((levelData.gate && levelData.gate.open && levelData.timedGate > 0 && levelData.gate.timer < 3) || timeLeft < 12) {
      if (Math.sin(t * 10) > 0) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 90, 90, 0.55)";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, W - 6, H - 6);
        ctx.restore();
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Simple on-screen instruction banner for Level 1 (or any level with a hint)
    if (levelData.hint) {
      ctx.save();
      ctx.fillStyle = "rgba(7, 12, 22, 0.72)";
      ctx.strokeStyle = "rgba(212, 168, 83, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 360, 12, 720, 30, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e8eef7";
      ctx.font = "12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(levelData.hint, W / 2, 31);
      ctx.restore();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);

    const bob = player.grounded ? Math.sin(player.walkPhase) * 2 : 0;

    // Cloak / body
    ctx.fillStyle = "#1c2d45";
    ctx.strokeStyle = "#d4a853";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-10, -10 + bob, 20, 26, 6);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = "#f2d6b3";
    ctx.beginPath();
    ctx.arc(0, -16 + bob, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Brass keeper cap
    ctx.fillStyle = "#d4a853";
    ctx.fillRect(-8, -24 + bob, 16, 4);

    // Handheld glowing lantern
    const lx = player.facing * 14;
    ctx.fillStyle = "#4ef2ff";
    ctx.shadowColor = "#4ef2ff";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(lx, 0 + bob, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  // Main loop
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (!mainMenu.classList.contains("hidden")) {
      drawLighthouseMenu(now / 1000);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    update(dt);
    draw();
    requestAnimationFrame(loop);
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  // Animated Lighthouse & Ocean Waves Menu Background
  const menuStars = Array.from({ length: 65 }, () => ({
    x: Math.random() * W,
    y: Math.random() * (H * 0.62),
    r: 0.7 + Math.random() * 1.5,
    phase: Math.random() * Math.PI * 2
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }));
  let highGlow = true;

  function drawLighthouseMenu(t) {
    const c = menuCtx;
    c.clearRect(0, 0, W, H);

    // Night sky gradient
    const sky = c.createLinearGradient(0, 0, 0, H * 0.75);
    sky.addColorStop(0, "#040811");
    sky.addColorStop(0.55, "#0b172a");
    sky.addColorStop(1, "#132944");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);

    // Twinkling stars
    for (const s of menuStars) {
      const alpha = 0.35 + 0.55 * Math.sin(t * 1.6 + s.phase);
      c.fillStyle = `rgba(220, 240, 255, ${alpha.toFixed(2)})`;
      c.beginPath();
      c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      c.fill();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Distant moon
    c.save();
    c.fillStyle = "#eef6ff";
    c.shadowColor = "#9ad8ff";
    c.shadowBlur = 24;
    c.beginPath();
    c.arc(540, 105, 22, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Lighthouse position on right cliff
    const lx = 835;
    const ly = 210;

    // Sweeping Fresnel Lighthouse Beams
    const sweep = Math.sin(t * 0.55) * 0.28 - 0.12;
    c.save();
    c.translate(lx, ly);
    c.globalCompositeOperation = "lighter";

    const drawBeam = (angle, spread, len, alpha) => {
      const grad = c.createLinearGradient(0, 0, Math.cos(angle) * len, Math.sin(angle) * len);
      grad.addColorStop(0, `rgba(255, 228, 140, ${alpha})`);
      grad.addColorStop(0.45, `rgba(78, 242, 255, ${alpha * 0.55})`);
      grad.addColorStop(1, "rgba(78, 242, 255, 0)");
      c.fillStyle = grad;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(Math.cos(angle - spread) * len, Math.sin(angle - spread) * len);
      c.lineTo(Math.cos(angle + spread) * len, Math.sin(angle + spread) * len);
      c.closePath();
      c.fill();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };

    drawBeam(Math.PI + sweep, 0.14, 920, highGlow ? 0.34 : 0.2);
    drawBeam(sweep, 0.11, 420, highGlow ? 0.22 : 0.12);
    c.restore();

    // Rocky cliff
    c.fillStyle = "#0a111c";
    c.beginPath();
    c.moveTo(720, 520);
    c.lineTo(780, 445);
    c.lineTo(905, 445);
    c.lineTo(990, 515);
    c.lineTo(W, 535);
    c.lineTo(W, H);
    c.lineTo(680, H);
    c.closePath();
    c.fill();

    // Lighthouse tower
    c.save();
    const towerGrad = c.createLinearGradient(lx - 26, 0, lx + 26, 0);
    towerGrad.addColorStop(0, "#1c283b");
    towerGrad.addColorStop(0.5, "#334663");
    towerGrad.addColorStop(1, "#131c2b");
    c.fillStyle = towerGrad;
    c.beginPath();
    c.moveTo(lx - 28, 450);
    c.lineTo(lx - 18, ly + 22);
    c.lineTo(lx + 18, ly + 22);
    c.lineTo(lx + 28, 450);
    c.closePath();
    c.fill();

    // Brass gallery & lantern room
    c.fillStyle = "#d4a853";
    c.fillRect(lx - 23, ly + 18, 46, 6);
    c.fillStyle = "#ffd86b";
    c.shadowColor = "#ffd86b";
    c.shadowBlur = highGlow ? 34 : 16;
    c.beginPath();
    c.arc(lx, ly, 15, 0, Math.PI * 2);
    c.fill();

    // Lighthouse dome
    c.shadowBlur = 0;
    c.fillStyle = "#1d2a3d";
    c.beginPath();
    c.arc(lx, ly - 14, 18, Math.PI, 0);
    c.fill();
    c.restore();

    // Animated Ocean Waves (3 layered sine waves)
    const layers = [
      { y: 495, amp: 9, freq: 0.012, speed: 1.1, color: "rgba(14, 42, 74, 0.85)" },
      { y: 525, amp: 12, freq: 0.016, speed: 1.55, color: "rgba(18, 62, 102, 0.88)" },
      { y: 562, amp: 15, freq: 0.02, speed: 2.05, color: "rgba(24, 92, 138, 0.92)" }
    ];
    for (const w of layers) {
      c.fillStyle = w.color;
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= W; x += 16) {
        const y = w.y + Math.sin(x * w.freq + t * w.speed) * w.amp + Math.cos(x * 0.007 - t * 0.8) * 4;
        c.lineTo(x, y);
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      c.lineTo(W, H);
      c.closePath();
      c.fill();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  // Input handling
  function getCanvasPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * W,
      y: ((evt.clientY - rect.top) / rect.height) * H
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  canvas.addEventListener("mousedown", e => {
    sfx.init();
    const pos = getCanvasPos(e);

    // Click beacon prism (emitter) to rotate it
    for (const em of levelData.emitters) {
      if (Math.hypot(pos.x - em.x, pos.y - em.y) < 24) {
        em.angle += 0.2;
        spawnParticles(em.x, em.y, em.color, 5);
        sfx.playTone(720, 0.08, "triangle", 0.05);
        return;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Click water-drip siphon (spout) to cycle flow mode
    for (const sp of levelData.spouts) {
      if (Math.hypot(pos.x - sp.x, pos.y - sp.y) < 24) {
        sp.flowMode = (sp.flowMode + 1) % 3;
        spawnParticles(sp.x, sp.y, "#4ef2ff", 5);
        sfx.playTone(540 + sp.flowMode * 120, 0.08, "sine", 0.05);
        return;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    for (const o of levelData.optics) {
      const ep = opticEndpoints(o);
      if (distPointToSeg(pos.x, pos.y, ep.x1, ep.y1, ep.x2, ep.y2) < 18) {
        selectedOptic = o;
        if (o.movable) {
          draggingOptic = o;
          dragOffset.x = o.x - pos.x;
          dragOffset.y = o.y - pos.y;
          // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
        return;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });

  window.addEventListener("mousemove", e => {
    if (!draggingOptic) return;
    const pos = getCanvasPos(e);
    draggingOptic.x = Math.max(40, Math.min(W - 40, pos.x + dragOffset.x));
    draggingOptic.y = Math.max(40, Math.min(H - 40, pos.y + dragOffset.y));
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });

  window.addEventListener("mouseup", () => {
    draggingOptic = null;
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });

  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    if (selectedOptic) {
      selectedOptic.angle += (e.deltaY > 0 ? 1 : -1) * 0.08;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }, { passive: false });

  function playerInteract() {
    if (gameState !== "playing") return;
    sfx.init();

    // Check nearby Storm Relays
    for (const r of levelData.relays) {
      if (!r.active && Math.hypot(r.x - player.x, r.y - player.y) < 75) {
        r.active = true;
        spawnParticles(r.x, r.y - 10, "#4ef2ff", 14);
        sfx.energize(true);
        return;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Check nearby beacon prism (emitter)
    for (const em of levelData.emitters) {
      if (Math.hypot(em.x - player.x, em.y - player.y) < 95) {
        em.angle += 0.22;
        spawnParticles(em.x, em.y, em.color, 6);
        sfx.playTone(720, 0.09, "triangle", 0.06);
        return;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Check nearby water-drip siphon (spout)
    for (const sp of levelData.spouts) {
      if (Math.hypot(sp.x - player.x, sp.y - player.y) < 95) {
        sp.flowMode = (sp.flowMode + 1) % 3;
        spawnParticles(sp.x, sp.y, "#4ef2ff", 5);
        sfx.playTone(540 + sp.flowMode * 120, 0.09, "sine", 0.05);
        return;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

    // Find nearest optic within 95px and select + rotate it
    let nearest = null;
    let bestDist = 95;
    for (const o of levelData.optics) {
      const d = Math.hypot(o.x - player.x, o.y - player.y);
      if (d < bestDist) {
        bestDist = d;
        nearest = o;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    if (nearest) {
      selectedOptic = nearest;
      nearest.angle += 0.26;
      spawnParticles(nearest.x, nearest.y, "#4ef2ff", 6);
      sfx.playTone(660, 0.1, "triangle", 0.06);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  window.addEventListener("keydown", e => {
    keys[e.code] = true;
    if (e.code === "KeyF" || e.code === "Enter") {
      playerInteract();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (e.code === "KeyR") {
      loadLevel(currentLevelIdx);
      gameState = "playing";
      overlay.classList.add("hidden");
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  } else if (e.code === "KeyM") {
      sfx.muted = !sfx.muted;
      syncSoundButtons();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });

  // Touch Controls wiring
  function bindHoldButton(el, onDown, onUp) {
    if (!el) return;
    const start = e => {
      e.preventDefault();
      sfx.init();
      el.classList.add("active");
      onDown();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
    const end = e => {
      e.preventDefault();
      el.classList.remove("active");
      onUp();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("pointerleave", end);
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  bindHoldButton(document.getElementById("touch-left"), () => (touchInput.left = true), () => (touchInput.left = false));
  bindHoldButton(document.getElementById("touch-right"), () => (touchInput.right = true), () => (touchInput.right = false));
  bindHoldButton(document.getElementById("touch-jump"), () => (touchInput.jump = true), () => (touchInput.jump = false));
  const touchInteractBtn = document.getElementById("touch-interact");
  if (touchInteractBtn) {
    touchInteractBtn.addEventListener("pointerdown", e => {
      e.preventDefault();
      playerInteract();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  window.addEventListener("keyup", e => {
    keys[e.code] = false;
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });

  // HUD Buttons
  btnPrev.onclick = () => {
    loadLevel(currentLevelIdx - 1);
    gameState = "playing";
    overlay.classList.add("hidden");
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
  function togglePause() {
    if (gameState === "playing") {
      gameState = "paused";
      btnPause.textContent = "▶ Resume";
      showOverlay(
        "Game Paused",
        "Take a breather. Your Clepsydra vessels and timers are safely held.",
        "Resume",
        () => {
          gameState = "playing";
          btnPause.textContent = "⏸ Pause";
        }
      );
    } else if (gameState === "paused") {
      overlay.classList.add("hidden");
      gameState = "playing";
      btnPause.textContent = "⏸ Pause";
    }
  }
  btnPause.onclick = togglePause;
    if (currentLevelIdx < unlockedLevel) {
      loadLevel(currentLevelIdx + 1);
      gameState = "playing";
      overlay.classList.add("hidden");
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
  btnReset.onclick = () => {
    loadLevel(currentLevelIdx);
    gameState = "playing";
    overlay.classList.add("hidden");
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
  function syncSoundButtons() {
    btnSound.textContent = sfx.muted ? "🔇" : "🔊";
    menuSound.textContent = sfx.muted ? "🔇 Sound: Off" : "🔊 Sound: On";
    sfx.updateMusicVolume();
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  btnSound.onclick = () => {
    sfx.muted = !sfx.muted;
    syncSoundButtons();
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
  btnHelp.onclick = () => {
    const prevState = gameState;
    gameState = "menu";
    showOverlay(
      "Fresnel Clepsydra",
      "Guide luminous beams through <strong>Mirrors</strong>, <strong>Fresnel Lenses</strong> (gold dashed, 2× power), and <strong>Splitters</strong> to energize falling water droplets and fill all Clepsydra vessels.",
      "Resume",
      () => {
        gameState = prevState === "menu" ? "playing" : prevState;
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }
    );
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };

  overlayMenuBtn.onclick = () => {
    overlay.classList.add("hidden");
    gameState = "menu";
    mainMenu.classList.remove("hidden");
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };

  // Main Menu Actions
  function openMenuModal(title, html) {
    menuModalTitle.textContent = title;
    menuModalBody.innerHTML = html;
    menuModal.classList.remove("hidden");
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }

  menuModalClose.onclick = () => menuModal.classList.add("hidden");

  menuPlay.onclick = () => {
    sfx.init();
    mainMenu.classList.add("hidden");
    loadLevel(currentLevelIdx);
    gameState = "playing";
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };

  menuLevels.onclick = () => {
    sfx.init();
    const listHtml = `<div class="level-grid">${LEVELS.map((lvl, idx) => {
      const locked = idx > unlockedLevel;
      const st = levelStars[idx];
      const starsHtml = st > 0 ? "★".repeat(st) + "☆".repeat(3 - st) : "";
      return `<button class="level-item-btn ${locked ? "locked" : ""}" data-lvl="${idx}" ${locked ? "disabled" : ""}>
        <span>${lvl.name}</span>
        <span>${locked ? "🔒 Locked" : `${starsHtml || `${lvl.vessels.length} Vessels`} • ${lvl.timeLimit}s`}</span>
      </button>`;
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  }).join("")}</div>`;
    openMenuModal("Select Level", listHtml);
    menuModalBody.querySelectorAll(".level-item-btn:not(.locked)").forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.lvl);
        menuModal.classList.add("hidden");
        mainMenu.classList.add("hidden");
        loadLevel(idx);
        gameState = "playing";
        // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  });
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };

  menuInstructions.onclick = () => {
    openMenuModal(
      "Instructions",
      `<p style="color:#8fa3bf;line-height:1.6;margin-bottom:14px;">
        Direct the <strong>Fresnel Light Beams</strong> onto falling water droplets to energize them before they land in the <strong>Clepsydra Vessels</strong>.
      </p>
      <div class="controls-grid">
        <div class="ctrl-item"><kbd>Drag</kbd> Move optics</div>
        <div class="ctrl-item"><kbd>Scroll</kbd> / <kbd>Q E</kbd> Rotate</div>
        <div class="ctrl-item"><kbd>R</kbd> Reset level</div>
        <div class="ctrl-item"><kbd>M</kbd> Mute audio</div>
      </div>`
    );
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };

  menuSound.onclick = () => {
    sfx.init();
    sfx.muted = !sfx.muted;
    syncSoundButtons();
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };

  menuSettings.onclick = () => {
    openMenuModal(
      "Settings",
      `<div class="setting-row">
        <span>SFX Volume</span>
        <input id="set-vol" type="range" min="0" max="1" step="0.05" value="${sfx.volume}" />
      </div>
      <div class="setting-row">
        <span>Music &amp; Ocean Ambience</span>
        <input id="set-music-vol" type="range" min="0" max="1" step="0.05" value="${sfx.musicVolume}" />
      </div>
      <div class="setting-row">
        <span>Lighthouse Glow</span>
        <button id="set-glow" class="hud-btn">${highGlow ? "High" : "Soft"}</button>
      </div>`
    );
    document.getElementById("set-vol").oninput = e => {
      sfx.volume = parseFloat(e.target.value);
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
    document.getElementById("set-music-vol").oninput = e => {
      sfx.musicVolume = parseFloat(e.target.value);
      sfx.updateMusicVolume();
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
    const glowBtn = document.getElementById("set-glow");
    glowBtn.onclick = () => {
      highGlow = !highGlow;
      glowBtn.textContent = highGlow ? "High" : "Soft";
      // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };
    // Smooth level transition fade-in
    if (transitionAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(5, 10, 20, ${transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      transitionAlpha *= 0.88;
    }
  };

  // Boot
  loadLevel(0);
  syncSoundButtons();
  requestAnimationFrame(loop);
})();
