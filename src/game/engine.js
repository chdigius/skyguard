import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import {
  WORLD_WIDTH, VIEW_WIDTH, VIEW_HEIGHT,
  GROUND_Y, SKY_TOP,
  PLAYER_SPEED, PLAYER_BOOST_MULT, PLAYER_FIRE_RATE,
  BULLET_SPEED, BULLET_LIFE,
  ENEMY_SPAWN_INTERVAL, ENEMY_SPEED, ENEMY_DESCEND_SPEED, ENEMY_ASCEND_SPEED,
  CIVILIAN_COUNT, MAX_ENEMIES,
  PALETTE
} from './constants.js';
import { wrapX, deltaX } from './world.js';
import { EntityPool } from './pool.js';
import { InputController } from './input.js';
import {
  makePlayerMesh, makeBulletMesh, makeEnemyMesh, makeCivilianMesh,
  makeGroundLine, makeStarField, makeExplosionMesh
} from './meshes.js';

export class SkyguardEngine {
  constructor(canvas, state) {
    this.canvas = canvas;
    this.state = state;
    this.disposed = false;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(PALETTE.bg, 1);

    this.scene = new THREE.Scene();
    this.scene.fog = null;

    // Orthographic camera sized to VIEW_WIDTH x VIEW_HEIGHT; we'll fit to screen aspect.
    this.camera = new THREE.OrthographicCamera(-VIEW_WIDTH/2, VIEW_WIDTH/2, VIEW_HEIGHT/2, -VIEW_HEIGHT/2, -1000, 1000);
    this.camera.position.set(0, 0, 100);
    this.camera.lookAt(0, 0, 0);

    // Post-processing
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.9, 0.6, 0.55);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this._buildWorld();
    this._buildPlayer();
    this._buildPools();
    this._placeCivilians();

    this.input = new InputController();

    this._accumFire = 0;
    this._spawnTimer = 0.6;
    this._lastTime = performance.now();
    this._fpsAccum = 0;
    this._fpsFrames = 0;

    this._onResize = this._resize.bind(this);
    window.addEventListener('resize', this._onResize);
    this._resize();

    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  _buildWorld() {
    this.stars = makeStarField(WORLD_WIDTH, 500);
    this.stars.position.z = -10;
    this.scene.add(this.stars);
    this.starsDup = this.stars.clone();
    this.starsDup.position.z = -10;
    this.scene.add(this.starsDup);

    this.ground = makeGroundLine(WORLD_WIDTH);
    this.ground.position.y = GROUND_Y;
    this.scene.add(this.ground);
    this.groundDup = this.ground.clone();
    this.groundDup.position.y = GROUND_Y;
    this.scene.add(this.groundDup);

    // top boundary line
    const topGeom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-WORLD_WIDTH, SKY_TOP, 0),
      new THREE.Vector3(WORLD_WIDTH, SKY_TOP, 0)
    ]);
    const topMat = new THREE.LineBasicMaterial({ color: 0x223355 });
    this.scene.add(new THREE.Line(topGeom, topMat));
  }

  _buildPlayer() {
    this.player = {
      x: 0, y: 0, vx: 0, vy: 0,
      facing: 1,
      mesh: makePlayerMesh(),
      invuln: 0
    };
    this.scene.add(this.player.mesh);
  }

  _buildPools() {
    this.bullets = new EntityPool(() => {
      const mesh = makeBulletMesh();
      this.scene.add(mesh);
      mesh.visible = false;
      return { x: 0, y: 0, vx: 0, life: 0, mesh, alive: false, onRelease: () => { mesh.visible = false; } };
    });

    this.enemies = new EntityPool(() => {
      const mesh = makeEnemyMesh();
      this.scene.add(mesh);
      mesh.visible = false;
      return {
        x: 0, y: 0, vx: 0, vy: 0,
        targetCiv: null,
        state: 'hunt', // 'hunt' | 'descend' | 'grab' | 'ascend'
        mesh, alive: false,
        onRelease: () => { mesh.visible = false; }
      };
    });

    this.explosions = new EntityPool(() => {
      const mesh = makeExplosionMesh();
      this.scene.add(mesh);
      mesh.visible = false;
      return { x: 0, y: 0, life: 0, maxLife: 0.45, mesh, alive: false, onRelease: () => { mesh.visible = false; } };
    });
  }

  _placeCivilians() {
    this.civilians = [];
    for (let i = 0; i < CIVILIAN_COUNT; i++) {
      const mesh = makeCivilianMesh();
      const x = (Math.random() - 0.5) * WORLD_WIDTH * 0.9;
      mesh.position.set(x, GROUND_Y + 8, 0);
      this.scene.add(mesh);
      this.civilians.push({ x, y: GROUND_Y + 8, mesh, alive: true, beingAbducted: false });
    }
  }

  _resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloom.setSize(w, h);

    // Fit camera: keep vertical range, scale horizontal by aspect
    const aspect = w / h;
    const viewH = VIEW_HEIGHT;
    const viewW = viewH * aspect;
    this.camera.left = -viewW / 2;
    this.camera.right = viewW / 2;
    this.camera.top = viewH / 2;
    this.camera.bottom = -viewH / 2;
    this.camera.updateProjectionMatrix();
    this._viewW = viewW;
    this._viewH = viewH;
  }

  startGame() {
    this.state.phase = 'playing';
    this.state.score = 0;
    this.state.wave = 1;
    this.state.civilians = CIVILIAN_COUNT;
    this.state.alive = true;
    this.state.gameOverReason = '';

    this.player.x = 0;
    this.player.y = 40;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facing = 1;
    this.player.invuln = 1.0;

    this.bullets.releaseAll();
    this.enemies.releaseAll();
    this.explosions.releaseAll();

    // reset civs
    for (const c of this.civilians) {
      c.alive = true;
      c.beingAbducted = false;
      c.mesh.visible = true;
      c.mesh.position.set(c.x, GROUND_Y + 8, 0);
    }

    this._spawnTimer = 0.8;
  }

  _loop(now) {
    if (this.disposed) return;
    const dt = Math.min(0.05, (now - this._lastTime) / 1000);
    this._lastTime = now;

    this._fpsAccum += dt;
    this._fpsFrames += 1;
    if (this._fpsAccum >= 0.5) {
      this.state.fps = Math.round(this._fpsFrames / this._fpsAccum);
      this._fpsAccum = 0;
      this._fpsFrames = 0;
    }

    if (this.state.phase === 'title') {
      this._updateTitle(dt);
    } else if (this.state.phase === 'playing') {
      this._updatePlaying(dt);
    } else if (this.state.phase === 'gameover') {
      this._updateGameOver(dt);
    }

    this.composer.render();
    requestAnimationFrame(this._loop);
  }

  _updateTitle(dt) {
    // Slow drift effect on stars
    this.stars.position.x -= dt * 20;
    if (this.stars.position.x < -WORLD_WIDTH) this.stars.position.x += WORLD_WIDTH;
    if (this.input.consumeOverlayPress()) this.startGame();
  }

  _updateGameOver(dt) {
    if (this.input.consumeOverlayPress() || this.input.isRestart()) {
      this.startGame();
    }
  }

  _updatePlaying(dt) {
    this._updatePlayer(dt);
    this._updateBullets(dt);
    this._updateSpawner(dt);
    this._updateEnemies(dt);
    this._updateExplosions(dt);
    this._checkCollisions();
    this._updateCamera();
    this._updateHudState();
    this._checkFailState();
  }

  _updatePlayer(dt) {
    const p = this.player;
    const ax = this.input.axisX();
    const ay = this.input.axisY();
    const boost = this.input.isBoost();
    this.state.boost = boost;

    const speed = PLAYER_SPEED * (boost ? PLAYER_BOOST_MULT : 1);
    // snappy velocity (little inertia)
    const targetVx = ax * speed;
    const targetVy = ay * speed * 0.9;
    p.vx += (targetVx - p.vx) * Math.min(1, dt * 12);
    p.vy += (targetVy - p.vy) * Math.min(1, dt * 12);

    p.x = wrapX(p.x + p.vx * dt);
    p.y += p.vy * dt;

    // clamp vertical
    const minY = GROUND_Y + 30;
    const maxY = SKY_TOP - 10;
    if (p.y < minY) { p.y = minY; p.vy = 0; }
    if (p.y > maxY) { p.y = maxY; p.vy = 0; }

    if (ax !== 0) p.facing = Math.sign(ax);
    p.mesh.position.set(p.x, p.y, 0);
    p.mesh.scale.x = p.facing;

    if (p.invuln > 0) {
      p.invuln -= dt;
      p.mesh.visible = Math.floor(performance.now() / 60) % 2 === 0;
    } else {
      p.mesh.visible = true;
    }

    // firing
    this._accumFire -= dt;
    if (this.input.isFireHeld() && this._accumFire <= 0) {
      this._fireBullet();
      this._accumFire = 1 / PLAYER_FIRE_RATE;
    }
  }

  _fireBullet() {
    const b = this.bullets.acquire();
    b.x = this.player.x + 22 * this.player.facing;
    b.y = this.player.y;
    b.vx = BULLET_SPEED * this.player.facing;
    b.life = BULLET_LIFE;
    b.mesh.visible = true;
    b.mesh.position.set(b.x, b.y, 0);
  }

  _updateBullets(dt) {
    this.bullets.forEachActive((b) => {
      b.life -= dt;
      if (b.life <= 0) { this.bullets.release(b); return; }
      b.x = wrapX(b.x + b.vx * dt);
      b.mesh.position.set(b.x, b.y, 0);
    });
  }

  _updateSpawner(dt) {
    if (this.enemies.active.length >= MAX_ENEMIES) return;
    this._spawnTimer -= dt;
    if (this._spawnTimer <= 0) {
      this._spawnEnemy();
      const waveScale = 1 + this.state.wave * 0.12;
      this._spawnTimer = ENEMY_SPAWN_INTERVAL / waveScale;
    }
  }

  _spawnEnemy() {
    const e = this.enemies.acquire();
    // spawn offscreen relative to player
    const side = Math.random() < 0.5 ? -1 : 1;
    e.x = wrapX(this.player.x + side * (this._viewW * 0.6 + 40));
    e.y = SKY_TOP - 40 - Math.random() * 80;
    e.vx = -side * (ENEMY_SPEED + Math.random() * 40);
    e.vy = 0;
    e.state = 'hunt';
    e.targetCiv = null;
    e.mesh.visible = true;
    e.mesh.position.set(e.x, e.y, 0);
  }

  _updateEnemies(dt) {
    const aliveCivs = this.civilians.filter(c => c.alive);
    this.enemies.forEachActive((e) => {
      if (e.state === 'hunt') {
        // drift across sky; occasionally pick a civilian to abduct
        e.x = wrapX(e.x + e.vx * dt);
        // gentle bob
        e.y += Math.sin(performance.now() * 0.002 + e.x * 0.01) * dt * 6;

        if (aliveCivs.length > 0 && Math.random() < dt * 0.4) {
          // pick nearest alive civ not already targeted
          let best = null;
          let bestDist = Infinity;
          for (const c of aliveCivs) {
            if (c.beingAbducted) continue;
            const d = Math.abs(deltaX(c.x, e.x));
            if (d < bestDist) { bestDist = d; best = c; }
          }
          if (best && bestDist < 240) {
            e.targetCiv = best;
            e.state = 'descend';
          }
        }
      } else if (e.state === 'descend') {
        const c = e.targetCiv;
        if (!c || !c.alive) { e.state = 'hunt'; e.targetCiv = null; e.vx = ENEMY_SPEED; }
        else {
          const dx = deltaX(c.x, e.x);
          e.x = wrapX(e.x + Math.sign(dx) * Math.min(Math.abs(dx), ENEMY_SPEED * dt));
          e.y -= ENEMY_DESCEND_SPEED * dt;
          if (e.y <= c.y + 10 && Math.abs(dx) < 8) {
            e.state = 'grab';
            c.beingAbducted = true;
          }
        }
      } else if (e.state === 'grab') {
        const c = e.targetCiv;
        if (!c || !c.alive) { e.state = 'hunt'; e.targetCiv = null; }
        else {
          // rise with civ
          e.y += ENEMY_ASCEND_SPEED * dt;
          c.x = e.x;
          c.y = e.y - 14;
          c.mesh.position.set(c.x, c.y, 0);
          if (e.y >= SKY_TOP - 20) {
            // successful abduction
            c.alive = false;
            c.mesh.visible = false;
            c.beingAbducted = false;
            e.state = 'hunt';
            e.targetCiv = null;
            e.vx = (Math.random() < 0.5 ? -1 : 1) * ENEMY_SPEED;
          }
        }
      }

      e.mesh.position.set(e.x, e.y, 0);
    });
  }

  _updateExplosions(dt) {
    this.explosions.forEachActive((fx) => {
      fx.life -= dt;
      if (fx.life <= 0) { this.explosions.release(fx); return; }
      const t = 1 - (fx.life / fx.maxLife);
      const radius = 6 + t * 50;
      const positions = fx.mesh.geometry.attributes.position.array;
      const segs = fx.mesh.userData.segments;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const r1 = radius * 0.4;
        const r2 = radius;
        positions[i * 6 + 0] = fx.x + Math.cos(a) * r1;
        positions[i * 6 + 1] = fx.y + Math.sin(a) * r1;
        positions[i * 6 + 2] = 0;
        positions[i * 6 + 3] = fx.x + Math.cos(a) * r2;
        positions[i * 6 + 4] = fx.y + Math.sin(a) * r2;
        positions[i * 6 + 5] = 0;
      }
      fx.mesh.geometry.attributes.position.needsUpdate = true;
      fx.mesh.material.opacity = 1 - t;
    });
  }

  _spawnExplosion(x, y) {
    const fx = this.explosions.acquire();
    fx.x = x; fx.y = y;
    fx.life = fx.maxLife;
    fx.mesh.visible = true;
    fx.mesh.material.opacity = 1;
  }

  _checkCollisions() {
    // bullets vs enemies
    this.bullets.forEachActive((b) => {
      this.enemies.forEachActive((e) => {
        const dx = deltaX(b.x, e.x);
        const dy = b.y - e.y;
        if (Math.abs(dx) < 14 && Math.abs(dy) < 14) {
          // release civ if abducting
          if (e.targetCiv && e.state !== 'hunt') {
            e.targetCiv.beingAbducted = false;
            // civ falls back to ground
            e.targetCiv.y = GROUND_Y + 8;
            e.targetCiv.mesh.position.set(e.targetCiv.x, e.targetCiv.y, 0);
          }
          this._spawnExplosion(e.x, e.y);
          this.enemies.release(e);
          this.bullets.release(b);
          this.state.score += 100;
          // wave up every 1000
          this.state.wave = 1 + Math.floor(this.state.score / 1000);
        }
      });
    });

    // player vs enemies
    if (this.player.invuln <= 0) {
      this.enemies.forEachActive((e) => {
        const dx = deltaX(this.player.x, e.x);
        const dy = this.player.y - e.y;
        if (Math.abs(dx) < 18 && Math.abs(dy) < 18) {
          this._killPlayer();
        }
      });
    }
  }

  _killPlayer() {
    this._spawnExplosion(this.player.x, this.player.y);
    this.state.alive = false;
    this.state.phase = 'gameover';
    this.state.gameOverReason = 'SHIP DESTROYED';
  }

  _updateCamera() {
    this.camera.position.x = this.player.x;

    // duplicate world layers for seamless wrap
    const w = WORLD_WIDTH;
    const halfView = this._viewW / 2;
    // Move ground/stars duplicates to adjacent copy if player near edge
    const px = this.player.x;
    // Original at 0, duplicate offset by +w or -w depending on player side
    if (px >= 0) {
      this.groundDup.position.x = w;
      this.starsDup.position.x = w;
    } else {
      this.groundDup.position.x = -w;
      this.starsDup.position.x = -w;
    }

    // Duplicate entities visually for wrap rendering: quick hack - reposition meshes
    // We draw duplicates by copying mesh into alt positions via scene iteration
    this._wrapMesh(this.player.mesh, this.player.x);
    this.bullets.forEachActive((b) => this._wrapMesh(b.mesh, b.x));
    this.enemies.forEachActive((e) => this._wrapMesh(e.mesh, e.x));
    for (const c of this.civilians) {
      if (c.mesh.visible) this._wrapMesh(c.mesh, c.x);
    }
  }

  _wrapMesh(mesh, x) {
    // pick whichever copy (x, x+w, x-w) is closest to camera
    const cam = this.camera.position.x;
    const w = WORLD_WIDTH;
    const opts = [x, x + w, x - w];
    let best = x;
    let bestDist = Infinity;
    for (const o of opts) {
      const d = Math.abs(o - cam);
      if (d < bestDist) { bestDist = d; best = o; }
    }
    mesh.position.x = best;
  }

  _updateHudState() {
    this.state.playerX = Math.round(this.player.x);
    this.state.playerY = Math.round(this.player.y);
    this.state.civilians = this.civilians.filter(c => c.alive).length;
  }

  _checkFailState() {
    if (this.state.civilians <= 0 && this.state.phase === 'playing') {
      this._spawnExplosion(this.player.x, this.player.y);
      this.state.phase = 'gameover';
      this.state.alive = false;
      this.state.gameOverReason = 'CIVILIANS LOST';
    }
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('resize', this._onResize);
    this.input.dispose();
    this.renderer.dispose();
  }
}
