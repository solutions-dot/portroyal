/* engine/mule.js: one rigged, walking mule for every game (rule 10; owner, 27 November 2026: "we need a rigged model for the mule for all
   the games that use it"). It replaces the drawn, unrigged mule each game kept in its own props file, which slid along the road with its
   legs still.
     await loadMule();                       // once, before the places are built (the model is shared/models/mule.js)
     const m = mule(0x6a5644);               // a bay mule with a pack saddle, panniers and a halter, facing +x, hooves on y = 0
     const j = mule(0x8f8a80, { coat: 'grey', pack: false, halter: false });   // a grey jackass with nothing on
     mule(c, { pack: 'pad' })                // a blanket, pad and girth only, for a load of the game's own (in userData.back)
   The body is the Quaternius donkey ("Ultimate Animated Animal Pack", quaternius.com, CC0), smoothed and coloured in engine/beasts.js,
   at a mule's real size: about 1.37 m at the withers, 1.87 m to the ear tips, 2.2 m nose to rump (tools/animals/pack_animals.mjs packs it).
   The tack below is made at the build size (2.01 m to the ear tips; the back 1.45 m up, the pad's top 1.48 m up) and engine/beasts.js SIZE
   scales the mule and all it wears together, so loads and harness in userData.back use these build-size numbers.
   It moves by itself. Each frame it is drawn, it measures how far it has gone (and turned) since the last frame: when it moves it plays its
   walk, one cycle per stride of ground (about 1.4 m at its real size, so the hooves do not slide), and when it stands it plays its idles. A film or a reveal
   only has to set its position and rotation, as before; a pause or a skip stops the legs with the body. A jump of more than 3 m in one frame
   (a film putting it back) does not count as walking.
   userData:
     back, head   groups that ride on the spine and the head. They line up with the mule's own space when it stands, so a load or a harness
                  made in mule coordinates goes in back (or head) and moves with the walk.
     slots        where three loads go, in back (a load's origin): standing on the floor of each pannier (0.89 m up, open baskets with the rim at 1.31 m), and 8 cm
                  over the pad (1.54 m up) between the two crossed frames, where bunches lie along the mule's back. games/kendal/src/props.js builds them to fit.
     idle         the clip it plays standing: 'Idle' (the default; it changes now and then to 'Idle_2'), 'Idle_Headlow' or 'Eating'.
     stride, step, mixer, dip, tick: see engine/beasts.js, which loads, smooths and walks every animal; this file dresses the mule.
   If the model failed to load (the loader's "please reload" note shows), mule() returns an empty group so the place still builds. */
import * as THREE from 'three';
import { loadBeasts, beast, bake, tack } from './beasts.js';

const { mat, add, box, rod, strap } = tack;
import { weaveTexture } from './produce.js';

export const loadMule = () => loadBeasts(['mule']);

/* coat colours by the model's material names. bay: a brown mule with a pale belly and muzzle, dark legs, mane and tail. grey: a grey donkey. */
function coat(c, kind) {
  const C = new THREE.Color(c), k = (f) => C.clone().multiplyScalar(f).getHex();
  return kind === 'grey'
    ? { Main: c, Main_Light: 0xd6d0c4, Main_Dark: k(0.55), Hair: 0x2a2622, Muzzle: 0x2a2420, Hooves: 0x24201c }
    : { Main: c, Main_Light: 0xa8947a, Main_Dark: k(0.55), Hair: 0x241c16, Muzzle: 0x2a221c, Hooves: 0x1c1714 };
}

/* the pack saddle, in mule space: a blanket and a pad over the back, two crossed wooden frames joined by side bars, a girth, a breast strap and
   a strap behind, and two woven panniers hung from the frames by rope. Measured on the standing body: its back is about 1.45 m up, its
   barrel about 0.28 m to each side and centred about 1.11 m up. */
const BY = 1.11, PANNIER_FLOOR = 0.89;   /* PANNIER_FLOOR: the inside floor of a pannier, in mule space (a load's origin stands on it) */
function packSaddle(p, pad = false) {   /* pad: only the blanket, pad, girth and straps, for a load of the game's own */
  const leather = mat(0x4a3020, 0.9), wood = mat(0x7a5a3c, 0.95), rope = mat(0xb8a070, 1);
  const shell = (r, len, arc, m, x, sy) => {
    const ge = new THREE.CylinderGeometry(r, r, len, 18, 1, true, Math.PI / 2 - arc, arc * 2);
    ge.rotateZ(Math.PI / 2); const o = add(ge, m, x, BY, 0, p); o.scale.set(1, sy, 1); return o;   /* the arc is centred on the spine */
  };
  { /* the blanket: under the pad along the spine (0.302, the pad is 0.318, so the pad always shows on top), flaring out past the pad's edge to 0.345 down the flanks, where the barrel and hips are
       widest, so the body never shows through it (owner, 17 December 2026: "the red mat blends into the skin": at a round 0.305 the flank came
       through it in patches) */
    const b = shell(1, 0.84, 1.5, mat(0x9a3a2a, 1, { side: THREE.DoubleSide }), -0.1, 1.16), pos = b.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(Math.abs(z), y), u = Math.min(1, Math.max(0, (a - 0.68) / 0.4)), ex = Math.min(1, Math.max(0, (Math.abs(pos.getX(i)) - 0.6) / 0.1)), r = 0.302 + 0.043 * u * u * (3 - 2 * u) + 0.03 * ex; pos.setY(i, y * r);   /* ex: only past the pad's ends, over the withers and the rump, it stands a little higher too */ pos.setZ(i, z * r); }
    pos.needsUpdate = true; b.geometry.computeVertexNormals(); b.geometry.computeBoundingSphere(); b.geometry.computeBoundingBox(); }
  shell(0.318, 0.62, 1.15, mat(0xb8a070, 1, { side: THREE.DoubleSide }), -0.1, 1.15);   /* the pad */
  if (!pad) for (const x of [-0.35, 0.15]) for (const s of [-1, 1]) box(0.05, 0.44, 0.045, wood, x, BY + 0.47, s * 0.06, p).rotation.x = -s * 0.62;   /* the crossed frames */
  if (!pad) for (const s of [-1, 1]) box(0.6, 0.035, 0.09, wood, -0.1, BY + 0.32, s * 0.2, p).rotation.x = -s * 0.62;   /* side bars */
  const girth = add(new THREE.TorusGeometry(0.3, 0.013, 5, 24), leather, 0.04, BY, 0, p); girth.rotation.y = Math.PI / 2; girth.scale.set(1.04, 1.16, 1);
  const y = BY + 0.06;
  const side = (pts) => strap([...pts.map(([x, yy, z]) => [x, yy, -z]), ...pts.slice(0, -1).reverse()], 0.014, leather, p);   /* one strap round the body, the same both sides */
  side([[0.08, y, 0.3], [0.42, y, 0.3], [0.64, y - 0.02, 0.26], [0.78, y - 0.05, 0.16], [0.83, y - 0.06, 0]]);   /* the breast strap, round the chest */
  side([[0.08, y, 0.3], [-0.5, y, 0.3], [-0.72, y - 0.08, 0.22], [-0.81, y - 0.12, 0.1], [-0.83, y - 0.12, 0]]);   /* the strap behind, round the rump */
  if (pad) return;
  const wv = new THREE.MeshStandardMaterial({ map: weaveTexture(), roughness: 0.95, side: THREE.DoubleSide }), rim = mat(0x8a6428, 1), dark = mat(0x3a2a16, 1);
  for (const s of [-1, 1]) {
    const z = s * 0.55;
    /* an open basket (6 December 2026): it had a woven lid, so anything put "in" a pannier poked up through the lid and the rim cut through it.
       Floor 0.89 m up, wall 0.18 m in radius there and 0.23 m at the rim (1.31 m up); a load stands on the floor and keeps inside the wall. */
    add(new THREE.CylinderGeometry(0.23, 0.18, 0.44, 16, 1, true), wv, -0.1, BY - 0.02, z, p);
    add(new THREE.TorusGeometry(0.23, 0.02, 5, 18), rim, -0.1, BY + 0.2, z, p).rotation.x = Math.PI / 2;
    add(new THREE.CircleGeometry(0.178, 16), dark, -0.1, PANNIER_FLOOR, z, p).rotation.x = -Math.PI / 2;   /* the inside floor */
    add(new THREE.CircleGeometry(0.18, 16), wv, -0.1, BY - 0.24, z, p).rotation.x = Math.PI / 2;   /* the woven bottom, seen from below */
    for (const x of [-0.35, 0.15]) rod([x, BY + 0.6, -s * 0.1], [x < 0 ? -0.28 : 0.08, BY + 0.2, s * 0.4], 0.009, rope, p);
  }
}

/* cart harness (opt-in: mule(c, { pack: 'pad', harness: true })), in mule space. The pad, girth, breast and rump straps come from packSaddle(..., true). On top:
   a padded breast collar round the base of the neck, a back-band over the pad with a strap down each side to a tug (a leather loop) round each shaft, a
   strap from the collar to each shaft's end, and breeching round the rump to the shafts. The shafts are the game's: at z = +/- shaft[0], y = shaft[1],
   running from behind the mule to just in front of its shoulder (x about 0.8). Made for a mule standing between the shafts of period-props cart(). */
function cartHarness(p, [sz, sy] = [0.42, 0.72]) {
  const leather = mat(0x4a3020, 0.9), pad = mat(0x2e2218, 1), steel = mat(0x8c8f93, 0.4);
  const collar = add(new THREE.TorusGeometry(0.2, 0.05, 8, 20), pad, 0.8, 1.2, 0, p); collar.rotation.y = Math.PI / 2 - 0.35; collar.scale.set(1, 1.15, 1);   /* leans with the neck */
  for (const s of [-1, 1]) {
    add(new THREE.TorusGeometry(0.05, 0.012, 5, 12), leather, -0.1, sy, s * sz, p).rotation.y = Math.PI / 2;   /* the tug round the shaft */
    rod([-0.1, BY + 0.34, s * 0.22], [-0.1, sy + 0.05, s * sz], 0.012, leather, p);   /* back-band strap down to the tug */
    rod([0.82, 1.1, s * 0.2], [0.8, sy + 0.02, s * sz], 0.014, leather, p);   /* collar to the shaft's end */
    add(new THREE.TorusGeometry(0.025, 0.006, 4, 8), steel, 0.8, sy + 0.02, s * sz, p).rotation.y = Math.PI / 2;
    rod([-0.83, BY - 0.02, s * 0.08], [-0.5, sy + 0.02, s * sz], 0.014, leather, p);   /* breeching round the rump to the shaft */
  }
  strap([[-0.1, BY + 0.34, -0.22], [-0.1, BY + 0.47, 0], [-0.1, BY + 0.34, 0.22]], 0.025, leather, p);   /* the back-band over the pad */
}

/* the halter, in mule space with the head as it stands: a noseband round the muzzle, a strap behind the ears, a cheek strap each side, and a
   lead rope from under the chin that hangs straight down however the head moves */
function halter(head, B) {
  const leather = mat(0x4a3020, 0.9), rope = mat(0xb8a070, 1), steel = mat(0x8c8f93, 0.4);
  const ring = (r, at, tilt, arc = Math.PI * 2) => { const o = add(new THREE.TorusGeometry(r, 0.011, 5, 18, arc), leather, ...at, head); o.rotation.order = 'ZYX'; o.rotation.set(0, Math.PI / 2, tilt); return o; };
  ring(B.nose.r, B.nose.at, B.nose.tilt);
  ring(B.poll.r, B.poll.at, B.poll.tilt, Math.PI);
  for (const s of [-1, 1]) rod([B.poll.at[0], B.poll.at[1], s * B.poll.r], [B.nose.at[0], B.nose.at[1], s * B.nose.r], 0.009, leather, head);   /* the cheek straps */
  const lead = new THREE.Group(); lead.position.set(B.chin[0], B.chin[1], 0); head.add(lead);
  add(new THREE.TorusGeometry(0.02, 0.006, 4, 8), steel, 0, 0, 0, lead);
  add(new THREE.CylinderGeometry(0.011, 0.011, 0.55, 5), rope, 0, -0.28, 0, lead);
  return lead;
}
/* where the halter sits on this body (mule space, measured from the model's head) */
const HEAD = { nose: { r: 0.118, at: [1.38, 1.36, 0], tilt: -0.81 }, poll: { r: 0.145, at: [1.07, 1.62, 0], tilt: 0.35 }, chin: [1.3, 1.27] };

export function mule(c = 0x6a5644, opts = {}) {
  if (typeof opts === 'boolean') opts = { pack: opts };   /* the old mule(c, pack) */
  const { pack = true, halter: withHalter = true, coat: kind = 'bay', harness = false } = opts;
  const { g, ride, onStep } = beast('mule', coat(c, kind), opts);
  g.userData.slots = [[-0.1, PANNIER_FLOOR, -0.55], [-0.1, PANNIER_FLOOR, 0.55], [-0.1, 1.54, 0]];   /* a load's origin: on the floor of the left and right panniers, and 8 cm over the pad between the two crossed frames (a bunch's lowest fingers lie on the pad) */
  g.userData.dip = 0;
  /* what a load must fit (engine/audit-mule.js checks it): pannier centres, floor and rim heights, the wall's radius at the floor and at the rim, the rim ring, the pad's top at a
     given z, and how a game puts its loads on (the scale and the turn of each, as games/kendal/src/main.js loadItem does) */
  g.userData.fit = { panniers: [[-0.1, -0.55], [-0.1, 0.55]], floor: PANNIER_FLOOR, bottom: BY - 0.24, rim: BY + 0.2, r0: 0.18, r1: 0.23, rimTube: 0.02, padTop: (z) => BY + 1.15 * Math.sqrt(Math.max(0, 0.318 * 0.318 - z * z)), slotScale: [0.8, 0.8, 0.9], slotSpin: 1.4 };
  const back = ride('Torso2'), head = ride('Head');
  g.userData.back = back; g.userData.head = head;
  if (back === g) return g;   /* the model did not load */
  if (pack) packSaddle(back, pack === 'pad');
  if (harness) { packSaddle(back, true); cartHarness(back, harness.shaft); }   /* a cart mule: pack is false */
  if (withHalter) {
    const lead = halter(head, HEAD), q2 = new THREE.Quaternion();
    onStep((q) => { lead.parent.getWorldQuaternion(q2); lead.quaternion.copy(q2.invert().multiply(q)); });   /* the rope hangs plumb */
  }
  bake(back); bake(head);   /* a few draw calls for the whole pack and halter */
  back.traverse((o) => (o.userData.noBatch = true)); head.traverse((o) => (o.userData.noBatch = true));
  return g;
}
export const loadedMule = () => mule();
