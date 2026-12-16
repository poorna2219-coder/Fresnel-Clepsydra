/**
 * Reusable coastal headland cliffs, shoreline sea stacks, tide rocks,
 * and keeper's stone cottage reacting to atmospheric light.
 */
export class CoastalRocksLayer {
    renderDistantShore(ctx, w, horizonY, theme) {
        ctx.save();
        ctx.fillStyle = theme.rockBase;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(0, horizonY + 8);
        ctx.lineTo(0, horizonY - 24);
        ctx.quadraticCurveTo(w * 0.13, horizonY - 40, w * 0.28, horizonY - 11);
        ctx.quadraticCurveTo(w * 0.43, horizonY + 2, w * 0.56, horizonY - 15);
        ctx.lineTo(w, horizonY - 6);
        ctx.lineTo(w, horizonY + 10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    renderPromontoryAndRocks(ctx, w, horizonY, layout, theme, beamAngle) {
        const { baseX, cliffTopY } = layout;

        ctx.save();
        // Main rocky headland supporting the lighthouse
        const cliffGrad = ctx.createLinearGradient(baseX - 200, cliffTopY, w, horizonY + 45);
        cliffGrad.addColorStop(0, '#0f1e2f');
        cliffGrad.addColorStop(0.5, theme.rockBase);
        cliffGrad.addColorStop(1, '#04080f');
        ctx.fillStyle = cliffGrad;

        ctx.beginPath();
        ctx.moveTo(baseX - 260, horizonY + 22);
        ctx.lineTo(baseX - 185, cliffTopY + 40);
        ctx.lineTo(baseX - 115, cliffTopY + 18);
        ctx.lineTo(baseX - 65, cliffTopY + 8);
        ctx.lineTo(baseX - 28, cliffTopY);
        ctx.lineTo(baseX + 38, cliffTopY + 3);
        ctx.lineTo(baseX + 115, cliffTopY + 22);
        ctx.lineTo(w + 25, cliffTopY + 38);
        ctx.lineTo(w + 25, horizonY + 40);
        ctx.closePath();
        ctx.fill();

        // Faceted rock strata planes
        ctx.fillStyle = 'rgba(24, 44, 66, 0.36)';
        ctx.beginPath();
        ctx.moveTo(baseX - 140, cliffTopY + 26);
        ctx.lineTo(baseX - 68, cliffTopY + 10);
        ctx.lineTo(baseX - 42, cliffTopY + 32);
        ctx.lineTo(baseX - 108, cliffTopY + 46);
        ctx.closePath();
        ctx.fill();

        // Dynamic rock rim highlight reacting to lighthouse beam sweep
        const facingLeftGlow = 0.55 + 0.45 * Math.max(0, -Math.cos(beamAngle));
        ctx.strokeStyle = theme.rockHighlight;
        ctx.globalAlpha = 0.45 + 0.45 * facingLeftGlow;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(baseX - 185, cliffTopY + 40);
        ctx.lineTo(baseX - 115, cliffTopY + 18);
        ctx.lineTo(baseX - 65, cliffTopY + 8);
        ctx.lineTo(baseX - 28, cliffTopY);
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Keeper's stone cottage beside tower base
        this.drawKeeperCottage(ctx, baseX, cliffTopY);

        // Foreground tide-washed coastal sea stacks & shoreline rocks
        this.drawSeaStack(ctx, baseX - 210, horizonY + 18, 36, 28, theme);
        this.drawSeaStack(ctx, baseX - 155, horizonY + 32, 48, 22, theme);
        this.drawSeaStack(ctx, w * 0.08, horizonY + 46, 54, 24, theme);
        this.drawSeaStack(ctx, w * 0.14, horizonY + 54, 30, 16, theme);

        ctx.restore();
    }

    drawKeeperCottage(ctx, baseX, cliffTopY) {
        const cx = baseX + 24;
        const cy = cliffTopY - 23;
        ctx.fillStyle = '#0d1b2b';
        ctx.fillRect(cx, cy, 48, 25);

        // Pitched slate roof
        ctx.fillStyle = '#15283d';
        ctx.beginPath();
        ctx.moveTo(cx - 5, cy);
        ctx.lineTo(cx + 24, cy - 17);
        ctx.lineTo(cx + 53, cy);
        ctx.closePath();
        ctx.fill();

        // Chimney
        ctx.fillStyle = '#0d1b2b';
        ctx.fillRect(cx + 36, cy - 20, 6, 12);

        // Warm lit cottage windows
        ctx.fillStyle = 'rgba(247, 208, 122, 0.88)';
        ctx.fillRect(cx + 11, cy + 8, 9, 10);
        ctx.fillRect(cx + 28, cy + 8, 9, 10);
    }

    drawSeaStack(ctx, x, y, width, height, theme) {
        ctx.save();
        ctx.fillStyle = '#060f1a';
        ctx.beginPath();
        ctx.moveTo(x - width * 0.55, y);
        ctx.lineTo(x - width * 0.35, y - height * 0.72);
        ctx.lineTo(x - width * 0.08, y - height);
        ctx.lineTo(x + width * 0.28, y - height * 0.65);
        ctx.lineTo(x + width * 0.55, y);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = theme.rockHighlight;
        ctx.globalAlpha = 0.32;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x - width * 0.35, y - height * 0.72);
        ctx.lineTo(x - width * 0.08, y - height);
        ctx.stroke();
        ctx.restore();
    }
}
