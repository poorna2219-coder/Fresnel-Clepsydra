/**
 * Reusable coastal sky, moonlit atmosphere, twinkling starfield,
 * optional aurora veil, and moving multi-puff cloud layer.
 */
export class SkyAndCloudsLayer {
    constructor() {
        this.stars = Array.from({ length: 95 }, () => ({
            x: Math.random(),
            y: Math.random() * 0.62,
            r: 0.55 + Math.random() * 1.45,
            phase: Math.random() * Math.PI * 2,
            speed: 0.6 + Math.random() * 1.5
        }));

        this.clouds = this.createClouds(9);
    }

    createClouds(count) {
        return Array.from({ length: count }, (_, idx) => ({
            x: (idx / count) * 1.25 - 0.15,
            y: 0.12 + (idx % 4) * 0.11 + Math.random() * 0.04,
            scale: 0.65 + Math.random() * 0.75,
            speed: 0.006 + Math.random() * 0.008,
            puffs: [
                { ox: -48, oy: 8, rx: 46, ry: 18 },
                { ox: -10, oy: -4, rx: 58, ry: 24 },
                { ox: 36, oy: 4, rx: 44, ry: 19 },
                { ox: 70, oy: 12, rx: 32, ry: 14 }
            ]
        }));
    }

    render(ctx, w, h, horizonY, t, theme) {
        this.drawSky(ctx, w, h, horizonY, theme);
        if (theme.auroraTint) {
            this.drawAurora(ctx, w, horizonY, t, theme.auroraTint);
        }
        if (theme.isDaylight) {
            this.drawSun(ctx, w, h, horizonY, t);
        } else {
            this.drawStars(ctx, w, h, t, theme);
            if (theme.cosmicSpace) {
                this.drawCosmicGalaxiesAndNebula(ctx, w, h, horizonY, t);
            }
            this.drawMoon(ctx, w, h, horizonY, t);
        }
        this.drawMovingClouds(ctx, w, h, t, theme);
    }

    drawSun(ctx, w, h, horizonY, t) {
        const sunX = w * 0.24;
        const sunY = h * 0.18;
        const pulse = 1 + 0.05 * Math.sin(t * 0.8);
        const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.max(w, h) * 0.28);
        halo.addColorStop(0, 'rgba(255, 252, 224, 0.72)');
        halo.addColorStop(0.22, 'rgba(255, 232, 164, 0.32)');
        halo.addColorStop(1, 'rgba(200, 238, 255, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, horizonY);

        const sunR = Math.min(w, h) * 0.03 * pulse;
        ctx.save();
        ctx.fillStyle = '#fff9dc';
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    drawSky(ctx, w, h, horizonY, theme) {
        const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 28);
        sky.addColorStop(0, theme.skyTop);
        sky.addColorStop(0.5, theme.skyMid);
        sky.addColorStop(1, theme.skyHorizon);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, horizonY + 28);
    }

    drawAurora(ctx, w, horizonY, t, auroraTint) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let band = 0; band < 2; band++) {
            const grad = ctx.createLinearGradient(0, horizonY * 0.1, 0, horizonY * 0.72);
            grad.addColorStop(0, 'rgba(92, 230, 255, 0)');
            grad.addColorStop(0.5, auroraTint);
            grad.addColorStop(1, 'rgba(92, 230, 255, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, horizonY * 0.65);
            for (let x = 0; x <= w; x += 28) {
                const y = horizonY * (0.28 + band * 0.12) +
                    Math.sin(x * 0.005 + t * 0.45 + band * 1.8) * 26;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(w, horizonY * 0.75);
            ctx.lineTo(0, horizonY * 0.75);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    drawStars(ctx, w, h, t, theme = {}) {
        ctx.save();
        for (const s of this.stars) {
            const alpha = (theme.cosmicSpace ? 0.35 : 0.2) + 0.6 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
            ctx.fillStyle = theme.cosmicSpace && s.r > 1.3
                ? `rgba(255, 222, 168, ${alpha.toFixed(3)})`
                : `rgba(226, 242, 255, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(s.x * w, s.y * h, theme.cosmicSpace ? s.r * 1.25 : s.r, 0, Math.PI * 2);
            ctx.fill();
        }
        if (theme.cosmicSpace) {
            // Extra deep-space star cluster shimmer
            for (let i = 0; i < 45; i++) {
                const sx = ((i * 197 + 53) % 997) / 997 * w;
                const sy = ((i * 131 + 29) % 991) / 991 * (h * 0.64);
                const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * (1.2 + (i % 5) * 0.3) + i));
                ctx.fillStyle = i % 2 === 0 ? `rgba(148, 232, 255, ${tw.toFixed(2)})` : `rgba(218, 178, 255, ${tw.toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(sx, sy, 0.9 + (i % 3) * 0.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();
    }

    drawCosmicGalaxiesAndNebula(ctx, w, h, horizonY, t) {
        ctx.save();
        // Diagonal glowing Milky Way / Nebula band across the night sky
        const band = ctx.createLinearGradient(0, 0, w, horizonY);
        band.addColorStop(0, 'rgba(92, 68, 212, 0)');
        band.addColorStop(0.35, 'rgba(134, 88, 255, 0.16)');
        band.addColorStop(0.65, 'rgba(72, 206, 255, 0.14)');
        band.addColorStop(1, 'rgba(32, 18, 86, 0)');
        ctx.fillStyle = band;
        ctx.fillRect(0, 0, w, horizonY);

        // Two rotating spiral galaxies high in the cosmic sky
        for (const [gxFrac, gyFrac, rad, hueA, hueB, rotSpeed] of [
            [0.68, 0.22, Math.min(w, h) * 0.11, 'rgba(216, 166, 255, 0.34)', 'rgba(98, 236, 255, 0.22)', 0.08],
            [0.38, 0.30, Math.min(w, h) * 0.075, 'rgba(255, 212, 138, 0.32)', 'rgba(162, 132, 255, 0.22)', -0.11]
        ]) {
            const gx = w * gxFrac;
            const gy = h * gyFrac;
            const coreGlow = ctx.createRadialGradient(gx, gy, 2, gx, gy, rad);
            coreGlow.addColorStop(0, 'rgba(255, 248, 230, 0.72)');
            coreGlow.addColorStop(0.35, hueA);
            coreGlow.addColorStop(0.75, hueB);
            coreGlow.addColorStop(1, 'rgba(12, 8, 36, 0)');
            ctx.fillStyle = coreGlow;
            ctx.beginPath();
            ctx.arc(gx, gy, rad, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            ctx.translate(gx, gy);
            ctx.rotate(t * rotSpeed);
            ctx.scale(1.35, 0.56);
            ctx.strokeStyle = hueA;
            ctx.lineWidth = 1.6;
            for (let arm = 0; arm < 2; arm++) {
                ctx.beginPath();
                for (let a = 0; a < Math.PI * 2.2; a += 0.25) {
                    const r = (a / (Math.PI * 2.2)) * rad * 0.78;
                    const px = Math.cos(a + arm * Math.PI) * r;
                    const py = Math.sin(a + arm * Math.PI) * r;
                    if (a === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.stroke();
            }
            ctx.restore();
        }
        ctx.restore();
    }

    drawMoon(ctx, w, h, horizonY, t) {
        const moonX = w * 0.24;
        const moonY = h * 0.18;
        const halo = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, Math.max(w, h) * 0.22);
        halo.addColorStop(0, 'rgba(222, 242, 255, 0.26)');
        halo.addColorStop(0.3, 'rgba(92, 230, 255, 0.09)');
        halo.addColorStop(1, 'rgba(9, 25, 44, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, horizonY);

        const moonPulse = 0.86 + 0.06 * Math.sin(t * 0.7);
        const moonR = Math.min(w, h) * 0.022;
        ctx.save();
        const moonBody = ctx.createRadialGradient(
            moonX - moonR * 0.25,
            moonY - moonR * 0.25,
            moonR * 0.12,
            moonX,
            moonY,
            moonR
        );
        moonBody.addColorStop(0, `rgba(255, 252, 242, ${moonPulse})`);
        moonBody.addColorStop(0.75, `rgba(212, 234, 248, ${(moonPulse * 0.7).toFixed(3)})`);
        moonBody.addColorStop(1, 'rgba(160, 205, 235, 0)');
        ctx.fillStyle = moonBody;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    drawMovingClouds(ctx, w, h, t, theme) {
        const activeCount = Math.min(this.clouds.length, theme.cloudCount || 7);
        ctx.save();
        for (let i = 0; i < activeCount; i++) {
            const c = this.clouds[i];
            const normX = ((c.x + t * c.speed * (theme.cloudSpeed || 1)) % 1.35 + 1.35) % 1.35 - 0.18;
            const cx = normX * w;
            const cy = c.y * h;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(c.scale, c.scale);

            for (const puff of c.puffs) {
                ctx.save();
                ctx.translate(puff.ox, puff.oy);
                ctx.scale(1, puff.ry / puff.rx);
                const puffGrad = ctx.createRadialGradient(0, 0, puff.rx * 0.15, 0, 0, puff.rx);
                puffGrad.addColorStop(0, theme.cloudColor);
                puffGrad.addColorStop(1, 'rgba(130, 175, 210, 0)');
                ctx.fillStyle = puffGrad;
                ctx.beginPath();
                ctx.arc(0, 0, puff.rx, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            ctx.restore();
        }
        ctx.restore();
    }
}
