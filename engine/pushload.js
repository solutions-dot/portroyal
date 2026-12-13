/* engine/pushload.js: a pushed load (a wheelbarrow) for every game (owner, 29 November 2026: "Do the wheelbarrow now", for Kendal's navvies).

   The barrow's handles are in the hands and its wheel is on the ground ahead, every frame, whatever the clip does: walking (BarrowWalk), standing
   with the handles held (BarrowIdle), or lifting the handles high to tip the load out over the wheel (BarrowDump). Nothing is keyed by hand: the
   mixer poses the arms, then this puts the grip point midway between the two palms and swings the barrow down about it until the wheel touches
   the ground in front, along the way the body faces. Raised hands tip it forward over the wheel, as a real barrow is emptied.

     const rig = pushLoad(body, propModel('barrow'));   // after the body is built; the barrow becomes the body's child
     rig.hide(true | false)                              // a person who puts the barrow away
   It runs from engine/grip.js gripTick (a { reach } entry on body.userData.grips), so wherever a game or engine/ambient.js already calls gripTick
   after the mixer, the barrow follows. The model is engine/propmodels.js 'barrow' (true size, long side along +x): its wheel touches the ground at
   x 0.63 and its handle grips are at x -0.70, 0.27 m up (measured, 29 November 2026). Another pushed thing passes its own { grip, wheel }. */
import * as THREE from 'three';

const _l = new THREE.Vector3(), _r = new THREE.Vector3(), _g = new THREE.Vector3(), _c = new THREE.Vector3(), _f = new THREE.Vector3(), _x = new THREE.Vector3(),
  _y = new THREE.Vector3(), _z = new THREE.Vector3(), _p = new THREE.Vector3(), _m = new THREE.Matrix4(), _inv = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
const palm = (model, side) => model.getObjectByName('mixamorig' + side + 'HandMiddle1') || model.getObjectByName('mixamorig' + side + 'Hand');

export function pushLoad(model, obj, { grip = [-0.70, 0.27, 0], wheel = [0.63, 0, 0], maxTip = 0.95 } = {}) {   /* maxTip: the steepest the grips-to-wheel line goes (radians); hands raised higher lift the barrow with them, the wheel off the ground, never standing it on end (owner, 13 December 2026) */
  const G = new THREE.Vector3(...grip), C = new THREE.Vector3(...wheel), span = G.distanceTo(C), tilt = Math.atan2(G.y - C.y, C.x - G.x);   /* the barrow's own slope from grips down to the wheel's foot */
  const L = palm(model, 'Left'), R = palm(model, 'Right'); if (!L || !R || !obj) return null;
  obj.matrixAutoUpdate = false; model.add(obj);
  const rig = { obj, hidden: false };
  rig.place = () => {
    if (rig.hidden) return; model.updateMatrixWorld(true);
    L.getWorldPosition(_l); R.getWorldPosition(_r); _g.copy(_l).add(_r).multiplyScalar(0.5);   /* the grips: midway between the palms */
    const ground = model.getWorldPosition(_p).y, h = Math.max(0, _g.y - ground);
    _f.set(0, 0, 1).transformDirection(model.matrixWorld); _f.y = 0; _f.normalize();   /* the way the body faces, flat */
    const hT = Math.min(h, span * Math.sin(maxTip)), d = Math.sqrt(Math.max(0.0225, span * span - hT * hT));   /* how far ahead of the hands the wheel meets the ground (above maxTip it is lifted, h - hT) */
    _c.copy(_g).addScaledVector(_f, d); _c.y = ground + (h - hT);
    _x.copy(_c).sub(_g).normalize();                                /* grips to wheel, in the world */
    _z.crossVectors(_x, UP).normalize(); _x.applyAxisAngle(_z, tilt); /* lift by the barrow's own slope: this is its long axis (+x) */
    _z.crossVectors(_x, UP).normalize(); _y.crossVectors(_z, _x).normalize();
    _m.makeBasis(_x, _y, _z); _p.copy(G).applyMatrix4(_m); _m.setPosition(_g.x - _p.x, _g.y - _p.y, _g.z - _p.z);   /* the grip point lands between the hands */
    obj.matrix.copy(_inv.copy(model.matrixWorld).invert().multiply(_m)); obj.matrixWorldNeedsUpdate = true;
  };
  rig.hide = (off) => { rig.hidden = !!off; obj.visible = !off; };
  (model.userData.grips || (model.userData.grips = [])).push({ reach: () => rig.place(), bones: [] });
  model.userData.pushed = rig; rig.place(); return rig;
}
