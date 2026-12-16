/**
 * Reusable sea mist, drifting fog banks, atmospheric lighting glow,
 * and animated environmental particles (motes, coastal spray, storm embers).
 */
export class AtmosphereLayer {
    constructor() {
        this.fogBanks = Array.from({ length: 9 }, (_, idx) => ({
            x: Math.random() * 1.35 - 0.18,
            y: 0.57 + (idx % 4) * 0.085,
            rx: 0.24 + Math.random() * 0.22,
            ry: 0.048 + Math.random() * 0.045,
            speed: (0.007 + Math.random() * 0.011) * (idx % 2 === 0 ? 1 : -0.75),
            alpha: 0.09 + Math.random() * 0.08
        }));

        this.particles = [];
        this.rebuildParticles('high');
    }

    rebuildParticles(atmosphereSetting) {
        const count = atmosphereSetting === 'high' ? 78 : 34;
        this.particles = Array.from({ length: count }, () => ({
            x: Math.random(),
            y: Math.random(),
            size: 1.0 + Math.random() * 2.5,
            vx: 0.004 + Math.random() * 0.014,
            vy: -(0.005 + Math.random() * 0.015),
            swayAmp: 0.006 + Math.random() * 0.012,
            swayFreq: 0.6 + Math.random() * 1.3,
            phase: Math.random() * Math.PI * 2,
            warm: Math.random() > 0.42
        }));
    }

    render(ctx, w, h, horizonY, layout, t, theme, atmosphereSetting) {
        if ((theme.fogDensity ?? 1) > 0) {
            this.drawHorizonAtmosphere(ctx, w, h, horizonY, layout, theme);
            this.drawSeaMistAndFog(ctx, w, h, t, theme, atmosphereSetting);
            if (theme.seaFogBands) {
                this.drawSeaFogRefractionBands(ctx, w, h, horizonY, t, theme);
            }
            if (theme.underwaterCaustics) {
                this.drawUnderwaterCaustics(ctx, w, h, horizonY, t);
            }
            if (theme.thunderstorm) {
                this.drawThunderstormEffects(ctx, w, h, horizonY, t);
            }
            if (theme.snowfall) {
                this.drawSnowfallEffect(ctx, w, h, t);
            }
            if (theme.overgrownForest) {
                this.drawForestFireflies(ctx, w, h, horizonY, t);
            }
            if (theme.steampunkCogs) {
                this.drawSteampunkCogs(ctx, w, h, horizonY, t);
            }
            if (theme.floatingIslands) {
                this.drawFloatingIslands(ctx, w, h, horizonY, t);
            }
            if (theme.phantomFog) {
                this.drawSupernaturalFog(ctx, w, h, horizonY, t);
            }
            if (theme.lavaScenery) {
                this.drawVolcanicLavaScenery(ctx, w, h, horizonY, t);
            }
            if (theme.cosmicSpace) {
                this.drawCosmicNebulaDust(ctx, w, h, horizonY, t);
            }
        }
        this.drawParticles(ctx, w, h, t, theme);
    }

    drawSeaFogRefractionBands(ctx, w, h, horizonY, t, theme) {
        ctx.save();
        // Horizontal chromatic sea-fog refraction ribbons sweeping across the coastal mist
        for (let i = 0; i < 4; i++) {
            const bandY = horizonY * (0.58 + i * 0.14) + Math.sin(t * 0.55 + i * 1.4) * 14;
            const driftX = ((t * (16 + i * 7) * (i % 2 === 0 ? 1 : -1)) % w + w) % w;
            const bandHeight = 20 + (i % 2) * 12;

            const ribbon = ctx.createLinearGradient(0, bandY - bandHeight, 0, bandY + bandHeight);
            ribbon.addColorStop(0, 'rgba(92, 230, 255, 0)');
            ribbon.addColorStop(0.45, i % 2 === 0 ? 'rgba(130, 232, 255, 0.10)' : 'rgba(255, 206, 134, 0.08)');
            ribbon.addColorStop(0.55, 'rgba(220, 246, 255, 0.15)');
            ribbon.addColorStop(1, 'rgba(92, 230, 255, 0)');

            ctx.fillStyle = ribbon;
            ctx.fillRect(0, bandY - bandHeight, w, bandHeight * 2);

            // Focused prismatic caustic shimmer inside the sea-fog band
            const shimmerX = (driftX + w * 0.25) % w;
            const shimmer = ctx.createLinearGradient(shimmerX - 95, bandY, shimmerX + 95, bandY);
            shimmer.addColorStop(0, 'rgba(102, 244, 255, 0)');
            shimmer.addColorStop(0.5, i % 2 === 0 ? 'rgba(102, 244, 255, 0.16)' : 'rgba(255, 198, 118, 0.13)');
            shimmer.addColorStop(1, 'rgba(102, 244, 255, 0)');
            ctx.fillStyle = shimmer;
            ctx.fillRect(shimmerX - 95, bandY - 5, 190, 10);
        }
        ctx.restore();
    }

    drawHorizonAtmosphere(ctx, w, h, horizonY, layout, theme) {
        ctx.save();
        // Soft coastal horizon glow
        const horizonHaze = ctx.createLinearGradient(0, horizonY - 55, 0, horizonY + 55);
        horizonHaze.addColorStop(0, 'rgba(20, 62, 92, 0)');
        horizonHaze.addColorStop(0.5, theme.fogTint);
        horizonHaze.addColorStop(1, 'rgba(6, 18, 30, 0)');
        ctx.fillStyle = horizonHaze;
        ctx.fillRect(0, horizonY - 55, w, 110);

        // Warm atmospheric scattering halo around lantern height
        const lanternScatter = ctx.createRadialGradient(
            layout.lanternX,
            layout.lanternY,
            12,
            layout.lanternX,
            layout.lanternY,
            Math.min(w, h) * 0.34
        );
        lanternScatter.addColorStop(0, 'rgba(255, 224, 150, 0.14)');
        lanternScatter.addColorStop(0.45, 'rgba(92, 230, 255, 0.06)');
        lanternScatter.addColorStop(1, 'rgba(92, 230, 255, 0)');
        ctx.fillStyle = lanternScatter;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
    }

    drawSeaMistAndFog(ctx, w, h, t, theme, atmosphereSetting) {
        const settingMul = atmosphereSetting === 'high' ? 1.0 : 0.55;
        const density = (theme.fogDensity || 1.0) * settingMul;

        ctx.save();
        for (const bank of this.fogBanks) {
            const wrappedX = ((bank.x + t * bank.speed) % 1.45 + 1.45) % 1.45 - 0.22;
            const cx = wrappedX * w;
            const cy = bank.y * h;
            const rx = bank.rx * w;
            const ry = bank.ry * h;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(1, ry / rx);
            const alpha = Math.min(0.32, bank.alpha * density);
            const grad = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
            grad.addColorStop(0, `rgba(176, 218, 240, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(116, 174, 208, ${(alpha * 0.45).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(116, 174, 208, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, rx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }

    drawUnderwaterCaustics(ctx, w, h, horizonY, t) {
        ctx.save();
        for (let i = 0; i < 4; i++) {
            const xBase = w * (0.14 + i * 0.24) + Math.sin(t * 0.42 + i * 1.5) * 32;
            const ray = ctx.createLinearGradient(xBase, 0, xBase + 70, horizonY * 1.15);
            ray.addColorStop(0, 'rgba(104, 245, 228, 0.10)');
            ray.addColorStop(0.55, 'rgba(64, 196, 220, 0.05)');
            ray.addColorStop(1, 'rgba(10, 40, 56, 0)');
            ctx.fillStyle = ray;
            ctx.beginPath();
            ctx.moveTo(xBase - 24, 0);
            ctx.lineTo(xBase + 28, 0);
            ctx.lineTo(xBase + 110, horizonY * 1.15);
            ctx.lineTo(xBase + 10, horizonY * 1.15);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    drawThunderstormEffects(ctx, w, h, horizonY, t) {
        ctx.save();
        // Driving diagonal storm rain across sky and sea
        ctx.strokeStyle = 'rgba(174, 224, 255, 0.22)';
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 42; i++) {
            const rx = ((i * 97 + t * 420) % (w + 120)) - 60;
            const ry = ((i * 61 + t * 760) % (h + 80)) - 40;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 14, ry + 32);
            ctx.stroke();
        }

        // Periodic forked lightning bolt & brief thundercloud flash
        const cycle = t % 6.5;
        if (cycle < 0.36) {
            const flashAlpha = (1 - cycle / 0.36) * 0.22;
            ctx.fillStyle = `rgba(195, 232, 255, ${flashAlpha.toFixed(3)})`;
            ctx.fillRect(0, 0, w, horizonY * 1.1);

            const strikeX = w * (0.2 + 0.6 * ((Math.floor(t / 6.5) * 0.37) % 1));
            ctx.strokeStyle = 'rgba(235, 248, 255, 0.92)';
            ctx.lineWidth = 2.6;
            ctx.shadowColor = '#7be6ff';
            ctx.shadowBlur = 14;
            ctx.beginPath();
            let lx = strikeX;
            let ly = 0;
            ctx.moveTo(lx, ly);
            const zig = [18, -24, 22, -16, 26];
            for (let s = 0; s < zig.length; s++) {
                lx += zig[s];
                ly += (horizonY * 0.85) / zig.length;
                ctx.lineTo(lx, ly);
            }
            ctx.stroke();

            // Fork branch
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(strikeX - 6, horizonY * 0.34);
            ctx.lineTo(strikeX - 38, horizonY * 0.56);
            ctx.lineTo(strikeX - 24, horizonY * 0.72);
            ctx.stroke();
        }
        ctx.restore();
    }

    drawSnowfallEffect(ctx, w, h, t) {
        ctx.save();
        ctx.fillStyle = 'rgba(226, 248, 255, 0.72)';
        for (let i = 0; i < 48; i++) {
            const sx = ((i * 79 + Math.sin(t * 1.1 + i) * 26 + t * 28) % w + w) % w;
            const sy = ((i * 43 + t * (48 + (i % 4) * 14)) % h + h) % h;
            const r = 1.2 + (i % 3) * 0.7;
            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    drawForestFireflies(ctx, w, h, horizonY, t) {
        ctx.save();
        // Distant overgrown coastal forest pine silhouettes framing the ruins
        ctx.fillStyle = 'rgba(7, 22, 16, 0.78)';
        for (let i = 0; i < 14; i++) {
            const tx = (i / 13) * w;
            const treeH = 54 + (i % 4) * 24;
            ctx.beginPath();
            ctx.moveTo(tx - 26, horizonY + 4);
            ctx.lineTo(tx, horizonY - treeH);
            ctx.lineTo(tx + 26, horizonY + 4);
            ctx.closePath();
            ctx.fill();
        }
        // Drifting golden forest fireflies & moss spores
        for (let i = 0; i < 24; i++) {
            const fx = ((i * 89 + Math.sin(t * 0.7 + i) * 35) % w + w) % w;
            const fy = horizonY * (0.35 + ((i * 0.17) % 0.65)) + Math.cos(t * 1.3 + i) * 14;
            const pulse = 0.25 + 0.7 * Math.max(0, Math.sin(t * 2.8 + i * 1.4));
            ctx.fillStyle = `rgba(196, 255, 118, ${pulse.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(fx, fy, 2.1, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    drawSteampunkCogs(ctx, w, h, horizonY, t) {
        ctx.save();
        const cogs = [
            { x: w * 0.18, y: horizonY * 0.72, r: 62, teeth: 12, dir: 1 },
            { x: w * 0.27, y: horizonY * 0.82, r: 42, teeth: 9, dir: -1 },
            { x: w * 0.82, y: horizonY * 0.68, r: 74, teeth: 14, dir: -1 }
        ];
        ctx.strokeStyle = 'rgba(220, 164, 78, 0.22)';
        ctx.lineWidth = 2.5;
        for (const cog of cogs) {
            ctx.save();
            ctx.translate(cog.x, cog.y);
            ctx.rotate(t * 0.35 * cog.dir);
            ctx.beginPath();
            ctx.arc(0, 0, cog.r, 0, Math.PI * 2);
            ctx.stroke();
            for (let i = 0; i < cog.teeth; i++) {
                const a = (i / cog.teeth) * Math.PI * 2;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * cog.r, Math.sin(a) * cog.r);
                ctx.lineTo(Math.cos(a) * (cog.r + 9), Math.sin(a) * (cog.r + 9));
                ctx.stroke();
            }
            ctx.restore();
        }
        ctx.restore();
    }

    drawFloatingIslands(ctx, w, h, horizonY, t) {
        ctx.save();
        const islands = [
            { x: w * 0.2, y: horizonY * 0.42, rx: 68, ry: 22, phase: 0.4 },
            { x: w * 0.56, y: horizonY * 0.28, rx: 52, ry: 18, phase: 2.1 },
            { x: w * 0.82, y: horizonY * 0.48, rx: 76, ry: 24, phase: 4.0 }
        ];
        for (const isl of islands) {
            const bobY = isl.y + Math.sin(t * 0.9 + isl.phase) * 8;
            // Levitation aura beneath island
            const glow = ctx.createRadialGradient(isl.x, bobY + isl.ry * 1.4, 4, isl.x, bobY + isl.ry * 1.4, isl.rx);
            glow.addColorStop(0, 'rgba(202, 142, 255, 0.28)');
            glow.addColorStop(1, 'rgba(102, 232, 255, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(isl.x, bobY + isl.ry * 1.1, isl.rx, 0, Math.PI * 2);
            ctx.fill();

            // Craggy floating rock mass
            ctx.fillStyle = '#1d1c3c';
            ctx.strokeStyle = 'rgba(204, 168, 255, 0.32)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(isl.x - isl.rx, bobY);
            ctx.quadraticCurveTo(isl.x, bobY - isl.ry * 0.55, isl.x + isl.rx, bobY);
            ctx.lineTo(isl.x + isl.rx * 0.42, bobY + isl.ry * 1.6);
            ctx.lineTo(isl.x - isl.rx * 0.15, bobY + isl.ry * 2.1);
            ctx.lineTo(isl.x - isl.rx * 0.55, bobY + isl.ry * 1.2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Glowing crystal Spire on island
            ctx.fillStyle = 'rgba(130, 240, 255, 0.65)';
            ctx.beginPath();
            ctx.moveTo(isl.x, bobY - isl.ry * 0.95);
            ctx.lineTo(isl.x + 8, bobY - 2);
            ctx.lineTo(isl.x - 8, bobY - 2);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    drawSupernaturalFog(ctx, w, h, horizonY, t) {
        ctx.save();
        for (let i = 0; i < 4; i++) {
            const wx = (((i * 0.28 + t * 0.04 * (i % 2 === 0 ? 1 : -1)) % 1.3 + 1.3) % 1.3 - 0.15) * w;
            const wy = horizonY * (0.45 + i * 0.16) + Math.sin(t * 0.8 + i * 1.9) * 16;
            const rad = w * 0.24;
            const wisp = ctx.createRadialGradient(wx, wy, 10, wx, wy, rad);
            wisp.addColorStop(0, i % 2 === 0 ? 'rgba(146, 112, 255, 0.18)' : 'rgba(92, 236, 206, 0.14)');
            wisp.addColorStop(1, 'rgba(20, 12, 48, 0)');
            ctx.fillStyle = wisp;
            ctx.beginPath();
            ctx.arc(wx, wy, rad, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    drawVolcanicLavaScenery(ctx, w, h, horizonY, t) {
        ctx.save();
        // Glowing magma fissure along lower volcanic cliffs + heat shimmer
        const magmaGrad = ctx.createLinearGradient(0, horizonY - 22, 0, h);
        magmaGrad.addColorStop(0, 'rgba(255, 88, 28, 0)');
        magmaGrad.addColorStop(0.55, 'rgba(255, 76, 18, 0.16)');
        magmaGrad.addColorStop(1, 'rgba(255, 132, 36, 0.28)');
        ctx.fillStyle = magmaGrad;
        ctx.fillRect(0, horizonY - 22, w, h - (horizonY - 22));

        // Glowing lava cascades down coastal basalt
        ctx.strokeStyle = 'rgba(255, 128, 44, 0.58)';
        ctx.lineWidth = 3.2;
        for (let i = 0; i < 3; i++) {
            const lx = w * (0.12 + i * 0.11);
            ctx.beginPath();
            ctx.moveTo(lx, horizonY + 8);
            ctx.quadraticCurveTo(
                lx + Math.sin(t * 1.4 + i) * 14,
                horizonY + (h - horizonY) * 0.48,
                lx + 18,
                h
            );
            ctx.stroke();
        }
        ctx.restore();
    }

    drawCosmicNebulaDust(ctx, w, h, horizonY, t) {
        ctx.save();
        // Iridescent astral stardust wisps drifting over the cosmic horizon
        for (let i = 0; i < 3; i++) {
            const cx = (((i * 0.35 + t * 0.03) % 1.3 + 1.3) % 1.3 - 0.15) * w;
            const cy = horizonY * (0.45 + i * 0.18) + Math.sin(t * 0.6 + i) * 14;
            const rad = w * 0.22;
            const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
            grad.addColorStop(0, i % 2 === 0 ? 'rgba(182, 134, 255, 0.15)' : 'rgba(92, 236, 255, 0.12)');
            grad.addColorStop(1, 'rgba(12, 8, 36, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, rad, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    drawParticles(ctx, w, h, t, theme) {
        const mode = theme.particleMode || 'motes';
        ctx.save();
        for (const p of this.particles) {
            const speedMul = mode === 'spray' ? 1.45 : mode === 'embers' ? 1.2 : 1.0;
            const px = ((p.x + t * p.vx * speedMul + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp) % 1 + 1) % 1;
            const py = ((p.y + t * p.vy * speedMul) % 1 + 1) % 1;
            const x = px * w;
            const y = py * h;
            const alpha = 0.24 + 0.56 * (0.5 + 0.5 * Math.sin(t * 2.1 + p.phase));

            ctx.globalAlpha = alpha;
            if (mode === 'spray') {
                ctx.fillStyle = p.warm ? 'rgba(170, 238, 255, 0.9)' : theme.particleCool;
                ctx.beginPath();
                ctx.ellipse(x, y, p.size * 1.35, p.size * 0.75, -0.35, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = p.warm ? theme.particleWarm : theme.particleCool;
                ctx.beginPath();
                ctx.arc(x, y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();
    }
}
