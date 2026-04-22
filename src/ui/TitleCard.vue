<script setup>
</script>

<template>
  <div class="overlay">
    <div class="card">
      <h1>SKYGUARD</h1>
      <p class="sub">DEFEND THE COLONY</p>
      <div class="controls">
        <div><span class="k">WASD / ARROWS</span><span>MOVE</span></div>
        <div><span class="k">SPACE</span><span>FIRE</span></div>
        <div><span class="k">SHIFT</span><span>BOOST</span></div>
        <div><span class="k">R</span><span>RESTART</span></div>
      </div>
      <p class="blink">PRESS ENTER OR SPACE TO LAUNCH</p>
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
  padding: 32px 48px;
  border: 1px solid rgba(98, 240, 255, 0.25);
  background: rgba(6, 10, 22, 0.55);
  backdrop-filter: blur(3px);
  min-width: 360px;
}
h1 {
  margin: 0 0 6px;
  font-size: 64px;
  letter-spacing: 0.35em;
  color: #62f0ff;
  text-shadow: 0 0 20px rgba(98, 240, 255, 0.8), 0 0 40px rgba(255, 43, 214, 0.5);
}
.sub {
  margin: 0 0 22px;
  letter-spacing: 0.4em;
  font-size: 14px;
  color: #ff66e8;
  text-shadow: 0 0 10px rgba(255, 102, 232, 0.6);
}
.controls {
  display: grid;
  grid-template-columns: auto auto;
  gap: 6px 28px;
  margin: 0 auto 22px;
  width: fit-content;
  font-size: 13px;
  letter-spacing: 0.2em;
}
.controls .k { color: #fff35c; text-align: right; }
.blink {
  font-size: 13px;
  letter-spacing: 0.3em;
  color: #9dff7a;
  animation: blink 1.1s steps(1) infinite;
  margin: 0;
}
@keyframes blink {
  0%, 50% { opacity: 1; }
  50.01%, 100% { opacity: 0.25; }
}
</style>
