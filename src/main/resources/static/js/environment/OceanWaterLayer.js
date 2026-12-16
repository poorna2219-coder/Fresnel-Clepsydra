/**
 * Reusable ocean wave simulation with multi-layered swells, crest foam,
 * shoreline sea-spray, and realistic shimmering reflections of the moon,
 * lighthouse tower, and sweeping Fresnel beam.
 */
export class OceanWaterLayer {
    render(ctx, w, h, horizonY, layout, beamAngle, t, theme) {
        const ampScale = theme.waveAmplitude || 1.0;
        const speedScale = theme.waveSpeed || 1.0;

        // Base sea reflection backdrop from horizon down
        const seaBase = ctx.createLinearGradient(0, horizonY, 0, h);
        seaBase.addColorStop(0, theme.waveTop);
        seaBase.addColorStop(0.45, theme.waveMid);
        seaBase.addColorStop(1, theme.waveDeep);
        ctx.fillStyle = seaBase;
        ctx.fillRect(0, horizonY - 2, w, h - horizonY + 2);

        // Inverted soft water reflection of the lighthouse & warm lantern/cottage
        this.drawLighthouseWaterReflection(ctx, h, horizonY, layout, t);

        // Horizontal focal position of rotating lighthouse beam reflection on the water
        const beamFocusX = Math.max(
            w * 0.08,
            Math.min(w * 0.78, layout.lanternX + Math.cos(beamAngle) * w * 0.44)
        );
        const moonX = w * 0.24;

        const layers = [
            { yOffset: 0, amp: 4.5 * ampScale, freq: 0.011, speed: 0.9 * speedScale, top: theme.waveTop, bottom: theme.waveMid, crest: theme.foamColor },
            { yOffset: h * 0.058, amp: 7.5 * ampScale, freq: 0.015, speed: 1.3 * speedScale, top: theme.waveMid, bottom: '#04121f', crest: theme.foamColor },
            { yOffset: h * 0.125, amp: 10.5 * ampScale, freq: 0.018, speed: 1.75 * speedScale, top: '#061a2b', bottom: '#030c17', crest: 'rgba(246, 201, 107, 0.2)' },
            { yOffset: h * 0.2, amp: 13.5 * ampScale, freq: 0.013, speed: 2.2 * speedScale, top: '#04111d', bottom: theme.waveDeep, crest: 'rgba(130, 232, 255, 0.22)' }
        ];

        layers.forEach((layer, idx) => {
            const baseY = horizonY + layer.yOffset;
            const grad = ctx.createLinearGradient(0, baseY - layer.amp, 0, h);
            grad.addColorStop(0, layer.top);
            grad.addColorStop(1, layer.bottom);

            ctx.save();
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, h);

            const step = 12;
            for (let x = 0; x <= w + step; x += step) {
                const waveY = this.waveHeight(x, baseY, layer.amp, layer.freq, layer.speed, idx, t);
                ctx.lineTo(x, waveY);
            }
            ctx.lineTo(w, h);
            ctx.closePath();
            ctx.fill();

            // Wave crest foam line
            ctx.strokeStyle = layer.crest;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            for (let x = 0; x <= w + step; x += step) {
                const waveY = this.waveHeight(x, baseY, layer.amp, layer.freq, layer.speed, idx, t);
                if (x === 0) {
                    ctx.moveTo(x, waveY);
                } else {
                    ctx.lineTo(x, waveY);
                }
            }
            ctx.stroke();

            // Shimmering water reflections from beam & moon
            this.drawWaterSpecularGlints(ctx, baseY, layer.amp, idx, beamFocusX, moonX, t);
            ctx.restore();
        });
    }

    waveHeight(x, baseY, amp, freq, speed, idx, t) {
        return (
            baseY +
            Math.sin(x * freq + t * speed + idx * 1.35) * amp +
            Math.cos(x * freq * 0.52 - t * speed * 0.72) * (amp * 0.45)
        );
    }

    drawLighthouseWaterReflection(ctx, h, horizonY, layout, t) {
        const { baseX } = layout;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // Reflected golden column shimmer under the lighthouse tower
        const waterDepth = h - horizonY;
        const grad = ctx.createLinearGradient(0, horizonY, 0, horizonY + waterDepth * 0.72);
        grad.addColorStop(0, 'rgba(247, 212, 130, 0.22)');
        grad.addColorStop(0.5, 'rgba(92, 230, 255, 0.11)');
        grad.addColorStop(1, 'rgba(92, 230, 255, 0)');

        ctx.fillStyle = grad;
        for (let row = 0; row < 9; row++) {
            const ry = horizonY + 8 + row * (waterDepth * 0.065);
            const sway = Math.sin(t * 2.4 + row * 0.9) * (6 + row * 1.4);
            const rw = 26 + row * 4;
            ctx.fillRect(baseX - rw * 0.5 + sway, ry, rw, 2.5);
        }

        // Warm cottage window reflection
        ctx.fillStyle = 'rgba(247, 208, 122, 0.18)';
        for (let row = 0; row < 4; row++) {
            const ry = horizonY + 10 + row * 9;
            const sway = Math.cos(t * 2.1 + row) * 5;
            ctx.fillRect(baseX + 34 + sway, ry, 18, 2);
        }
        ctx.restore();
    }

    drawWaterSpecularGlints(ctx, baseY, amp, idx, beamFocusX, moonX, t) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // Sweeping lighthouse beam reflection trail across wave crests
        for (let g = -4; g <= 4; g++) {
            const gx = beamFocusX + g * 26 + Math.sin(t * 2.5 + g + idx) * 14;
            const gy = baseY + amp * 0.35 + Math.abs(g) * 2.8;
            const alpha = Math.max(0, 0.32 - Math.abs(g) * 0.055);
            const len = Math.max(8, 34 - Math.abs(g) * 4);
            ctx.fillStyle = `rgba(255, 224, 150, ${alpha.toFixed(3)})`;
            ctx.fillRect(gx - len * 0.5, gy, len, 2.2);
        }

        // Moonlight silver ripple glints
        for (let g = -3; g <= 3; g++) {
            const gx = moonX + g * 18 + Math.cos(t * 1.9 + g + idx) * 10;
            const gy = baseY + 5 + Math.abs(g) * 3.2;
            const alpha = Math.max(0, 0.24 - Math.abs(g) * 0.05);
            const len = Math.max(6, 24 - Math.abs(g) * 3.5);
            ctx.fillStyle = `rgba(182, 238, 255, ${alpha.toFixed(3)})`;
            ctx.fillRect(gx - len * 0.5, gy, len, 1.8);
        }

        ctx.restore();
    }
}
