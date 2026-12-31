(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  // HUD elements
  const levelSubtitle = document.getElementById("level-subtitle");
  const scoreVal = document.getElementById("score-val");
  const vesselsVal = document.getElementById("vessels-val");
  const timerVal = document.getElementById("timer-val");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayDesc = document.getElementById("overlay-desc");
  const overlayAction = document.getElementById("overlay-action");

  const btnPrev = document.getElementById("btn-prev-level");
  const btnReset = document.getElementById("btn-reset");
  const btnNext = document.getElementById("btn-next-level");
  const btnSound = document.getElementById("btn-sound");
  const btnHelp = document.getElementById("btn-help");

  // Audio synthesizer (zero external assets)
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }
    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    }
    playTone(freq, duration = 0.12, type = "sine", vol = 0.08) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }
    drip() {
      this.playTone(620 + Math.random() * 180, 0.08, "sine", 0.03);
    }
    energize(supercharged) {
      this.playTone(supercharged ? 987.77 : 783.99, 0.14, "triangle", 0.06);
    }
    vesselFill() {
      this.playTone(523.25, 0.18, "sine", 0.07);
    }
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        setTimeout(() => this.playTone(n, 0.28, "triangle", 0.09), i * 95);
      });
    }
    fail() {
      this.playTone(220, 0.35, "sawtooth", 0.06);
    }
  }
  const sfx = new SoundFX();

  // Level Definitions
  const LEVELS = [
    {
      name: "I. First Light",
      timeLimit: 60,
      emitters: [{ x: 110, y: 210, angle: 0.18, color: "#4ef2ff" }],
      spouts: [{ x: 640, y: 55, rate: 0.55 }],
      vessels: [{ x: 640, y: 560, w: 96, h: 74, target: 100, drain: 1.5 }],
      optics: [
        { type: "mirror", x: 360, y: 270, angle: -0.55, len: 110, movable: true }
      ],
      walls: []
    },
    {
      name: "II. The Fresnel Focus",
      timeLimit: 65,
      emitters: [{ x: 100, y: 310, angle: -0.1, color: "#4ef2ff" }],
      spouts: [{ x: 760, y: 55, rate: 0.5 }],
      vessels: [{ x: 760, y: 560, w: 96, h: 74, target: 120, drain: 2.2 }],
      optics: [
        { type: "fresnel", x: 350, y: 290, angle: 0.05, len: 120, movable: true },
        { type: "mirror", x: 560, y: 260, angle: 0.65, len: 105, movable: true }
      ],
      walls: [
        { x1: 450, y1: 380, x2: 450, y2: 640 }
      ]
    },
    {
      name: "III. Twin Vessels",
      timeLimit: 75,
      emitters: [{ x: 110, y: 170, angle: 0.05, color: "#4ef2ff" }],
      spouts: [
        { x: 470, y: 55, rate: 0.6 },
        { x: 850, y: 55, rate: 0.6 }
      ],
      vessels: [
        { x: 470, y: 560, w: 90, h: 72, target: 100, drain: 1.8 },
        { x: 850, y: 560, w: 90, h: 72, target: 100, drain: 1.8 }
      ],
      optics: [
        { type: "splitter", x: 330, y: 190, angle: 0.72, len: 110, movable: true },
        { type: "mirror", x: 650, y: 200, angle: 0.68, len: 110, movable: true }
      ],
      walls: []
    },
    {
      name: "IV. Cascading Clepsydra",
      timeLimit: 80,
      emitters: [{ x: 100, y: 470, angle: -0.45, color: "#4ef2ff" }],
      spouts: [
        { x: 520, y: 55, rate: 0.55 },
        { x: 860, y: 55, rate: 0.55 }
      ],
      vessels: [
        { x: 520, y: 560, w: 90, h: 72, target: 110, drain: 2.0 },
        { x: 860, y: 560, w: 90, h: 72, target: 110, drain: 2.0 }
      ],
      optics: [
        { type: "fresnel", x: 290, y: 360, angle: -0.4, len: 120, movable: true },
        { type: "splitter", x: 520, y: 230, angle: 0.15, len: 110, movable: true },
        { type: "mirror", x: 740, y: 230, angle: 0.7, len: 110, movable: true }
      ],
      walls: [
        { x1: 380, y1: 420, x2: 380, y2: 640 },
        { x1: 680, y1: 340, x2: 680, y2: 510 }
      ]
    },
    {
      name: "V. Chromatic Clockwork",
      timeLimit: 90,
      emitters: [
        { x: 100, y: 150, angle: 0.15, color: "#4ef2ff" },
        { x: 100, y: 460, angle: -0.25, color: "#ffcf5c" }
      ],
      spouts: [
        { x: 430, y: 55, rate: 0.6 },
        { x: 670, y: 55, rate: 0.6 },
        { x: 910, y: 55, rate: 0.6 }
      ],
      vessels: [
        { x: 430, y: 560, w: 84, h: 70, target: 100, drain: 2.1 },
        { x: 670, y: 560, w: 84, h: 70, target: 100, drain: 2.1 },
        { x: 910, y: 560, w: 84, h: 70, target: 100, drain: 2.1 }
      ],
      optics: [
        { type: "splitter", x: 310, y: 200, angle: 0.6, len: 110, movable: true },
        { type: "fresnel", x: 340, y: 400, angle: -0.2, len: 120, movable: true },
        { type: "mirror", x: 560, y: 250, angle: 0.25, len: 110, movable: true },
        { type: "mirror", x: 790, y: 310, angle: -0.6, len: 110, movable: true }
      ],
      walls: [
        { x1: 550, y1: 400, x2: 550, y2: 640 }
      ]
    }
  ];

  // Game State
  let currentLevelIdx = 0;
  let score = 0;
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
  let lastTime = performance.now();

  // Deep clone level
  function loadLevel(idx) {
    currentLevelIdx = (idx + LEVELS.length) % LEVELS.length;
    const src = LEVELS[currentLevelIdx];
    levelData = {
      name: src.name,
      timeLimit: src.timeLimit,
      emitters: src.emitters.map(e => ({ ...e })),
      spouts: src.spouts.map(s => ({ ...s, timer: Math.random() * 0.4 })),
      vessels: src.vessels.map(v => ({ ...v, fill: 0, illuminated: false })),
      optics: src.optics.map(o => ({ ...o })),
      walls: src.walls.map(w => ({ ...w }))
    };
    timeLeft = src.timeLimit;
    droplets = [];
    particles = [];
    selectedOptic = levelData.optics[0] || null;
    draggingOptic = null;
    levelSubtitle.textContent = levelData.name;
    updateHUD();
  }

  function updateHUD() {
    scoreVal.textContent = Math.floor(score);
    const fullCount = levelData.vessels.filter(v => v.fill >= v.target).length;
    vesselsVal.textContent = `${fullCount} / ${levelData.vessels.length}`;
    timerVal.textContent = `${Math.ceil(Math.max(0, timeLeft))}s`;
    timerVal.style.color = timeLeft < 12 ? "#ff6b6b" : "#4ef2ff";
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
    };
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
      };
    }
    return null;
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
    };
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
        }
      }

      // Check optics
      for (const o of levelData.optics) {
        const ep = opticEndpoints(o);
        const hit = intersectRaySegment(ray.x, ray.y, ray.dx, ray.dy, ep.x1, ep.y1, ep.x2, ep.y2);
        if (hit && hit.t < closest.t) {
          closest = { ...hit, type: "optic", optic: o, ep };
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
        }
      }

      raySegments.push({
        x1: ray.x,
        y1: ray.y,
        x2: closest.x,
        y2: closest.y,
        color: ray.power > 1 ? "#ffd86b" : ray.color,
        power: ray.power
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
          });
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
          });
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
          });
          queue.push({
            x: closest.x + ray.dx * 2,
            y: closest.y + ray.dy * 2,
            dx: ray.dx,
            dy: ray.dy,
            color: ray.color,
            power: ray.power,
            depth: ray.depth + 1
          });
        }
      }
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
      });
    }
  }

  // Update simulation
  function update(dt) {
    if (gameState !== "playing") return;

    // Keyboard rotation for selected optic
    if (selectedOptic) {
      if (keys["KeyQ"] || keys["ArrowLeft"]) selectedOptic.angle -= 1.8 * dt;
      if (keys["KeyE"] || keys["ArrowRight"]) selectedOptic.angle += 1.8 * dt;
    }

    timeLeft -= dt;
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
        }
      );
      return;
    }

    traceRays();

    // Spawn droplets from spouts
    for (const s of levelData.spouts) {
      s.timer -= dt;
      if (s.timer <= 0) {
        s.timer = s.rate;
        droplets.push({
          x: s.x + (Math.random() - 0.5) * 6,
          y: s.y + 18,
          vx: (Math.random() - 0.5) * 10,
          vy: 40,
          energized: 0 // 0 = normal, 1 = energized, 2 = supercharged (Fresnel)
        });
        sfx.drip();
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
          }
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
          } else {
            spawnParticles(d.x, v.y - v.h / 2, "#3a5678", 3);
          }
          collected = true;
          break;
        }
      }

      if (collected || d.y > H + 20) {
        droplets.splice(i, 1);
      }
    }

    // Drain vessels slowly (slower if illuminated)
    for (const v of levelData.vessels) {
      if (v.fill > 0 && v.fill < v.target) {
        const drainRate = v.illuminated ? v.drain * 0.35 : v.drain;
        v.fill = Math.max(0, v.fill - drainRate * dt);
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Check win condition
    if (levelData.vessels.every(v => v.fill >= v.target)) {
      gameState = "won";
      score += Math.ceil(timeLeft) * 15;
      sfx.win();
      updateHUD();
      const isLast = currentLevelIdx === LEVELS.length - 1;
      showOverlay(
        isLast ? "Master Clepsydra Synchronized!" : "Level Complete!",
        isLast
          ? `All optical water-clocks are in harmonic resonance! Final Score: <strong>${Math.floor(score)}</strong>`
          : `Vessels charged with <strong>${Math.ceil(timeLeft)}s</strong> remaining.`,
        isLast ? "Play Again" : "Next Level",
        () => {
          loadLevel(isLast ? 0 : currentLevelIdx + 1);
          if (isLast) score = 0;
          gameState = "playing";
        }
      );
      return;
    }

    updateHUD();
  }

  // Render scene
  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Subtle blueprint grid
    ctx.strokeStyle = "rgba(78, 242, 255, 0.04)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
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
    }

    // Draw light rays with glow
    for (const seg of raySegments) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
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
    }

    // Draw emitters
    for (const e of levelData.emitters) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle);
      ctx.fillStyle = "#d4a853";
      ctx.strokeStyle = "#7a5f2c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-18, -12, 32, 24, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = e.color;
      ctx.shadowColor = e.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(12, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw spouts
    for (const s of levelData.spouts) {
      ctx.save();
      ctx.fillStyle = "#2b3a52";
      ctx.strokeStyle = "#d4a853";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x - 18, s.y - 16);
      ctx.lineTo(s.x + 18, s.y - 16);
      ctx.lineTo(s.x + 8, s.y + 12);
      ctx.lineTo(s.x - 8, s.y + 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Draw vessels
    for (const v of levelData.vessels) {
      const x = v.x - v.w / 2;
      const y = v.y - v.h / 2;
      const pct = Math.min(1, v.fill / v.target);

      ctx.save();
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
      }

      // Percentage text
      ctx.fillStyle = "#e8eef7";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${Math.round(pct * 100)}%`, v.x, v.y + 5);
      ctx.restore();
    }

    // Draw droplets
    for (const d of droplets) {
      ctx.save();
      const color = d.energized === 2 ? "#ffd86b" : d.energized === 1 ? "#4ef2ff" : "#4c6d94";
      ctx.fillStyle = color;
      if (d.energized > 0) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.energized === 2 ? 6.5 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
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
      } else if (o.type === "fresnel") {
        ctx.strokeStyle = "#ffd86b";
        ctx.lineWidth = 8;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.moveTo(ep.x1, ep.y1);
        ctx.lineTo(ep.x2, ep.y2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (o.type === "splitter") {
        ctx.strokeStyle = "#7be8ff";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(ep.x1, ep.y1);
        ctx.lineTo(ep.x2, ep.y2);
        ctx.stroke();
      }

      // Center pivot
      ctx.fillStyle = isSel ? "#4ef2ff" : "#d4a853";
      ctx.beginPath();
      ctx.arc(o.x, o.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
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
    }
  }

  // Main loop
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // Input handling
  function getCanvasPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * W,
      y: ((evt.clientY - rect.top) / rect.height) * H
    };
  }

  canvas.addEventListener("mousedown", e => {
    sfx.init();
    const pos = getCanvasPos(e);
    for (const o of levelData.optics) {
      const ep = opticEndpoints(o);
      if (distPointToSeg(pos.x, pos.y, ep.x1, ep.y1, ep.x2, ep.y2) < 18) {
        selectedOptic = o;
        if (o.movable) {
          draggingOptic = o;
          dragOffset.x = o.x - pos.x;
          dragOffset.y = o.y - pos.y;
        }
        return;
      }
    }
  });

  window.addEventListener("mousemove", e => {
    if (!draggingOptic) return;
    const pos = getCanvasPos(e);
    draggingOptic.x = Math.max(40, Math.min(W - 40, pos.x + dragOffset.x));
    draggingOptic.y = Math.max(40, Math.min(H - 40, pos.y + dragOffset.y));
  });

  window.addEventListener("mouseup", () => {
    draggingOptic = null;
  });

  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    if (selectedOptic) {
      selectedOptic.angle += (e.deltaY > 0 ? 1 : -1) * 0.08;
    }
  }, { passive: false });

  window.addEventListener("keydown", e => {
    keys[e.code] = true;
    if (e.code === "KeyR") {
      loadLevel(currentLevelIdx);
      gameState = "playing";
      overlay.classList.add("hidden");
    } else if (e.code === "KeyM") {
      sfx.muted = !sfx.muted;
      btnSound.textContent = sfx.muted ? "🔇" : "🔊";
    }
  });

  window.addEventListener("keyup", e => {
    keys[e.code] = false;
  });

  // HUD Buttons
  btnPrev.onclick = () => {
    loadLevel(currentLevelIdx - 1);
    gameState = "playing";
    overlay.classList.add("hidden");
  };
  btnNext.onclick = () => {
    loadLevel(currentLevelIdx + 1);
    gameState = "playing";
    overlay.classList.add("hidden");
  };
  btnReset.onclick = () => {
    loadLevel(currentLevelIdx);
    gameState = "playing";
    overlay.classList.add("hidden");
  };
  btnSound.onclick = () => {
    sfx.muted = !sfx.muted;
    btnSound.textContent = sfx.muted ? "🔇" : "🔊";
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
      }
    );
  };

  // Boot
  loadLevel(0);
  overlayAction.onclick = () => {
    sfx.init();
    overlay.classList.add("hidden");
    gameState = "playing";
  };
  requestAnimationFrame(loop);
})();
