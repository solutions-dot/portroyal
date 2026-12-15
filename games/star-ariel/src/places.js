/* The places of Star Ariel, 1949. Each is a general picture of a kind of place; none copies another game's set:
   1. apron: the public side of Kingston's airport and the apron, in 1949, with a Tudor IV parked (chapters 1 and 3);
   2. office: the airline's radio room in Kingston (chapters 2, 4 and 5);
   3. sky: high over the sea, a camera scene only (the flight, chapter 2);
   4. sea: low over the sea, a camera scene only (the search, chapter 4);
   5. seawall: the sea wall at Palisadoes today, at dusk (chapter 6).
   What is a general picture and what follows a source is in docs/games/star-ariel.md ("Places" and "Stand-ins").
   Every place lists its people with something to do (engine/ambient.js), its walking walls, what the story changes (Q.reveal, Q.enter) and its part
   in a camera scene (Q.films). Story people: person(). Background people: crowd(). */
import * as THREE from "three";
import { T, cv, std, solid, mesh, box, cyl, plane, grp, batchStatic } from "./gfx.js";
import { suitcase, crate, sack, bench, lampPost, signBoard, bucket } from "./period-props.js";
import * as P from "./props.js";
import * as W from "./world.js";
import { TASKS } from "./steps.js";
import { SIGNALS, CHAPTERS, chapterOf } from "./content.js";
import { tudor, spinProps, TUDOR } from "./tudor.js";
import { airRide } from "../../../engine/aircraft.js";
import { createSea } from "../../../engine/sea.js";
import { groundTex } from "../../../engine/ground.js";
import { LAND } from "./chart-land.js";
import { tree, bush, palm, casuarina, poinciana } from "../../../engine/flora.js";
import { hibiscus, croton, bougainvillea } from "../../../engine/plants.js";
import { jalousie } from "../../../engine/house-detail.js";
import { buildingMat } from "../../../engine/building-tex.js";
import { car } from "../../../engine/cars.js";
import { motes, smooth } from "./table.js";

const base = (id, bounds, start) => ({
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
function add(Q, o, x = 0, z = 0, y = 0, ry = 0) {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  Q.group.add(o);
  return o;
}
function air(Q, opts, gain = 0.5) {
  const m = motes(Q.group, opts);
  if (gain > 0) Q.tickers.push((t) => m.set(t, gain));
  return m;
}
function wall(Q, x, z, w, d) {
  Q.walls.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
}
function solid1(Q, o, x, z, w, d, ry = 0, y = 0) {
  add(Q, o, x, z, y, ry);
  const q = Math.abs(Math.round(ry / (Math.PI / 2))) % 2 === 1;
  wall(Q, x, z, q ? d : w, q ? w : d);
  return o;
}
/* a story person. life: what they do when not talking (an ambient behaviour). opts: held, hat */
function person(Q, id, cast, x, z, ry = 0, life = null, opts = {}) {
  Q.specs.push({ id, cast, x, z, ry, life, ...opts });
}
/* a background person: look is a body; life an ambient behaviour */
function crowd(Q, look, x, z, ry, life, opts = {}) {
  Q.ambient.push({ id: Q.id + "-" + Q.ambient.length, look, x, z, ry, behaviour: life, ...opts });
}
function ground(Q, mat, size = 500, x = 0, z = 0, y = -0.025) {
  const p = plane(size, size, mat, x, y, z, Q.group);
  p.rotation.x = -Math.PI / 2;
  p.name = "terrain";
  return p;
}
/* a strip of ground laid just over the terrain: a road, a slab, a yard */
function strip(Q, w, d, mat, x, z, y = 0.012) {
  const p = plane(w, d, mat, x, y, z, Q.group);
  p.rotation.x = -Math.PI / 2;
  p.name = "terrain";
  return p;
}
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const dyn = (o) => {
  o.traverse((n) => (n.userData.noBatch = true));
  return o;
};
const far = (o) => {
  o.traverse((n) => (n.userData.far = true));
  return o;
};
const span = (k, a, b) => smooth(a, b, +k);
const lerp = (a, b, k) => a + (b - a) * k;
const MAT = {
  concrete: () => new THREE.MeshStandardMaterial({ map: T.concrete([6, 1.5], [196, 192, 180]), roughness: 0.95 }),
  white: solid(0xe9e5d8, 0.9),
  wood: solid(0x6a4a30, 0.8),
  woodDark: solid(0x3c2a1c, 0.85),
  iron: solid(0x2b2d31, 0.6, 0.3),
  paintGreen: solid(0x6f8f78, 0.9),
};
/* a canvas that can be redrawn: returns { tex, draw(fn) } */
function liveCanvas(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const L = {
    tex,
    redraw(fn = draw) {
      fn(x, w, h);
      tex.needsUpdate = true;
    },
  };
  L.redraw();
  return L;
}
/* ---------- the chart on the radio room's wall: Bermuda and Kingston ----------
   Real coastlines (Natural Earth 10 m, public domain; chart-land.js) on a flat chart cut to the sea between Bermuda and Kingston: 87 to 54.6 degrees west and
   14 to 36 north. A degree of longitude is drawn cos(25 degrees) as wide as a degree of latitude, so shapes and miles are right in the middle of the chart.
   It is today's coastline, not a 1949 survey; there are no depths. Over it: the track a straight line would make, the 30 degrees north line, the spot where
   the last message was sent (if the flight had kept to the straight line; the sources give only the latitude and the time).
   mode "route": that. mode "search": the same chart with the area the search covered (the New York Times, 19 January 1949, put it 125 to 500 miles
   south west of Bermuda). */
const BERMUDA = [-64.77, 32.3],
  KINGSTON = [-76.79, 17.97];
/* the radio log's open page: ruled lines, a heading, and message one copied in pencil capitals, word for word as printed (SIGNALS[0]), which is what
   the look says ("One message from the airliner so far, copied in pencil"). The page had scribbles before (review, 13 December 2026). */
function logTex() {
  return cv(768, 546, (x, W, H) => {
    x.fillStyle = "#eee4c8"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(70,90,140,.35)"; x.lineWidth = 1.5; for (let y = 96; y < H - 20; y += 34) { x.beginPath(); x.moveTo(24, y); x.lineTo(W - 24, y); x.stroke(); }
    x.strokeStyle = "rgba(160,40,40,.45)"; x.beginPath(); x.moveTo(110, 60); x.lineTo(110, H - 20); x.stroke();
    x.fillStyle = "#2b2b30"; x.font = "bold 30px Georgia, serif"; x.textAlign = "center"; x.fillText("RADIO LOG   17 JANUARY 1949", W / 2, 46);
    x.textAlign = "left"; x.fillStyle = "rgba(60,60,66,.92)"; x.font = "26px 'Courier New', monospace";
    x.fillText("G-AGRE", 18, 126);
    const words = SIGNALS[0].split(" "), lines = []; let ln = "";
    for (const w of words) { if (x.measureText(ln + " " + w).width > W - 150) { lines.push(ln); ln = w; } else ln = ln ? ln + " " + w : w; }
    lines.push(ln);
    lines.forEach((t, k) => x.fillText(t, 122, 126 + k * 34));
  });
}
export function chartTexture(initial = "route") {
  let mode = initial;
  const L = liveCanvas(1024, 768, (x, W, H) => {
    const ppdLat = H / 22,
      ppdLon = ppdLat * Math.cos((25 * Math.PI) / 180),
      lon0 = -70.8;
    const px = (lon) => W / 2 + (lon - lon0) * ppdLon,
      py = (lat) => H - (lat - 14) * ppdLat;
    const ring = (r) => {
      x.beginPath();
      for (let i = 0; i < r.length; i += 2) (i ? x.lineTo : x.moveTo).call(x, px(r[i]), py(r[i + 1]));
      x.closePath();
    };
    /* sea, with a paler edge in the shallows round every coast */
    const sea = x.createLinearGradient(0, 0, 0, H);
    sea.addColorStop(0, "#bcd6dc");
    sea.addColorStop(1, "#aecfd6");
    x.fillStyle = sea;
    x.fillRect(0, 0, W, H);
    x.lineJoin = "round";
    for (const [w, a] of [[26, 0.16], [16, 0.2], [8, 0.3]]) {
      x.strokeStyle = `rgba(236,246,244,${a})`;
      x.lineWidth = w;
      for (const r of LAND) {
        ring(r);
        x.stroke();
      }
    }
    /* graticule every 5 degrees, labelled on the margins */
    x.lineWidth = 1;
    x.strokeStyle = "rgba(50,85,100,.38)";
    x.font = "17px Georgia, serif";
    x.fillStyle = "rgba(30,60,75,.9)";
    for (let lat = 15; lat <= 35; lat += 5) {
      x.beginPath();
      x.moveTo(0, py(lat));
      x.lineTo(W, py(lat));
      x.stroke();
    }
    for (let lon = -85; lon <= -55; lon += 5) {
      x.beginPath();
      x.moveTo(px(lon), 0);
      x.lineTo(px(lon), H);
      x.stroke();
    }
    /* land */
    x.fillStyle = "#d8c797";
    x.strokeStyle = "#5e4f30";
    x.lineWidth = 1.6;
    for (const r of LAND) {
      ring(r);
      x.fill();
      x.stroke();
    }
    /* the labels on the graticule sit on top of the land, on a small pale plate so they read on any ground */
    const plate = (t, X, Y, align = "left") => {
      x.textAlign = align;
      x.lineWidth = 4;
      x.strokeStyle = "rgba(236,244,242,.85)";
      x.strokeText(t, X, Y);
      x.fillText(t, X, Y);
      x.textAlign = "left";
    };
    x.fillStyle = "rgba(30,60,75,.95)";
    x.font = "17px Georgia, serif";
    for (let lat = 15; lat <= 35; lat += 5) plate(lat + "° N", 8, py(lat) - 5);
    for (let lon = -85; lon <= -55; lon += 5) plate(-lon + "° W", px(lon), H - 8, "center");
    if (mode === "search") {
      /* the search: a broad band south west of Bermuda, 125 to 500 miles out (one degree of latitude is about 69 miles) */
      x.save();
      x.beginPath();
      x.arc(px(BERMUDA[0]), py(BERMUDA[1]), (500 / 69) * ppdLat, Math.PI * 0.55, Math.PI * 0.95);
      x.arc(px(BERMUDA[0]), py(BERMUDA[1]), (125 / 69) * ppdLat, Math.PI * 0.95, Math.PI * 0.55, true);
      x.closePath();
      x.fillStyle = "rgba(200,60,40,.22)";
      x.fill();
      x.strokeStyle = "rgba(160,40,30,.9)";
      x.lineWidth = 2.5;
      x.setLineDash([8, 6]);
      x.stroke();
      x.restore();
      x.fillStyle = "#7a1c14";
      x.font = "italic 22px Georgia, serif";
      plate("search area (about)", px(-73.5), py(25.2));
    }
    /* the track, if flown straight, and the 30 degrees north line */
    x.strokeStyle = "#233a6a";
    x.lineWidth = 3;
    x.setLineDash([12, 8]);
    x.beginPath();
    x.moveTo(px(BERMUDA[0]), py(BERMUDA[1]));
    x.lineTo(px(KINGSTON[0]), py(KINGSTON[1]));
    x.stroke();
    x.setLineDash([]);
    x.strokeStyle = "#8a2a20";
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(px(-72), py(30));
    x.lineTo(px(-62), py(30));
    x.stroke();
    x.fillStyle = "#8a2a20";
    x.font = "bold 22px Georgia, serif";
    plate("30° N", px(-62) - 56, py(30) - 8);
    const last = [-66.7, 30];
    x.beginPath();
    x.arc(px(last[0]), py(last[1]), 9, 0, 7);
    x.fill();
    x.fillStyle = "#233a6a";
    x.font = "bold 25px Georgia, serif";
    for (const [name, [lo, la], dx, dy] of [["BERMUDA", BERMUDA, 12, -10], ["KINGSTON", KINGSTON, 14, 24]]) {
      x.beginPath();
      x.arc(px(lo), py(la), 7, 0, 7);
      x.fill();
      plate(name, px(lo) + dx, py(la) + dy);
    }
    /* Nassau, where the first search airliner started from */
    x.beginPath();
    x.arc(px(-77.35), py(25.04), 4.5, 0, 7);
    x.fill();
    x.font = "italic 20px Georgia, serif";
    plate("Nassau", px(-77.35) + 9, py(25.04) - 7);
    /* place names: land in dark brown italics, water in blue-grey spaced capitals */
    x.font = "italic 22px Georgia, serif";
    x.fillStyle = "#4a3a22";
    plate("CUBA", px(-80.4), py(22.15) + 4, "center");
    plate("JAMAICA", px(-77.6), py(18.95) + 4, "center");
    plate("HISPANIOLA", px(-71.7), py(18.95) + 4, "center");
    plate("PUERTO RICO", px(-66.5), py(18.05) + 22, "center");
    plate("BAHAMAS", px(-76.2), py(24.0) + 2, "center");
    plate("UNITED STATES", px(-83.6), py(32.5), "center");
    x.font = "italic 20px Georgia, serif";
    x.fillStyle = "rgba(40,80,100,.85)";
    plate("C A R I B B E A N   S E A", px(-79), py(15.2), "center");
    plate("A T L A N T I C   O C E A N", px(-61), py(23.4), "center");
    x.fillStyle = "#8a2a20";
    x.font = "italic 21px Georgia, serif";
    plate("last message", px(last[0]) + 12, py(last[1]) + 24);
    /* scale bar (500 miles) and north arrow */
    const mi500 = (500 / 69) * ppdLat,
      sx = W - 90 - mi500,
      sy = H - 46;
    x.strokeStyle = "#233a3a";
    x.fillStyle = "#233a3a";
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(sx, sy - 7);
    x.lineTo(sx, sy);
    x.lineTo(sx + mi500, sy);
    x.lineTo(sx + mi500, sy - 7);
    x.moveTo(sx + mi500 / 2, sy);
    x.lineTo(sx + mi500 / 2, sy - 5);
    x.stroke();
    x.font = "18px Georgia, serif";
    plate("0", sx, sy - 12, "center");
    plate("250", sx + mi500 / 2, sy - 12, "center");
    plate("500 miles", sx + mi500, sy - 12, "center");
    x.fillStyle = "#233a3a";
    x.beginPath();
    x.moveTo(60, 52);
    x.lineTo(70, 82);
    x.lineTo(60, 76);
    x.lineTo(50, 82);
    x.closePath();
    x.fill();
    x.font = "bold 16px Georgia, serif";
    plate("N", 60, 46, "center");
    /* a border, like a printed chart */
    x.strokeStyle = "#2a4048";
    x.lineWidth = 4;
    x.strokeRect(2, 2, W - 4, H - 4);
  });
  /* the story changes the chart: set the mode, then it redraws itself */
  L.setMode = (m) => {
    mode = m;
    L.redraw();
  };
  return L;
}
/* ---------- a plain 1940s wall clock whose hands the story sets ---------- */
function wallClock(r = 0.22) {
  const g = grp();
  const face = liveCanvas(256, 256, () => {});
  const L = {
    set(h, m) {
      face.redraw((x, W, H) => {
        x.fillStyle = "#f2eee0";
        x.beginPath();
        x.arc(W / 2, H / 2, W / 2 - 4, 0, 7);
        x.fill();
        x.strokeStyle = "#1c1a18";
        x.lineWidth = 8;
        x.stroke();
        x.lineWidth = 5;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          x.beginPath();
          x.moveTo(W / 2 + Math.sin(a) * 96, H / 2 - Math.cos(a) * 96);
          x.lineTo(W / 2 + Math.sin(a) * 112, H / 2 - Math.cos(a) * 112);
          x.stroke();
        }
        const hand = (a, len, w) => {
          x.lineWidth = w;
          x.lineCap = "round";
          x.beginPath();
          x.moveTo(W / 2, H / 2);
          x.lineTo(W / 2 + Math.sin(a) * len, H / 2 - Math.cos(a) * len);
          x.stroke();
        };
        hand((((h % 12) + m / 60) / 12) * Math.PI * 2, 66, 9);
        hand((m / 60) * Math.PI * 2, 98, 6);
      });
    },
  };
  L.set(9, 0);
  cyl(r + 0.02, r + 0.02, 0.04, solid(0x1c1a18, 0.6), 0, 0, 0, g, 24).rotation.x = Math.PI / 2;
  const f = plane(r * 2, r * 2, new THREE.MeshBasicMaterial({ map: face.tex }), 0, 0, 0.025, g);
  void f;
  g.userData.set = L.set;
  return dyn(g);
}

/* ---------- 1. The public side of the airport, 1949 ----------
   x runs east, z runs south. The airliner stands on the apron to the north (-z) with its nose to the east; a wire fence along z = 12.3 keeps the
   public on the near side. The terminal stands at the east end. A general picture: no plan or photograph of Kingston's airport as it stood in January
   1949 has been read yet (docs/games/star-ariel.md, "Stand-ins"). */
const FENCE_Z = 12.3,
  PLANE_AT = [2, -8];
function apron() {
  const Q = base("apron", [-24, FENCE_Z + 0.5, 52, 26], [14.0, 19.5, Math.PI]);
  Q.floor = "stone";
  Q.beds = { wind: 0.05, bird: 0.07, sea: 0.03, gull: 0.03, plane: 0.015 };
  Q.light = { top: 0x5f9fd0, hor: 0xeee3c4, fog: [0xd8e0d0, 80, 520], sun: [0xfff0c8, 2.5, -14, 52, 22], hemi: [0xfff6e0, 0x8a9478, 2.4] };
  Q.view = { pos: [20, 1.7, 18.5], look: [2, 2.6, -4] };
  /* the ground: a wide grass field, the tarmac apron, the gravel of the public side */
  ground(Q, new THREE.MeshStandardMaterial({ map: groundTex("grass", [70, 70], [118, 120, 80]), roughness: 0.97 }), 700, 0, 0);
  strip(Q, 150, 62, new THREE.MeshStandardMaterial({ map: groundTex("asphalt", [30, 12]), roughness: 0.96 }), 8, -19.6, 0.008);
  strip(Q, 90, 14.2, new THREE.MeshStandardMaterial({ map: groundTex("gravel", [40, 6], [168, 150, 120]), roughness: 1 }), 14, FENCE_Z + 7.2, 0.01);
  /* the harbour to the north, beyond the field */
  const sea = createSea(Q.group, { kind: "caribbean", y: -0.5, at: [0, -120], size: 260, swell: 0.4 });
  Q.tickers.push((t) => sea.tick?.(t));
  /* the Tudor, parked: a general picture of a Tudor IV, nose to the east, her gear down */
  const jet = tudor({ name: "", reg: "" });
  add(Q, jet, PLANE_AT[0], PLANE_AT[1], 0, 0);
  jet.userData.props?.forEach((p) => {   /* the propeller turns in the engine look, so the merge must leave the propellers alone */
    dyn(p);
    p.userData.fixed = true;   /* it is fixed to its engine's shaft, not resting on the ground */
  });
  Q.props.tudor = jet;
  Q.walls.push([PLANE_AT[0] - 13.4, PLANE_AT[1] - 2.0, PLANE_AT[0] + 13.4, PLANE_AT[1] + 2.0]);   /* the body, 26 m long */
  Q.walls.push([PLANE_AT[0] - 4.6, PLANE_AT[1] - 18.6, PLANE_AT[0] + 6.4, PLANE_AT[1] + 18.6]);   /* the wings and engines: 36.6 m across, the near tip at z = 10.3 */
  /* chocks in front of the main wheels */
  for (const z of [-5.2, 5.2]) for (const dz of [-0.62, 0.62]) {
    const c = box(0.5, 0.22, 0.22, solid(0xb8963c, 0.8), PLANE_AT[0] + 2.7, 0.11, PLANE_AT[1] + z + dz * 0.9, Q.group);
    c.rotation.y = 0.1;
  }
  /* the wire fence with its posts, and a gate by the terminal */
  const wire = new THREE.MeshStandardMaterial({ color: 0x8a8d90, roughness: 0.6, metalness: 0.6 });
  for (let x = -24; x <= 33; x += 3) {
    cyl(0.05, 0.05, 2.0, MAT.woodDark, x, 1.0, FENCE_Z, Q.group, 6);
  }
  for (const y of [0.3, 0.8, 1.3, 1.8]) box(57, 0.012, 0.012, wire, 4.5, y, FENCE_Z, Q.group);
  for (let x = -24; x <= 33; x += 0.5) box(0.008, 1.55, 0.008, wire, x, 1.05, FENCE_Z, Q.group);
  Q.walls.push([-24.5, FENCE_Z - 0.1, 34.5, FENCE_Z + 0.1]);
  /* the terminal at the east end: a long low building with a veranda and a glazed control room on its roof */
  const T0 = { x0: 35, x1: 52, z0: -8, z1: FENCE_Z };
  const body = box(T0.x1 - T0.x0, 4.2, T0.z1 - T0.z0, new THREE.MeshStandardMaterial({ map: T.concrete([6, 1.5], [214, 208, 192]), roughness: 0.95 }), (T0.x0 + T0.x1) / 2, 2.1, (T0.z0 + T0.z1) / 2, Q.group);
  void body;
  box(T0.x1 - T0.x0 + 0.5, 0.25, T0.z1 - T0.z0 + 0.5, solid(0xb8b2a2, 0.9), (T0.x0 + T0.x1) / 2, 4.3, (T0.z0 + T0.z1) / 2, Q.group);
  const tower = grp(Q.group, 43.5, 4.4, 2);
  box(3.2, 1.9, 3.2, solid(0xe6e0d0, 0.9), 0, 0.95, 0, tower);
  for (const [dx, dz, w, d] of [[0, 1.62, 3.0, 0.04], [0, -1.62, 3.0, 0.04], [1.62, 0, 0.04, 3.0], [-1.62, 0, 0.04, 3.0]]) box(w, 0.9, d, std(null, 0.1) && new THREE.MeshStandardMaterial({ color: 0x9ec4d0, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.55 }), dx, 1.05, dz, tower);
  box(3.6, 0.14, 3.6, solid(0x7a7468, 0.9), 0, 2.0, 0, tower);
  /* the veranda along the front: a roof on slim posts, with the name board over the door */
  box(T0.x1 - T0.x0, 0.14, 2.2, solid(0xe6e0d0, 0.9), (T0.x0 + T0.x1) / 2, 3.2, FENCE_Z + 1.1, Q.group);
  for (let x = T0.x0 + 0.6; x < T0.x1; x += 3.4) cyl(0.09, 0.09, 3.2, solid(0xe6e0d0, 0.9), x, 1.6, FENCE_Z + 2.1, Q.group, 8);
  const sign = P.label("AIRPORT", 5, 0.8, "#1d2b40", "#f2ead4");
  sign.position.set(43.5, 3.7, FENCE_Z + 2.2);
  Q.group.add(sign);
  for (let i = 0; i < 4; i++) box(1.5, 1.7, 0.1, new THREE.MeshStandardMaterial({ color: 0x9ec4d0, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.55 }), [37.2, 40.6, 47.4, 50.2][i], 1.8, FENCE_Z + 0.06, Q.group);
  add(Q, W.makeDoor({ w: 1.6, h: 2.3, kind: "four", leaves: 2, color: 0x4a3a2a, frame: 0xf2ece0, handle: "knob" }), 44.4, FENCE_Z + 0.02, 0, 0);
  Q.walls.push([T0.x0 - 0.2, T0.z0, T0.x1 + 0.2, FENCE_Z + 0.2]);
  /* a windsock on a mast beyond the terminal, a flagless pole, the car park with a car of the day */
  const mast = grp(Q.group, 30, 0, 5);
  cyl(0.06, 0.08, 6, solid(0xbfbfb8, 0.6), 0, 3, 0, mast, 8);
  const sock = grp(mast, 0, 5.8, 0);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.38, 1.9, 12, 5, true), new THREE.MeshStandardMaterial({ color: 0xe86a1c, roughness: 0.9, side: THREE.DoubleSide }));
  cone.rotation.z = Math.PI / 2;
  cone.position.x = 0.95;
  sock.add(cone);
  dyn(sock);   /* the windsock sways every frame */
  Q.tickers.push((t) => {
    sock.rotation.y = Math.sin(t * 0.3) * 0.25 + 0.5;
    sock.rotation.z = -0.15 + Math.sin(t * 1.7) * 0.07;
  });
  mast.userData.still = "a windsock is not a flag";
  Q.walls.push([29.6, 4.6, 30.4, 5.4]);
  /* the arrivals board on a stand by the gate: the chalk changes as the day goes on (Q.enter) */
  const boardTex = liveCanvas(512, 384, () => {});
  const boardDraw = (rows, note) =>
    boardTex.redraw((x, W, H) => {
      x.fillStyle = "#23352c";
      x.fillRect(0, 0, W, H);
      x.strokeStyle = "#a9855a";
      x.lineWidth = 16;
      x.strokeRect(8, 8, W - 16, H - 16);
      x.fillStyle = "#efeee4";
      x.font = "bold 38px Georgia, serif";
      x.textAlign = "center";
      x.fillText("ARRIVALS", W / 2, 70);
      x.font = "30px Georgia, serif";
      x.textAlign = "left";
      rows.forEach((r, i) => x.fillText(r, 44, 140 + i * 50));
      if (note) {
        x.fillStyle = "#f0d070";
        x.font = "italic 30px Georgia, serif";
        x.textAlign = "center";
        x.fillText(note, W / 2, H - 40);
      }
    });
  const board = grp();
  box(1.7, 1.3, 0.06, solid(0x6a4a30, 0.8), 0, 1.5, 0, board);
  plane(1.58, 1.18, new THREE.MeshBasicMaterial({ map: boardTex.tex }), 0, 1.5, 0.036, board);
  cyl(0.04, 0.04, 0.9, solid(0x3c2a1c, 0.8), -0.7, 0.45, 0, board, 6);
  cyl(0.04, 0.04, 0.9, solid(0x3c2a1c, 0.8), 0.7, 0.45, 0, board, 6);
  solid1(Q, dyn(board), 24.5, FENCE_Z + 1.4, 1.9, 0.3, 0);
  Q.setBoard = boardDraw;
  /* benches for the people who wait, a flower seller's stall, a car and a few trees */
  for (const [x, z, ry] of [[8, FENCE_Z + 1.6, Math.PI], [14, FENCE_Z + 1.6, Math.PI], [-6, FENCE_Z + 1.6, Math.PI]]) solid1(Q, bench(1.8), x, z, 1.9, 0.5, ry);
  const stall = grp();
  box(1.6, 0.9, 0.7, solid(0x7a5a38, 0.85), 0, 0.45, 0, stall);
  for (const [dx, c] of [[-0.62, 0xd04a3a], [0.62, 0xc2417a]]) {   /* two vases at the ends: the bunch Daphne fetches lies between them */
    const v = cyl(0.14, 0.1, 0.34, solid(0xb08a58, 0.9), dx, 1.07, 0, stall, 10);
    v.userData.rests = true;
    const fl = cyl(0.13, 0.0, 0.22, solid(c, 0.8), dx, 1.35, 0, stall, 10);
    fl.userData.rests = true;
  }
  solid1(Q, stall, -14, FENCE_Z + 4.4, 1.7, 0.8, Math.PI);
  const c1 = car("morrisOxford", { color: 0x3f5a46 });
  if (c1) solid1(Q, c1, 28, FENCE_Z + 9.4, 4.4, 1.9, Math.PI / 2);
  for (const [x, z, h, s] of [[-18, 22, 9, 3], [-3, 24, 8, 8], [38, 22, 9, 4], [46, 20, 10, 9]]) {
    add(Q, far(palm(h, s)), x, z, 0, s);
    wall(Q, x, z, 0.8, 0.8);
  }
  for (const [x, z, s] of [[2, 25, 1], [20, 25.4, 2], [-10, 25, 3]]) add(Q, far(bush(s, 1.8)), x, z, 0, s);
  /* a signpost: the way to the terminal and the harbour; a lamp post */
  solid1(Q, lampPost(3.8, false), 32, FENCE_Z + 5.4, 0.4, 0.4);
  /* the engine: a look at one Merlin of the parked Tudor (Q.reveal.engine turns the propeller a little) */
  Q.reveal.engine = (k) => {
    const pp = jet.userData.props?.[1];
    if (pp) pp.rotation.x = +k * 3.0;
  };
  Q.reveal.board = (k) => {
    if (k > 0.05 && Q.boardNow) Q.boardNow(+k);
  };
  /* the empty-sky look: "A gull. A far-off plane. Not her." The gull flaps across and a far airliner crawls along the hills (it is not Star Ariel) */
  {
    const gull = grp(Q.group, 0, 0, 0), wing = solid(0xf2f2ee, 0.9);
    const wl = box(0.5, 0.02, 0.14, wing, -0.25, 0, 0, gull), wr = box(0.5, 0.02, 0.14, wing, 0.25, 0, 0, gull);
    for (const n of [gull, wl, wr]) n.userData.noBatch = true;
    gull.visible = false;
    const far = farFlyer(Q.group, 30);
    for (const n of [gull, far]) n.position.set(300, 0, -300);   /* parked well clear of the apron until the look */
    Q.reveal.sky = (k) => {
      const on = k > 0.02 && k < 0.98;
      gull.visible = far.visible = on;
      Q.skyward = on;   /* the watchers at the fence look up while it plays (engine/ambient.js W.watchUp) */
      if (!on) {
        for (const n of [gull, far]) n.position.set(300, 0, -300);
        return;
      }
      gull.position.set(18 + k * 6, 6.8 + Math.sin(k * 9) * 0.5, -1 - k * 10);
      gull.rotation.y = -0.6;
      wl.rotation.z = Math.sin(k * 130) * 0.5;
      wr.rotation.z = -Math.sin(k * 130) * 0.5;
      far.position.set(110 - k * 60, 52, -190);
      far.rotation.y = Math.PI * 0.05;
    };
  }
  /* people: Mum by the fence watching the plane, Dad beside her, Mr Sinclair at the terminal door, a porter, a woman and a boy */
  person(Q, "mum", "mum", 5.2, FENCE_Z + 1.0, Math.PI, { kind: "watch", at: [4, -8], idles: ["Idle"], react: ["HeadTurn", "Nod"], every: [6, 11] });
  person(Q, "dad", "dad", 11.0, FENCE_Z + 1.0, Math.PI, { kind: "watch", at: [3, -8], idles: ["IdleM"], react: ["HeadTurn", "Point"], every: [6, 11] });
  person(Q, "sinclair", "sinclair", 44.4, FENCE_Z + 1.5, face(44.4, FENCE_Z + 1.5, 24, FENCE_Z + 8), { kind: "watch", at: [30, FENCE_Z + 8], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 12] });
  crowd(Q, "man_work", 38.4, FENCE_Z + 3.6, face(38.4, FENCE_Z + 3.6, 40.6, FENCE_Z + 4.6), { kind: "work", clips: ["IdleM", "WipeSweat", "LookAround"], work: [5, 9], face: [40.6, FENCE_Z + 4.6] });
  crowd(Q, "girl_small", 6.4, FENCE_Z + 1.0, Math.PI, { kind: "watch", at: [4, -8], react: ["HeadTurn", "Point"], every: [5, 9] });
  crowd(Q, "man_elder", 16.6, FENCE_Z + 1.1, Math.PI, { kind: "watch", at: [6, -8], react: ["HeadTurn"], every: [7, 12] });
  Q.keepOff = [{ at: [24.5, FENCE_Z + 3], r: 0.8 }, { at: [20, FENCE_Z + 5], r: 0.6 }];
  /* the light and the board follow the day: morning in chapter 1, afternoon in chapter 3 */
  Q.enter = (stage) => {
    const ch = chapterOf(stage);
    if (ch === 0) {
      Q.light = { ...Q.light, sun: [0xfff0c8, 2.5, -14, 52, 22], hor: 0xeee3c4 };
      boardDraw(["STAR ARIEL", "from Bermuda", "due 2.10 pm"], "");
      Q.boardNow = null;
    } else {
      Q.light = { ...Q.light, sun: [0xffe4b0, 2.3, 30, 34, 26], hor: 0xf0dcb0 };
      boardDraw(["STAR ARIEL", "from Bermuda", "due 2.10 pm"], "OVERDUE");
    }
    /* by afternoon Mum waits at the end of the bench with the flowers, not in front of it: from where you stand to talk, her body hid the bunch she
       points out ("Look. The flowers are drooping already.", review 13 December 2026) */
    const mum = Q.people?.find((n) => n.id === "mum");
    if (mum) {
      const [x, z] = ch === 0 ? [5.2, FENCE_Z + 1.0] : [9.6, FENCE_Z + 1.0];
      mum.home.x = mum.x = x;
      mum.home.z = mum.z = z;
      mum.m.position.x = x;
      mum.m.position.z = z;
    }
    Q.relight?.();
  };
  Q.films.morning = () => {};
  return Q;
}

/* ---------- 2. The airline's radio room in Kingston ----------
   A small office behind the apron: a desk with a receiver and a Morse key, a chart of the route, a clock, a telephone and a board of flights. A
   general picture of a radio room of the 1940s (docs/games/star-ariel.md, "Stand-ins"). */
function office() {
  const X = 3.6, Z = 2.8, H = 3.0;
  const Q = base("office", [-X + 0.35, -Z + 0.35, X - 0.35, Z - 0.35], [1.6, 1.7, Math.PI]);
  Q.floor = "wood";
  Q.indoor = true;
  Q.beds = { room: 0.07 };
  Q.light = { top: 0x9ab0b8, hor: 0xf0e0c0, fog: [0xe0d4b8, 40, 200], sun: [0xfff0d0, 1.5, -20, 22, 10], hemi: [0xfff3dc, 0x8a8068, 2.3], fill: 1.5 };
  Q.view = { pos: [1.6, 1.7, 2.0], look: [-1.5, 1.4, -2.6] };
  const wallM = buildingMat("plaster", { tint: 0xd5e0d2, repeat: [3, 1.3] });
  wallM.normalScale?.set(0.3, 0.3);
  Q.group.add(W.room({ x0: -X, z0: -Z, x1: X, z1: Z, h: H, floor: buildingMat("wood", { tint: 0x7a5a3c, repeat: [5, 4] }), ceiling: solid(0xefe9da, 1), beams: false }));
  /* walls, with a window on the east wall and the door in the south wall */
  W.wallRun(Q.group, [-X, -Z, X, -Z], H, wallM, [], 0.4);
  W.wallRun(Q.group, [X, Z, -X, Z], H, wallM, [{ at: 5.2, w: 1.1, h: 2.2 }], 0.4);
  W.wallRun(Q.group, [-X, Z, -X, -Z], H, wallM, [], 0.4);
  W.wallRun(Q.group, [X, -Z, X, Z], H, wallM, [{ at: 2.8, w: 2.0, sill: 0.95, h: 1.4 }], 0.4);
  Q.walls.push([-X - 0.2, -Z - 0.2, X + 0.2, -Z + 0.2], [-X - 0.2, Z - 0.2, X + 0.2, Z + 0.2], [-X - 0.2, -Z - 0.2, -X + 0.2, Z + 0.2], [X - 0.2, -Z - 0.2, X + 0.2, Z + 0.2]);
  for (const [x, z, w, ry] of [[0, -Z + 0.21, 2 * X - 0.4, 0], [0, Z - 0.21, 2 * X - 0.4, Math.PI], [-X + 0.21, 0, 2 * Z - 0.4, Math.PI / 2], [X - 0.21, 0, 2 * Z - 0.4, -Math.PI / 2]]) {
    const s = box(w, 0.14, 0.03, solid(0x5a3e28, 0.8), 0, 0.07, 0, grp());
    add(Q, s.parent, x, z, 0, ry);
  }
  const jl = jalousie(1.9, 1.35, { color: 0xe8e2d0, open: 0.6, frame: 0xf2ece0 });
  jl.position.set(X - 0.21, 1.65, 0.0);
  jl.rotation.y = -Math.PI / 2;
  Q.group.add(jl);
  const sky = plane(1.8, 1.3, new THREE.MeshBasicMaterial({ color: 0xcfe6f4 }), X - 0.19, 1.65, 0.0, Q.group);
  sky.rotation.y = -Math.PI / 2;
  add(Q, W.makeDoor({ w: 1.1, h: 2.2, kind: "four", leaves: 1, color: 0x6a4a30, frame: 0xf2ece0, handle: "knob" }), 1.7 + 0.0, Z - 0.21, 0, Math.PI);
  /* the operator's desk against the north wall, with a receiver, a key, headphones, a log and a lamp */
  const desk = grp();
  box(2.6, 0.06, 0.95, solid(0x5a3e28, 0.7), 0, 0.76, 0, desk);
  for (const x of [-1.2, 1.2]) for (const z of [-0.4, 0.4]) box(0.07, 0.76, 0.07, solid(0x3c2a1c, 0.8), x, 0.38, z, desk);
  box(2.4, 0.5, 0.04, solid(0x4a3320, 0.8), 0, 0.5, -0.46, desk);
  /* the receiver: a grey steel case with a big dial, two knobs and a speaker grille */
  const rx = grp(desk, -0.7, 0.79, -0.2);
  box(0.7, 0.34, 0.4, solid(0x58625e, 0.55, 0.3), 0, 0.17, 0, rx);
  const dial = liveCanvas(256, 128, (x, W2, H2) => {
    x.fillStyle = "#16201c";
    x.fillRect(0, 0, W2, H2);
    x.strokeStyle = "#d8d0a0";
    x.lineWidth = 3;
    x.beginPath();
    x.arc(W2 / 2, H2 + 20, 94, Math.PI * 1.1, Math.PI * 1.9);
    x.stroke();
    x.fillStyle = "#d8d0a0";
    x.font = "bold 14px Georgia, serif";
    x.textAlign = "center";
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 1.15 + (i / 8) * Math.PI * 0.7;
      x.fillText(String(2 + i), W2 / 2 + Math.cos(a) * 80, H2 + 24 + Math.sin(a) * 80);
    }
  });
  plane(0.38, 0.19, new THREE.MeshBasicMaterial({ map: dial.tex }), -0.06, 0.2, 0.205, rx);
  for (const dx of [0.26, -0.3]) cyl(0.04, 0.04, 0.04, solid(0x1b1b1b, 0.5), dx, 0.06, 0.205, rx, 10).rotation.x = Math.PI / 2;
  /* the needle: it pivots at the dial's centre and trembles with the static in the receiver look */
  const needle = grp(rx, -0.06, 0.075, 0.209);
  box(0.005, 0.19, 0.003, solid(0xd85a3a, 0.5), 0, 0.095, 0, needle).userData.noBatch = true;
  needle.rotation.z = 0.14;
  needle.userData.noBatch = true;
  Q.reveal.receiver = (k) => {
    needle.rotation.z = k > 0.02 && k < 0.98 ? 0.14 + 0.09 * Math.sin(k * 90) * Math.sin(k * 37 + 1) : 0.14;
  };
  rx.traverse((n) => (n.userData.rests = true));
  /* the key: a brass lever on a bakelite base */
  const key = grp(desk, 0.25, 0.79, 0.12);
  box(0.16, 0.025, 0.1, solid(0x1b1b1b, 0.5), 0, 0.0125, 0, key);
  const lever = box(0.14, 0.012, 0.018, solid(0xb8963c, 0.3, 0.8), 0.0, 0.05, 0, key);
  lever.userData.noBatch = true;   /* it moves in the key look, so the place's merge must leave it alone */
  cyl(0.02, 0.02, 0.03, solid(0x1b1b1b, 0.5), 0.07, 0.045, 0, key, 8);
  key.traverse((n) => (n.userData.rests = true));
  Q.reveal.key = (k) => {
    lever.rotation.z = -0.22 * Math.max(0, Math.sin(+k * 60)) * (k > 0.05 && k < 0.95 ? 1 : 0);   /* taps: down quickly, up again */
  };
  /* headphones on the desk, the log book open, a lamp */
  const hp = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 16, Math.PI), solid(0x1b1b1b, 0.5));
  hp.position.set(0.7, 0.89, -0.3);
  hp.rotation.x = Math.PI / 2;
  hp.userData.rests = true;
  desk.add(hp);
  for (const dx of [-0.1, 0.1]) cyl(0.04, 0.04, 0.03, solid(0x1b1b1b, 0.5), 0.7 + dx, 0.81, -0.3, desk, 10).userData.rests = true;
  const log = grp(desk, -0.05, 0.79, 0.28);
  box(0.42, 0.02, 0.3, solid(0x2c3a50, 0.8), 0, 0.01, 0, log);
  const logPage = plane(0.38, 0.27, new THREE.MeshStandardMaterial({ map: logTex(), roughness: 0.9 }), 0, 0.022, 0, log);
  logPage.rotation.x = -Math.PI / 2;
  log.traverse((n) => (n.userData.rests = true));
  const lamp = grp(desk, 1.05, 0.79, -0.25);
  cyl(0.08, 0.1, 0.03, solid(0x2a4a3a, 0.6), 0, 0.015, 0, lamp, 12);
  cyl(0.01, 0.01, 0.4, solid(0xb8963c, 0.3, 0.8), 0, 0.22, 0, lamp, 6);
  cyl(0.06, 0.12, 0.12, solid(0x2a6a4a, 0.5), 0, 0.44, 0.05, lamp, 12);
  lamp.traverse((n) => (n.userData.rests = true));
  solid1(Q, desk, -0.4, -Z + 0.72, 2.6, 0.95);
  const chair = W.chair(solid(0x5a3e28, 0.85));
  solid1(Q, chair, 1.0, -Z + 1.75, 0.55, 0.55, Math.PI * 0.8);
  /* the telephone and the typewriter on a side table */
  const side = P.table(1.0, 0.6, 0.76, solid(0x5a3e28, 0.7));
  const phone = grp(side, 0.0, 0.79, 0.0);
  box(0.2, 0.08, 0.16, solid(0x161616, 0.4), 0, 0.04, 0, phone);
  cyl(0.05, 0.05, 0.05, solid(0x161616, 0.4), 0, 0.1, 0, phone, 12);
  phone.traverse((n) => (n.userData.rests = true));
  /* the printed report lies on the side table (look "report"): a general picture of a thin government paper */
  const rep = P.sheet("REPORT", 0.3, 0.22);
  rep.position.set(0.3, 0.79, 0.0);
  rep.traverse((n) => (n.userData.rests = true));
  side.add(rep);
  solid1(Q, side, 2.4, -Z + 0.5, 1.0, 0.6);
  /* the chart on the west wall: it shows the route, then the search, then the route again (Q.enter) */
  const chart = chartTexture("route");
  const cg = grp();
  box(1.7, 1.28, 0.04, solid(0x3c2a1c, 0.8), 0, 0, 0, cg);
  plane(1.6, 1.2, new THREE.MeshBasicMaterial({ map: chart.tex }), 0, 0, 0.025, cg);
  cg.position.set(-X + 0.22, 1.6, 0.1);
  cg.rotation.y = Math.PI / 2;
  cg.userData.fixed = true;
  dyn(cg);
  Q.group.add(cg);
  Q.setChart = (mode) => {
    chart.setMode(mode);
  };
  Q.chartMode = "route";
  /* the wall clock and the flight board */
  const clock = wallClock(0.24);
  clock.position.set(-1.7, 2.35, -Z + 0.23);
  clock.userData.fixed = true;
  Q.group.add(clock);
  Q.setClock = (h, m) => clock.userData.set(h, m);
  Q.setClock(9, 50);
  const fb = liveCanvas(512, 320, (x, W2, H2) => {
    x.fillStyle = "#1f3a2a";
    x.fillRect(0, 0, W2, H2);
    x.strokeStyle = "#a9855a";
    x.lineWidth = 14;
    x.strokeRect(7, 7, W2 - 14, H2 - 14);
    x.fillStyle = "#efeee4";
    x.font = "bold 30px Georgia, serif";
    x.fillText("BSAA  KINGSTON", 36, 62);
    x.font = "26px Georgia, serif";
    ["Mon 17 Jan", "TUDOR IV  BERMUDA - KINGSTON", "due 2.10 pm"].forEach((r, i) => x.fillText(r, 36, 120 + i * 52));
  });
  const fbo = grp();
  box(1.4, 0.9, 0.04, solid(0x6a4a30, 0.8), 0, 0, 0, fbo);
  plane(1.3, 0.8, new THREE.MeshBasicMaterial({ map: fb.tex }), 0, 0, 0.025, fbo);
  fbo.position.set(0.9, 2.0, -Z + 0.23);
  fbo.userData.fixed = true;
  Q.group.add(fbo);
  /* pigeon holes and a filing cabinet on the west wall; a rack of message forms; a stool; a ceiling fan */
  const cab = grp();
  box(0.8, 1.3, 0.5, solid(0x6c746e, 0.5, 0.4), 0, 0.65, 0, cab);
  for (const y of [0.25, 0.65, 1.05]) box(0.7, 0.34, 0.02, solid(0x59615c, 0.5, 0.4), 0, y, 0.26, cab);
  solid1(Q, cab, -X + 0.45, 1.5, 0.8, 0.5, Math.PI / 2);
  const fan = grp(Q.group, 0, H - 0.05, 0);
  cyl(0.015, 0.015, 0.4, solid(0x2a2a2a, 0.5), 0, -0.2, 0, fan, 6);
  const hub = grp(fan, 0, -0.42, 0);
  cyl(0.1, 0.1, 0.1, solid(0xe8e2d0, 0.5), 0, 0, 0, hub, 12);
  for (let i = 0; i < 4; i++) {
    const b = box(0.7, 0.012, 0.14, solid(0x6a4a30, 0.7), 0.42, 0, 0, grp(hub));
    b.parent.rotation.y = (i * Math.PI) / 2;
  }
  fan.traverse((n) => (n.userData.noBatch = true));
  Q.tickers.push((t, dt) => {
    hub.rotation.y += (dt || 0.016) * 3.2;
  });
  for (const x of [-1.6, 1.6]) box(1.2, 0.05, 0.12, new THREE.MeshBasicMaterial({ color: 0xfff8ec }), x, H - 0.05, 0.4, Q.group);
  const beams = air(Q, { n: 70, min: [X - 2.4, 0.8, -0.8], max: [X - 0.4, 2.4, 0.8], rise: 0.3, size: 0.03, color: 0xfff4dc, speed: 0.03, seed: 18 }, 0.4);
  void beams;
  /* people: the radio officer at the desk, Mr Sinclair the manager, Dad (when he comes in) */
  person(Q, "lawson", "lawson", -2.05, -Z + 1.45, face(-2.05, -Z + 1.45, -1.1, -2.4), { kind: "watch", at: [-0.7, -Z], idles: ["IdleM"], react: ["HeadTurn", "Nod"], every: [5, 9] });
  person(Q, "sinclair", "sinclair", 1.8, 0.4, face(1.8, 0.4, -0.7, -1.5), { kind: "watch", at: [-0.7, -1.5], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10] });
  person(Q, "dad", "dad", 0.4, 0.9, face(0.4, 0.9, -0.7, -1.5), { kind: "watch", at: [-0.7, -1.5], idles: ["IdleM"], react: ["HeadTurn"], every: [6, 10] });
  person(Q, "mum", "mum", -1.3, 1.1, face(-1.3, 1.1, -0.7, -1.5), { kind: "watch", at: [-0.7, -1.5], idles: ["Idle"], react: ["HeadTurn", "Nod"], every: [6, 10] });
  Q.keepOff = [{ at: [-X + 0.9, 0.1], r: 0.6 }, { at: [-0.4, -Z + 1.2], r: 0.7 }];
  /* the hour and the chart follow the story */
  Q.enter = (stage) => {
    const ch = chapterOf(stage);
    const mode = ch === 3 ? "search" : "route";
    if (Q.chartMode !== mode) {
      Q.chartMode = mode;
      chart.setMode(mode);
    }
    const clk = ch === 1 ? [9, 55] : ch === 3 ? [16, 30] : ch === 4 ? [10, 0] : [9, 50];
    Q.setClock(...clk);
    Q.light = {
      ...Q.light,
      sun: ch === 3 ? [0xffc890, 1.4, 30, 14, 8] : [0xfff0d0, 1.5, -20, 22, 10],
      hor: ch === 3 ? 0xf0c890 : 0xf0e0c0,
    };
    Q.relight?.();
  };
  return Q;
}

/* a far-off four-engined aircraft as a plain silhouette (a stand-in: not modelled on a real type; docs/games/star-ariel.md, "Stand-ins") */
function farFlyer(parent, span) {
  const g = grp(parent, 0, 0, 0);
  const m = solid(0x6f7a80, 0.8);
  box(span * 0.62, span * 0.07, span * 0.07, m, 0, 0, 0, g);
  box(span * 0.12, span * 0.012, span, m, span * 0.04, 0, 0, g);
  box(span * 0.07, span * 0.16, span * 0.012, m, -span * 0.27, span * 0.08, 0, g);
  box(span * 0.07, span * 0.012, span * 0.3, m, -span * 0.27, span * 0.02, 0, g);
  g.traverse((n) => (n.userData.noBatch = true));
  g.visible = false;
  return g;
}
/* ---------- 3 and 4. Over the sea: the flight and the search (camera scenes) ----------
   Nothing here can be walked. A Tudor flies over a sea far below (the flight) or low over the water (the search). */
function skyPlace(id, low) {
  const Q = base(id, [-3, -3, 3, 3], [0, 0, 0]);
  Q.floor = "sand";
  Q.noRidge = true;
  if (!low) Q.far = 16000;   /* the camera must see the sea 1500 m below the flight (main.js light() sets camera.far from Q.far) */
  Q.beds = low ? { wind: 0.05, sea: 0.05 } : { wind: 0.05 };   /* the swell is heard only from the low search aircraft */
  Q.light = low
    ? { top: 0x5a98cf, hor: 0xe6e2cd, fog: [0xd2dcd8, 200, 2600], sun: [0xfff0c8, 2.6, -40, 80, 30], hemi: [0xfff6e0, 0x7a9088, 2.4] }
    : { top: 0x3f79bd, hor: 0xe4ecf0, fog: [0xdce8ee, 600, 5200], sun: [0xfff4d8, 2.7, -40, 80, 30], hemi: [0xfff6e8, 0x8aa0b0, 2.6] };
  Q.view = { pos: [0, 1.7, 8], look: [0, 1.7, 0] };
  const sea = createSea(Q.group, { kind: "caribbean", y: low ? 0 : -1500, at: [0, 0], size: low ? 900 : 4000, swell: low ? 1 : 0.2, far: 12000 });
  Q.tickers.push((t) => sea.tick?.(t));
  const plane = tudor({ gear: false, name: low ? "" : "STAR ARIEL", reg: low ? "" : "G-AGRE" });
  plane.name = "tudor";
  plane.userData.noBatch = true;   /* she moves in the films, so the place's merge must leave her alone */
  plane.visible = false;
  Q.group.add(plane);
  Q.props.tudor = plane;
  /* the search, from the second caption ("ships and aircraft joined, many from the United States"): grey ships low on the water and more aircraft far off.
     Stand-ins: plain steel hulls and four-engined silhouettes, not modelled on the real ships and aircraft (docs/games/star-ariel.md, "Stand-ins"). */
  const joiners = [];
  if (low) {
    const ship = (len) => {
      const g = grp(Q.group, 0, 0, 0);
      const hull = solid(0x7d8a90, 0.7), deck = solid(0x9aa4a8, 0.7), dark = solid(0x44494c, 0.8);
      box(len, len * 0.09, len * 0.17, hull, 0, len * 0.045, 0, g);
      box(len * 0.55, len * 0.03, len * 0.13, deck, -len * 0.05, len * 0.105, 0, g);
      box(len * 0.2, len * 0.1, len * 0.11, deck, len * 0.08, len * 0.165, 0, g);
      box(len * 0.09, len * 0.05, len * 0.09, deck, len * 0.08, len * 0.24, 0, g);
      cyl(len * 0.03, len * 0.035, len * 0.1, dark, -len * 0.06, len * 0.2, 0, g, 8);
      g.traverse((n) => (n.userData.noBatch = true));
      g.visible = false;
      return g;
    };
    const flyer = (span) => farFlyer(Q.group, span);
    for (const [x, z, len, from] of [[150, -420, 95, 7], [340, -560, 120, 7], [-30, -760, 110, 14], [520, -900, 100, 21]]) {
      const g = ship(len);
      g.position.set(x, 0, z);
      g.rotation.y = 0.5 + (x % 7) * 0.1;
      joiners.push({ g, from, ship: true, x, z });
    }
    for (const [x, y, z, span, vx, from] of [[200, 85, -470, 38, -2.2, 7], [-120, 110, -640, 34, 2.6, 14], [380, 130, -860, 40, -1.8, 21]]) {
      const g = flyer(span);
      g.position.set(x, 0, z);   /* at rest it lies at sea level, where the place audit finds it connected; the film lifts it to y */
      joiners.push({ g, from, x, y, z, vx });
    }
  }
  Q.films[id === "sky" ? "flight" : "search"] = (t) => {
    for (const j of joiners) {
      j.g.visible = t >= j.from;
      if (j.g.visible && !j.ship) j.g.position.set(j.x + (t - j.from) * j.vx, j.y, j.z);
      else if (!j.ship) j.g.position.y = 0;
    }
    if (t < 0) {
      plane.visible = false;
      return;
    }
    plane.visible = true;
    spinProps(plane, t, 1);
    if (!low) {
      /* the flight: she flies away from us over the sea, high up, steady and small */
      /* in cruise her nose sits a little above her way, and she rides the air gently: a slow heave and small pitch and roll (engine/aircraft.js
         airRide, shared by every plane in the air in every game) */
      const R = airRide(t, 1);
      plane.position.set(-40 + t * 7, R.heave, 0);
      plane.rotation.set(R.roll, 0, 0.03 + R.pitch, "YXZ");
    } else {
      /* the search: a search aircraft flies a straight line over empty water, low and slow; low down the air is a little rougher */
      const R = airRide(t, 2, 1.4);
      plane.position.set(-60 + t * 3, 45 + R.heave, 0);
      plane.rotation.set(R.roll, 0, 0.05 + R.pitch, "YXZ");
    }
  };
  /* her four engines, 0 to 1 (engine/audio.js propEngines; the director calls it every frame): louder the nearer the camera is to her, and silent when she is not there */
  Q.propLevel = (t, cam) => {
    if (t < 0 || !plane.visible) return 0;
    const d = Math.hypot(cam.x - plane.position.x, cam.y - plane.position.y, cam.z - plane.position.z);
    return (low ? 0.9 : 0.85) * Math.max(0.35, 1 - d / 500);
  };
  return Q;
}
const sky = () => skyPlace("sky", false);
const sea = () => skyPlace("sea", true);

/* ---------- 5. The sea wall at Palisadoes, today, at dusk ---------- */
function seawall() {
  const Q = base("seawall", [-22, -2.4, 22, 11], [-8, 5.5, Math.PI]);
  Q.floor = "stone";
  Q.noRidge = true;   /* from the sea wall you face the open Caribbean to the south: no mountains out there */
  Q.beds = { wind: 0.06, bird: 0.04, sea: 0.1, gull: 0.04 };
  Q.light = { top: 0x40578e, hor: 0xf2b27a, fog: [0xd8a58a, 60, 460], sun: [0xffb070, 1.8, -50, 12, -10], hemi: [0xffd9b0, 0x6a6a7a, 1.9], fill: 0.5 };
  Q.view = { pos: [-8, 1.7, 5.5], look: [4, 1.2, -8] };
  ground(Q, new THREE.MeshStandardMaterial({ map: groundTex("grass", [70, 70], [118, 118, 82]), roughness: 0.97 }), 300, 0, 147.4);   /* land only on the town side of the wall, so the sea shows beyond it */
  strip(Q, 90, 12, new THREE.MeshStandardMaterial({ map: T.concrete([30, 3], [190, 184, 170]), roughness: 0.95 }), 0, 3.4, 0.01);
  const sea = createSea(Q.group, { kind: "caribbean", y: -1.6, at: [0, -300], size: 900, swell: 0.22, far: 6000 });
  Q.tickers.push((t) => sea.tick?.(t));
  /* the wall: a long low concrete wall with a rounded top, rocks at its foot */
  const wl = box(90, 1.0, 0.8, new THREE.MeshStandardMaterial({ map: T.concrete([30, 1], [182, 176, 160]), roughness: 0.95 }), 0, 0.5, -2.8, Q.group);
  void wl;
  Q.walls.push([-60, -3.4, 60, -2.2]);
  for (let i = 0; i < 40; i++) {
    const r = box(0.8 + (i % 3) * 0.3, 0.5 + (i % 4) * 0.12, 0.8, solid(0x7a746a, 0.95), -50 + i * 2.6 + Math.sin(i * 3) * 0.6, -0.15, -3.9 - (i % 2) * 0.4, Q.group);
    r.rotation.y = i;
  }
  for (const x of [-15, -2, 11]) solid1(Q, bench(1.8), x, 0.2, 1.9, 0.5, 0);
  for (const [x, z, h, s] of [[-19, 8, 9, 3], [-6, 10, 10, 5], [9, 9, 9, 7], [20, 8.4, 10, 9]]) {
    add(Q, far(palm(h, s)), x, z, 0, s);
    wall(Q, x, z, 0.8, 0.8);
  }
  for (const [x, z, s] of [[-12, 10, 1], [0, 10.5, 2], [14, 10, 3]]) add(Q, far(bush(s, 1.6)), x, z, 0, s);
  /* the lights of Kingston across the water, a sign for the way to Bermuda, a bin and a lamp post */
  solid1(Q, lampPost(3.6, true), 6, 0.4, 0.4, 0.4);
  solid1(Q, lampPost(3.6, true), -12, 0.4, 0.4, 0.4);
  /* you (grown old) are here; Tanya, your granddaughter, stands by the bench; a man fishes off the wall; two young people talk on the other bench */
  person(Q, "tanya", "tanya", -2.4, -0.4, face(-2.4, -0.4, -2.4, -9), { kind: "watch", at: [-2.4, -9], idles: ["Idle"], react: ["HeadTurn", "Nod"], every: [6, 11] });
  crowd(Q, "elderman2025", 11.6, -1.9, 0, { kind: "watch", at: [11.6, -9], react: ["HeadTurn"], every: [7, 12] });
  /* they stand and look out to sea rather than chat: the Talk2 and Laugh clips push this body's chest and belt through her shirt and skirt (cloth check, December 2026) */
  crowd(Q, "rh_cousin", 13.0, 0.9, face(13.0, 0.9, 13.0, -9), { kind: "watch", at: [13.0, -9], react: ["HeadTurn"], every: [7, 12] });
  crowd(Q, "student2020", 12.2, 1.0, face(12.2, 1.0, 12.2, -9), { kind: "watch", at: [12.2, -9], react: ["HeadTurn"], every: [8, 13] });
  Q.keepOff = [{ at: [-2, 0.2], r: 0.9 }];
  Q.films.end = () => {};
  return Q;
}

const builders = { apron, office, sky, sea, seawall };
export const PLACE_IDS = Object.keys(builders);
export function buildPlace(id, opts = {}) {
  const Q = builders[id](opts);
  for (const [, t] of Object.entries(TASKS).filter(([, t]) => t.place === id)) {
    if (Q.items[t.item]) continue;
    const o = P.item(t.item),
      at = t.start;
    add(Q, o, at[0], at[2], at[1], at[3] || 0);
    Q.items[t.item] = o;
  }
  Q.itemStarts = Object.fromEntries(Object.entries(Q.items).map(([id, o]) => [id, { at: o.position.toArray(), scale: o.scale.toArray(), ry: o.rotation.y }]));
  return Q;
}
export function mergePlace(Q) {
  batchStatic(Q.group);
}
void SIGNALS;
void CHAPTERS;
void TUDOR;
void suitcase;
void crate;
void sack;
void signBoard;
void bucket;
void tree;
void casuarina;
void poinciana;
void hibiscus;
void croton;
void bougainvillea;
void span;
