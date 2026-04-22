import * as THREE from 'three';
import { PALETTE } from './constants.js';

export function makePlayerMesh() {
  const group = new THREE.Group();

  const shape = new THREE.Shape();
  shape.moveTo(20, 0);
  shape.lineTo(-14, 10);
  shape.lineTo(-8, 0);
  shape.lineTo(-14, -10);
  shape.lineTo(20, 0);

  const points = shape.getPoints();
  const geom = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({ color: PALETTE.player, linewidth: 2 });
  const outline = new THREE.Line(geom, mat);
  group.add(outline);

  const coreGeom = new THREE.CircleGeometry(3, 12);
  const coreMat = new THREE.MeshBasicMaterial({ color: PALETTE.playerCore });
  const core = new THREE.Mesh(coreGeom, coreMat);
  core.position.set(6, 0, 0);
  group.add(core);

  return group;
}

export function makeBulletMesh() {
  const geom = new THREE.PlaneGeometry(14, 3);
  const mat = new THREE.MeshBasicMaterial({ color: PALETTE.bullet });
  return new THREE.Mesh(geom, mat);
}

export function makeEnemyMesh() {
  const group = new THREE.Group();

  const shape = new THREE.Shape();
  shape.moveTo(0, 12);
  shape.lineTo(12, 0);
  shape.lineTo(0, -12);
  shape.lineTo(-12, 0);
  shape.lineTo(0, 12);

  const points = shape.getPoints();
  const geom = new THREE.BufferGeometry().setFromPoints(points);
  const mat = new THREE.LineBasicMaterial({ color: PALETTE.enemy });
  const outline = new THREE.Line(geom, mat);
  group.add(outline);

  const coreGeom = new THREE.CircleGeometry(3.5, 10);
  const coreMat = new THREE.MeshBasicMaterial({ color: PALETTE.enemyCore });
  const core = new THREE.Mesh(coreGeom, coreMat);
  group.add(core);

  // "legs" extending down
  const legGeom = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-8, -10, 0),
    new THREE.Vector3(-5, -18, 0),
    new THREE.Vector3(0, -10, 0),
    new THREE.Vector3(0, -18, 0),
    new THREE.Vector3(8, -10, 0),
    new THREE.Vector3(5, -18, 0)
  ]);
  const legs = new THREE.LineSegments(legGeom, mat);
  group.add(legs);

  return group;
}

export function makeCivilianMesh() {
  const group = new THREE.Group();
  const mat = new THREE.LineBasicMaterial({ color: PALETTE.civilian });
  const pts = [
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 10, 0),   // body
    new THREE.Vector3(-4, 4, 0), new THREE.Vector3(4, 4, 0),   // arms
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(-3, -6, 0),  // left leg
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(3, -6, 0)    // right leg
  ];
  const geom = new THREE.BufferGeometry().setFromPoints(pts);
  const body = new THREE.LineSegments(geom, mat);
  group.add(body);

  const headGeom = new THREE.CircleGeometry(2.2, 10);
  const headMat = new THREE.MeshBasicMaterial({ color: PALETTE.civilian });
  const head = new THREE.Mesh(headGeom, headMat);
  head.position.set(0, 12.5, 0);
  group.add(head);
  return group;
}

export function makeGroundLine(worldWidth, segments = 120) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const x = -worldWidth / 2 + (worldWidth * i) / segments;
    const noise = Math.sin(i * 0.7) * 6 + Math.sin(i * 0.19) * 14 + Math.sin(i * 2.1) * 3;
    pts.push(new THREE.Vector3(x, noise, 0));
  }
  const geom = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color: PALETTE.ground });
  return new THREE.Line(geom, mat);
}

export function makeStarField(worldWidth, count = 400) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * worldWidth;
    const y = Math.random() * 460 - 180;
    pts.push(new THREE.Vector3(x, y, 0));
  }
  const geom = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.PointsMaterial({ color: PALETTE.stars, size: 2.0, sizeAttenuation: false });
  return new THREE.Points(geom, mat);
}

export function makeExplosionMesh() {
  const count = 8;
  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push(new THREE.Vector3(0, 0, 0));
    pts.push(new THREE.Vector3(0, 0, 0));
  }
  const geom = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color: PALETTE.bullet, transparent: true, opacity: 1 });
  const lines = new THREE.LineSegments(geom, mat);
  lines.userData.segments = count;
  return lines;
}
