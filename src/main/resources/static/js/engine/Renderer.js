import { angleToVector } from './PhysicsEngine.js';

const BEAM_PALETTE = {
    CYAN: { glow: 'rgba(83, 236, 255, 0.3)', core: '#9ef7ff', spark: '#53ecff' },
    AMBER: { glow: 'rgba(255, 190, 79, 0.34)', core: '#ffe29c', spark: '#ffbe4f' },
    EMERALD: { glow: 'rgba(91, 228, 168, 0.34)', core: '#c2ffe4', spark: '#5be4a8' },
    WHITE: { glow: 'rgba(220, 240, 255, 0.3)', core: '#ffffff', spark: '#dceeff' }
};

export function getBeamPalette(colorName) {
    return BEAM_PALETTE[colorName] || BEAM_PALETTE.CYAN;
}

/**
 * Responsive HTML5 2D Canvas renderer for the Fresnel Clepsydra optical board,
 * rotating prisms, colored beams, receivers, collision ripples, and particles.
 */
export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.logicalWidth = 640;
        this.logicalHeight = 480;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.visibilityCanvas = null;
        this.visibilityCtx = null;

        this.observeResize();
        this.resize();
    }

    observeResize() {
        const parent = this.canvas.parentElement;
        if (typeof ResizeObserver !== 'undefined' && parent) {
            this.resizeObserver = new ResizeObserver(() => this.resize());
            this.resizeObserver.observe(parent);
        }
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        const parent = this.canvas.parentElement;
        const availWidth = parent && parent.clientWidth > 0 ? parent.clientWidth : 640;
        const targetWidth = Math.max(280, Math.min(820, Math.floor(availWidth)));
        const targetHeight = Math.round(targetWidth * 0.75);

        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.logicalWidth = targetWidth;
        this.logicalHeight = targetHeight;

        this.canvas.width = Math.floor(targetWidth * this.dpr);
        this.canvas.height = Math.floor(targetHeight * this.dpr);
        this.canvas.style.width = `${targetWidth}px`;
        this.canvas.style.height = `${targetHeight}px`;
        this.canvas.dataset.logicalWidth = String(targetWidth);
        this.canvas.dataset.logicalHeight = String(targetHeight);

        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    getDimensions() {
        return {
            width: this.logicalWidth,
            height: this.logicalHeight
        };
    }

    clear() {
        this.ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);
    }

    renderBoard(sceneState) {
        const {
            level,
            objects,
            particles,
            feedbackEffects,
            traceResult,
            selectedId,
            hoverTile,
            cursorTile,
            dragState,
            timeSec,
            showGridCoords,
            seaFogEnabled,
            ancientChamber,
            underwaterMode,
            stormMode,
            blackoutActive,
            iceMode,
            overgrownMode,
            clockworkMode,
            floatingMode,
            gravityInverted,
            phantomMode,
            vanishSolid,
            vanishCycle,
            volcanoMode,
            cosmicMode,
            abyssalMode,
            finalBeaconMode,
            celebrationProgress = 0,
            paused
        } = sceneState;

        if (!level) {
            this.clear();
            return;
        }

        const ctx = this.ctx;
        const width = this.logicalWidth;
        const height = this.logicalHeight;
        const cols = level.gridCols;
        const rows = level.gridRows;
        const cellW = width / cols;
        const cellH = height / rows;

        this.clear();
        this.drawBackground(ctx, width, height, cols, rows, cellW, cellH, hoverTile, cursorTile, dragState, objects, showGridCoords, ancientChamber, timeSec, underwaterMode, stormMode, iceMode, overgrownMode, clockworkMode, floatingMode, gravityInverted, phantomMode, volcanoMode, cosmicMode, finalBeaconMode);

        if (traceResult) {
            this.drawBeams(ctx, traceResult.segments, cellW, cellH, timeSec);
            this.drawCollisionRipples(ctx, traceResult.collisions, cellW, cellH, timeSec);
        }

        this.drawParticles(ctx, particles);
        this.drawFeedbackEffects(ctx, feedbackEffects, cellW, cellH);

        for (const obj of objects) {
            if (!obj.visible) {
                continue;
            }
            const isBeingDragged = dragState && dragState.objectId === obj.id;
            const cx = (obj.gridX + 0.5) * cellW;
            const cy = (obj.gridY + 0.5) * cellH;
            const radius = Math.min(cellW, cellH) * 0.34;

            if (obj.id === selectedId && !isBeingDragged) {
                this.drawSelectionHalo(ctx, cx, cy, cellW, cellH, radius * 1.25, timeSec);
            }

            if (isBeingDragged) {
                ctx.save();
                ctx.globalAlpha = 0.25;
                this.drawObjectSprite(ctx, obj, cx, cy, radius, cellW, cellH, timeSec);
                ctx.restore();
                continue;
            }

            this.drawObjectSprite(ctx, obj, cx, cy, radius, cellW, cellH, timeSec);
            if (obj.vineCovered && !obj.vineCleared) {
                this.drawVineOverlay(ctx, cx, cy, radius, timeSec);
            }
        }

        if (stormMode) {
            this.drawStormBoardEffects(ctx, width, height, timeSec, blackoutActive);
        }

        if (dragState) {
            const draggedObj = objects.find(o => o.id === dragState.objectId);
            if (draggedObj && dragState.pointerPt) {
                const radius = Math.min(cellW, cellH) * 0.36;
                ctx.save();
                ctx.globalAlpha = 0.88;
                this.drawObjectSprite(
                    ctx,
                    draggedObj,
                    dragState.pointerPt.x,
                    dragState.pointerPt.y,
                    radius,
                    cellW,
                    cellH,
                    timeSec
                );
                this.drawSelectionHalo(
                    ctx,
                    dragState.pointerPt.x,
                    dragState.pointerPt.y,
                    cellW,
                    cellH,
                    radius * 1.25,
                    timeSec
                );
                ctx.restore();
            }
        }

        if (seaFogEnabled) {
            this.drawBoardSeaFogBands(ctx, width, height, timeSec);
        }

        if (phantomMode) {
            this.drawBoardSupernaturalFog(ctx, width, height, timeSec);
        }

        if (underwaterMode) {
            this.drawUnderwaterVisibilityMask(
                ctx,
                width,
                height,
                cellW,
                cellH,
                objects,
                traceResult,
                selectedId,
                cursorTile,
                hoverTile,
                timeSec,
                abyssalMode
            );
        }

        if (paused) {
            ctx.save();
            ctx.fillStyle = 'rgba(3, 8, 18, 0.45)';
            ctx.fillRect(0, 0, width, height);
            ctx.restore();
        }
        if (celebrationProgress > 0) {
            this.drawGrandBeaconActivation(ctx, width, height, cellW, cellH, objects, celebrationProgress);
        }
    }

    drawBoardSeaFogBands(ctx, width, height, timeSec) {
        ctx.save();
        for (let i = 0; i < 3; i++) {
            const bandY = height * (0.24 + i * 0.27) + Math.sin(timeSec * 0.65 + i * 1.7) * 14;
            const bandH = 26 + (i % 2) * 10;
            const drift = ((timeSec * (24 + i * 9) * (i % 2 === 0 ? 1 : -1)) % width + width) % width;

            const fogBand = ctx.createLinearGradient(0, bandY - bandH, 0, bandY + bandH);
            fogBand.addColorStop(0, 'rgba(130, 210, 238, 0)');
            fogBand.addColorStop(0.5, 'rgba(176, 224, 245, 0.11)');
            fogBand.addColorStop(1, 'rgba(130, 210, 238, 0)');
            ctx.fillStyle = fogBand;
            ctx.fillRect(0, bandY - bandH, width, bandH * 2);

            const caustic = ctx.createLinearGradient(drift - 75, bandY, drift + 75, bandY);
            caustic.addColorStop(0, 'rgba(102, 244, 255, 0)');
            caustic.addColorStop(0.5, i % 2 === 0 ? 'rgba(102, 244, 255, 0.14)' : 'rgba(255, 198, 118, 0.12)');
            caustic.addColorStop(1, 'rgba(102, 244, 255, 0)');
            ctx.fillStyle = caustic;
            ctx.fillRect(drift - 75, bandY - 4, 150, 8);
        }
        ctx.restore();
    }

    drawObjectSprite(ctx, obj, cx, cy, radius, cellW, cellH, timeSec) {
        switch (obj.type) {
            case 'EMITTER':
                this.drawEmitter(ctx, cx, cy, radius, obj.angle, obj.beamColor);
                break;
            case 'RECEIVER':
                this.drawReceiver(ctx, cx, cy, radius, obj, timeSec);
                break;
            case 'MIRROR':
                this.drawMirror(ctx, cx, cy, radius, obj.angle);
                break;
            case 'SPLITTER':
                this.drawSplitter(ctx, cx, cy, radius, obj.angle);
                break;
            case 'PRISM':
                this.drawPrism(ctx, cx, cy, radius, obj.angle, obj.beamColor, obj.energized);
                break;
            case 'FRESNEL_LENS':
                this.drawFresnelLens(ctx, cx, cy, radius, obj.angle);
                break;
            case 'RESONANCE_NODE':
                this.drawNode(ctx, cx, cy, radius * 0.78, obj.energized, timeSec);
                break;
            case 'OBSTACLE':
                this.drawObstacle(ctx, cx - cellW * 0.5, cy - cellH * 0.5, cellW, cellH);
                break;
            case 'FLOATING_PLATFORM':
                this.drawFloatingPlatform(ctx, cx, cy, radius, obj.angle, timeSec, obj.energized);
                break;
            case 'UNDERWATER_SWITCH':
                this.drawUnderwaterSwitch(ctx, cx, cy, radius, obj, timeSec);
                break;
            case 'BUBBLE_OBSTACLE':
                this.drawBubbleObstacle(ctx, cx, cy, radius, obj, timeSec);
                break;
            case 'TIMED_SWITCH':
                this.drawTimedSwitch(ctx, cx, cy, radius, obj, timeSec);
                break;
            case 'HAZARD_ZONE':
                this.drawHazardZone(ctx, cx, cy, cellW, cellH, radius, timeSec);
                break;
            case 'ICE_PRISM':
                this.drawIcePrism(ctx, cx, cy, radius, obj.angle, obj.beamColor, obj.energized, obj.melted);
                break;
            case 'ICE_BLOCK':
                this.drawIceBlock(ctx, cx, cy, cellW, cellH, radius, obj, timeSec);
                break;
            case 'ENV_SWITCH':
                this.drawEnvSwitch(ctx, cx, cy, radius, obj, timeSec);
                break;
            case 'SECRET_PASSAGE':
                this.drawSecretPassage(ctx, cx, cy, cellW, cellH, radius, obj);
                break;
            case 'BONUS_RELIC':
                this.drawBonusRelic(ctx, cx, cy, radius, obj, timeSec);
                break;
            case 'CLOCKWORK_GEAR':
                this.drawClockworkGear(ctx, cx, cy, radius, obj, timeSec);
                break;
            case 'MECH_SWITCH':
                this.drawMechSwitch(ctx, cx, cy, radius, obj, timeSec);
                break;
            case 'GRAVITY_ZONE':
                this.drawGravityZone(ctx, cx, cy, cellW, cellH, radius, obj, timeSec, gravityInverted);
                break;
            case 'SUSPENDED_PLATFORM':
                this.drawSuspendedPlatform(ctx, cx, cy, radius, obj.angle, timeSec, obj.energized);
                break;
            case 'MOVING_PRISM':
                this.drawMovingPrism(ctx, cx, cy, radius, obj.angle, obj.beamColor, obj.energized, timeSec);
                break;
            case 'PHANTOM_ILLUSION':
                this.drawPhantomIllusion(ctx, cx, cy, radius, obj.angle, timeSec, obj.illusionExposed);
                break;
            case 'HIDDEN_OPTIC':
                this.drawHiddenOptic(ctx, cx, cy, radius, obj.angle, obj.beamColor, obj.energized, obj.discoveredByLight, timeSec);
                break;
            case 'VANISHING_PLATFORM':
                this.drawVanishingPlatform(ctx, cx, cy, radius, obj.angle, obj.solidPhase, vanishCycle, timeSec);
                break;
            case 'COOLING_VALVE':
                this.drawCoolingValve(ctx, cx, cy, radius, obj, timeSec);
                break;
            case 'DISTORTION_LENS':
                this.drawDistortionLens(ctx, cx, cy, radius, obj, timeSec);
                break;
            case 'ROTATING_RECEIVER':
                this.drawRotatingReceiver(ctx, cx, cy, radius, obj, timeSec);
                break;
            case 'CENTRAL_BEACON':
                this.drawCentralBeacon(ctx, cx, cy, radius, obj, timeSec);
                break;
            default:
                break;
        }
    }

    drawBackground(ctx, width, height, cols, rows, cellW, cellH, hoverTile, cursorTile, dragState, objects, showGridCoords, ancientChamber = false, timeSec = 0, underwaterMode = false, stormMode = false, iceMode = false, overgrownMode = false, clockworkMode = false, floatingMode = false, gravityInverted = false, phantomMode = false, volcanoMode = false, cosmicMode = false, finalBeaconMode = false) {
        const grad = ctx.createRadialGradient(width * 0.5, height * 0.5, 40, width * 0.5, height * 0.5, width * 0.72);
        grad.addColorStop(0, ancientChamber ? '#14202b' : underwaterMode ? '#092a34' : stormMode ? '#0d1629' : iceMode ? '#0f283c' : overgrownMode ? '#10241b' : clockworkMode ? '#21160d' : floatingMode ? (gravityInverted ? '#24143e' : '#13183b') : phantomMode ? '#130e2c' : volcanoMode ? '#2b0d06' : cosmicMode ? (gravityInverted ? '#1b0d42' : '#10082d') : finalBeaconMode ? '#0c2640' : '#0e1b2c');
        grad.addColorStop(1, ancientChamber ? '#080c12' : underwaterMode ? '#031117' : stormMode ? '#050810' : iceMode ? '#061220' : overgrownMode ? '#06100b' : clockworkMode ? '#0b0704' : floatingMode ? '#060718' : phantomMode ? '#05030d' : volcanoMode ? '#0d0302' : cosmicMode ? '#03020d' : finalBeaconMode ? '#040b18' : '#060b12');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        if (ancientChamber) {
            this.drawAncientChamberInlay(ctx, width, height, timeSec);
        }
        if (underwaterMode) {
            this.drawSubmergedObservatoryFloor(ctx, width, height, timeSec);
        }
        if (clockworkMode) {
            this.drawClockworkBoardInlay(ctx, width, height, timeSec);
        }
        if (floatingMode) {
            this.drawFloatingSkyStreaks(ctx, width, height, timeSec, gravityInverted);
        }
        if (volcanoMode) {
            this.drawVolcanoBoardInlay(ctx, width, height, timeSec);
        }
        if (cosmicMode) {
            this.drawCosmicBoardInlay(ctx, width, height, timeSec, gravityInverted);
        }
        if (finalBeaconMode) {
            this.drawCentralBeaconBoardInlay(ctx, width, height, timeSec);
        }

        if (dragState && dragState.targetTile) {
            const { x, y } = dragState.targetTile;
            ctx.fillStyle = dragState.valid ? 'rgba(91, 228, 168, 0.22)' : 'rgba(255, 110, 122, 0.22)';
            ctx.fillRect(x * cellW, y * cellH, cellW, cellH);
            ctx.strokeStyle = dragState.valid ? '#5be4a8' : '#ff6e7a';
            ctx.lineWidth = 2;
            ctx.strokeRect(x * cellW + 2, y * cellH + 2, cellW - 4, cellH - 4);
        } else if (hoverTile) {
            const occupied = objects.some(o => o.gridX === hoverTile.x && o.gridY === hoverTile.y);
            ctx.fillStyle = occupied ? 'rgba(244, 211, 122, 0.09)' : 'rgba(83, 236, 255, 0.08)';
            ctx.fillRect(hoverTile.x * cellW, hoverTile.y * cellH, cellW, cellH);
        }

        if (cursorTile) {
            ctx.save();
            ctx.strokeStyle = 'rgba(247, 218, 140, 0.72)';
            ctx.lineWidth = 2;
            ctx.strokeRect(cursorTile.x * cellW + 3, cursorTile.y * cellH + 3, cellW - 6, cellH - 6);
            ctx.restore();
        }

        ctx.strokeStyle = 'rgba(130, 175, 210, 0.13)';
        ctx.lineWidth = 1;
        for (let c = 0; c <= cols; c++) {
            const x = c * cellW;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let r = 0; r <= rows; r++) {
            const y = r * cellH;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        if (showGridCoords) {
            ctx.fillStyle = 'rgba(158, 183, 206, 0.36)';
            ctx.font = '10px Consolas, monospace';
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    ctx.fillText(`${c},${r}`, c * cellW + 5, r * cellH + 14);
                }
            }
        }
    }

    drawAncientChamberInlay(ctx, width, height, timeSec) {
        const cx = width * 0.5;
        const cy = height * 0.5;
        const baseR = Math.min(width, height) * 0.42;
        ctx.save();
        // Carved bronze astrolabe rings & stone refraction arcs
        ctx.strokeStyle = 'rgba(201, 147, 59, 0.14)';
        ctx.lineWidth = 1.6;
        for (const scale of [0.48, 0.78, 1.04]) {
            ctx.beginPath();
            ctx.arc(cx, cy, baseR * scale, 0, Math.PI * 2);
            ctx.stroke();
        }
        // Subtle rotating prismatic diamond inscribed inside the chamber floor
        ctx.translate(cx, cy);
        ctx.rotate(timeSec * 0.04);
        ctx.strokeStyle = 'rgba(91, 228, 168, 0.10)';
        ctx.beginPath();
        ctx.moveTo(0, -baseR * 0.78);
        ctx.lineTo(baseR * 0.78, 0);
        ctx.lineTo(0, baseR * 0.78);
        ctx.lineTo(-baseR * 0.78, 0);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
    }

    drawBeams(ctx, segments, cellW, cellH, timeSec) {
        if (!segments || !segments.length) {
            return;
        }
        const pulse = 0.85 + 0.15 * Math.sin(timeSec * 5.2);

        ctx.save();
        ctx.lineCap = 'round';
        for (const seg of segments) {
            const pal = getBeamPalette(seg.color);
            const x1 = (seg.fromX + 0.5) * cellW;
            const y1 = (seg.fromY + 0.5) * cellH;
            const x2 = (seg.toX + 0.5) * cellW;
            const y2 = (seg.toY + 0.5) * cellH;

            // Outer volumetric bloom
            ctx.globalAlpha = pulse;
            ctx.strokeStyle = seg.distorted ? 'rgba(182, 134, 255, 0.36)' : pal.glow;
            ctx.lineWidth = Math.max(9, Math.min(cellW, cellH) * 0.16);
            this.traceBeamPath(ctx, x1, y1, x2, y2, seg.distorted, timeSec);
            ctx.stroke();

            // Solid luminous beam core (warped wave when gravitationally distorted)
            ctx.globalAlpha = 0.92;
            ctx.strokeStyle = pal.core;
            ctx.lineWidth = 3.2;
            this.traceBeamPath(ctx, x1, y1, x2, y2, seg.distorted, timeSec);
            ctx.stroke();

            // Animated traveling photonic pulses along beam
            ctx.globalAlpha = 0.8;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([8, 14]);
            ctx.lineDashOffset = -timeSec * 44;
            this.traceBeamPath(ctx, x1, y1, x2, y2, seg.distorted, timeSec);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.restore();
    }

    traceBeamPath(ctx, x1, y1, x2, y2, distorted, timeSec) {
        ctx.beginPath();
        if (!distorted) {
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            return;
        }
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const steps = 10;
        for (let i = 0; i <= steps; i++) {
            const frac = i / steps;
            const env = Math.sin(frac * Math.PI);
            const wave = Math.sin(frac * Math.PI * 3 - timeSec * 8.5) * 5.2 * env;
            const px = x1 + dx * frac + nx * wave;
            const py = y1 + dy * frac + ny * wave;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
    }

    drawCollisionRipples(ctx, collisions, cellW, cellH, timeSec) {
        if (!collisions || !collisions.length) {
            return;
        }
        ctx.save();
        const wave = (timeSec * 1.4) % 1;
        for (const hit of collisions) {
            if (hit.type === 'OBSTACLE') {
                continue;
            }
            const pal = getBeamPalette(hit.color);
            const cx = (hit.gridX + 0.5) * cellW;
            const cy = (hit.gridY + 0.5) * cellH;
            const r = Math.min(cellW, cellH) * (0.2 + wave * 0.24);
            ctx.strokeStyle = pal.spark;
            ctx.globalAlpha = (1 - wave) * 0.36;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }

    drawParticles(ctx, particles) {
        if (!particles || !particles.length) {
            return;
        }
        ctx.save();
        for (const p of particles) {
            if (!p.active) {
                continue;
            }
            const pal = getBeamPalette(p.color);
            ctx.fillStyle = pal.core;
            ctx.beginPath();
            ctx.arc(p.x + p.radius, p.y + p.radius, p.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    drawFeedbackEffects(ctx, feedbackEffects, cellW, cellH) {
        if (!feedbackEffects || !feedbackEffects.length) {
            return;
        }
        ctx.save();
        for (const fx of feedbackEffects) {
            const t = Math.max(0, Math.min(1, fx.life / fx.maxLife));
            const cx = (fx.gridX + 0.5) * cellW;
            const cy = (fx.gridY + 0.5) * cellH;
            const baseR = Math.min(cellW, cellH) * 0.28;
            const radius = baseR + t * baseR * 1.15;
            const alpha = (1 - t) * 0.85;

            ctx.globalAlpha = alpha;
            if (fx.kind === 'error') {
                ctx.strokeStyle = '#ff6e7a';
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.arc(cx, cy, radius, 0, Math.PI * 2);
                ctx.stroke();

                const xr = baseR * 0.45;
                ctx.beginPath();
                ctx.moveTo(cx - xr, cy - xr);
                ctx.lineTo(cx + xr, cy + xr);
                ctx.moveTo(cx + xr, cy - xr);
                ctx.lineTo(cx - xr, cy + xr);
                ctx.stroke();
            } else {
                ctx.strokeStyle = '#5be4a8';
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.arc(cx, cy, radius, 0, Math.PI * 2);
                ctx.stroke();

                // 4 starburst rays on successful interaction
                ctx.strokeStyle = '#f7da8c';
                ctx.lineWidth = 1.6;
                for (let k = 0; k < 4; k++) {
                    const ang = (k * Math.PI) / 2 + t * 0.6;
                    ctx.beginPath();
                    ctx.moveTo(cx + Math.cos(ang) * (radius * 0.72), cy + Math.sin(ang) * (radius * 0.72));
                    ctx.lineTo(cx + Math.cos(ang) * (radius * 1.08), cy + Math.sin(ang) * (radius * 1.08));
                    ctx.stroke();
                }
            }
        }
        ctx.restore();
    }

    drawSelectionHalo(ctx, cx, cy, cellW, cellH, r, timeSec) {
        const pulse = 1 + 0.06 * Math.sin(timeSec * 6);
        ctx.save();
        // Rotating dashed ring
        ctx.strokeStyle = '#53ecff';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
        ctx.lineDashOffset = -timeSec * 20;
        ctx.beginPath();
        ctx.arc(cx, cy, r * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Corner targeting brackets
        const hw = cellW * 0.44;
        const hh = cellH * 0.44;
        const leg = Math.min(cellW, cellH) * 0.16;
        ctx.strokeStyle = '#f7da8c';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx - hw, cy - hh + leg);
        ctx.lineTo(cx - hw, cy - hh);
        ctx.lineTo(cx - hw + leg, cy - hh);

        ctx.moveTo(cx + hw - leg, cy - hh);
        ctx.lineTo(cx + hw, cy - hh);
        ctx.lineTo(cx + hw, cy - hh + leg);

        ctx.moveTo(cx - hw, cy + hh - leg);
        ctx.lineTo(cx - hw, cy + hh);
        ctx.lineTo(cx - hw + leg, cy + hh);

        ctx.moveTo(cx + hw - leg, cy + hh);
        ctx.lineTo(cx + hw, cy + hh);
        ctx.lineTo(cx + hw, cy + hh - leg);
        ctx.stroke();
        ctx.restore();
    }

    drawEmitter(ctx, cx, cy, r, angle, beamColor) {
        const vec = angleToVector(angle);
        const pal = getBeamPalette(beamColor);
        ctx.save();
        ctx.fillStyle = '#1b2b3f';
        ctx.strokeStyle = '#f4d37a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.core;
        ctx.beginPath();
        ctx.arc(cx + vec.dx * r * 0.45, cy + vec.dy * r * 0.45, r * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    drawReceiver(ctx, cx, cy, r, obj, timeSec) {
        const pal = getBeamPalette(obj.beamColor);
        const isLit = obj.energized;
        const wrongHit = Boolean(obj.wrongColorHit);

        ctx.save();
        ctx.fillStyle = isLit ? pal.glow : wrongHit ? 'rgba(255, 92, 108, 0.22)' : 'rgba(20, 32, 48, 0.9)';
        ctx.strokeStyle = wrongHit ? '#ff6e7a' : pal.spark;
        ctx.lineWidth = isLit ? 3.5 : 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = isLit ? '#ffffff' : pal.glow;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r * (0.55 + 0.06 * Math.sin(timeSec * 4)), 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = isLit ? '#ffffff' : pal.spark;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
        ctx.fill();

        // Badge showing linked gate or Finish Core target
        const badgeText = obj.linkedGateId
            ? obj.linkedGateId.replace('gate-', 'G-')
            : 'FINISH';
        ctx.font = 'bold 9px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = wrongHit ? '#ff9aa2' : pal.core;
        ctx.fillText(wrongHit ? 'WRONG' : badgeText, cx, cy + r * 1.24);
        ctx.restore();
    }

    drawPrism(ctx, cx, cy, r, angle, beamColor, energized) {
        const pal = getBeamPalette(beamColor);
        ctx.save();
        ctx.translate(cx, cy);

        // Rotating brass gimbal ring
        ctx.strokeStyle = energized ? pal.spark : 'rgba(244, 211, 122, 0.65)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate((angle * Math.PI) / 180);

        // Faceted triangular glass prism pointing along angle (local +X)
        ctx.fillStyle = energized ? pal.glow : 'rgba(130, 215, 255, 0.18)';
        ctx.strokeStyle = pal.core;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(r * 0.85, 0);
        ctx.lineTo(-r * 0.56, -r * 0.72);
        ctx.lineTo(-r * 0.56, r * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner spectral refraction facet
        ctx.fillStyle = pal.spark;
        ctx.beginPath();
        ctx.arc(r * 0.14, 0, r * 0.22, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    drawMirror(ctx, cx, cy, r, angle) {
        ctx.save();
        ctx.translate(cx, cy);
        const rad = angle === 45 ? -Math.PI / 4 : Math.PI / 4;
        ctx.rotate(rad);

        ctx.strokeStyle = '#c9933b';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.9, 0);
        ctx.lineTo(r * 0.9, 0);
        ctx.stroke();

        ctx.strokeStyle = '#d9faff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-r * 0.85, -2);
        ctx.lineTo(r * 0.85, -2);
        ctx.stroke();
        ctx.restore();
    }

    drawSplitter(ctx, cx, cy, r, angle) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = 'rgba(83, 236, 255, 0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);

        const rad = angle === 45 ? -Math.PI / 4 : Math.PI / 4;
        ctx.rotate(rad);
        ctx.strokeStyle = '#53ecff';
        ctx.lineWidth = 4;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(-r * 0.85, 0);
        ctx.lineTo(r * 0.85, 0);
        ctx.stroke();
        ctx.restore();
    }

    drawFresnelLens(ctx, cx, cy, r, angle) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((angle * Math.PI) / 180);

        ctx.fillStyle = 'rgba(83, 236, 255, 0.14)';
        ctx.strokeStyle = '#53ecff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(244, 211, 122, 0.7)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.58, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();

        ctx.fillStyle = '#f4d37a';
        ctx.beginPath();
        ctx.moveTo(r * 0.68, 0);
        ctx.lineTo(-r * 0.18, -r * 0.42);
        ctx.lineTo(-r * 0.18, r * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    drawNode(ctx, cx, cy, r, isLit, timeSec) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = isLit ? 'rgba(91, 228, 168, 0.3)' : 'rgba(255, 190, 79, 0.16)';
        ctx.strokeStyle = isLit ? '#5be4a8' : '#ffbe4f';
        ctx.lineWidth = 2.5;
        const size = r * (isLit ? 1.0 + 0.08 * Math.sin(timeSec * 6) : 0.92);
        ctx.fillRect(-size, -size, size * 2, size * 2);
        ctx.strokeRect(-size, -size, size * 2, size * 2);
        ctx.restore();
    }

    drawObstacle(ctx, x, y, cellW, cellH) {
        const pad = 8;
        ctx.save();
        ctx.fillStyle = '#182434';
        ctx.strokeStyle = '#735424';
        ctx.lineWidth = 2;
        ctx.fillRect(x + pad, y + pad, cellW - pad * 2, cellH - pad * 2);
        ctx.strokeRect(x + pad, y + pad, cellW - pad * 2, cellH - pad * 2);

        ctx.strokeStyle = 'rgba(201, 147, 59, 0.3)';
        ctx.beginPath();
        ctx.moveTo(x + pad, y + pad);
        ctx.lineTo(x + cellW - pad, y + cellH - pad);
        ctx.moveTo(x + cellW - pad, y + pad);
        ctx.lineTo(x + pad, y + cellH - pad);
        ctx.stroke();
        ctx.restore();
    }

    drawFloatingPlatform(ctx, cx, cy, r, angle, timeSec, energized) {
        const bobY = Math.sin(timeSec * 3.1 + cx * 0.05) * 3.2;
        ctx.save();
        ctx.translate(cx, cy + bobY);

        ctx.fillStyle = energized ? 'rgba(83, 236, 255, 0.18)' : 'rgba(18, 46, 58, 0.82)';
        ctx.strokeStyle = energized ? '#53ecff' : '#d4a34c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-r * 0.94, -r * 0.64, r * 1.88, r * 1.28, 7);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#3ad6c8';
        for (const [fx, fy] of [[-0.78, 0.55], [0.78, 0.55]]) {
            ctx.beginPath();
            ctx.arc(fx * r, fy * r, 3.2, 0, Math.PI * 2);
            ctx.fill();
        }

        const rad = angle === 45 ? -Math.PI / 4 : Math.PI / 4;
        ctx.rotate(rad);
        ctx.strokeStyle = '#c9933b';
        ctx.lineWidth = 6.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, 0);
        ctx.lineTo(r * 0.72, 0);
        ctx.stroke();

        ctx.strokeStyle = '#dffbff';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-r * 0.68, -1.5);
        ctx.lineTo(r * 0.68, -1.5);
        ctx.stroke();

        ctx.restore();
    }

    drawUnderwaterSwitch(ctx, cx, cy, r, obj, timeSec) {
        const on = Boolean(obj.switchOn);
        const pal = getBeamPalette(obj.beamColor || 'CYAN');
        ctx.save();
        ctx.translate(cx, cy);

        ctx.fillStyle = on ? 'rgba(20, 66, 62, 0.92)' : 'rgba(15, 28, 40, 0.92)';
        ctx.strokeStyle = on ? '#5be4a8' : '#b88635';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.rotate(on ? -0.45 : 0.45);
        ctx.strokeStyle = '#f4d37a';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, r * 0.28);
        ctx.lineTo(0, -r * 0.62);
        ctx.stroke();

        const pulse = on ? (0.85 + 0.15 * Math.sin(timeSec * 6)) : 0.45;
        ctx.fillStyle = on ? '#5be4a8' : pal.spark;
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.arc(0, -r * 0.64, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8.5px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = on ? '#96ffd2' : '#f7da8c';
        ctx.fillText(on ? 'SW:ON' : 'SW:OFF', cx, cy + r * 1.18);
        ctx.restore();
    }

    drawBubbleObstacle(ctx, cx, cy, r, obj, timeSec) {
        const cleared = Boolean(obj.cleared);
        const isPressure = obj.linkedGateId === 'pressure-25';
        ctx.save();
        if (cleared) {
            ctx.strokeStyle = 'rgba(91, 228, 168, 0.55)';
            ctx.fillStyle = 'rgba(20, 58, 52, 0.35)';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(cx, cy, r * 0.52, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.font = 'bold 8.5px Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#96ffd2';
            ctx.fillText(isPressure ? 'COMP' : 'SEALED', cx, cy + r * 1.12);
            ctx.restore();
            return;
        }

        ctx.fillStyle = isPressure ? 'rgba(255, 190, 79, 0.24)' : 'rgba(104, 240, 255, 0.26)';
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.96, 0, Math.PI * 2);
        ctx.fill();

        const offsets = [
            { ox: -0.34, phase: 0.2, sz: 0.24 },
            { ox: 0.12, phase: 1.7, sz: 0.31 },
            { ox: 0.38, phase: 3.1, sz: 0.22 },
            { ox: -0.08, phase: 4.5, sz: 0.27 }
        ];
        for (const b of offsets) {
            const cycle = ((timeSec * 0.7 + b.phase) % 1);
            const bx = cx + b.ox * r + Math.sin(timeSec * 3.5 + b.phase) * 3;
            const by = cy + r * 0.7 - cycle * r * 1.4;
            ctx.fillStyle = 'rgba(208, 252, 255, 0.32)';
            ctx.strokeStyle = isPressure ? '#ffd480' : '#8ef7ff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(bx, by, r * b.sz, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        ctx.font = 'bold 8.5px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = isPressure ? '#ffd480' : '#9ef7ff';
        ctx.fillText(isPressure ? '25+PSI' : 'VENT', cx, cy + r * 1.18);
        ctx.restore();
    }

    drawSubmergedObservatoryFloor(ctx, width, height, timeSec) {
        ctx.save();
        for (let i = 0; i < 4; i++) {
            const x = width * (0.12 + i * 0.25) + Math.sin(timeSec * 0.5 + i) * 20;
            const caustic = ctx.createRadialGradient(x, height * 0.48, 8, x, height * 0.48, width * 0.22);
            caustic.addColorStop(0, 'rgba(84, 240, 212, 0.08)');
            caustic.addColorStop(1, 'rgba(84, 240, 212, 0)');
            ctx.fillStyle = caustic;
            ctx.fillRect(0, 0, width, height);
        }
        ctx.restore();
    }

    drawUnderwaterVisibilityMask(ctx, width, height, cellW, cellH, objects, traceResult, selectedId, cursorTile, hoverTile, timeSec, abyssalMode = false) {
        if (!this.visibilityCanvas) {
            this.visibilityCanvas = document.createElement('canvas');
            this.visibilityCtx = this.visibilityCanvas.getContext('2d');
        }
        if (this.visibilityCanvas.width !== width || this.visibilityCanvas.height !== height) {
            this.visibilityCanvas.width = width;
            this.visibilityCanvas.height = height;
        }
        const vctx = this.visibilityCtx;
        vctx.clearRect(0, 0, width, height);

        vctx.globalCompositeOperation = 'source-over';
        vctx.fillStyle = abyssalMode ? 'rgba(1, 7, 14, 0.85)' : 'rgba(2, 12, 20, 0.72)';
        vctx.fillRect(0, 0, width, height);

        vctx.globalCompositeOperation = 'destination-out';
        const punchLight = (lx, ly, rad) => {
            const g = vctx.createRadialGradient(lx, ly, rad * 0.12, lx, ly, rad);
            g.addColorStop(0, 'rgba(0, 0, 0, 1)');
            g.addColorStop(0.55, 'rgba(0, 0, 0, 0.78)');
            g.addColorStop(1, 'rgba(0, 0, 0, 0)');
            vctx.fillStyle = g;
            vctx.beginPath();
            vctx.arc(lx, ly, rad, 0, Math.PI * 2);
            vctx.fill();
        };

        const radScale = abyssalMode ? 0.86 : 1.0;
        const focusTile = hoverTile || cursorTile;
        if (focusTile) {
            punchLight((focusTile.x + 0.5) * cellW, (focusTile.y + 0.5) * cellH, Math.max(cellW, cellH) * 2.15 * radScale);
        }
        const selected = objects.find(o => o.id === selectedId);
        if (selected) {
            punchLight((selected.gridX + 0.5) * cellW, (selected.gridY + 0.5) * cellH, Math.max(cellW, cellH) * 2.0 * radScale);
        }

        for (const obj of objects) {
            if (obj.type === 'EMITTER' || obj.type === 'RECEIVER' || obj.type === 'UNDERWATER_SWITCH') {
                punchLight((obj.gridX + 0.5) * cellW, (obj.gridY + 0.5) * cellH, Math.max(cellW, cellH) * 1.45 * radScale);
            }
        }

        if (traceResult?.segments) {
            vctx.lineCap = 'round';
            vctx.lineWidth = Math.max(cellW, cellH) * 1.35;
            vctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
            for (const seg of traceResult.segments) {
                vctx.beginPath();
                vctx.moveTo((seg.fromX + 0.5) * cellW, (seg.fromY + 0.5) * cellH);
                vctx.lineTo((seg.toX + 0.5) * cellW, (seg.toY + 0.5) * cellH);
                vctx.stroke();
            }
        }

        ctx.save();
        ctx.drawImage(this.visibilityCanvas, 0, 0, width, height);
        const shimmer = 0.04 + 0.02 * Math.sin(timeSec * 2.4);
        ctx.fillStyle = `rgba(92, 240, 224, ${shimmer.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }

    drawTimedSwitch(ctx, cx, cy, r, obj, timeSec) {
        const active = (obj.powerRemaining || 0) > 0;
        const pct = active && obj.powerDuration ? Math.max(0, Math.min(1, obj.powerRemaining / obj.powerDuration)) : 0;
        const pal = getBeamPalette(obj.beamColor || 'CYAN');

        ctx.save();
        ctx.translate(cx, cy);

        // Copper capacitor housing
        ctx.fillStyle = active ? 'rgba(20, 54, 72, 0.92)' : 'rgba(26, 18, 22, 0.92)';
        ctx.strokeStyle = active ? pal.spark : '#9b6b2f';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Circular timer depletion arc
        if (active) {
            ctx.strokeStyle = obj.powerRemaining <= 5 ? '#ff8b96' : '#ffd56b';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.98, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
            ctx.stroke();
        }

        // Lightning bolt icon inside core
        ctx.fillStyle = active ? (0.8 + 0.2 * Math.sin(timeSec * 12) > 0.9 ? '#ffffff' : '#ffd56b') : '#667b8e';
        ctx.beginPath();
        ctx.moveTo(r * 0.14, -r * 0.45);
        ctx.lineTo(-r * 0.24, r * 0.05);
        ctx.lineTo(r * 0.02, r * 0.05);
        ctx.lineTo(-r * 0.14, r * 0.48);
        ctx.lineTo(r * 0.26, -r * 0.04);
        ctx.lineTo(-r * 0.02, -r * 0.04);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8.5px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = active ? '#ffd56b' : '#ff9aa2';
        ctx.fillText(active ? `PWR ${Math.ceil(obj.powerRemaining)}s` : 'DEAD \u26a1', cx, cy + r * 1.18);
        ctx.restore();
    }

    drawHazardZone(ctx, cx, cy, cellW, cellH, r, timeSec) {
        const hw = cellW * 0.42;
        const hh = cellH * 0.42;
        const pulse = 0.55 + 0.45 * Math.sin(timeSec * 9 + cx);

        ctx.save();
        ctx.fillStyle = `rgba(170, 56, 255, ${(0.12 + 0.08 * pulse).toFixed(3)})`;
        ctx.strokeStyle = `rgba(255, 118, 148, ${(0.55 + 0.35 * pulse).toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 3]);
        ctx.fillRect(cx - hw, cy - hh, hw * 2, hh * 2);
        ctx.strokeRect(cx - hw, cy - hh, hw * 2, hh * 2);
        ctx.setLineDash([]);

        // Crackling electric arc across tile
        ctx.strokeStyle = '#ffdf78';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const jitter = Math.sin(timeSec * 24 + cy) * r * 0.18;
        ctx.moveTo(cx - r * 0.58, cy - r * 0.22);
        ctx.lineTo(cx - r * 0.16, cy + jitter);
        ctx.lineTo(cx + r * 0.18, cy - jitter);
        ctx.lineTo(cx + r * 0.58, cy + r * 0.22);
        ctx.stroke();

        ctx.font = 'bold 8.5px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff9aa2';
        ctx.fillText('ARC !', cx, cy + r * 1.16);
        ctx.restore();
    }

    drawStormBoardEffects(ctx, width, height, timeSec, blackoutActive) {
        ctx.save();
        // Diagonal storm rain glints across optical chamber
        ctx.strokeStyle = 'rgba(155, 225, 255, 0.12)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 24; i++) {
            const rx = ((i * 89 + timeSec * 210) % (width + 60)) - 30;
            const ry = ((i * 53 + timeSec * 420) % (height + 50)) - 25;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 10, ry + 22);
            ctx.stroke();
        }
        // Temporary electrical blackout flicker veil
        if (blackoutActive) {
            const flicker = 0.28 + 0.14 * Math.sin(timeSec * 28);
            ctx.fillStyle = `rgba(8, 6, 18, ${flicker.toFixed(3)})`;
            ctx.fillRect(0, 0, width, height);
        }
        ctx.restore();
    }

    drawIcePrism(ctx, cx, cy, r, angle, beamColor, energized, melted) {
        const pal = getBeamPalette(beamColor);
        ctx.save();
        ctx.translate(cx, cy);

        // Frozen frost ring vs thawed active gimbal ring
        ctx.strokeStyle = melted ? (energized ? pal.spark : 'rgba(136, 232, 255, 0.85)') : '#b6efff';
        ctx.lineWidth = melted ? 2.0 : 3.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate((angle * Math.PI) / 180);

        ctx.fillStyle = melted ? (energized ? pal.glow : 'rgba(130, 215, 255, 0.22)') : 'rgba(205, 245, 255, 0.42)';
        ctx.strokeStyle = melted ? pal.core : '#e2faff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(r * 0.85, 0);
        ctx.lineTo(-r * 0.56, -r * 0.72);
        ctx.lineTo(-r * 0.56, r * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = melted ? pal.spark : '#d6f8ff';
        ctx.beginPath();
        ctx.arc(r * 0.14, 0, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (!melted) {
            ctx.save();
            ctx.font = 'bold 8.5px Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#bdf4ff';
            ctx.fillText('\u2744 FROZEN', cx, cy + r * 1.18);
            ctx.restore();
        }
    }

    drawIceBlock(ctx, cx, cy, cellW, cellH, r, obj, timeSec) {
        const melted = Boolean(obj.melted);
        const isAmberMelt = obj.beamColor === 'AMBER';
        ctx.save();
        if (melted) {
            ctx.strokeStyle = 'rgba(130, 230, 255, 0.48)';
            ctx.fillStyle = 'rgba(62, 168, 212, 0.16)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.font = 'bold 8.5px Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#9ef7ff';
            ctx.fillText('MELTED', cx, cy + r * 1.14);
            ctx.restore();
            return;
        }

        const hw = cellW * 0.39;
        const hh = cellH * 0.39;
        const glint = 0.72 + 0.18 * Math.sin(timeSec * 2.5 + cx);
        ctx.fillStyle = `rgba(164, 232, 255, ${(0.34 * glint).toFixed(3)})`;
        ctx.strokeStyle = isAmberMelt ? '#ffbe4f' : '#a8efff';
        ctx.lineWidth = 2.2;
        ctx.fillRect(cx - hw, cy - hh, hw * 2, hh * 2);
        ctx.strokeRect(cx - hw, cy - hh, hw * 2, hh * 2);

        // Internal ice refraction facets
        ctx.strokeStyle = 'rgba(235, 252, 255, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.65, cy - hh * 0.4);
        ctx.lineTo(cx + hw * 0.25, cy - hh * 0.72);
        ctx.moveTo(cx - hw * 0.25, cy + hh * 0.68);
        ctx.lineTo(cx + hw * 0.65, cy + hh * 0.1);
        ctx.stroke();

        ctx.font = 'bold 8.5px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = isAmberMelt ? '#ffd480' : '#bdf4ff';
        ctx.fillText(isAmberMelt ? 'AMBER MELT' : '+10\u00b0C ICE', cx, cy + r * 1.16);
        ctx.restore();
    }

    drawVineOverlay(ctx, cx, cy, r, timeSec) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = 'rgba(20, 56, 30, 0.58)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
        ctx.fill();

        // Entangled forest creepers & thorns
        ctx.strokeStyle = '#6ad478';
        ctx.lineWidth = 2.6;
        for (let k = -1; k <= 1; k += 2) {
            ctx.beginPath();
            ctx.moveTo(-r * 0.85, k * r * 0.45);
            ctx.bezierCurveTo(-r * 0.25, -k * r * 0.75, r * 0.25, k * r * 0.75, r * 0.85, -k * r * 0.45);
            ctx.stroke();
        }
        // Shimmering leaves
        const sway = Math.sin(timeSec * 3 + cx) * 0.08;
        ctx.fillStyle = '#98f29e';
        for (const [lx, ly] of [[-0.5, -0.35], [0.45, 0.3], [0, -0.6]]) {
            ctx.save();
            ctx.translate(lx * r, ly * r);
            ctx.rotate(sway + lx);
            ctx.beginPath();
            ctx.ellipse(0, 0, r * 0.22, r * 0.11, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8.5px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#a6f4ad';
        ctx.fillText('VINES \u2702', cx, cy + r * 1.18);
        ctx.restore();
    }

    drawEnvSwitch(ctx, cx, cy, r, obj, timeSec) {
        const on = Boolean(obj.switchOn);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = on ? 'rgba(24, 68, 44, 0.92)' : 'rgba(22, 32, 26, 0.92)';
        ctx.strokeStyle = on ? '#7df29c' : '#9c864e';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Carved stone rune lever
        ctx.rotate(on ? -0.52 : 0.52);
        ctx.strokeStyle = '#d4b46c';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, r * 0.32);
        ctx.lineTo(0, -r * 0.58);
        ctx.stroke();

        const glow = on ? 0.75 + 0.25 * Math.sin(timeSec * 5) : 0.45;
        ctx.fillStyle = on ? '#7df29c' : '#ffbe4f';
        ctx.globalAlpha = glow;
        ctx.beginPath();
        ctx.arc(0, -r * 0.58, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8.5px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = on ? '#b4ffbe' : '#f7da8c';
        ctx.fillText(on ? 'ENV:ON' : 'SWITCH', cx, cy + r * 1.18);
        ctx.restore();
    }

    drawSecretPassage(ctx, cx, cy, cellW, cellH, r, obj) {
        const open = Boolean(obj.passageOpen);
        const hw = cellW * 0.42;
        const hh = cellH * 0.42;
        ctx.save();
        if (open) {
            ctx.strokeStyle = 'rgba(130, 244, 178, 0.65)';
            ctx.fillStyle = 'rgba(28, 72, 48, 0.24)';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([4, 3]);
            ctx.strokeRect(cx - hw * 0.85, cy - hh * 0.85, hw * 1.7, hh * 1.7);
            ctx.fillRect(cx - hw * 0.85, cy - hh * 0.85, hw * 1.7, hh * 1.7);
            ctx.setLineDash([]);
            ctx.font = 'bold 8.5px Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#a6ffc2';
            ctx.fillText('OPEN', cx, cy + r * 1.16);
        } else {
            // Cracked overgrown masonry doorway hiding passage
            ctx.fillStyle = '#1b2b21';
            ctx.strokeStyle = '#5c7c58';
            ctx.lineWidth = 2;
            ctx.fillRect(cx - hw, cy - hh, hw * 2, hh * 2);
            ctx.strokeRect(cx - hw, cy - hh, hw * 2, hh * 2);

            ctx.strokeStyle = 'rgba(142, 224, 152, 0.48)';
            ctx.beginPath();
            ctx.moveTo(cx - hw * 0.5, cy + hh * 0.7);
            ctx.lineTo(cx - hw * 0.5, cy - hh * 0.25);
            ctx.arc(cx, cy - hh * 0.25, hw * 0.5, Math.PI, 0);
            ctx.lineTo(cx + hw * 0.5, cy + hh * 0.7);
            ctx.stroke();

            ctx.font = 'bold 8.5px Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#9fe3a8';
            ctx.fillText('SECRET', cx, cy + r * 1.16);
        }
        ctx.restore();
    }

    drawBonusRelic(ctx, cx, cy, r, obj, timeSec) {
        const collected = Boolean(obj.collected);
        const glint = 0.65 + 0.35 * Math.sin(timeSec * 4.5 + cx);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = collected ? 0.45 : glint;
        ctx.fillStyle = collected ? 'rgba(91, 228, 168, 0.22)' : 'rgba(255, 212, 110, 0.22)';
        ctx.strokeStyle = collected ? '#5be4a8' : '#ffd872';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.68);
        ctx.lineTo(r * 0.54, 0);
        ctx.lineTo(0, r * 0.68);
        ctx.lineTo(-r * 0.54, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = collected ? '#5be4a8' : '#ffe89e';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8.5px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = collected ? '#96ffd2' : '#ffe296';
        ctx.fillText(collected ? 'CLAIMED' : 'RELIC +250', cx, cy + r * 1.18);
        ctx.restore();
    }

    drawClockworkBoardInlay(ctx, width, height, timeSec) {
        ctx.save();
        const cx = width * 0.5;
        const cy = height * 0.5;
        ctx.strokeStyle = 'rgba(214, 152, 62, 0.12)';
        ctx.lineWidth = 2;
        for (const [gx, gy, gr, dir] of [[cx * 0.45, cy * 0.6, 56, 1], [cx * 1.5, cy * 1.35, 68, -1]]) {
            ctx.save();
            ctx.translate(gx, gy);
            ctx.rotate(timeSec * 0.25 * dir);
            ctx.beginPath();
            ctx.arc(0, 0, gr, 0, Math.PI * 2);
            ctx.stroke();
            for (let i = 0; i < 10; i++) {
                const a = (i / 10) * Math.PI * 2;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * gr, Math.sin(a) * gr);
                ctx.lineTo(Math.cos(a) * (gr + 8), Math.sin(a) * (gr + 8));
                ctx.stroke();
            }
            ctx.restore();
        }
        ctx.restore();
    }

    drawClockworkGear(ctx, cx, cy, r, obj, timeSec) {
        const pal = getBeamPalette(obj.beamColor || 'AMBER');
        ctx.save();
        ctx.translate(cx, cy);

        // Toothed brass cog rim
        ctx.save();
        ctx.rotate((obj.angle * Math.PI) / 180 + Math.sin(timeSec * 2.5) * 0.03);
        ctx.strokeStyle = obj.energized ? pal.spark : '#c9933b';
        ctx.fillStyle = obj.energized ? pal.glow : 'rgba(54, 34, 18, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84);
            ctx.lineTo(Math.cos(a) * r * 1.04, Math.sin(a) * r * 1.04);
            ctx.stroke();
        }
        // Directional prism pointer arrow along local +X
        ctx.fillStyle = pal.core;
        ctx.beginPath();
        ctx.moveTo(r * 0.76, 0);
        ctx.lineTo(-r * 0.34, -r * 0.44);
        ctx.lineTo(-r * 0.34, r * 0.44);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = pal.core;
        const trainTag = obj.syncTrain ? obj.syncTrain.replace('train-', '').toUpperCase() : 'GEAR';
        ctx.fillText(`SYNC:${trainTag}`, cx, cy + r * 1.2);
        ctx.restore();
    }

    drawMechSwitch(ctx, cx, cy, r, obj, timeSec) {
        const on = Boolean(obj.switchOn);
        const pal = getBeamPalette(obj.beamColor || 'AMBER');
        const label = obj.linkedGateId === 'clutch-pump' ? 'PUMP' : 'CLOCK';
        ctx.save();
        ctx.translate(cx, cy);

        ctx.fillStyle = on ? 'rgba(48, 36, 16, 0.94)' : 'rgba(22, 18, 16, 0.94)';
        ctx.strokeStyle = on ? '#5be4a8' : '#b88535';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-r * 0.84, -r * 0.72, r * 1.68, r * 1.44, 6);
        ctx.fill();
        ctx.stroke();

        // Crank handle
        ctx.rotate(on ? 0.5 : -0.5);
        ctx.strokeStyle = '#f4d37a';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, r * 0.25);
        ctx.lineTo(0, -r * 0.56);
        ctx.stroke();

        const pulse = on ? (0.8 + 0.2 * Math.sin(timeSec * 6)) : 0.45;
        ctx.fillStyle = on ? '#5be4a8' : pal.spark;
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.arc(0, -r * 0.58, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = on ? '#96ffd2' : '#ffbe4f';
        ctx.fillText(`${label}:${on ? 'ON' : 'OFF'}`, cx, cy + r * 1.18);
        ctx.restore();
    }

    drawFloatingSkyStreaks(ctx, width, height, timeSec, gravityInverted) {
        ctx.save();
        ctx.strokeStyle = gravityInverted ? 'rgba(216, 166, 255, 0.14)' : 'rgba(102, 232, 255, 0.11)';
        ctx.lineWidth = 1.2;
        const dir = gravityInverted ? -1 : 1;
        for (let i = 0; i < 18; i++) {
            const x = ((i * 67 + 25) % width);
            const y = (((i * 41 + timeSec * 55 * dir) % height) + height) % height;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + 14 * dir);
            ctx.stroke();
        }
        ctx.restore();
    }

    drawGravityZone(ctx, cx, cy, cellW, cellH, r, obj, timeSec, gravityInverted) {
        const inv = Boolean(gravityInverted);
        const hw = cellW * 0.42;
        const hh = cellH * 0.42;
        const pulse = 0.65 + 0.35 * Math.sin(timeSec * 4.5 + cx);

        ctx.save();
        ctx.fillStyle = inv ? `rgba(176, 118, 255, ${(0.22 * pulse).toFixed(3)})` : 'rgba(62, 132, 212, 0.16)';
        ctx.strokeStyle = inv ? '#d8a6ff' : '#66e8ff';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 3]);
        ctx.fillRect(cx - hw, cy - hh, hw * 2, hh * 2);
        ctx.strokeRect(cx - hw, cy - hh, hw * 2, hh * 2);
        ctx.setLineDash([]);

        // Gravity direction arrow inside zone
        const dir = inv ? -1 : 1;
        ctx.strokeStyle = inv ? '#ecd2ff' : '#9fefff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.44 * dir);
        ctx.lineTo(cx, cy + r * 0.44 * dir);
        ctx.lineTo(cx - r * 0.24, cy + r * 0.16 * dir);
        ctx.moveTo(cx, cy + r * 0.44 * dir);
        ctx.lineTo(cx + r * 0.24, cy + r * 0.16 * dir);
        ctx.stroke();

        ctx.font = 'bold 8.5px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = inv ? '#ecd2ff' : '#ffbe4f';
        ctx.fillText(inv ? 'GRAV \u2191' : 'WARP \u2193', cx, cy + r * 1.18);
        ctx.restore();
    }

    drawSuspendedPlatform(ctx, cx, cy, r, angle, timeSec, energized) {
        const hoverY = Math.sin(timeSec * 2.4 + cx * 0.08) * 3.5;
        ctx.save();
        ctx.translate(cx, cy + hoverY);

        // Levitating sky island deck with purple crystal underneath
        ctx.fillStyle = energized ? 'rgba(130, 224, 255, 0.22)' : 'rgba(32, 28, 68, 0.88)';
        ctx.strokeStyle = energized ? '#53ecff' : '#c498ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-r * 0.94, -r * 0.54, r * 1.88, r * 1.08, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#c498ff';
        ctx.beginPath();
        ctx.moveTo(0, r * 0.82);
        ctx.lineTo(-r * 0.24, r * 0.48);
        ctx.lineTo(r * 0.24, r * 0.48);
        ctx.closePath();
        ctx.fill();

        const rad = angle === 45 ? -Math.PI / 4 : Math.PI / 4;
        ctx.rotate(rad);
        ctx.strokeStyle = '#d4b46c';
        ctx.lineWidth = 6.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.7, 0);
        ctx.lineTo(r * 0.7, 0);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.66, -1.2);
        ctx.lineTo(r * 0.66, -1.2);
        ctx.stroke();
        ctx.restore();
    }

    drawMovingPrism(ctx, cx, cy, r, angle, beamColor, energized, timeSec) {
        const hoverY = Math.sin(timeSec * 2.9 + cx * 0.1) * 2.8;
        const pal = getBeamPalette(beamColor);
        ctx.save();
        ctx.translate(cx, cy + hoverY);

        // Floating arcane orbit halo
        ctx.strokeStyle = energized ? pal.spark : 'rgba(184, 152, 248, 0.75)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.rotate((angle * Math.PI) / 180);
        ctx.fillStyle = energized ? pal.glow : 'rgba(130, 215, 255, 0.22)';
        ctx.strokeStyle = pal.core;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(r * 0.85, 0);
        ctx.lineTo(-r * 0.56, -r * 0.72);
        ctx.lineTo(-r * 0.56, r * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.spark;
        ctx.beginPath();
        ctx.arc(r * 0.14, 0, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    drawBoardSupernaturalFog(ctx, width, height, timeSec) {
        ctx.save();
        for (let i = 0; i < 3; i++) {
            const fx = (((i * 0.34 + timeSec * 0.06 * (i % 2 === 0 ? 1 : -1)) % 1.3 + 1.3) % 1.3 - 0.15) * width;
            const fy = height * (0.22 + i * 0.26) + Math.sin(timeSec * 0.9 + i * 1.4) * 18;
            const rad = width * 0.26;
            const grad = ctx.createRadialGradient(fx, fy, 8, fx, fy, rad);
            grad.addColorStop(0, i % 2 === 0 ? 'rgba(136, 112, 238, 0.14)' : 'rgba(92, 240, 210, 0.10)');
            grad.addColorStop(1, 'rgba(12, 8, 28, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(fx, fy, rad, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    drawPhantomIllusion(ctx, cx, cy, r, angle, timeSec, exposed) {
        const shimmer = exposed ? 0.32 : (0.55 + 0.25 * Math.sin(timeSec * 4.5 + cx));
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = shimmer;
        const rad = angle === 45 ? -Math.PI / 4 : Math.PI / 4;
        ctx.rotate(rad);
        ctx.strokeStyle = exposed ? '#ff9aa2' : '#c49eff';
        ctx.lineWidth = 7;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(-r * 0.85, 0);
        ctx.lineTo(r * 0.85, 0);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        if (exposed) {
            ctx.save();
            ctx.font = 'bold 8.5px Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ff9aa2';
            ctx.fillText('MIRAGE', cx, cy + r * 1.18);
            ctx.restore();
        }
    }

    drawHiddenOptic(ctx, cx, cy, r, angle, beamColor, energized, discovered, timeSec) {
        const pal = getBeamPalette(beamColor);
        ctx.save();
        ctx.translate(cx, cy);
        if (!discovered) {
            // Barely visible ghostly shimmer waiting for beam discovery
            const aura = 0.16 + 0.12 * Math.sin(timeSec * 3.8 + cx);
            ctx.globalAlpha = aura;
            ctx.strokeStyle = '#9fefff';
            ctx.lineWidth = 1.6;
            ctx.setLineDash([3, 4]);
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
            return;
        }

        // Materialized prism illuminated out of supernatural fog
        ctx.strokeStyle = energized ? pal.spark : '#d8a6ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate((angle * Math.PI) / 180);
        ctx.fillStyle = energized ? pal.glow : 'rgba(130, 215, 255, 0.24)';
        ctx.strokeStyle = pal.core;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(r * 0.85, 0);
        ctx.lineTo(-r * 0.56, -r * 0.72);
        ctx.lineTo(-r * 0.56, r * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = pal.core;
        ctx.fillText('REVEALED', cx, cy + r * 1.18);
        ctx.restore();
    }

    drawVanishingPlatform(ctx, cx, cy, r, angle, solidPhase, vanishCycle = 0, timeSec = 0) {
        const solid = solidPhase !== false;
        const alpha = solid ? (vanishCycle > 5.4 ? 0.55 + 0.35 * Math.sin(timeSec * 16) : 0.95) : 0.22;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = solid ? 'rgba(24, 28, 66, 0.9)' : 'rgba(60, 48, 96, 0.35)';
        ctx.strokeStyle = solid ? '#53ecff' : '#d8a6ff';
        ctx.lineWidth = 2;
        if (!solid) {
            ctx.setLineDash([4, 4]);
        }
        ctx.beginPath();
        ctx.roundRect(-r * 0.9, -r * 0.62, r * 1.8, r * 1.24, 6);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        const rad = angle === 45 ? -Math.PI / 4 : Math.PI / 4;
        ctx.rotate(rad);
        ctx.strokeStyle = solid ? '#d9faff' : '#9c86d4';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, 0);
        ctx.lineTo(r * 0.72, 0);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = solid ? '#9ef7ff' : '#d8a6ff';
        const rem = solid ? Math.max(1, Math.ceil(6.8 - vanishCycle)) : Math.max(1, Math.ceil(10.0 - vanishCycle));
        ctx.fillText(solid ? `SOLID ${rem}s` : `FADE ${rem}s`, cx, cy + r * 1.18);
        ctx.restore();
    }

    drawVolcanoBoardInlay(ctx, width, height, timeSec) {
        ctx.save();
        const pulse = 0.55 + 0.35 * Math.sin(timeSec * 2.1);
        const edgeGlow = ctx.createLinearGradient(0, height * 0.8, 0, height);
        edgeGlow.addColorStop(0, 'rgba(255, 76, 20, 0)');
        edgeGlow.addColorStop(1, `rgba(255, 86, 24, ${(0.18 * pulse).toFixed(3)})`);
        ctx.fillStyle = edgeGlow;
        ctx.fillRect(0, height * 0.8, width, height * 0.2);

        // Glowing basalt lava cracks along outer corners
        ctx.strokeStyle = `rgba(255, 118, 42, ${(0.22 * pulse).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(16, height - 10);
        ctx.lineTo(width * 0.18, height - 34);
        ctx.lineTo(width * 0.3, height - 12);
        ctx.moveTo(width - 20, height - 12);
        ctx.lineTo(width * 0.82, height - 38);
        ctx.lineTo(width * 0.72, height - 14);
        ctx.stroke();
        ctx.restore();
    }

    drawCoolingValve(ctx, cx, cy, r, obj, timeSec) {
        const ready = (obj.coolCooldown || 0) <= 0;
        const beamBoosted = Boolean(obj.energized);
        ctx.save();
        ctx.translate(cx, cy);

        // Cryo brass housing with icy cyan ring
        ctx.fillStyle = ready ? 'rgba(12, 48, 70, 0.92)' : 'rgba(34, 24, 24, 0.92)';
        ctx.strokeStyle = beamBoosted ? '#53ecff' : ready ? '#7ee4ff' : '#9c6c56';
        ctx.lineWidth = beamBoosted ? 2.8 : 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Spinning frost turbine spokes when ready or beam-boosted
        ctx.rotate(timeSec * (beamBoosted ? 2.4 : 0.7));
        ctx.strokeStyle = ready ? '#c9f8ff' : '#8596a6';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            const a = (i / 3) * Math.PI;
            ctx.beginPath();
            ctx.moveTo(-Math.cos(a) * r * 0.56, -Math.sin(a) * r * 0.56);
            ctx.lineTo(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56);
            ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8px Consolas, monospace';
        ctx.textAlign = 'center';
        const tag = obj.linkedGateId === 'cool-ab' ? 'AB' : 'CD';
        ctx.fillStyle = ready ? (beamBoosted ? '#9ef7ff' : '#bceeff') : '#ff9aa2';
        ctx.fillText(ready ? `${tag}:${beamBoosted ? '-34\u00b0' : '-28\u00b0'}` : `WAIT ${Math.ceil(obj.coolCooldown)}s`, cx, cy + r * 1.2);
        ctx.restore();
    }

    drawCosmicBoardInlay(ctx, width, height, timeSec, gravityInverted) {
        ctx.save();
        // Twinkling cosmic starlight + swirling spiral galaxy center across chamber board
        for (let i = 0; i < 34; i++) {
            const sx = ((i * 173 + 29) % 1009) / 1009 * width;
            const sy = ((i * 97 + 47) % 1013) / 1013 * height;
            const tw = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * 2.0 + i));
            ctx.fillStyle = i % 3 === 0 ? `rgba(218, 178, 255, ${tw.toFixed(2)})` : `rgba(148, 232, 255, ${tw.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, (i % 4 === 0) ? 1.8 : 1.0, 0, Math.PI * 2);
            ctx.fill();
        }
        const cx = width * 0.5;
        const cy = height * 0.5;
        const galGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(width, height) * 0.44);
        galGrad.addColorStop(0, gravityInverted ? 'rgba(216, 152, 255, 0.14)' : 'rgba(108, 198, 255, 0.12)');
        galGrad.addColorStop(1, 'rgba(10, 6, 30, 0)');
        ctx.fillStyle = galGrad;
        ctx.fillRect(0, 0, width, height);

        ctx.translate(cx, cy);
        ctx.rotate(timeSec * 0.12 * (gravityInverted ? -1 : 1));
        ctx.strokeStyle = gravityInverted ? 'rgba(216, 166, 255, 0.18)' : 'rgba(102, 232, 255, 0.16)';
        ctx.lineWidth = 1.6;
        for (let arm = 0; arm < 2; arm++) {
            ctx.beginPath();
            for (let a = 0; a < Math.PI * 2.4; a += 0.25) {
                const rr = (a / (Math.PI * 2.4)) * Math.min(width, height) * 0.42;
                const px = Math.cos(a + arm * Math.PI) * rr;
                const py = Math.sin(a + arm * Math.PI) * rr;
                if (a === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
        }
        ctx.restore();
    }

    drawDistortionLens(ctx, cx, cy, r, obj, timeSec) {
        const pal = getBeamPalette(obj.beamColor || 'CYAN');
        ctx.save();
        ctx.translate(cx, cy);

        // Swirling gravitational lensing singularity halo
        const pulse = 0.78 + 0.22 * Math.sin(timeSec * 4.5);
        ctx.strokeStyle = obj.energized ? '#d8a6ff' : 'rgba(182, 134, 255, 0.72)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 4]);
        ctx.lineDashOffset = -timeSec * 18;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.96 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = obj.energized ? 'rgba(146, 98, 255, 0.38)' : 'rgba(28, 16, 62, 0.9)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
        ctx.fill();

        // Directional gravitational warp chevron along angle
        ctx.rotate((obj.angle * Math.PI) / 180);
        ctx.strokeStyle = pal.core;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-r * 0.35, -r * 0.35);
        ctx.lineTo(r * 0.48, 0);
        ctx.lineTo(-r * 0.35, r * 0.35);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e0c8ff';
        ctx.fillText('WARP', cx, cy + r * 1.2);
        ctx.restore();
    }

    drawRotatingReceiver(ctx, cx, cy, r, obj, timeSec) {
        const pal = getBeamPalette(obj.beamColor);
        const isLit = obj.energized;
        const wrongHit = Boolean(obj.wrongColorHit);

        ctx.save();
        ctx.translate(cx, cy);

        // Counter-rotating cosmic gyroscope orbit ring
        ctx.save();
        ctx.rotate(isLit ? 0 : timeSec * 1.4);
        ctx.strokeStyle = wrongHit ? '#ff6e7a' : isLit ? '#ffffff' : pal.spark;
        ctx.lineWidth = isLit ? 2.8 : 1.8;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Core cosmic sphere
        ctx.fillStyle = isLit ? pal.glow : wrongHit ? 'rgba(255, 92, 108, 0.22)' : 'rgba(16, 12, 42, 0.92)';
        ctx.strokeStyle = wrongHit ? '#ff6e7a' : pal.core;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.64, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Parabolic aperture mouth opening toward incoming beam (-vec = opposite of obj.angle)
        ctx.rotate((obj.angle * Math.PI) / 180);
        ctx.strokeStyle = isLit ? '#5be4a8' : '#ffd56b';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.arc(-r * 0.14, 0, r * 0.78, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();

        // Central star core
        ctx.fillStyle = isLit ? '#ffffff' : pal.spark;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const badgeText = obj.linkedGateId
            ? obj.linkedGateId.replace('gate-', 'G-')
            : 'COSMIC';
        ctx.save();
        ctx.font = 'bold 8.5px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = wrongHit ? '#ff9aa2' : isLit ? '#9effcc' : pal.core;
        ctx.fillText(wrongHit ? (obj.wrongColorHit === 'APERTURE ANGLE' ? 'AIM DISH!' : 'WRONG') : badgeText, cx, cy + r * 1.24);
        ctx.restore();
    }

    drawCentralBeaconBoardInlay(ctx, width, height, timeSec) {
        ctx.save();
        const cx = width * 0.5;
        const cy = height * 0.5;
        const maxR = Math.min(width, height) * 0.46;
        ctx.strokeStyle = 'rgba(247, 218, 140, 0.14)';
        ctx.lineWidth = 1.6;
        for (const s of [0.35, 0.65, 0.98]) {
            ctx.beginPath();
            ctx.arc(cx, cy, maxR * s, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.translate(cx, cy);
        ctx.rotate(timeSec * 0.08);
        ctx.strokeStyle = 'rgba(91, 228, 168, 0.14)';
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * maxR * 0.25, Math.sin(a) * maxR * 0.25);
            ctx.lineTo(Math.cos(a) * maxR * 0.95, Math.sin(a) * maxR * 0.95);
            ctx.stroke();
        }
        ctx.restore();
    }

    drawCentralBeacon(ctx, cx, cy, r, obj, timeSec) {
        const pal = getBeamPalette(obj.beamColor || 'CYAN');
        ctx.save();
        ctx.translate(cx, cy);

        // Outer sovereign astrolabe crown
        ctx.save();
        ctx.rotate(timeSec * 0.9);
        ctx.strokeStyle = obj.energized ? '#ffd56b' : '#c9933b';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.04, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Stepped Fresnel core body
        ctx.fillStyle = obj.energized ? 'rgba(255, 226, 138, 0.32)' : 'rgba(18, 34, 58, 0.92)';
        ctx.strokeStyle = obj.energized ? '#ffffff' : pal.spark;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
            const px = Math.cos(a) * r * 0.82;
            const py = Math.sin(a) * r * 0.82;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Three directional Tri-Projector lenses (0, +90, +270 relative to obj.angle)
        ctx.rotate((obj.angle * Math.PI) / 180);
        for (const offsetRad of [0, Math.PI * 0.5, -Math.PI * 0.5]) {
            ctx.save();
            ctx.rotate(offsetRad);
            ctx.fillStyle = obj.energized ? '#fff7d6' : pal.core;
            ctx.beginPath();
            ctx.moveTo(r * 0.96, 0);
            ctx.lineTo(r * 0.45, -r * 0.22);
            ctx.lineTo(r * 0.45, r * 0.22);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // Burning sovereign jewel core
        const coreR = r * (0.28 + 0.05 * Math.sin(timeSec * 6));
        ctx.fillStyle = obj.energized ? '#ffffff' : '#f7da8c';
        ctx.beginPath();
        ctx.arc(0, 0, coreR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 8px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = obj.energized ? '#ffe8a8' : '#86ebff';
        ctx.fillText(obj.energized ? 'BEACON ON' : 'TRI-CORE', cx, cy + r * 1.24);
        ctx.restore();
    }

    drawGrandBeaconActivation(ctx, width, height, cellW, cellH, objects, progress) {
        const beacon = objects.find(o => o.type === 'CENTRAL_BEACON') || { gridX: 5, gridY: 3 };
        const bx = (beacon.gridX + 0.5) * cellW;
        const by = (beacon.gridY + 0.5) * cellH;
        const maxR = Math.hypot(width, height) * 0.75;

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < 3; i++) {
            const waveP = (progress * 1.4 - i * 0.25);
            if (waveP <= 0 || waveP >= 1) {
                continue;
            }
            const r = waveP * maxR;
            ctx.strokeStyle = i % 2 === 0
                ? `rgba(255, 224, 128, ${(1 - waveP).toFixed(3)})`
                : `rgba(92, 240, 255, ${(1 - waveP).toFixed(3)})`;
            ctx.lineWidth = 6 * (1 - waveP) + 2;
            ctx.beginPath();
            ctx.arc(bx, by, r, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Radiant starburst beams igniting from the Central Beacon
        const flareR = 40 + progress * 190;
        const grad = ctx.createRadialGradient(bx, by, 4, bx, by, flareR);
        grad.addColorStop(0, 'rgba(255, 255, 240, 0.92)');
        grad.addColorStop(0.35, 'rgba(255, 214, 112, 0.55)');
        grad.addColorStop(0.7, 'rgba(91, 228, 168, 0.28)');
        grad.addColorStop(1, 'rgba(83, 236, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }
}
