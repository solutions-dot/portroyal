/* The place kit: the small helpers every Sangster place is built with (a place's frame, walls, story and background people, ground, a film's hold on
   people, flags, lamps, a clock). Shared by places.js (chapter 1) and places2.js (chapters 2 to 7). */
import * as THREE from "three";
import { cv, std, solid, box, cyl, plane, grp } from "./gfx.js";
import * as O from "./office.js";

export const base = (id, bounds, start) => ({
  id,
  group: grp(),
  bounds: { x0: bounds[0], z0: bounds[1], x1: bounds[2], z1: bounds[3] },
  start: { x: start[0], z: start[1], yaw: start[2] || 0 },
  walls: [],
  specs: [],
  ambient: [],
  points: {},
  items: {},
  props: {},
  routes: [],
  tickers: [],
  keepOff: [],
  reveal: {},
  films: {},
  danger: {},
  ground: () => 0,
});
export function add(Q, o, x = 0, z = 0, y = 0, ry = 0) {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  Q.group.add(o);
  return o;
}
export function wall(Q, x, z, w, d) {
  Q.walls.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
}
/* a solid thing: add it and its walking wall (w along x, d along z before turning; quarter turns swap them) */
export function solid1(Q, o, x, z, w, d, ry = 0, y = 0) {
  add(Q, o, x, z, y, ry);
  const q = Math.abs(Math.round(ry / (Math.PI / 2))) % 2 === 1;
  wall(Q, x, z, q ? d : w, q ? w : d);
  return o;
}
/* a story person. life: what they do when not talking (an ambient behaviour). opts: held */
export function person(Q, id, cast, x, z, ry = 0, life = null, opts = {}) {
  Q.specs.push({ id, cast, x, z, ry, life, ...opts });
}
/* a background person: look is a body (tools/sangster/people); life an ambient behaviour; opts: id, held */
export function crowd(Q, look, x, z, ry, life, opts = {}) {
  Q.ambient.push({ id: Q.id + "-" + Q.ambient.length, look, x, z, ry, behaviour: life, ...opts });
}
export function ground(Q, mat, size = 500, x = 0, z = 0, y = -0.025) {
  const p = plane(size, size, mat, x, y, z, Q.group);
  p.rotation.x = -Math.PI / 2;
  p.name = "terrain";
  return p;
}
/* a strip of ground laid just over the terrain: a road, a yard */
export function strip(Q, w, d, mat, x, z, y = 0.012) {
  const p = plane(w, d, mat, x, y, z, Q.group);
  p.rotation.x = -Math.PI / 2;
  p.name = "terrain";
  return p;
}
export const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
export const dyn = (o) => {
  o.traverse((n) => (n.userData.noBatch = true));
  return o;
};
export const sm = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
export const span = (k, a, b) => sm((k - a) / (b - a));
/* a camera scene's hold on some people: while it runs they leave their everyday life (stage(t, people) moves them); when it stops
   (t = -1) each goes back where they stood, facing as they faced */
export function filmHold(Q, ids, stage = () => {}) {
  let homes = null;
  return (t) => {
    const ns = ids.map((id) => Q.people.find((p) => p.id === id)).filter(Boolean);
    if (t < 0) {
      if (homes)
        ns.forEach((n, i) => {
          n.x = homes[i][0];
          n.z = homes[i][1];   /* the people code puts a body on n.x, n.z: a scene that moved someone moves those too */
          n.m.position.set(homes[i][0], 0, homes[i][1]);
          n.m.rotation.set(0, homes[i][2], 0);
          Q.storyLife.hold(n, false);
          n.ctl.rest?.();
        });
      homes = null;
      stage(-1, ns);
      return;
    }
    if (!homes) {
      homes = ns.map((n) => [n.m.position.x, n.m.position.z, n.m.rotation.y]);
      ns.forEach((n) => Q.storyLife.hold(n, true));
    }
    stage(t, ns);
  };
}
/* a flag hanging still from a pole indoors, in soft folds (owner rule 22: a cloth that does not blow says why) */
export function hangingFlag(w = 0.9, h = 0.6) {
  const geo = new THREE.PlaneGeometry(w, h, 18, 6), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) + w / 2) / w, v = (h / 2 - p.getY(i)) / h;
    p.setZ(i, Math.sin(u * Math.PI * 5) * 0.035 * u);
    p.setY(i, p.getY(i) - u * u * 0.22 * (0.6 + v * 0.4));   /* the fly droops towards the floor */
  }
  geo.computeVertexNormals();
  geo.translate(w / 2, 0, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: O.jamaicaFlagTex(), roughness: 0.85, side: THREE.DoubleSide }));
  m.name = "flag";
  m.userData.still = "indoors, no wind: it hangs in folds from its pole";
  return m;
}
/* a flag on a floor stand: a polished pole with a brass finial on a weighted foot, the flag hung from its top */
export function flagStand({ s = 1, pole = 2.3 } = {}) {
  const g = grp(), wood = solid(0x5a2f1e, 0.5), brass = solid(0xb8963c, 0.35, 0.75);
  cyl(s * 0.18, s * 0.2, 0.06, brass, 0, 0.03, 0, g, 18);
  cyl(0.018, 0.018, pole, wood, 0, pole / 2 + 0.05, 0, g, 10);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), brass);
  top.position.y = pole + 0.08;
  g.add(top);
  const f = hangingFlag(0.9 * s, 0.6 * s);
  f.position.set(0.02, pole - 0.3 * s, 0);
  g.add(f);
  return g;
}
/* ceiling lights of the 1960s: a long fluorescent fitting, its tube glowing */
export function tubeLight(len = 1.25) {
  const g = grp();
  box(len, 0.06, 0.16, solid(0xe8e6de, 0.5, 0.2), 0, 0, 0, g);
  box(len - 0.06, 0.03, 0.06, new THREE.MeshBasicMaterial({ color: 0xf6f8f2 }), 0, -0.045, 0, g);
  return g;
}
/* a plain wall clock with a white face */
export function wallClock(r = 0.17) {
  const g = grp();
  cyl(r + 0.02, r + 0.02, 0.05, solid(0x2a2a2c, 0.4, 0.3), 0, 0, 0, g, 28).rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(r, 28),
    new THREE.MeshStandardMaterial({
      roughness: 0.6,
      map: cv(128, 128, (x, W, H) => {
        x.fillStyle = "#f4f1e8";
        x.fillRect(0, 0, W, H);
        x.fillStyle = "#222";
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          x.fillRect(W / 2 + Math.sin(a) * 52 - 2, H / 2 - Math.cos(a) * 52 - 5, 4, 10);
        }
        x.strokeStyle = "#222";
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(64, 64);
        x.lineTo(64 + 30, 64 - 6);
        x.moveTo(64, 64);
        x.lineTo(64 - 8, 64 - 44);
        x.stroke();
      }),
    }),
  );
  face.position.z = 0.026;
  g.add(face);
  return g;
}

