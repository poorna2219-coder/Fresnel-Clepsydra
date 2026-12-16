import { GameApi } from './api.js';
import { AudioEngine } from './audio.js';
import { AchievementManager } from './engine/AchievementManager.js';
import { GameEngine } from './engine/GameEngine.js';
import { getEnvironmentTheme } from './environment/EnvironmentThemes.js';
import { LighthouseEnvironment } from './environment/LighthouseEnvironment.js';
import { ScreenRouter } from './router.js';

const SETTINGS_STORAGE_KEY = 'fresnel-clepsydra-settings-v1';

const audio = new AudioEngine();
const backdropCanvas = document.getElementById('coastalBackdrop');
const backdrop = new LighthouseEnvironment(backdropCanvas);
const boardCanvas = document.getElementById('clepsydraCanvas');
const waterCanvas = document.getElementById('clepsydraWaterCanvas');

const defaultSettings = {
    soundEnabled: true,
    volume: 65,
    atmosphere: 'high',
    beamMode: 'sweep',
    showGridCoords: false,
    cooldownMs: 200,
    quickRotateOnClick: false,
    invertRotation: false,
    touchBarMode: 'auto'
};

const state = {
    scoreSaved: false,
    settings: loadSettings(),
    attemptsByLevel: new Map(),
    hudWaterKey: ''
};

async function syncAchievementsToServer(achievementIds) {
    try {
        await GameApi.saveProgress({ achievements: achievementIds });
    } catch {
        // Offline or transient network issue; retained in localStorage.
    }
}

const achievements = new AchievementManager(showAchievementToast, syncAchievementsToServer);

const dom = {
    playGameBtn: document.getElementById('playGameBtn'),
    playBtnMeta: document.getElementById('playBtnMeta'),
    levelsBtn: document.getElementById('levelsBtn'),
    instructionsBtn: document.getElementById('instructionsBtn'),
    settingsBtn: document.getElementById('settingsBtn'),
    aboutBtn: document.getElementById('aboutBtn'),
    aboutModal: document.getElementById('aboutModal'),
    closeAboutBtn: document.getElementById('closeAboutBtn'),
    quickMuteBtn: document.getElementById('quickMuteBtn'),
    quickMuteText: document.getElementById('quickMuteText'),

    levelSelectPlayNextBtn: document.getElementById('levelSelectPlayNextBtn'),
    campaignProgressBadge: document.getElementById('campaignProgressBadge'),
    chamberCards: document.getElementById('chamberCards'),
    homeLeaderboardBody: document.getElementById('homeLeaderboardBody'),
    refreshScoresBtn: document.getElementById('refreshScoresBtn'),

    brandMenuBtn: document.getElementById('brandMenuBtn'),
    hudHintBtn: document.getElementById('hudHintBtn'),
    pauseGameBtn: document.getElementById('pauseGameBtn'),
    hudRestartBtn: document.getElementById('hudRestartBtn'),
    inGameLevelsBtn: document.getElementById('inGameLevelsBtn'),
    inGameGuideBtn: document.getElementById('inGameGuideBtn'),
    inGameSettingsBtn: document.getElementById('inGameSettingsBtn'),
    backHomeBtn: document.getElementById('backHomeBtn'),
    hudLevelNumber: document.getElementById('hudLevelNumber'),
    hudLevelName: document.getElementById('hudLevelName'),
    hudTimerReadout: document.getElementById('hudTimerReadout'),
    hudScoreReadout: document.getElementById('hudScoreReadout'),
    hudPrismAlignment: document.getElementById('hudPrismAlignment'),
    hudAttemptsReadout: document.getElementById('hudAttemptsReadout'),
    hudProgressPercent: document.getElementById('hudProgressPercent'),
    levelProgressDots: document.getElementById('levelProgressDots'),
    boardStagePanel: document.getElementById('boardStagePanel'),
    hudVesselsList: document.getElementById('hudVesselsList'),
    hudGateStatusList: document.getElementById('hudGateStatusList'),
    hintPanelCard: document.getElementById('hintPanelCard'),
    achievementToastStack: document.getElementById('achievementToastStack'),
    sidebarChamberList: document.getElementById('sidebarChamberList'),
    chamberBadge: document.getElementById('chamberBadge'),
    environmentBadge: document.getElementById('environmentBadge'),
    chamberTitle: document.getElementById('chamberTitle'),
    chamberSubtitle: document.getElementById('chamberSubtitle'),
    waterSecondsText: document.getElementById('waterSecondsText'),
    waterLevelFill: document.getElementById('waterLevelFill'),
    movesReadout: document.getElementById('movesReadout'),
    nodesReadout: document.getElementById('nodesReadout'),
    coreStatusReadout: document.getElementById('coreStatusReadout'),
    gatesReadout: document.getElementById('gatesReadout'),
    gateAlertBanner: document.getElementById('gateAlertBanner'),
    tutorialGuideCard: document.getElementById('tutorialGuideCard'),
    tutStepOptics: document.getElementById('tutStepOptics'),
    tutStepWater: document.getElementById('tutStepWater'),
    tutStepGate: document.getElementById('tutStepGate'),
    selectionBanner: document.getElementById('selectionBanner'),
    touchActionBar: document.getElementById('touchActionBar'),
    touchPrevBtn: document.getElementById('touchPrevBtn'),
    touchNextBtn: document.getElementById('touchNextBtn'),
    touchActivateBtn: document.getElementById('touchActivateBtn'),
    touchCcwBtn: document.getElementById('touchCcwBtn'),
    touchRestartBtn: document.getElementById('touchRestartBtn'),
    siphonControlsList: document.getElementById('siphonControlsList'),
    pressureRegulatorPanel: document.getElementById('pressureRegulatorPanel'),
    pressurePsiReadout: document.getElementById('pressurePsiReadout'),
    pressureBandLabel: document.getElementById('pressureBandLabel'),
    pressureDownBtn: document.getElementById('pressureDownBtn'),
    pressureUpBtn: document.getElementById('pressureUpBtn'),
    pressureSlider: document.getElementById('pressureSlider'),
    thermalRegulatorPanel: document.getElementById('thermalRegulatorPanel'),
    tempCReadout: document.getElementById('tempCReadout'),
    tempBandLabel: document.getElementById('tempBandLabel'),
    tempDownBtn: document.getElementById('tempDownBtn'),
    tempUpBtn: document.getElementById('tempUpBtn'),
    tempSlider: document.getElementById('tempSlider'),
    gravityControlPanel: document.getElementById('gravityControlPanel'),
    gravityDirReadout: document.getElementById('gravityDirReadout'),
    gravityFlipBtn: document.getElementById('gravityFlipBtn'),
    volcanoControlPanel: document.getElementById('volcanoControlPanel'),
    volcanoTempSummary: document.getElementById('volcanoTempSummary'),
    volcanoPsiReadout: document.getElementById('volcanoPsiReadout'),
    ventPressureBtn: document.getElementById('ventPressureBtn'),
    coolAllBtn: document.getElementById('coolAllBtn'),
    cosmicControlPanel: document.getElementById('cosmicControlPanel'),
    cosmicStageBadge: document.getElementById('cosmicStageBadge'),
    cosmicGravityReadout: document.getElementById('cosmicGravityReadout'),
    cosmicGravityBtn: document.getElementById('cosmicGravityBtn'),
    resetVesselsBtn: document.getElementById('resetVesselsBtn'),
    cycleOpticBtn: document.getElementById('cycleOpticBtn'),
    rotateCcwBtn: document.getElementById('rotateCcwBtn'),
    rotateSelectedBtn: document.getElementById('rotateSelectedBtn'),
    resetChamberBtn: document.getElementById('resetChamberBtn'),
    toggleHintBtn: document.getElementById('toggleHintBtn'),
    chamberHintText: document.getElementById('chamberHintText'),

    pauseChamberInfo: document.getElementById('pauseChamberInfo'),
    resumeGameBtn: document.getElementById('resumeGameBtn'),
    pauseRestartBtn: document.getElementById('pauseRestartBtn'),
    pauseLevelsBtn: document.getElementById('pauseLevelsBtn'),
    pauseInstructionsBtn: document.getElementById('pauseInstructionsBtn'),
    pauseSettingsBtn: document.getElementById('pauseSettingsBtn'),
    pauseMainMenuBtn: document.getElementById('pauseMainMenuBtn'),

    instructionsPlayBtn: document.getElementById('instructionsPlayBtn'),

    restoreDefaultsBtn: document.getElementById('restoreDefaultsBtn'),
    settingAudioToggle: document.getElementById('settingAudioToggle'),
    settingVolumeSlider: document.getElementById('settingVolumeSlider'),
    volumePercentLabel: document.getElementById('volumePercentLabel'),
    settingAtmosphere: document.getElementById('settingAtmosphere'),
    settingBeamMode: document.getElementById('settingBeamMode'),
    settingGridCoords: document.getElementById('settingGridCoords'),
    settingCooldownMs: document.getElementById('settingCooldownMs'),
    settingQuickRotate: document.getElementById('settingQuickRotate'),
    settingInvertRotation: document.getElementById('settingInvertRotation'),
    settingTouchBar: document.getElementById('settingTouchBar'),

    gameOverSummary: document.getElementById('gameOverSummary'),
    gameOverChamber: document.getElementById('gameOverChamber'),
    gameOverNodes: document.getElementById('gameOverNodes'),
    gameOverMoves: document.getElementById('gameOverMoves'),
    gameOverRetryBtn: document.getElementById('gameOverRetryBtn'),
    gameOverLevelsBtn: document.getElementById('gameOverLevelsBtn'),
    gameOverMenuBtn: document.getElementById('gameOverMenuBtn'),

    levelCompleteTitle: document.getElementById('levelCompleteTitle'),
    levelCompleteSummary: document.getElementById('levelCompleteSummary'),
    levelCompleteWater: document.getElementById('levelCompleteWater'),
    levelCompleteMoves: document.getElementById('levelCompleteMoves'),
    scoreSubmitForm: document.getElementById('scoreSubmitForm'),
    playerNameInput: document.getElementById('playerNameInput'),
    submitScoreBtn: document.getElementById('submitScoreBtn'),
    scoreSubmitStatus: document.getElementById('scoreSubmitStatus'),
    levelCompleteNextBtn: document.getElementById('levelCompleteNextBtn'),
    levelCompleteReplayBtn: document.getElementById('levelCompleteReplayBtn'),
    levelCompleteLevelsBtn: document.getElementById('levelCompleteLevelsBtn'),
    levelCompleteMenuBtn: document.getElementById('levelCompleteMenuBtn'),

    finalVictorySummary: document.getElementById('finalVictorySummary'),
    victoryChambersCleared: document.getElementById('victoryChambersCleared'),
    victoryWaterLeft: document.getElementById('victoryWaterLeft'),
    victoryMoves: document.getElementById('victoryMoves'),
    victoryScoreForm: document.getElementById('victoryScoreForm'),
    victoryPlayerNameInput: document.getElementById('victoryPlayerNameInput'),
    victorySubmitBtn: document.getElementById('victorySubmitBtn'),
    victoryScoreStatus: document.getElementById('victoryScoreStatus'),
    victoryPlayAgainBtn: document.getElementById('victoryPlayAgainBtn'),
    victoryLevelsBtn: document.getElementById('victoryLevelsBtn'),
    victoryMenuBtn: document.getElementById('victoryMenuBtn')
};

const engine = new GameEngine(boardCanvas, waterCanvas, {
    onHudUpdate: handleHudUpdate,
    onWaterState: handleWaterStateUpdate,
    onActionSound: () => audio.playTick(),
    onSuccessPulse: () => {
        audio.playSuccessPulse();
        triggerBoardFlash('flash-success');
    },
    onWrongAction: message => {
        audio.playWrongAction();
        triggerBoardFlash('shake-error');
        if (message && dom.selectionBanner) {
            dom.selectionBanner.textContent = message;
            dom.selectionBanner.classList.remove('selected');
        }
    },
    onGateOpen: gate => {
        audio.playGateOpen();
        triggerBoardFlash('flash-success');
        setGateAlert('open', `${gate.label} opened! Synchronize remaining gates before its window closes.`);
    },
    onGateClosed: (_gate, reason) => {
        setGateAlert('neutral', reason);
    },
    onGateWarning: () => {
        audio.playGateWarning();
    },
    onGatePenalty: () => {
        audio.playGatePenalty();
        triggerBoardFlash('shake-error');
    },
    onAllGatesSynced: () => {
        audio.playAllGatesSynced();
        achievements.evaluateGatesSynced({
            allGatesOpen: true,
            chained: Boolean(engine.getActiveState().level?.waterSystem?.chainedGates)
        });
        setGateAlert('open', 'All connected sluice gates synchronized! Align the optical beam to finish.');
    },
    onGateAlert: ({ kind, message }) => {
        setGateAlert(kind, message);
    },
    onFallbackInteract: () => {
        const snap = engine.waterSystem?.getSnapshot();
        if (snap && snap.siphons.length > 0) {
            engine.waterSystem.toggleSiphon(snap.siphons[0].id);
        }
    },
    onRestartRequested: () => {
        const active = engine.getActiveState();
        if (active.level) {
            audio.playTick();
            startChamber(active.level.number, { isRetry: true });
        }
    },
    onSolved: handleLevelSolved,
    onCelebrationStart: () => {
        audio.playVictoryChime();
        triggerBoardFlash('flash-success');
        if (engine.getActiveState().level?.number === 15) {
            backdrop.triggerGrandIgnition?.();
            setGateAlert('open', '\u2728 GRAND FRESNEL BEACON IGNITED! All coastal lighthouse beams blazing across the sea!');
        }
    },
    onTimeout: handleLevelTimeout,
    onTogglePause: handlePauseToggle
});

function setGateAlert(kind, message) {
    if (!dom.gateAlertBanner) {
        return;
    }
    dom.gateAlertBanner.textContent = message;
    dom.gateAlertBanner.className = `gate-alert-banner${kind === 'open' ? ' open' : kind === 'penalty' ? ' penalty' : ''}`;
}

const router = new ScreenRouter({
    initialScreen: 'main-menu',
    onChange: handleScreenChange
});

function loadSettings() {
    try {
        const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
        return raw ? { ...defaultSettings, ...JSON.parse(raw) } : { ...defaultSettings };
    } catch {
        return { ...defaultSettings };
    }
}

function saveSettings() {
    try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(state.settings));
    } catch {
        // Local storage unavailable.
    }
}

function applySettingsToApp() {
    const s = state.settings;
    audio.setMuted(!s.soundEnabled);
    audio.setVolume(s.volume / 100);
    backdrop.updateSettings({
        atmosphere: s.atmosphere,
        beamMode: s.beamMode
    });
    engine.setShowGridCoords(s.showGridCoords);
    engine.configureControls({
        cooldownMs: Number(s.cooldownMs) || 200,
        quickRotateOnClick: Boolean(s.quickRotateOnClick),
        invertRotation: Boolean(s.invertRotation)
    });

    dom.touchActionBar.classList.toggle('force-show', s.touchBarMode === 'always');
    dom.touchActionBar.classList.toggle('force-hide', s.touchBarMode === 'off');

    dom.quickMuteBtn.setAttribute('aria-pressed', String(!s.soundEnabled));
    dom.quickMuteText.textContent = s.soundEnabled ? 'Sound: On' : 'Sound: Off';
    dom.settingAudioToggle.checked = s.soundEnabled;
    dom.settingVolumeSlider.value = String(s.volume);
    dom.volumePercentLabel.textContent = `${s.volume}%`;
    dom.settingAtmosphere.value = s.atmosphere;
    dom.settingBeamMode.value = s.beamMode;
    dom.settingGridCoords.checked = Boolean(s.showGridCoords);
    dom.settingCooldownMs.value = String(s.cooldownMs || 200);
    dom.settingQuickRotate.checked = Boolean(s.quickRotateOnClick);
    dom.settingInvertRotation.checked = Boolean(s.invertRotation);
    dom.settingTouchBar.value = s.touchBarMode || 'auto';
}

function handlePauseToggle() {
    if (!dom.aboutModal.classList.contains('hidden')) {
        dom.aboutModal.classList.add('hidden');
        return;
    }
    const current = router.getCurrent();
    if (current === 'gameplay') {
        router.navigate('pause');
    } else if (current === 'pause') {
        router.navigate('gameplay', { clearHistory: true });
    } else if (['level-select', 'instructions', 'settings'].includes(current)) {
        router.back('main-menu');
    }
}

function handleScreenChange(nextScreen) {
    if (nextScreen === 'gameplay') {
        engine.resume();
        engine.renderer.resize();
    } else {
        engine.pause();
    }

    const active = engine.getActiveState();
    if (nextScreen === 'pause' && active.level) {
        dom.pauseChamberInfo.textContent =
            `Chamber ${active.level.number}: ${active.level.title} \u2022 ${active.remainingSec}s Water Left`;
    }

    if (nextScreen === 'level-select') {
        renderChamberCards();
        loadLeaderboard();
    }

    if (nextScreen === 'main-menu') {
        backdrop.setMenuTheme();
        updatePlayMetaLabel();
    }
}

function updatePlayMetaLabel() {
    const active = engine.getActiveState();
    if (active.level && !active.finished && active.moves > 0) {
        dom.playBtnMeta.textContent = `Resume Chamber ${active.level.number}`;
    } else {
        dom.playBtnMeta.textContent = `Enter Chamber ${engine.levelManager.getNextUncompletedLevelNumber()}`;
    }
}

function triggerBoardFlash(className) {
    if (!dom.boardStagePanel) {
        return;
    }
    dom.boardStagePanel.classList.remove('shake-error', 'flash-success');
    void dom.boardStagePanel.offsetWidth;
    dom.boardStagePanel.classList.add(className);
    setTimeout(() => {
        dom.boardStagePanel?.classList.remove(className);
    }, 480);
}

function showAchievementToast(achievement) {
    if (!dom.achievementToastStack) {
        return;
    }
    audio.playAchievement();
    const toast = document.createElement('div');
    toast.className = 'achievement-toast';
    toast.innerHTML = `
        <div class="achievement-badge-icon" aria-hidden="true">&#9733;</div>
        <div>
            <strong>Achievement: ${escapeHtml(achievement.title)}</strong>
            <small>${escapeHtml(achievement.description)}</small>
        </div>
    `;
    dom.achievementToastStack.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('leaving');
        setTimeout(() => toast.remove(), 280);
    }, 4200);
}

function formatTimerMMSS(totalSec) {
    const clamped = Math.max(0, Math.floor(totalSec));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function calculateProjectedScore(level, remainingSec, moves) {
    const extraMoves = Math.max(0, moves - level.parMoves);
    const efficiency = Math.max(0, 250 - extraMoves * 35);
    return 1000 + level.number * 150 + remainingSec * 10 + efficiency;
}

function renderLevelProgressStrip(currentLevelNumber) {
    const levels = engine.levelManager.getAllLevels();
    const total = levels.length || 15;
    const completed = engine.levelManager.getCompletedCount();
    const pct = Math.round((completed / total) * 100);

    dom.hudProgressPercent.textContent = `${pct}% (${completed} / ${total})`;
    dom.levelProgressDots.innerHTML = '';
    for (let i = 1; i <= total; i++) {
        const pip = document.createElement('span');
        pip.className = 'progress-pip';
        pip.title = `Chamber ${i}`;
        if (engine.levelManager.isCompleted(i)) {
            pip.classList.add('completed');
        }
        if (i === currentLevelNumber) {
            pip.classList.add('current');
        }
        dom.levelProgressDots.appendChild(pip);
    }
}

function startChamber(chamberNumber, { isRetry = false } = {}) {
    if (!engine.levelManager.isUnlocked(chamberNumber)) {
        audio.playGatePenalty();
        setGateAlert('penalty', `Chamber ${chamberNumber} is locked! Complete Chamber ${chamberNumber - 1} to unlock it.`);
        return;
    }
    const level = engine.levelManager.getLevel(chamberNumber);
    if (!level) {
        return;
    }
    state.scoreSaved = false;
    state.hudWaterKey = '';
    const prevAttempts = state.attemptsByLevel.get(level.number) || 0;
    const attempts = isRetry ? prevAttempts + 1 : Math.max(1, prevAttempts || 1);
    state.attemptsByLevel.set(level.number, attempts);

    const theme = backdrop.setLevelTheme(level.number);
    dom.chamberBadge.textContent = `Chamber ${level.number}`;
    dom.hudLevelNumber.textContent = `${level.number} / ${engine.levelManager.getTotalLevels() || 15}`;
    dom.hudLevelName.textContent = level.title;
    dom.hudAttemptsReadout.textContent = `#${attempts}`;
    if (dom.environmentBadge) {
        dom.environmentBadge.textContent = theme.name;
    }
    dom.chamberTitle.textContent = level.title;
    dom.chamberSubtitle.textContent = level.subtitle;
    dom.chamberHintText.textContent = level.hint;
    dom.chamberHintText.classList.add('blurred');
    dom.toggleHintBtn.textContent = 'Reveal';

    dom.scoreSubmitStatus.textContent = '';
    dom.submitScoreBtn.disabled = false;
    dom.victoryScoreStatus.textContent = '';
    dom.victorySubmitBtn.disabled = false;

    router.navigate('gameplay', { clearHistory: true });
    engine.loadLevel(level.number);
    if (engine.waterSystem) {
        engine.waterSystem.onDiscoveryChange = snap => {
            renderSiphonControls(snap);
            handleWaterStateUpdate(snap);
        };
    }
    renderSidebarChambers();
    renderLevelProgressStrip(level.number);
    renderSiphonControls(engine.waterSystem?.getSnapshot());
    const isTutorial = level.number === 1;
    dom.tutorialGuideCard?.classList.toggle('hidden', !isTutorial);
    if (isTutorial) {
        dom.tutStepOptics?.classList.remove('done');
        dom.tutStepWater?.classList.remove('done');
        dom.tutStepGate?.classList.remove('done');
    }

    const chainedNote = level.waterSystem?.singleGate
        ? 'Tutorial: Open Siphon A \u2192 B until Vessel A and Vessel B both reach 50 / 100 to open the Harbor Gate.'
        : level.waterSystem?.finalBeaconEnabled
            ? 'The Final Beacon: Activate Seal (1,5) & Breaker (6,3), bend light via Distortion Lens (3,3) into Central Beacon (5,3) [0\u00b0], position AMBER Moving Prism (5,1), lock Rotating Receivers (9,1)&(10,5), and synchronize all 4 vaults!'
        : level.waterSystem?.abyssalEnabled
            ? 'Abyssal Labyrinth: Flip Underwater Switches (1,5) & (7,1) to open sealed chambers & hidden siphons, raise Hydro Pressure to 25-35 PSI, and route chained beams to the East Labyrinth Exit!'
        : level.number === 14
            ? 'Eternal Storm: Engage Mechanical Clutch & Clockwork Switches, tame storm breakers (0,4)/(9,0) & meshed Gears through drifting sea fog, and balance 40/60/70/50!'
        : level.waterSystem?.cosmicEnabled
            ? 'Cosmic Refraction: Stage 1 (Pull \u2193) bends light via Distortion Lens -> Receiver B & matches A/B (50/70). Stage 2 (Zero-G \u2191) flips gravity, unlocks C/D siphons & aligns Rotating Receivers C/D!'
        : level.waterSystem?.volcanoEnabled
            ? 'Inferno Lighthouse: Vessels overheat (>80\u00b0C) & steam surges! Click Cryo Valves (6,2)/(7,4) to cool pairs (-28\u00b0C, beam-boosted -34\u00b0C), vent steam into 14-34 PSI, and unlock chained steam gates!'
        : level.waterSystem?.phantomEnabled
            ? 'Phantom Tides: Aim real beams to dissolve Mirages, materialize Hidden Optics, expose Mirage Vault X, and reveal invisible targets!'
            : level.waterSystem?.gravityEnabled
            ? 'Floating Beacon: Pour DOWN (\u2193) first, then flip Gravity to INVERTED (\u2191) so water floats, Gravity Zones clear, Anti-Siphons activate, and Gravity Gates unlock!'
            : level.waterSystem?.clockworkEnabled
            ? 'Clockwork Tower: Engage Pump (0,5) & Clock Escapement (8,5), rotate meshed Gears, and balance Vessels 55/45/50 across the timed clock sequence!'
            : level.waterSystem?.overgrownEnabled
            ? 'Forgotten Lighthouse: Pull Forest Switches to reveal Hidden Vessel C & siphons, cut creeping vines, open secret passages, and collect Relics!'
            : level.waterSystem?.iceEnabled
            ? 'Frozen Beacon: Heat Chamber to +10\u00b0C to thaw Ice Prisms & pipes, melt Ice Block (6,1) with an AMBER beam, and restore circulation!'
            : level.waterSystem?.stormEnabled
            ? 'Thunder Coast: Energize Timed Switches (0,3) & (8,1), avoid crackling Arc Hazards, tame unstable siphons & unlock lightning Gate C!'
            : level.waterSystem?.underwaterEnabled
            ? 'Sunken Observatory: Flip Underwater Switches, move Floating Platforms, raise Hydro Pressure to 25-30 PSI, and balance Chambers A/B/C!'
            : level.waterSystem?.seaFogEnabled
                ? 'Sea Fog Challenge: Read distant Vessel B & C targets early before drifting fog hides them, and beat staggered gate timers!'
                : level.number === 3
                    ? 'Prism Chamber: Align the AMBER, CYAN, and EMERALD prisms AND match Vessels A/B/C to unlock every dual-condition gate.'
                    : level.waterSystem?.chainedGates
                        ? 'Connected chain active: open gates in order (A \u2192 B \u2192 ...) within their timed windows.'
                        : 'Match each vessel\'s target line to open its timed sluice gate.';
    setGateAlert('neutral', chainedNote);
}

function handleWaterStateUpdate(snapshot) {
    if (!snapshot) {
        return;
    }
    const nextKey = [
        snapshot.activatedCount,
        snapshot.totalVessels,
        snapshot.allGatesActive ? 1 : 0,
        Math.round(snapshot.pressurePsi ?? 0),
        Math.round(snapshot.temperatureC ?? 0),
        snapshot.gravityDir ?? 1,
        Math.ceil(snapshot.quenchAllCooldown ?? 0),
        snapshot.blackoutActive ? 1 : 0,
        ...(snapshot.vessels || []).map(v => `${v.id}:${Math.round(v.level)}:${Math.round(v.heatC ?? 0)}:${v.gateActivated ? 1 : 0}:${v.discovered !== false ? 1 : 0}:${v.truthRevealed ? 1 : 0}`),
        ...(snapshot.gates || []).map(g => `${g.id}:${g.state}:${Math.ceil(g.windowRemaining || 0)}:${Math.ceil(g.cooldownRemaining || 0)}:${g.discovered !== false ? 1 : 0}:${g.lightSatisfied ? 1 : 0}:${g.pressureSatisfied ? 1 : 0}:${g.steamSatisfied ? 1 : 0}`),
        ...(snapshot.siphons || []).map(s => `${s.id}:${s.active ? 1 : 0}:${s.iceBlocked ? 1 : 0}:${Math.round(s.liveFlowRate ?? s.flowRate)}`)
    ].join('|');
    if (nextKey === state.hudWaterKey) {
        return;
    }
    state.hudWaterKey = nextKey;

    dom.gatesReadout.textContent = `${snapshot.activatedCount} / ${snapshot.totalVessels}`;
    dom.gatesReadout.className = `status-pill ${snapshot.allGatesActive ? 'lit' : 'pending'}`;

    const activeLevel = engine.getActiveState().level;
    if (activeLevel?.number === 1) {
        const bothMatched = snapshot.vessels.every(v => v.gateActivated);
        dom.tutStepWater?.classList.toggle('done', bothMatched);
        dom.tutStepGate?.classList.toggle('done', snapshot.allGatesActive);
    }

    // Update sidebar Water Vessel Levels bars
    if (dom.hudVesselsList) {
        dom.hudVesselsList.innerHTML = '';
        for (const v of snapshot.vessels) {
            if ((snapshot.overgrownEnabled || snapshot.abyssalEnabled) && v.discovered === false) {
                const isAbyss = Boolean(snapshot.abyssalEnabled);
                const hiddenItem = document.createElement('div');
                hiddenItem.className = 'hud-vessel-item';
                hiddenItem.innerHTML = `
                    <div class="hud-vessel-top">
                        <span>${isAbyss ? 'Sealed Bulkhead (Hidden)' : 'Hidden Vault (Overgrown)'}</span>
                        <strong>??? / ???</strong>
                    </div>
                    <div class="hud-vessel-track"></div>
                `;
                dom.hudVesselsList.appendChild(hiddenItem);
                continue;
            }
            if (snapshot.phantomEnabled && !v.phantomMirage && !v.truthRevealed) {
                const veiled = document.createElement('div');
                veiled.className = 'hud-vessel-item';
                veiled.innerHTML = `
                    <div class="hud-vessel-top">
                        <span>${escapeHtml(v.label)}</span>
                        <strong>${Math.round(v.level)}/${v.capacity} (T: ???)</strong>
                    </div>
                    <div class="hud-vessel-track">
                        <div class="hud-vessel-fill" style="width: ${Math.max(0, Math.min(100, (v.level / v.capacity) * 100)).toFixed(1)}%;"></div>
                    </div>
                `;
                dom.hudVesselsList.appendChild(veiled);
                continue;
            }
            const pct = Math.max(0, Math.min(100, (v.level / v.capacity) * 100));
            const targetPct = Math.max(0, Math.min(100, (v.targetLevel / v.capacity) * 100));
            const heatTag = snapshot.volcanoEnabled ? ` \u2022 ${Math.round(v.heatC ?? 82)}\u00b0C` : '';
            const item = document.createElement('div');
            item.className = 'hud-vessel-item';
            item.innerHTML = `
                <div class="hud-vessel-top">
                    <span>${escapeHtml(v.label)}${heatTag}</span>
                    <strong>${Math.round(v.level)}/${v.capacity} (T:${v.targetLevel})</strong>
                </div>
                <div class="hud-vessel-track">
                    <div class="hud-vessel-fill${v.gateActivated ? ' matched' : ''}" style="width: ${pct.toFixed(1)}%;"></div>
                    <span class="hud-vessel-target-mark" style="left: ${targetPct.toFixed(1)}%;"></span>
                </div>
            `;
            dom.hudVesselsList.appendChild(item);
        }
    }

    // Update sidebar Connected Gate Status pills
    if (dom.hudGateStatusList && Array.isArray(snapshot.gates)) {
        dom.hudGateStatusList.innerHTML = '';
        for (const g of snapshot.gates) {
            const row = document.createElement('div');
            row.className = `hud-gate-pill-row${g.state === 'open' ? ' open' : g.state === 'warning' ? ' warning' : ''}`;
            const statusLabel = g.state === 'warning'
                ? `CLOSING ${g.windowRemaining.toFixed(1)}s!`
                : g.state === 'open'
                    ? `OPEN ${g.windowRemaining.toFixed(0)}s`
                    : g.state === 'cooldown'
                        ? `WAIT ${g.cooldownRemaining?.toFixed(1) || '2.0'}s`
                        : (snapshot.overgrownEnabled || snapshot.abyssalEnabled) && g.discovered === false
                            ? (snapshot.abyssalEnabled ? 'SEALED ???' : 'HIDDEN ???')
                            : (snapshot.phantomEnabled && g.isMirageGate)
                                ? (snapshot.phantomTruthCount > 0 ? 'MIRAGE !' : 'OPEN \u2713')
                                : (snapshot.phantomEnabled && g.requiresLight && !g.lightSatisfied)
                                    ? 'ILLUSION?'
                                    : ((snapshot.gravityEnabled || snapshot.cosmicEnabled) && g.gravitySatisfied === false)
                                ? 'NEED \u2191'
                                : (snapshot.clockworkEnabled && g.clockSatisfied === false)
                                ? (!snapshot.escapementOn ? 'CLOCK OFF' : 'ROTATING')
                                : (snapshot.iceEnabled && g.frostLevel > 0)
                            ? `ICE ${Math.ceil(g.frostLevel * 100)}%`
                            : (snapshot.volcanoEnabled && g.steamSatisfied === false)
                            ? ((g.vesselHeatC ?? 85) > 80 ? `HOT ${Math.round(g.vesselHeatC)}\u00b0C` : `COOL ${Math.round(g.vesselHeatC ?? 40)}\u00b0C`)
                            : (snapshot.stormEnabled && g.powerSatisfied === false)
                            ? (snapshot.blackoutActive ? 'SURGE \u26a1' : 'NO PWR \u26a1')
                            : ((snapshot.underwaterEnabled || snapshot.volcanoEnabled) && g.pressureSatisfied === false)
                            ? `${Math.round(snapshot.pressurePsi)} PSI`
                            : (g.requiresLight && !g.lightSatisfied)
                                ? `NEED ${g.requiredColor}`
                                : 'LOCKED';
            const pillClass = (g.state === 'open' || g.state === 'warning') ? 'lit' : 'pending';
            row.innerHTML = `
                <span>${escapeHtml(g.label)}</span>
                <strong class="status-pill ${pillClass}">${statusLabel}</strong>
            `;
            dom.hudGateStatusList.appendChild(row);
        }
    }

    for (const s of snapshot.siphons) {
        if (s.discovered === false) {
            continue;
        }
        const card = dom.siphonControlsList.querySelector(`[data-siphon-id="${s.id}"]`);
        if (!card) {
            continue;
        }
        card.classList.toggle('active', s.active);
        const toggleBtn = card.querySelector('.siphon-toggle-btn');
        if (toggleBtn) {
            toggleBtn.classList.toggle('open', s.active && !s.iceBlocked);
            toggleBtn.textContent = s.iceBlocked ? 'MELT \u2744' : s.active ? 'OPEN' : 'CLOSED';
        }
        const flowText = card.querySelector('.siphon-flow-val');
        if (flowText) {
            const dynamic = snapshot.stormEnabled || snapshot.iceEnabled || snapshot.clockworkEnabled || snapshot.volcanoEnabled || snapshot.cosmicEnabled;
            const rate = Math.round(dynamic ? (s.liveFlowRate ?? s.flowRate) : s.flowRate);
            flowText.textContent = dynamic ? `~${rate} u/s` : `${rate} u/s`;
        }
    }

    if (dom.volcanoControlPanel) {
        const volc = Boolean(snapshot.volcanoEnabled);
        dom.volcanoControlPanel.classList.toggle('hidden', !volc);
        if (volc) {
            const psi = Math.round(snapshot.pressurePsi ?? 22);
            const psiOk = psi >= (snapshot.minGatePressurePsi ?? 14) && psi <= (snapshot.maxGatePressurePsi ?? 34);
            if (dom.volcanoPsiReadout) {
                dom.volcanoPsiReadout.textContent = `${psi} PSI ${psiOk ? 'OK' : '!'}`;
            }
            if (dom.volcanoTempSummary) {
                const hot = snapshot.overheatedCount || 0;
                dom.volcanoTempSummary.textContent = hot > 0
                    ? `Overheated: ${hot} vessels (>80\u00b0C) | Target: 45-80\u00b0C`
                    : 'All Steam Vessels 45-80\u00b0C | 14-34 PSI';
            }
            if (dom.coolAllBtn) {
                const cd = Math.ceil(snapshot.quenchAllCooldown || 0);
                dom.coolAllBtn.disabled = cd > 0;
                dom.coolAllBtn.textContent = cd > 0 ? `Quench Cooldown (${cd}s)` : 'Sea-Mist Quench (-22\u00b0C)';
            }
        }
    }

    if (dom.thermalRegulatorPanel) {
        const ice = Boolean(snapshot.iceEnabled);
        dom.thermalRegulatorPanel.classList.toggle('hidden', !ice);
        if (ice) {
            const temp = Math.round(snapshot.temperatureC ?? -10);
            if (dom.tempCReadout) {
                dom.tempCReadout.textContent = `${temp >= 0 ? '+' : ''}${temp}\u00b0C`;
            }
            if (dom.tempSlider) {
                dom.tempSlider.value = String(temp);
            }
        }
    }

    if (dom.pressureRegulatorPanel) {
        const uw = Boolean(snapshot.underwaterEnabled);
        dom.pressureRegulatorPanel.classList.toggle('hidden', !uw);
        if (uw) {
            const psi = Math.round(snapshot.pressurePsi ?? 15);
            if (dom.pressurePsiReadout) {
                dom.pressurePsiReadout.textContent = `${psi} PSI`;
            }
            if (dom.pressureSlider) {
                dom.pressureSlider.value = String(psi);
            }
            if (dom.pressureBandLabel) {
                dom.pressureBandLabel.textContent =
                    `Gate Band: ${Math.round(snapshot.minGatePressurePsi)}-${Math.round(snapshot.maxGatePressurePsi)} PSI`;
            }
        }
    }

    if (dom.gravityControlPanel) {
        const grav = Boolean(snapshot.gravityEnabled);
        dom.gravityControlPanel.classList.toggle('hidden', !grav);
        if (grav && dom.gravityDirReadout) {
            dom.gravityDirReadout.textContent = (snapshot.gravityDir < 0) ? '\u2191 INVERTED' : '\u2193 NORMAL';
        }
    }

    if (dom.cosmicControlPanel) {
        const cosmic = Boolean(snapshot.cosmicEnabled);
        dom.cosmicControlPanel.classList.toggle('hidden', !cosmic);
        if (cosmic) {
            const inv = snapshot.gravityDir < 0;
            const stage = snapshot.cosmicStage || (inv ? 2 : 1);
            if (dom.cosmicGravityReadout) {
                dom.cosmicGravityReadout.textContent = inv ? '\u2191 ZERO-G' : '\u2193 PULL';
            }
            if (dom.cosmicStageBadge) {
                dom.cosmicStageBadge.textContent = stage === 3
                    ? 'Stage 3/3: Astral Conduit Synchronized!'
                    : stage === 2
                        ? 'Stage 2/3: Zero-G Lift (\u2191) -> Unlock C & D'
                        : 'Stage 1/3: Pulsar Pull (\u2193) -> Open A & B, then Flip \u2191';
            }
        }
    }
}

function renderSiphonControls(snapshot) {
    dom.siphonControlsList.innerHTML = '';
    if (!snapshot || !snapshot.siphons.length) {
        return;
    }

    for (const s of snapshot.siphons) {
        if (s.discovered === false) {
            continue;
        }
        const card = document.createElement('div');
        card.className = `siphon-control-card${s.active ? ' active' : ''}`;
        card.dataset.siphonId = s.id;
        card.innerHTML = `
            <div class="siphon-card-top">
                <span class="siphon-label">${escapeHtml(s.label)}</span>
                <button type="button" class="siphon-toggle-btn${s.active && !s.iceBlocked ? ' open' : ''}">${s.iceBlocked ? 'MELT \u2744' : s.active ? 'OPEN' : 'CLOSED'}</button>
            </div>
            <div class="siphon-flow-row">
                <span>Flow</span>
                <input type="range" min="2" max="24" step="1" value="${Math.round(s.flowRate)}">
                <span class="siphon-flow-val mono-readout">${Math.round(s.flowRate)} u/s</span>
            </div>
        `;

        const toggleBtn = card.querySelector('.siphon-toggle-btn');
        const slider = card.querySelector('input[type="range"]');

        toggleBtn.addEventListener('click', () => {
            engine.waterSystem?.toggleSiphon(s.id);
        });
        slider.addEventListener('input', () => {
            engine.waterSystem?.setSiphonFlowRate(s.id, Number(slider.value));
        });

        dom.siphonControlsList.appendChild(card);
    }
}

function handleHudUpdate({ level, moves, bonusScore = 0, remainingSec, trace, selectedObject, waterSnapshot, canRotateSelected }) {
    if (!level) {
        return;
    }
    const pct = Math.max(0, Math.min(100, (remainingSec / level.waterCapacitySeconds) * 100));
    dom.waterSecondsText.textContent = `${remainingSec}s`;
    dom.hudTimerReadout.textContent = formatTimerMMSS(remainingSec);
    dom.hudScoreReadout.textContent = (calculateProjectedScore(level, remainingSec, moves) + (bonusScore || 0)).toLocaleString();
    dom.waterLevelFill.style.height = `${pct}%`;
    dom.waterLevelFill.classList.toggle('low', pct <= 25);

    dom.movesReadout.textContent = `${moves} / ${level.parMoves}`;
    if (trace) {
        dom.nodesReadout.textContent = `${trace.litNodes.size} / ${trace.totalNodes}`;
        dom.coreStatusReadout.textContent = `${trace.litReceivers.size} / ${trace.totalReceivers}`;
        dom.coreStatusReadout.className = `status-pill ${trace.receiverLit ? 'lit' : 'pending'}`;
        dom.hudPrismAlignment.textContent = `${trace.litReceivers.size} / ${trace.totalReceivers}`;
        dom.hudPrismAlignment.className = `hud-value status-pill ${trace.solved ? 'lit' : 'pending'}`;
        achievements.evaluateOpticalState({ receiverLit: trace.receiverLit });
        if (level.number === 1) {
            dom.tutStepOptics?.classList.toggle('done', trace.solved);
        }
    }
    if (waterSnapshot) {
        handleWaterStateUpdate(waterSnapshot);
        if (level.number === 1) {
            const bothMatched = waterSnapshot.vessels.every(v => v.gateActivated);
            dom.tutStepWater?.classList.toggle('done', bothMatched);
            dom.tutStepGate?.classList.toggle('done', waterSnapshot.allGatesActive);
        }
    }

    if (dom.selectionBanner) {
        if (selectedObject) {
            const nameMap = {
                PRISM: `Prism (${selectedObject.beamColor})`,
                HIDDEN_OPTIC: `Hidden Prism (${selectedObject.beamColor} \u2022 ${selectedObject.discoveredByLight ? 'Revealed' : 'Cloaked'})`,
                VANISHING_PLATFORM: `Disappearing Platform (${selectedObject.solidPhase !== false ? 'SOLID' : 'FADED'})`,
                MOVING_PRISM: `Moving Prism (${selectedObject.beamColor} \u2022 Movable)`,
                CLOCKWORK_GEAR: `Clockwork Gear (${selectedObject.beamColor} \u2022 Meshed)`,
                ICE_PRISM: `Ice Prism (${selectedObject.beamColor}${selectedObject.melted ? ' \u2022 Thawed' : ' \u2022 Frozen'})`,
                MIRROR: 'Brass Mirror',
                SPLITTER: 'Prism Splitter',
                FRESNEL_LENS: 'Fresnel Lens (Movable)',
                FLOATING_PLATFORM: 'Floating Platform (Movable)',
                SUSPENDED_PLATFORM: 'Suspended Platform (Mirror)',
                UNDERWATER_SWITCH: `Underwater Switch (${selectedObject.switchOn ? 'ON' : 'OFF'})`,
                MECH_SWITCH: `Mechanical Switch (${selectedObject.switchOn ? 'ON' : 'OFF'})`,
                GRAVITY_ZONE: 'Gravity Well',
                COOLING_VALVE: 'Cryo Cooling Valve',
                DISTORTION_LENS: 'Gravitational Distortion Lens',
                ROTATING_RECEIVER: `Rotating Cosmic Receiver (${selectedObject.beamColor})`,
                CENTRAL_BEACON: 'Central Sovereign Beacon',
                TIMED_SWITCH: `Timed Breaker (${Math.ceil(selectedObject.powerRemaining || 0)}s)`,
                ENV_SWITCH: `Environmental Switch (${selectedObject.switchOn ? 'ON' : 'OFF'})`,
                BONUS_RELIC: `Hidden Relic (${selectedObject.collected ? 'Claimed' : 'Unclaimed'})`
            };
            const label = nameMap[selectedObject.type] || selectedObject.type;
            if (selectedObject.vineCleared === false) {
                dom.selectionBanner.textContent = `Selected: Vine-Covered ${label} \u2014 Click or press Space / E to slice vines!`;
            } else if (selectedObject.type === 'GRAVITY_ZONE') {
                dom.selectionBanner.textContent = `Selected: ${label} \u2014 Click or press Space / E to invert gravity (\u2193 \u2194 \u2191)!`;
            } else if (selectedObject.type === 'COOLING_VALVE') {
                dom.selectionBanner.textContent = selectedObject.coolCooldown > 0
                    ? `Selected: ${label} \u2014 Recharging (${selectedObject.coolCooldown.toFixed(1)}s)`
                    : `Selected: ${label} \u2014 Click or press Space / E to quench vessels (${selectedObject.energized ? '-34\u00b0C Beam Boost!' : '-28\u00b0C'})`;
            } else if (selectedObject.type === 'UNDERWATER_SWITCH') {
                dom.selectionBanner.textContent = `Selected: ${label} \u2014 Click or press Space / E to toggle vent valve.`;
            } else if (selectedObject.type === 'MECH_SWITCH') {
                dom.selectionBanner.textContent = `Selected: ${label} \u2014 Click or press Space / E to engage clockwork clutch.`;
            } else if (selectedObject.type === 'ENV_SWITCH') {
                dom.selectionBanner.textContent = `Selected: ${label} \u2014 Click or press Space / E to open secret passages & hidden vaults.`;
            } else if (selectedObject.type === 'BONUS_RELIC') {
                dom.selectionBanner.textContent = selectedObject.collected
                    ? `Selected: ${label} (+250 bonus awarded)`
                    : `Selected: ${label} \u2014 Click or press Space / E (or shine a beam) to claim +250 bonus!`;
            } else if (selectedObject.type === 'TIMED_SWITCH') {
                dom.selectionBanner.textContent = `Selected: ${label} \u2014 Click or press Space / E to restore temporary circuit power.`;
            } else if (selectedObject.type === 'ROTATING_RECEIVER') {
                dom.selectionBanner.textContent = `Selected: ${label} \u2022 Dish ${selectedObject.angle}\u00b0 \u2014 Rotate aperture toward the incoming beam to phase-lock!`;
            } else if (selectedObject.type === 'DISTORTION_LENS') {
                dom.selectionBanner.textContent = `Selected: ${label} \u2022 Warp ${selectedObject.angle}\u00b0 \u2014 Rotate to bend & distort starlight cleanly!`;
            } else if (selectedObject.type === 'CENTRAL_BEACON') {
                dom.selectionBanner.textContent = `Selected: ${label} \u2022 Tri-Core ${selectedObject.angle}\u00b0 \u2014 Rotate to project 3 synchronized beams across all chambers!`;
            } else {
                const movable =
                    selectedObject.type === 'FRESNEL_LENS' ||
                    selectedObject.type === 'FLOATING_PLATFORM' ||
                    selectedObject.type === 'MOVING_PRISM';
                const dragHint = movable ? 'Drag to move or press ' : 'Press ';
                dom.selectionBanner.textContent = `Selected: ${label} \u2022 ${selectedObject.angle}\u00b0 \u2014 ${dragHint}Space / E to rotate.`;
            }
            dom.selectionBanner.classList.add('selected');
        } else {
            dom.selectionBanner.textContent = 'Click an object or use Arrow keys to select. Drag movable lenses or platforms to reposition.';
            dom.selectionBanner.classList.remove('selected');
        }
    }

    const canActivate =
        canRotateSelected ||
        selectedObject?.vineCleared === false ||
        selectedObject?.type === 'GRAVITY_ZONE' ||
        selectedObject?.type === 'COOLING_VALVE' ||
        selectedObject?.type === 'UNDERWATER_SWITCH' ||
        selectedObject?.type === 'MECH_SWITCH' ||
        selectedObject?.type === 'TIMED_SWITCH' ||
        selectedObject?.type === 'ENV_SWITCH' ||
        selectedObject?.type === 'BONUS_RELIC';
    dom.rotateSelectedBtn.disabled = !canRotateSelected;
    dom.rotateCcwBtn.disabled = !canRotateSelected;
    dom.touchActivateBtn.disabled = !canActivate;
    dom.touchCcwBtn.disabled = !canRotateSelected;
}

function handleLevelSolved({ level, moves, bonusScore = 0, remainingSec }) {
    const totalLevels = engine.levelManager.getTotalLevels();
    const earnedScore = calculateProjectedScore(level, remainingSec, moves) + (bonusScore || 0);
    engine.levelManager.markCompleted(level.number, earnedScore);
    const completedCount = engine.levelManager.getCompletedCount();
    achievements.evaluateLevelCompletion({
        level,
        moves,
        remainingSec,
        completedCount,
        totalLevels
    });
    renderLevelProgressStrip(level.number);
    renderChamberCards();
    renderSidebarChambers();
    updatePlayMetaLabel();

    GameApi.completeChamber({
        chamberNumber: level.number,
        timeRemainingSeconds: remainingSec,
        movesUsed: moves,
        achievements: [...achievements.unlocked]
    })
        .then(progress => engine.levelManager.hydrateFromServer(progress))
        .catch(() => {});

    const isFinal = !engine.levelManager.hasNextLevel(level.number);

    if (isFinal) {
        dom.victoryChambersCleared.textContent = `${engine.levelManager.getCompletedCount()} / ${totalLevels}`;
        dom.victoryWaterLeft.textContent = `${remainingSec}s`;
        const rank = moves <= level.parMoves ? 'Sovereign Grandmaster' : 'Master Horologist';
        dom.victoryMoves.textContent = `${rank} (${moves} moves)`;
        dom.finalVictorySummary.textContent =
            `Chamber 15 (${level.title}) synchronized! The Grand Fresnel Beacon blazes across the eternal coast — all ${totalLevels} chambers conquered!`;
        router.navigate('final-victory', { clearHistory: true });
        return;
    }

    dom.levelCompleteTitle.textContent = `${level.title} Calibrated`;
    dom.levelCompleteSummary.textContent = `Chamber ${level.number} resonance locked before the sea-clock drained.`;
    dom.levelCompleteWater.textContent = `${remainingSec}s`;
    dom.levelCompleteMoves.textContent = `${moves} / ${level.parMoves}`;
    router.navigate('level-complete', { clearHistory: true });
}

function handleLevelTimeout({ level, moves, trace }) {
    dom.gameOverChamber.textContent = `${level.number}`;
    dom.gameOverNodes.textContent = trace ? `${trace.litNodes.size} / ${trace.totalNodes}` : '0';
    dom.gameOverMoves.textContent = `${moves}`;
    dom.gameOverSummary.textContent =
        `The reservoir in Chamber ${level.number} (${level.title}) emptied before calibration completed.`;
    router.navigate('game-over', { clearHistory: true });
}

async function submitChamberScore(nameInput, submitBtn, statusEl) {
    const active = engine.getActiveState();
    if (state.scoreSaved || !active.level) {
        return;
    }
    const playerName = nameInput.value.trim();
    if (!playerName) {
        return;
    }
    submitBtn.disabled = true;
    try {
        const saved = await GameApi.submitScore({
            playerName,
            chamberNumber: active.level.number,
            timeRemainingSeconds: active.remainingSec,
            movesUsed: active.moves
        });
        state.scoreSaved = true;
        statusEl.textContent = `Recorded! Score: ${saved.score}`;
        GameApi.saveProgress({ playerName }).catch(() => {});
        loadLeaderboard();
    } catch (err) {
        submitBtn.disabled = false;
        statusEl.textContent = err.message;
    }
}

function renderChamberCards() {
    const levels = engine.levelManager.getAllLevels();
    dom.campaignProgressBadge.textContent =
        `${engine.levelManager.getCompletedCount()} / ${levels.length} Calibrated`;
    dom.chamberCards.innerHTML = '';

    for (const chamber of levels) {
        const isDone = engine.levelManager.isCompleted(chamber.number);
        const unlocked = engine.levelManager.isUnlocked(chamber.number);
        const bestScore = engine.levelManager.getBestScore(chamber.number);
        const theme = getEnvironmentTheme(chamber.number);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `chamber-card${isDone ? ' completed' : ''}${unlocked ? '' : ' locked'}`;
        card.disabled = !unlocked;
        card.title = unlocked
            ? `Play Chamber ${chamber.number}: ${chamber.title}`
            : `Locked — Complete Chamber ${chamber.number - 1} to unlock`;
        card.innerHTML = `
            <div class="chamber-card-top">
                <span>Chamber ${chamber.number}</span>
                <span>${chamber.waterCapacitySeconds}s &bull; Par ${chamber.parMoves}</span>
            </div>
            <h3>${escapeHtml(chamber.title)}</h3>
            <p>${escapeHtml(chamber.subtitle)}</p>
            <span class="chamber-cleared-tag" style="color: var(--cyan-beam);">${escapeHtml(theme.name)}</span>
            ${isDone
                ? `<span class="chamber-cleared-tag">Calibrated${bestScore > 0 ? ` &bull; Best ${bestScore}` : ''}</span>`
                : unlocked
                    ? '<span class="chamber-cleared-tag" style="color: var(--brass-bright);">Unlocked</span>'
                    : `<span class="chamber-cleared-tag locked-tag">&#128274; Complete Chamber ${chamber.number - 1}</span>`}
        `;
        card.addEventListener('click', () => {
            audio.playTick();
            startChamber(chamber.number);
        });
        dom.chamberCards.appendChild(card);
    }
}

function renderSidebarChambers() {
    const levels = engine.levelManager.getAllLevels();
    const current = engine.levelManager.getCurrentLevel();
    dom.sidebarChamberList.innerHTML = '';

    for (const chamber of levels) {
        const unlocked = engine.levelManager.isUnlocked(chamber.number);
        const done = engine.levelManager.isCompleted(chamber.number);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `mini-chamber-btn${done ? ' completed' : ''}${unlocked ? '' : ' locked'}`;
        if (current && current.number === chamber.number) {
            btn.classList.add('active');
        }
        btn.disabled = !unlocked;
        btn.textContent = unlocked ? `${chamber.number}` : `${chamber.number}`;
        btn.title = unlocked
            ? `Chamber ${chamber.number}: ${chamber.title}`
            : `Chamber ${chamber.number} locked — complete Chamber ${chamber.number - 1}`;
        btn.addEventListener('click', () => startChamber(chamber.number));
        dom.sidebarChamberList.appendChild(btn);
    }
}

async function loadLeaderboard() {
    try {
        const scores = await GameApi.fetchScores();
        dom.homeLeaderboardBody.innerHTML = '';
        if (!scores.length) {
            dom.homeLeaderboardBody.innerHTML = '<tr><td colspan="4" class="loading-note">No records yet.</td></tr>';
            return;
        }
        for (const entry of scores.slice(0, 8)) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${escapeHtml(entry.playerName)}</td>
                <td>Chamber ${entry.chamberNumber}</td>
                <td><strong>${entry.score}</strong></td>
                <td>${entry.timeRemainingSeconds}s</td>
            `;
            dom.homeLeaderboardBody.appendChild(tr);
        }
    } catch {
        dom.homeLeaderboardBody.innerHTML = '<tr><td colspan="4" class="loading-note">Unable to load scores.</td></tr>';
    }
}

function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = String(value);
    return div.innerHTML;
}

function bindEvents() {
    // 1. Main Menu Navigation
    dom.playGameBtn.addEventListener('click', () => {
        audio.playTick();
        const active = engine.getActiveState();
        if (active.level && !active.finished && active.moves > 0) {
            router.navigate('gameplay', { clearHistory: true });
        } else {
            startChamber(engine.levelManager.getNextUncompletedLevelNumber());
        }
    });
    dom.levelsBtn.addEventListener('click', () => {
        audio.playTick();
        router.navigate('level-select');
    });
    dom.instructionsBtn.addEventListener('click', () => {
        audio.playTick();
        router.navigate('instructions');
    });
    dom.settingsBtn.addEventListener('click', () => {
        audio.playTick();
        router.navigate('settings');
    });
    dom.aboutBtn.addEventListener('click', () => {
        audio.playTick();
        dom.aboutModal.classList.remove('hidden');
    });
    dom.closeAboutBtn.addEventListener('click', () => dom.aboutModal.classList.add('hidden'));
    dom.aboutModal.addEventListener('click', event => {
        if (event.target === dom.aboutModal) {
            dom.aboutModal.classList.add('hidden');
        }
    });

    dom.quickMuteBtn.addEventListener('click', () => {
        state.settings.soundEnabled = !state.settings.soundEnabled;
        saveSettings();
        applySettingsToApp();
        audio.playTick();
    });

    document.querySelectorAll('[data-nav-back]').forEach(btn => {
        btn.addEventListener('click', () => {
            audio.playTick();
            router.back(btn.dataset.navBack || 'main-menu');
        });
    });

    // 2. Level Selection
    dom.levelSelectPlayNextBtn.addEventListener('click', () => {
        audio.playTick();
        startChamber(engine.levelManager.getNextUncompletedLevelNumber());
    });
    dom.refreshScoresBtn.addEventListener('click', loadLeaderboard);

    // 3. Gameplay Topbar & Controls
    dom.brandMenuBtn.addEventListener('click', () => router.navigate('main-menu', { clearHistory: true }));
    dom.backHomeBtn.addEventListener('click', () => router.navigate('main-menu', { clearHistory: true }));
    dom.pauseGameBtn.addEventListener('click', () => {
        audio.playTick();
        router.navigate('pause');
    });
    dom.inGameLevelsBtn.addEventListener('click', () => router.navigate('level-select'));
    dom.inGameGuideBtn.addEventListener('click', () => router.navigate('instructions'));
    dom.inGameSettingsBtn.addEventListener('click', () => router.navigate('settings'));

    dom.resetChamberBtn.addEventListener('click', () => {
        const active = engine.getActiveState();
        if (active.level) {
            audio.playTick();
            startChamber(active.level.number, { isRetry: true });
        }
    });
    dom.hudRestartBtn.addEventListener('click', () => {
        const active = engine.getActiveState();
        if (active.level) {
            audio.playTick();
            startChamber(active.level.number, { isRetry: true });
        }
    });
    dom.hudHintBtn.addEventListener('click', () => {
        const hidden = dom.chamberHintText.classList.toggle('blurred');
        dom.toggleHintBtn.textContent = hidden ? 'Reveal' : 'Hide';
        if (!hidden) {
            audio.playHintReveal();
            dom.hintPanelCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    });
    dom.resetVesselsBtn.addEventListener('click', () => {
        audio.playTick();
        engine.resetVessels();
        renderSiphonControls(engine.waterSystem?.getSnapshot());
    });
    dom.pressureDownBtn?.addEventListener('click', () => {
        if (!engine.waterSystem) {
            return;
        }
        audio.playTick();
        engine.waterSystem.setPressurePsi(engine.waterSystem.pressurePsi - 5);
    });
    dom.pressureUpBtn?.addEventListener('click', () => {
        if (!engine.waterSystem) {
            return;
        }
        audio.playTick();
        engine.waterSystem.setPressurePsi(engine.waterSystem.pressurePsi + 5);
    });
    dom.pressureSlider?.addEventListener('input', () => {
        engine.waterSystem?.setPressurePsi(Number(dom.pressureSlider.value));
    });
    dom.tempDownBtn?.addEventListener('click', () => {
        if (!engine.waterSystem) {
            return;
        }
        audio.playTick();
        engine.waterSystem.setTemperatureC(engine.waterSystem.temperatureC - 5);
    });
    dom.tempUpBtn?.addEventListener('click', () => {
        if (!engine.waterSystem) {
            return;
        }
        audio.playTick();
        engine.waterSystem.setTemperatureC(engine.waterSystem.temperatureC + 5);
    });
    dom.tempSlider?.addEventListener('input', () => {
        engine.waterSystem?.setTemperatureC(Number(dom.tempSlider.value));
    });
    dom.gravityFlipBtn?.addEventListener('click', () => {
        audio.playTick();
        engine.waterSystem?.toggleGravityDirection();
    });
    dom.cosmicGravityBtn?.addEventListener('click', () => {
        audio.playTick();
        engine.waterSystem?.toggleGravityDirection();
    });
    dom.ventPressureBtn?.addEventListener('click', () => {
        audio.playTick();
        engine.waterSystem?.ventVolcanoPressure();
        setGateAlert('open', '\ud83d\udca8 Relief valve opened: Steam pressure vented (-10 PSI)!');
    });
    dom.coolAllBtn?.addEventListener('click', () => {
        if (engine.waterSystem?.triggerEmergencyCool()) {
            audio.playTick();
            setGateAlert('open', '\u2744 Emergency Sea-Mist Quench discharged across all vessels (-22\u00b0C)!');
        }
    });
    dom.cycleOpticBtn.addEventListener('click', () => engine.cycleSelectedOptic());
    dom.rotateCcwBtn.addEventListener('click', () => engine.rotateSelected(-1));
    dom.rotateSelectedBtn.addEventListener('click', () => engine.activateSelected());

    // Mobile Touch Action Bar
    dom.touchPrevBtn.addEventListener('click', () => engine.chamberScene.navigateSelectable(-1, 0));
    dom.touchNextBtn.addEventListener('click', () => engine.cycleSelectedOptic());
    dom.touchActivateBtn.addEventListener('click', () => engine.activateSelected());
    dom.touchCcwBtn.addEventListener('click', () => engine.rotateSelected(-1));
    dom.touchRestartBtn.addEventListener('click', () => {
        const active = engine.getActiveState();
        if (active.level) {
            audio.playTick();
            startChamber(active.level.number, { isRetry: true });
        }
    });
    dom.toggleHintBtn.addEventListener('click', () => {
        const hidden = dom.chamberHintText.classList.toggle('blurred');
        dom.toggleHintBtn.textContent = hidden ? 'Reveal' : 'Hide';
        if (!hidden) {
            audio.playHintReveal();
        }
    });

    // 4. Pause Menu
    dom.resumeGameBtn.addEventListener('click', () => {
        audio.playTick();
        router.navigate('gameplay', { clearHistory: true });
    });
    dom.pauseRestartBtn.addEventListener('click', () => {
        audio.playTick();
        const active = engine.getActiveState();
        if (active.level) {
            startChamber(active.level.number, { isRetry: true });
        }
    });
    dom.pauseLevelsBtn.addEventListener('click', () => {
        audio.playTick();
        router.navigate('level-select');
    });
    dom.pauseInstructionsBtn.addEventListener('click', () => {
        audio.playTick();
        router.navigate('instructions');
    });
    dom.pauseSettingsBtn.addEventListener('click', () => {
        audio.playTick();
        router.navigate('settings');
    });
    dom.pauseMainMenuBtn.addEventListener('click', () => {
        audio.playTick();
        router.navigate('main-menu', { clearHistory: true });
    });

    // 5. Instructions CTA
    dom.instructionsPlayBtn.addEventListener('click', () => {
        audio.playTick();
        const active = engine.getActiveState();
        if (active.level && !active.finished && active.moves > 0) {
            router.navigate('gameplay', { clearHistory: true });
        } else {
            startChamber(1);
        }
    });

    // 6. Settings
    dom.restoreDefaultsBtn.addEventListener('click', () => {
        state.settings = { ...defaultSettings };
        saveSettings();
        applySettingsToApp();
        audio.playTick();
    });
    dom.settingAudioToggle.addEventListener('change', () => {
        state.settings.soundEnabled = dom.settingAudioToggle.checked;
        saveSettings();
        applySettingsToApp();
    });
    dom.settingVolumeSlider.addEventListener('input', () => {
        state.settings.volume = Number(dom.settingVolumeSlider.value);
        saveSettings();
        applySettingsToApp();
    });
    dom.settingAtmosphere.addEventListener('change', () => {
        state.settings.atmosphere = dom.settingAtmosphere.value;
        saveSettings();
        applySettingsToApp();
    });
    dom.settingBeamMode.addEventListener('change', () => {
        state.settings.beamMode = dom.settingBeamMode.value;
        saveSettings();
        applySettingsToApp();
    });
    dom.settingGridCoords.addEventListener('change', () => {
        state.settings.showGridCoords = dom.settingGridCoords.checked;
        saveSettings();
        applySettingsToApp();
    });
    dom.settingCooldownMs.addEventListener('change', () => {
        state.settings.cooldownMs = Number(dom.settingCooldownMs.value);
        saveSettings();
        applySettingsToApp();
    });
    dom.settingQuickRotate.addEventListener('change', () => {
        state.settings.quickRotateOnClick = dom.settingQuickRotate.checked;
        saveSettings();
        applySettingsToApp();
    });
    dom.settingInvertRotation.addEventListener('change', () => {
        state.settings.invertRotation = dom.settingInvertRotation.checked;
        saveSettings();
        applySettingsToApp();
    });
    dom.settingTouchBar.addEventListener('change', () => {
        state.settings.touchBarMode = dom.settingTouchBar.value;
        saveSettings();
        applySettingsToApp();
    });

    // 7. Game Over
    dom.gameOverRetryBtn.addEventListener('click', () => {
        audio.playTick();
        const active = engine.getActiveState();
        if (active.level) {
            startChamber(active.level.number, { isRetry: true });
        }
    });
    dom.gameOverLevelsBtn.addEventListener('click', () => router.navigate('level-select', { clearHistory: true }));
    dom.gameOverMenuBtn.addEventListener('click', () => router.navigate('main-menu', { clearHistory: true }));

    // 8. Level Completed
    dom.scoreSubmitForm.addEventListener('submit', event => {
        event.preventDefault();
        submitChamberScore(dom.playerNameInput, dom.submitScoreBtn, dom.scoreSubmitStatus);
    });
    dom.levelCompleteNextBtn.addEventListener('click', () => {
        audio.playTick();
        const active = engine.getActiveState();
        if (active.level) {
            startChamber(active.level.number + 1);
        }
    });
    dom.levelCompleteReplayBtn.addEventListener('click', () => {
        audio.playTick();
        const active = engine.getActiveState();
        if (active.level) {
            startChamber(active.level.number);
        }
    });
    dom.levelCompleteLevelsBtn.addEventListener('click', () => router.navigate('level-select', { clearHistory: true }));
    dom.levelCompleteMenuBtn.addEventListener('click', () => router.navigate('main-menu', { clearHistory: true }));

    // 9. Final Victory
    dom.victoryScoreForm.addEventListener('submit', event => {
        event.preventDefault();
        submitChamberScore(dom.victoryPlayerNameInput, dom.victorySubmitBtn, dom.victoryScoreStatus);
    });
    dom.victoryPlayAgainBtn.addEventListener('click', () => {
        audio.playTick();
        startChamber(1);
    });
    dom.victoryLevelsBtn.addEventListener('click', () => router.navigate('level-select', { clearHistory: true }));
    dom.victoryMenuBtn.addEventListener('click', () => router.navigate('main-menu', { clearHistory: true }));
}

async function init() {
    applySettingsToApp();
    backdrop.start();
    bindEvents();

    try {
        await engine.init();
        try {
            const progress = await GameApi.fetchProgress();
            engine.levelManager.hydrateFromServer(progress);
            achievements.hydrateFromServer(progress.achievements);
            if (progress.playerName && progress.playerName !== 'Lighthouse Keeper') {
                if (dom.playerNameInput && !dom.playerNameInput.value) {
                    dom.playerNameInput.value = progress.playerName;
                }
                if (dom.victoryPlayerNameInput && !dom.victoryPlayerNameInput.value) {
                    dom.victoryPlayerNameInput.value = progress.playerName;
                }
            }
        } catch {
            // Retain local progress if offline
        }
        engine.pause();
        renderChamberCards();
        renderSidebarChambers();
        updatePlayMetaLabel();
    } catch {
        dom.chamberCards.innerHTML = '<p class="loading-note">Unable to load chambers from server.</p>';
    }

    await loadLeaderboard();
}

init();
