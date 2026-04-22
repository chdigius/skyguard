export class EntityPool {
  constructor(factory) {
    this.factory = factory;
    this.free = [];
    this.active = [];
  }

  acquire() {
    const e = this.free.pop() ?? this.factory();
    this.active.push(e);
    e.alive = true;
    return e;
  }

  release(entity) {
    const idx = this.active.indexOf(entity);
    if (idx === -1) return;
    this.active.splice(idx, 1);
    entity.alive = false;
    if (entity.onRelease) entity.onRelease();
    this.free.push(entity);
  }

  forEachActive(fn) {
    for (let i = this.active.length - 1; i >= 0; i--) {
      fn(this.active[i], i);
    }
  }

  releaseAll() {
    while (this.active.length > 0) {
      this.release(this.active[this.active.length - 1]);
    }
  }
}
