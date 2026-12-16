import { AtmosphereLayer } from './AtmosphereLayer.js';
import { CoastalRocksLayer } from './CoastalRocksLayer.js';
import { getEnvironmentTheme } from './EnvironmentThemes.js';
import { LighthouseStructure } from './LighthouseStructure.js';
import { OceanWaterLayer } from './OceanWaterLayer.js';
import { SkyAndCloudsLayer } from './SkyAndCloudsLayer.js';

/**
 * Composes all reusable coastal environment components into a responsive,
 * level-adaptive Canvas backdrop for all 15 Fresnel Clepsydra levels.
 */
export class LighthouseEnvironment {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);

        this.settings = {
            atmosphere: 'high',
            beamMode: 'sweep'
        };
        this.theme = getEnvironmentTheme(2);
        this.ignitionBoost = 0;

        this.skyLayer = new SkyAndCloudsLayer();
        this.rocksLayer = new CoastalRocksLayer();
        this.lighthouse = new LighthouseStructure();
        this.oceanLayer = new OceanWaterLayer();
        this.atmosphereLayer = new AtmosphereLayer();

        this.rafId = null;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    setLevelTheme(levelNumber) {
        this.theme = getEnvironmentTheme(levelNumber);
        if (levelNumber !== 15) {
            this.ignitionBoost = 0;
        }
        const fogEl = document.querySelector('.fog-veil');
        if (fogEl) {
            fogEl.classList.toggle('hidden', (this.theme.fogDensity ?? 1) <= 0);
        }
        return this.theme;
    }

    setMenuTheme() {
        return this.setLevelTheme(2);
    }

    getTheme() {
        return this.theme;
    }

    updateSettings(nextSettings) {
        const prevAtmosphere = this.settings.atmosphere;
        this.settings = { ...this.settings, ...nextSettings };
        if (this.settings.atmosphere !== prevAtmosphere) {
            this.atmosphereLayer.rebuildParticles(this.settings.atmosphere);
        }
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.floor(this.width * this.dpr);
        this.canvas.height = Math.floor(this.height * this.dpr);
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    start() {
        if (this.rafId) {
            return;
        }
        const loop = nowMs => {
            this.render(nowMs / 1000);
            this.rafId = requestAnimationFrame(loop);
        };
        this.rafId = requestAnimationFrame(loop);
    }

    stop() {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    render(t) {
        const ctx = this.ctx;
        const w = this.width;
        const h = this.height;
        const horizonY = h * 0.7;

        const layout = this.lighthouse.computeLayout(w, h, horizonY, this.theme);
        const beamAngle = this.lighthouse.computeBeamAngle(t, this.settings.beamMode, this.theme);

        this.skyLayer.render(ctx, w, h, horizonY, t, this.theme);
        this.rocksLayer.renderDistantShore(ctx, w, horizonY, this.theme);
        this.lighthouse.renderBeams(ctx, w, h, layout, beamAngle, t, this.theme, this.ignitionBoost);
        this.rocksLayer.renderPromontoryAndRocks(ctx, w, horizonY, layout, this.theme, beamAngle);
        this.lighthouse.renderTowerAndLenses(ctx, layout, beamAngle, t);
        this.oceanLayer.render(ctx, w, h, horizonY, layout, beamAngle, t, this.theme);
        this.atmosphereLayer.render(ctx, w, h, horizonY, layout, t, this.theme, this.settings.atmosphere);
    }

    triggerGrandIgnition() {
        this.ignitionBoost = 1.0;
    }
}
