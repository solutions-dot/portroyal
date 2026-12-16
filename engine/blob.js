/* engine/blob.js: the soft round shadow under each person, every one of them drawn in one call (16 December 2026).
   Five games (Bog Walk, Eventide, Kendal, Melissa, Nanny) each made the same dark round patch, a plane of its own under every body, so a yard of 24
   people cost 24 draws for their shadows alone. Now each body holds only a marker where its shadow goes, and one instanced mesh draws every marker that
   is shown, following each body as it walks, sits up, hides or leaves.
     const BLOBS = blobShadows(scene);   // once, with the game's scene
     blobUnder(body, 0.05);              // for each person: the shadow sits this high over their feet
   The patch looks as it always did: a 1 m soft black circle, half dark at the middle, drawn over the ground without writing depth. */
import * as THREE from 'three';

const GEO = new THREE.PlaneGeometry(1, 1), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
let MAT = null;
const mat = () => MAT || (MAT = new THREE.MeshBasicMaterial({
  map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(),
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
}));
const MARKS = [];   /* every marker made, held weakly: a body thrown away takes its marker with it, and one only taken out of the scene for a while keeps it */
const LAYERS = [];  /* one instanced mesh per scene that asked for shadows */

/* blobUnder(body, y): a shadow under this body, y metres over its feet. Returns the marker (an empty Object3D in the body, so it moves with it). */
/* a marker signs itself in when made, so a body cloned after it had its shadow (a crowd copy) keeps a shadow too, as the plane used to */
class BlobMark extends THREE.Object3D { constructor() { super(); this.name = 'blob shadow'; this.userData.blob = true; MARKS.push(typeof WeakRef === 'function' ? new WeakRef(this) : { deref: () => this }); } }
export function blobUnder(body, y = 0.05) {
  const m = new BlobMark(); m.rotation.x = -Math.PI / 2; m.position.y = y; body.add(m); return m;
}

/* a marker is drawn when it and everything above it is shown and it is in this scene */
function shown(o, scene) { for (let a = o; a; a = a.parent) { if (!a.visible) return false; if (a === scene) return true; } return false; }

/* blobShadows(scene): the one mesh that draws every shadow in this scene. Markers that leave the scene for good are dropped from the list. */
export function blobShadows(scene) {
  const found = LAYERS.find((l) => l.scene === scene); if (found) return found.mesh;
  let cap = 64;
  const make = () => { const im = new THREE.InstancedMesh(GEO, mat(), cap); im.name = 'blob shadows'; im.frustumCulled = false; im.renderOrder = 1; im.userData.noBatch = true; im.userData.noCopies = true; im.userData.blobs = true; im.onBeforeRender = fill; im.setMatrixAt(0, ZERO); im.count = 1; return im; };
  const L = { scene, mesh: null };
  function fill() {
    const im = L.mesh; let n = 0;
    for (let i = MARKS.length - 1; i >= 0; i--) { const m = MARKS[i].deref(); if (!m || m.userData.gone) { MARKS.splice(i, 1); continue; } if (!shown(m, scene)) continue; if (n >= cap) { grow(); return; } im.setMatrixAt(n++, m.matrixWorld); }
    if (!n) { im.setMatrixAt(0, ZERO); n = 1; }   /* nothing to draw: one shadow of no size, so the mesh stays in the list and is asked again next frame */
    im.count = n; im.instanceMatrix.needsUpdate = true;
  }
  function grow() { cap *= 2; const old = L.mesh; L.mesh = make(); scene.add(L.mesh); scene.remove(old); old.dispose(); }
  L.mesh = make(); scene.add(L.mesh); LAYERS.push(L);
  return L.mesh;
}

/* forgetBlob(marker): a body thrown away for good (its marker would otherwise be kept forever) */
export function forgetBlob(m) { if (m) m.userData.gone = true; }
