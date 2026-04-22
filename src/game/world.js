import { WORLD_WIDTH } from './constants.js';

export function wrapX(x) {
  const w = WORLD_WIDTH;
  let r = x % w;
  if (r < -w / 2) r += w;
  if (r > w / 2) r -= w;
  return r;
}

export function deltaX(a, b) {
  return wrapX(a - b);
}
