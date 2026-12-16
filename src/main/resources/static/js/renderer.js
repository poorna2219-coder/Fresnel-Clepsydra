import { angleToVector } from './optics.js';

/**
 * HTML5 Canvas renderer for the Fresnel Clepsydra chamber grid, elements, and beams.
 */
export class BoardRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
    }

    render(chamber, elements, traceResult, selectedId, hoverTile, timeSec, showGridCoords = false) {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        const cols = chamber.gridCols;
        const rows = chamber.gridRows;
        const cellW = width / cols;
        const cellH = height / rows;

        ctx.clearRect(0, 0, width, height);

        this.drawBackground(ctx, width, height, cols, rows, cellW, cellH, hoverTile, elements, showGridCoords);
        this.drawBeams(ctx, traceResult.segments, cellW, cellH, timeSec);

        for (const el of elements) {
            const cx = (el.x + 0.5) * cellW;
            const cy = (el.y + 0.5) * cellH;
            const radius = Math.min(cellW, cellH) * 0.34;
            const isSelected = el.id === selectedId;

            if (isSelected) {
                this.drawSelectionHalo(ctx, cx, cy, radius * 1.25, timeSec);
            }

            switch (el.type) {
                case 'EMITTER':
                    this.drawEmitter(ctx, cx, cy, radius, el.angle);
                    break;
                case 'RECEIVER':
                    this.drawReceiver(ctx, cx, cy, radius, traceResult.receiverLit, timeSec);
                    break;
                case 'MIRROR':
                    this.drawMirror(ctx, cx, cy, radius, el.angle);
                    break;
                case 'SPLITTER':
                    this.drawSplitter(ctx, cx, cy, radius, el.angle);
                    break;
                case 'FRESNEL_LENS':
                    this.drawFresnelLens(ctx, cx, cy, radius, el.angle);
                    break;
                case 'RESONANCE_NODE':
                    this.drawNode(ctx, cx, cy, radius * 0.78, traceResult.litNodes.has(el.id), timeSec);
                    break;
                case 'OBSTACLE':
                    this.drawObstacle(ctx, el.x * cellW, el.y * cellH, cellW, cellH);
                    break;
                default:
                    break;
            }
        }
    }

    drawBackground(ctx, width, height, cols, rows, cellW, cellH, hoverTile, elements, showGridCoords) {
        const grad = ctx.createRadialGradient(width * 0.5, height * 0.5, 40, width * 0.5, height * 0.5, width * 0.7);
        grad.addColorStop(0, '#0e1b2c');
        grad.addColorStop(1, '#060b12');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        if (hoverTile) {
            const occupied = elements.some(e => e.x === hoverTile.x && e.y === hoverTile.y);
            ctx.fillStyle = occupied ? 'rgba(244, 211, 122, 0.08)' : 'rgba(83, 236, 255, 0.07)';
            ctx.fillRect(hoverTile.x * cellW, hoverTile.y * cellH, cellW, cellH);
        }

        ctx.strokeStyle = 'rgba(130, 175, 210, 0.12)';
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

    drawBeams(ctx, segments, cellW, cellH, timeSec) {
        if (!segments.length) {
            return;
        }
        const pulse = 0.85 + 0.15 * Math.sin(timeSec * 5);

        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(83, 236, 255, ${0.26 * pulse})`;
        ctx.lineWidth = 12;
        for (const seg of segments) {
            ctx.beginPath();
            ctx.moveTo((seg.fromX + 0.5) * cellW, (seg.fromY + 0.5) * cellH);
            ctx.lineTo((seg.toX + 0.5) * cellW, (seg.toY + 0.5) * cellH);
            ctx.stroke();
        }

        ctx.strokeStyle = '#9cf6ff';
        ctx.lineWidth = 3.5;
        for (const seg of segments) {
            ctx.beginPath();
            ctx.moveTo((seg.fromX + 0.5) * cellW, (seg.fromY + 0.5) * cellH);
            ctx.lineTo((seg.toX + 0.5) * cellW, (seg.toY + 0.5) * cellH);
            ctx.stroke();
        }
        ctx.restore();
    }

    drawSelectionHalo(ctx, cx, cy, r, timeSec) {
        ctx.save();
        ctx.strokeStyle = '#53ecff';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.lineDashOffset = -timeSec * 18;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    drawEmitter(ctx, cx, cy, r, angle) {
        const vec = angleToVector(angle);
        ctx.save();
        ctx.fillStyle = '#1b2b3f';
        ctx.strokeStyle = '#f4d37a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#53ecff';
        ctx.beginPath();
        ctx.arc(cx + vec.dx * r * 0.45, cy + vec.dy * r * 0.45, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    drawReceiver(ctx, cx, cy, r, isLit, timeSec) {
        ctx.save();
        ctx.fillStyle = isLit ? 'rgba(91, 228, 168, 0.22)' : 'rgba(20, 32, 48, 0.9)';
        ctx.strokeStyle = isLit ? '#5be4a8' : '#c9933b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = isLit ? '#9cf6ff' : 'rgba(244, 211, 122, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r * (0.55 + 0.06 * Math.sin(timeSec * 4)), 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = isLit ? '#ffffff' : '#c9933b';
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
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

        // Stepped Fresnel rings
        ctx.strokeStyle = 'rgba(244, 211, 122, 0.7)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.58, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();

        // Directional focal arrow pointing right in local coords (0 deg)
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
}
