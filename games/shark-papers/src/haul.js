import * as THREE from "three";
import { armTo, fistFit } from "../../../engine/oarhands.js";
import { RIG_REST } from "../../../engine/rig-rest.js";
import { relaxHand } from "../../../engine/grip.js";
import { beginPoseCorrection, endPoseCorrection, clearPoseCorrection } from "../../../engine/bone-pose.js";

// Deck coordinates, metres. Both grips and the visible fall use the same straight run.
const RADIUS = 0.019;
export const GUIDE = [-1.06, 1.15, 8.98];
export const runAt = (z) => [GUIDE[0], GUIDE[1] + 0.044 * (z - GUIDE[2]), z];
export const SPACING = 0.12;
const along = new THREE.Vector3(...runAt(GUIDE[2] + 1)).sub(new THREE.Vector3(...GUIDE)).normalize();
const holds = new WeakMap();

function frame(axis, forward) {
  const normal = new THREE.Vector3().crossVectors(axis, forward).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(axis, new THREE.Vector3().crossVectors(normal, axis), normal));
}

// Fit each fist once. The index knuckles point inward, with both palms over
// the line. Keeping this orientation fixed avoids a wrist flip on the return.
function grip(m, side, sign) {
  const bone = (part) => m.getObjectByName("mixamorig" + side + part);
  const hand = bone("Hand"), arm = bone("Arm"), elbow = bone("ForeArm");
  const fingers = [];
  hand.traverse((b) => { if (b.isBone && b !== hand) fingers.push(b); });
  const bones = [arm, elbow, hand, ...fingers];
  beginPoseCorrection(bones);
  const fit = fistFit(m, side, RADIUS);
  relaxHand(m, side, fit.k, { fist: true });
  const closed = fingers.map((b) => b.quaternion.clone());
  const across = bone("HandIndex1").position.clone().sub(bone("HandPinky1").position).normalize();
  const orientation = frame(along.clone().multiplyScalar(-sign), new THREE.Vector3(-1, -0.38, 0))
    .multiply(frame(across, fit.local).invert());
  const offset = fit.local.clone().applyQuaternion(orientation);
  const pole = new THREE.Vector3(0.35, -1, 0.60 * sign);
  // Start the solve with the rig's normal arm roll. The clip reaches
  // across the chest, which otherwise twists the sleeve through the arm.
  const rest = (name) => new THREE.Quaternion().fromArray(RIG_REST[side + name]);
  const upper = rest("Shoulder").invert().multiply(rest("Arm"));
  const lower = rest("Arm").invert().multiply(rest("ForeArm"));
  endPoseCorrection(bones);
  return {
    bones,
    hold(z) {
      beginPoseCorrection(bones);
      const wrist = new THREE.Vector3(...runAt(z + sign * SPACING)).sub(offset);
      arm.quaternion.copy(upper);
      elbow.quaternion.copy(lower);
      armTo(m, side, wrist, pole);
      elbow.getWorldQuaternion(hand.quaternion).invert().multiply(orientation);
      fingers.forEach((b, j) => b.quaternion.copy(closed[j]));
      hand.updateMatrixWorld(true);
      endPoseCorrection(bones);
    },
  };
}

// Fit both hands from the same pulling pose, even for Fitton. Fishing
// Idle has an extended thumb and would give him an open grip throughout.
export function takeLine(m, ctl) {
  ctl.snap("PullRope");
  ctl.cur.setEffectiveWeight(0.53); // Leave room for the next man's feet.
  if (holds.has(m)) return;
  ctl.cur.time = 1;
  ctl.mx.update(0);
  holds.set(m, [grip(m, "Left", 1), grip(m, "Right", -1)]);
  release(m);
}

export function haul(m, z) {
  const chest = m.getObjectByName("mixamorigSpine2").getWorldPosition(new THREE.Vector3());
  const center = z + 0.025 + 2.5 * (chest.z - z);
  for (const hand of holds.get(m)) hand.hold(center);
  return center;
}

export function release(m) {
  for (const hand of holds.get(m) || []) clearPoseCorrection(hand.bones);
}

// Reuse one tube as the belly of each span changes. Sample the contact
// points exactly, with a small parabolic sag between them.
export function fishingLine(material) {
  // Four spans up to the guide, ten grips, six down to the coil.
  const sides = 8, steps = 6, rings = 1 + steps * (4 + 10 + 6);
  const geometry = new THREE.BufferGeometry(), faces = [];
  const position = new THREE.BufferAttribute(new Float32Array(rings * sides * 3), 3);
  const normal = new THREE.BufferAttribute(new Float32Array(rings * sides * 3), 3);
  geometry.setAttribute("position", position);
  geometry.setAttribute("normal", normal);
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < sides; j++) {
    const a = i * sides + j, b = i * sides + (j + 1) % sides;
    faces.push(a, b, b + sides, a, b + sides, a + sides);
  }
  geometry.setIndex(faces);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const centers = Array.from({ length: rings }, () => new THREE.Vector3());
  const x = new THREE.Vector3(), y = new THREE.Vector3(), tangent = new THREE.Vector3();
  let count;
  function start(p) {
    centers[0].fromArray(p);
    count = 1;
  }
  // Aim at the first rendered segment of the parabola. Its offset at
  // k = 1/steps is 4*k*(1-k), extrapolated here to the far end.
  function pullTarget(target, end, sag, drift) {
    const scale = 4 * (1 - 1 / steps);
    return target.set(end[0] + scale * drift, end[1] - scale * sag, end[2]);
  }
  function span(p, sag = 0, drift = 0) {
    const a = centers[count - 1];
    for (let j = 1; j <= steps; j++) {
      const k = j / steps, bow = 4 * k * (1 - k);
      const v = centers[count++].fromArray(p).lerp(a, 1 - k);
      v.y -= bow * sag;
      v.x += bow * drift;
    }
  }
  function finish() {
    x.set(1, 0, 0);
    for (let i = 0; i < count; i++) {
      const c = centers[i];
      tangent.subVectors(centers[Math.min(i + 1, count - 1)], centers[Math.max(0, i - 1)]).normalize();
      y.crossVectors(tangent, x).normalize();
      x.crossVectors(y, tangent);
      for (let j = 0; j < sides; j++) {
        const a = 2 * Math.PI * j / sides, u = Math.cos(a), v = Math.sin(a);
        const nx = u * x.x + v * y.x, ny = u * x.y + v * y.y, nz = u * x.z + v * y.z;
        normal.setXYZ(i * sides + j, nx, ny, nz);
        position.setXYZ(i * sides + j, c.x + RADIUS * nx, c.y + RADIUS * ny, c.z + RADIUS * nz);
      }
    }
    geometry.setDrawRange(0, (count - 1) * sides * 6);
    position.needsUpdate = normal.needsUpdate = true;
  }
  return { mesh, start, span, finish, pullTarget };
}
