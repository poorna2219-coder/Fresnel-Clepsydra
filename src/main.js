import { Game } from './game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const uiOverlay = document.getElementById('ui-overlay');

  if (!canvas || !uiOverlay) {
    return;
  }

  const game = new Game(canvas, uiOverlay);
  game.init();
  game.start();
});
