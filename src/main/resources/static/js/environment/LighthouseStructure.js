/**
 * Detailed coastal lighthouse architecture with visible rotating Fresnel
 * glass bullseye lenses, glazed lantern room, and dual volumetric beams.
 */
export class LighthouseStructure {
    computeLayout(w, h, horizonY, theme = {}) {
        const isMobile = w < 768;
        const baseX = isMobile ? w * 0.77 : w * 0.76;
        const cliffTopY = horizonY - (isMobile ? h * 0.06 : h * 0.085);
        const scale = theme?.enormousLighthouse ? 1.24 : 1.0;
        const towerHeight = Math.min(h * (theme?.enormousLighthouse ? 0.44 : 0.36), (isMobile ? 190 : 280) * scale);
        const lanternY = cliffTopY - towerHeight + 18;

        return {
            baseX,
            cliffTopY,
            towerHeight,
            enormous: Boolean(theme?.enormousLighthouse),
            lanternX: baseX,
            lanternY
        };
    }

    computeBeamAngle(t, beamMode, theme) {
        const speed = theme.beamSpeed || 0.45;
        if (beamMode === 'steady') {
            return Math.PI * 1.07 + Math.sin(t * 0.25) * 0.06;
        }
        return Math.PI * 1.04 + Math.sin(t * speed) * 0.36;
    }

    renderBeams(ctx, w, h, layout, beamAngle, t, theme, ignitionBoost = 0) {
        const { lanternX, lanternY } = layout;
        const length = Math.max(w, h) * (1.3 + ignitionBoost * 0.4);
        const pulse = 0.92 + 0.08 * Math.sin(t * 2.2) + ignitionBoost * 0.45;
        const spreadBoost = 1 + ignitionBoost * 0.55;

        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        // Primary volumetric outer atmospheric cone
        this.drawBeamCone(ctx, lanternX, lanternY, beamAngle, 0.175 * spreadBoost, length, [
            [0, `rgba(255, 246, 206, ${Math.min(0.95, 0.58 * pulse).toFixed(2)})`],
            [0.24, theme.beamMid],
            [0.58, theme.beamOuter],
            [1, 'rgba(92, 230, 255, 0)']
        ]);

        // Primary intense stepped Fresnel core beam
        this.drawBeamCone(ctx, lanternX, lanternY, beamAngle, 0.056 * spreadBoost, length * 0.94, [
            [0, theme.beamCore],
            [0.28, theme.beamMid],
            [0.72, 'rgba(92, 230, 255, 0.07)'],
            [1, 'rgba(92, 230, 255, 0)']
        ]);

        // Opposing counter-lens beam from the rotating Fresnel drum
        this.drawBeamCone(ctx, lanternX, lanternY, beamAngle + Math.PI, 0.11 * spreadBoost, length * (theme.finalBeaconHero ? 0.85 : 0.52), [
            [0, 'rgba(255, 236, 174, 0.38)'],
            [0.4, theme.beamOuter],
            [1, 'rgba(92, 230, 255, 0)']
        ]);

        if (ignitionBoost > 0.05) {
            // Heroic zenith & counter-aurora rays bursting out during Grand Ignition
            this.drawBeamCone(ctx, lanternX, lanternY, -Math.PI * 0.5, 0.18 * spreadBoost, length * 0.9, [
                [0, `rgba(255, 252, 224, ${(0.75 * ignitionBoost).toFixed(2)})`],
                [0.45, 'rgba(91, 228, 168, 0.25)'],
                [1, 'rgba(92, 230, 255, 0)']
            ]);
        }

        ctx.restore();
    }

    drawBeamCone(ctx, x, y, angle, halfSpread, length, stops) {
        const grad = ctx.createRadialGradient(x, y, 3, x, y, length);
        for (const [offset, color] of stops) {
            grad.addColorStop(offset, color);
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.arc(x, y, length, angle - halfSpread, angle + halfSpread);
        ctx.closePath();
        ctx.fill();
    }

    renderTowerAndLenses(ctx, layout, beamAngle, t) {
        const { baseX, cliffTopY, towerHeight, lanternX, lanternY } = layout;
        const bottomHalfW = Math.max(19, towerHeight * 0.118);
        const topHalfW = bottomHalfW * 0.56;
        const towerTopY = lanternY + 15;

        ctx.save();

        // Stone foundation plinth
        ctx.fillStyle = '#0f1d2c';
        ctx.fillRect(baseX - bottomHalfW - 5, cliffTopY - 8, (bottomHalfW + 5) * 2, 12);

        // Tapered stone tower shaft
        const towerGrad = ctx.createLinearGradient(baseX - bottomHalfW, 0, baseX + bottomHalfW, 0);
        towerGrad.addColorStop(0, '#16293d');
        towerGrad.addColorStop(0.38, '#25405b');
        towerGrad.addColorStop(0.75, '#122233');
        towerGrad.addColorStop(1, '#08111b');
        ctx.fillStyle = towerGrad;

        ctx.beginPath();
        ctx.moveTo(baseX - bottomHalfW, cliffTopY + 2);
        ctx.lineTo(baseX - topHalfW, towerTopY);
        ctx.lineTo(baseX + topHalfW, towerTopY);
        ctx.lineTo(baseX + bottomHalfW, cliffTopY + 2);
        ctx.closePath();
        ctx.fill();

        // Masonry stone courses & daymark bands
        ctx.strokeStyle = 'rgba(246, 201, 107, 0.28)';
        ctx.lineWidth = 1.4;
        for (const frac of [0.22, 0.46, 0.7, 0.9]) {
            const bandY = cliffTopY - (cliffTopY - towerTopY) * frac;
            const halfW = bottomHalfW - (bottomHalfW - topHalfW) * frac;
            ctx.beginPath();
            ctx.moveTo(baseX - halfW, bandY);
            ctx.lineTo(baseX + halfW, bandY);
            ctx.stroke();
        }

        // Warm lit spiral staircase windows
        for (const frac of [0.32, 0.58, 0.8]) {
            const winY = cliffTopY - (cliffTopY - towerTopY) * frac;
            ctx.fillStyle = '#09121d';
            ctx.fillRect(baseX - 3.5, winY - 6, 7, 11);
            ctx.fillStyle = 'rgba(247, 212, 130, 0.88)';
            ctx.fillRect(baseX - 2.2, winY - 4.5, 4.4, 8);
        }

        // Corbelled service deck & gallery railing
        const deckW = (topHalfW + 8) * 2;
        ctx.fillStyle = '#0f1f30';
        ctx.fillRect(baseX - deckW * 0.5, towerTopY - 6, deckW, 7);
        ctx.strokeStyle = '#d9a44e';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(baseX - deckW * 0.5, towerTopY - 6, deckW, 7);

        // Iron railing posts along gallery deck
        ctx.strokeStyle = 'rgba(216, 232, 246, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(baseX - deckW * 0.48, towerTopY - 12);
        ctx.lineTo(baseX + deckW * 0.48, towerTopY - 12);
        for (let i = -4; i <= 4; i++) {
            const px = baseX + (i / 4) * (deckW * 0.45);
            ctx.moveTo(px, towerTopY - 6);
            ctx.lineTo(px, towerTopY - 12);
        }
        ctx.stroke();

        // Glazed Lantern Room housing the Fresnel Glass Lenses
        const lanternH = 24;
        const lanternW = topHalfW * 1.55;
        const lanternTopY = towerTopY - 6 - lanternH;

        ctx.fillStyle = 'rgba(92, 230, 255, 0.18)';
        ctx.fillRect(baseX - lanternW * 0.5, lanternTopY, lanternW, lanternH);

        // Stepped Fresnel Glass Bullseye Lens Assembly inside the lantern
        this.drawFresnelGlassLens(ctx, lanternX, lanternY, lanternW, lanternH, beamAngle, t);

        // Diagonal brass lantern glazing bars
        ctx.strokeStyle = 'rgba(217, 164, 78, 0.85)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(baseX - lanternW * 0.5, lanternTopY, lanternW, lanternH);
        ctx.beginPath();
        ctx.moveTo(baseX - lanternW * 0.5, lanternTopY);
        ctx.lineTo(baseX + lanternW * 0.5, lanternTopY + lanternH);
        ctx.moveTo(baseX + lanternW * 0.5, lanternTopY);
        ctx.lineTo(baseX - lanternW * 0.5, lanternTopY + lanternH);
        ctx.stroke();

        // Copper cupola dome & lightning rod
        ctx.fillStyle = '#172b3f';
        ctx.beginPath();
        ctx.arc(baseX, lanternTopY, lanternW * 0.55, Math.PI, 0);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#d9a44e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(baseX, lanternTopY, lanternW * 0.55, Math.PI, 0);
        ctx.moveTo(baseX, lanternTopY - lanternW * 0.55);
        ctx.lineTo(baseX, lanternTopY - lanternW * 0.55 - 14);
        ctx.stroke();

        ctx.restore();
    }

    drawFresnelGlassLens(ctx, lx, ly, lanternW, lanternH, beamAngle, t) {
        const lensRx = lanternW * 0.34;
        const lensRy = lanternH * 0.38;
        const bullseyeOffset = Math.cos(beamAngle) * (lensRx * 0.48);

        ctx.save();
        // Stepped prismatic glass drum
        ctx.fillStyle = 'rgba(176, 245, 255, 0.38)';
        ctx.strokeStyle = 'rgba(255, 232, 164, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(lx, ly, lensRx, lensRy, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Concentric dioptric Fresnel bullseye rings
        for (const scale of [0.75, 0.5, 0.28]) {
            ctx.strokeStyle = scale === 0.28 ? '#ffffff' : 'rgba(140, 242, 255, 0.82)';
            ctx.lineWidth = scale === 0.28 ? 1.5 : 1;
            ctx.beginPath();
            ctx.ellipse(lx + bullseyeOffset * scale, ly, lensRx * scale * 0.72, lensRy * scale, 0, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Incandescent lantern core bloom
        const flareR = 28 + 4 * Math.sin(t * 2.8);
        const orbGrad = ctx.createRadialGradient(lx, ly, 1, lx, ly, flareR);
        orbGrad.addColorStop(0, '#ffffff');
        orbGrad.addColorStop(0.22, 'rgba(255, 236, 170, 0.96)');
        orbGrad.addColorStop(0.55, 'rgba(92, 230, 255, 0.38)');
        orbGrad.addColorStop(1, 'rgba(92, 230, 255, 0)');
        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(lx, ly, flareR, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
