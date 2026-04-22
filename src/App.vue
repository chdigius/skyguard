<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { createGameState } from './game/state.js';
import { SkyguardEngine } from './game/engine.js';
import HUD from './ui/HUD.vue';
import TitleCard from './ui/TitleCard.vue';
import GameOverCard from './ui/GameOverCard.vue';

const canvasRef = ref(null);
const state = createGameState();
let engine = null;

onMounted(() => {
  engine = new SkyguardEngine(canvasRef.value, state);
});

onBeforeUnmount(() => {
  if (engine) engine.dispose();
});
</script>

<template>
  <div class="root">
    <canvas ref="canvasRef" class="game-canvas"></canvas>
    <HUD v-if="state.phase === 'playing'" :state="state" />
    <TitleCard v-if="state.phase === 'title'" />
    <GameOverCard v-if="state.phase === 'gameover'" :state="state" />
    <div class="watermark">SKYGUARD // PROTOTYPE</div>
  </div>
</template>

<style scoped>
.root {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #000000;
}
.game-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
.watermark {
  position: absolute;
  bottom: 8px;
  right: 12px;
  font-size: 11px;
  letter-spacing: 0.25em;
  color: #4a6b7a;
  pointer-events: none;
  text-transform: uppercase;
}
</style>
