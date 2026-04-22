import { reactive } from 'vue';
import { CIVILIAN_COUNT } from './constants.js';

export function createGameState() {
  return reactive({
    phase: 'title', // 'title' | 'playing' | 'gameover'
    score: 0,
    wave: 1,
    civilians: CIVILIAN_COUNT,
    alive: true,
    boost: false,
    playerX: 0,
    playerY: 0,
    fps: 0,
    gameOverReason: ''
  });
}
