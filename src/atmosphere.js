export const PALETTE = {
  midnightNavy: '#07172B',
  deepOcean: '#102E46',
  oceanTeal: '#087E8B',
  crystalCyan: '#35D6E8',
  brassGold: '#E5A83B',
  coral: '#F47769',
  moonlight: '#B8C8DF',
};

export class Atmosphere {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.baseFog = 0.25;
    this.currentFog = 0.25;
    this.heavyFogWarning = false;

    this.stars = Array.from({ length: 55 }, (_, i) => ({
      x: ((i * 197) % width),
      y: ((i * 89) % (height * 0.55)),
      r: (i % 3 === 0) ? 1.8 : 1.0,
      phase: i * 0.7,
    }));

    this.fogParticles = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 113) % width,
      y: height * 0.42 + ((i * 47) % (height * 0.48)),
      radius: 45 + (i % 5) * 24,
      speed: 10 + (i % 4) * 5,
      alpha: 0.035 + (i % 3) * 0.015,
    }));

    this.motes = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 151) % width,
      y: (i * 97) % height,
      vy: -8 - (i % 4) * 4,
      vx: ((i % 2 === 0) ? 1 : -1) * (3 + (i % 3) * 2),
      r: 1.5 + (i % 3) * 0.8,
      phase: i * 0.9,
    }));
  }

  update(dt, baseFogIntensity = 0.25) {
    this.time += dt;
    this.baseFog = baseFogIntensity;
    // Dynamic fog wave that oscillates around the level's base fog intensity
    const wave = Math.sin(this.time * 0.45) * 0.18;
    this.currentFog = Math.min(0.95, Math.max(0, this.baseFog + wave));
    this.heavyFogWarning = this.baseFog >= 0.5 && this.currentFog >= 0.68;

    for (const fog of this.fogParticles) {
      fog.x += fog.speed * dt;
      if (fog.x - fog.radius > this.width) {
        fog.x = -fog.radius;
      }
    }

    for (const mote of this.motes) {
      mote.x += mote.vx * dt;
      mote.y += mote.vy * dt;
      if (mote.y < -10) {
        mote.y = this.height + 10;
      }
      if (mote.x < -10) {
        mote.x = this.width + 10;
      } else if (mote.x > this.width + 10) {
        mote.x = -10;
      }
    }
  }

  renderBackground(ctx, parallaxOffset = 0) {
    // 1. Atmospheric dark ocean sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    skyGrad.addColorStop(0, PALETTE.midnightNavy);
    skyGrad.addColorStop(0.58, PALETTE.deepOcean);
    skyGrad.addColorStop(1, '#092236');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Celestial stars & moon glow
    this.renderCelestialSky(ctx, parallaxOffset * 0.08);

    // 3. Distant coastal cliffs & lighthouse silhouette (parallax layer)
    this.renderLighthouseSilhouette(ctx, parallaxOffset * 0.18);

    // 4. Animated ocean waves
    this.renderOceanWaves(ctx, parallaxOffset * 0.25);

    // 5. Drifting fog particles
    this.renderFog(ctx);
  }

  renderCelestialSky(ctx, offsetX) {
    const moonX = 980 - offsetX;
    const moonY = 128;

    const moonGlow = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 170);
    moonGlow.addColorStop(0, 'rgba(184, 200, 223, 0.34)');
    moonGlow.addColorStop(0.45, 'rgba(53, 214, 232, 0.10)');
    moonGlow.addColorStop(1, 'rgba(7, 23, 43, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 170, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.moonlight;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 28, 0, Math.PI * 2);
    ctx.fill();

    for (const star of this.stars) {
      const twinkle = 0.35 + 0.55 * Math.sin(this.time * 1.8 + star.phase);
      ctx.fillStyle = `rgba(184, 200, 223, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc((star.x - offsetX + this.width) % this.width, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  renderLighthouseSilhouette(ctx, offsetX) {
    const baseX = 210 - offsetX;
    const baseY = 560;

    // Distant headland
    ctx.fillStyle = '#081b2e';
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    ctx.lineTo(0, 520);
    ctx.quadraticCurveTo(150 - offsetX, 465, 320 - offsetX, 535);
    ctx.quadraticCurveTo(540 - offsetX, 565, 760 - offsetX, 540);
    ctx.lineTo(this.width, 560);
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fill();

    // Lighthouse tower
    ctx.fillStyle = '#0b2238';
    ctx.beginPath();
    ctx.moveTo(baseX - 28, baseY);
    ctx.lineTo(baseX - 16, baseY - 190);
    ctx.lineTo(baseX + 16, baseY - 190);
    ctx.lineTo(baseX + 28, baseY);
    ctx.closePath();
    ctx.fill();

    // Brass gallery & lantern room
    ctx.fillStyle = PALETTE.brassGold;
    ctx.fillRect(baseX - 22, baseY - 196, 44, 6);
    ctx.fillStyle = 'rgba(53, 214, 232, 0.85)';
    ctx.fillRect(baseX - 12, baseY - 220, 24, 24);
    ctx.fillStyle = '#0b2238';
    ctx.beginPath();
    ctx.moveTo(baseX - 18, baseY - 220);
    ctx.lineTo(baseX, baseY - 242);
    ctx.lineTo(baseX + 18, baseY - 220);
    ctx.closePath();
    ctx.fill();

    // Rotating Fresnel beam
    const beamAngle = Math.sin(this.time * 0.45) * 0.28 - 0.08;
    const lanternX = baseX;
    const lanternY = baseY - 208;
    const beamLen = 960;

    ctx.save();
    ctx.translate(lanternX, lanternY);
    ctx.rotate(beamAngle);
    const beamGrad = ctx.createLinearGradient(0, 0, beamLen, 0);
    beamGrad.addColorStop(0, 'rgba(53, 214, 232, 0.34)');
    beamGrad.addColorStop(0.5, 'rgba(53, 214, 232, 0.08)');
    beamGrad.addColorStop(1, 'rgba(53, 214, 232, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(beamLen, -135);
    ctx.lineTo(beamLen, 135);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  renderOceanWaves(ctx, offsetX) {
    const layers = [
      { y: 565, amp: 7, freq: 0.012, speed: 1.1, color: 'rgba(8, 126, 139, 0.26)' },
      { y: 590, amp: 9, freq: 0.016, speed: 1.5, color: 'rgba(16, 46, 70, 0.55)' },
      { y: 615, amp: 6, freq: 0.022, speed: 2.0, color: 'rgba(53, 214, 232, 0.14)' },
    ];

    for (const layer of layers) {
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, this.height);
      for (let x = 0; x <= this.width; x += 24) {
        const waveY =
          layer.y +
          Math.sin((x + offsetX) * layer.freq + this.time * layer.speed) * layer.amp;
        ctx.lineTo(x, waveY);
      }
      ctx.lineTo(this.width, this.height);
      ctx.closePath();
      ctx.fill();
    }
  }

  renderFog(ctx) {
    const fogScale = Math.max(0.15, this.currentFog * 1.8);
    for (const fog of this.fogParticles) {
      const alpha = Math.min(0.32, fog.alpha * fogScale);
      const grad = ctx.createRadialGradient(fog.x, fog.y, 4, fog.x, fog.y, fog.radius);
      grad.addColorStop(0, `rgba(184, 200, 223, ${alpha.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(184, 200, 223, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fog.x, fog.y, fog.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  renderForegroundLighting(ctx) {
    // Optical refraction distortion bands when fog is active
    if (this.currentFog > 0.35) {
      ctx.save();
      ctx.strokeStyle = `rgba(53, 214, 232, ${(this.currentFog * 0.08).toFixed(3)})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const y = 260 + i * 110 + Math.sin(this.time * 1.2 + i) * 18;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(this.width * 0.33, y - 14, this.width * 0.66, y + 14, this.width, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Fog warning indicator
    if (this.heavyFogWarning) {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 5);
      ctx.save();
      ctx.fillStyle = `rgba(244, 119, 105, ${(0.12 * pulse).toFixed(3)})`;
      ctx.fillRect(0, 0, this.width, 6);
      ctx.restore();
    }
    // Bioluminescent / celestial motes
    for (const mote of this.motes) {
      const pulse = 0.4 + 0.5 * Math.sin(this.time * 2.4 + mote.phase);
      ctx.fillStyle = `rgba(53, 214, 232, ${(pulse * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle atmospheric vignette
    const vignette = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      this.height * 0.35,
      this.width / 2,
      this.height / 2,
      this.width * 0.72
    );
    vignette.addColorStop(0, 'rgba(7, 23, 43, 0)');
    vignette.addColorStop(1, 'rgba(7, 23, 43, 0.52)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, this.width, this.height);
  }
}
