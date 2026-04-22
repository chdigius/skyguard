<script setup>
defineProps({ state: { type: Object, required: true } });
</script>

<template>
  <div class="hud">
    <div class="left">
      <div class="row"><span class="lbl">SCORE</span><span class="val">{{ state.score.toString().padStart(6, '0') }}</span></div>
      <div class="row"><span class="lbl">WAVE</span><span class="val">{{ state.wave.toString().padStart(2, '0') }}</span></div>
    </div>
    <div class="right">
      <div class="row"><span class="lbl">CIVS</span><span class="val civs">{{ state.civilians }}</span></div>
      <div class="row mini"><span class="lbl">FPS</span><span class="val">{{ state.fps }}</span></div>
    </div>
  </div>
</template>

<style scoped>
.hud {
  position: absolute;
  top: 0; left: 0; right: 0;
  padding: 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  pointer-events: none;
  font-family: 'Courier New', monospace;
  text-shadow: 0 0 8px rgba(125, 240, 255, 0.7);
  color: #d7ffff;
}
.row {
  display: flex;
  gap: 10px;
  font-size: 18px;
  letter-spacing: 0.2em;
  line-height: 1.4;
}
.row.mini { font-size: 11px; opacity: 0.65; }
.lbl { color: #62f0ff; opacity: 0.8; }
.val { color: #fff35c; }
.val.civs { color: #9dff7a; }
.right { text-align: right; }
</style>
