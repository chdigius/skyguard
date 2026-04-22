<script setup>
defineProps({ state: { type: Object, required: true } });
</script>

<template>
  <div class="overlay">
    <div class="card">
      <h1>GAME OVER</h1>
      <p class="reason">{{ state.gameOverReason }}</p>
      <div class="stats">
        <div><span class="lbl">SCORE</span><span class="val">{{ state.score.toString().padStart(6, '0') }}</span></div>
        <div><span class="lbl">WAVE</span><span class="val">{{ state.wave }}</span></div>
      </div>
      <p class="blink">PRESS R / ENTER / SPACE TO RELAUNCH</p>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  font-family: 'Courier New', monospace;
  color: #d7ffff;
}
.card {
  text-align: center;
  padding: 28px 42px;
  border: 1px solid rgba(255, 77, 109, 0.45);
  background: rgba(14, 6, 10, 0.6);
  backdrop-filter: blur(3px);
  min-width: 320px;
}
h1 {
  margin: 0 0 6px;
  font-size: 48px;
  letter-spacing: 0.3em;
  color: #ff4d6d;
  text-shadow: 0 0 18px rgba(255, 77, 109, 0.8);
}
.reason {
  margin: 0 0 18px;
  letter-spacing: 0.35em;
  font-size: 14px;
  color: #ffe1e8;
}
.stats {
  display: grid;
  grid-template-columns: auto auto;
  gap: 6px 28px;
  margin: 0 auto 20px;
  width: fit-content;
  font-size: 14px;
  letter-spacing: 0.2em;
}
.lbl { color: #62f0ff; text-align: right; }
.val { color: #fff35c; }
.blink {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.3em;
  color: #9dff7a;
  animation: blink 1.1s steps(1) infinite;
}
@keyframes blink {
  0%, 50% { opacity: 1; }
  50.01%, 100% { opacity: 0.2; }
}
</style>
