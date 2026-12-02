/* The school yard and the road outside it (Chapter 1, "The Word at the Gate"). A first stand-in built from boxes: a low concrete-block
   classroom, a zinc fence with a gate, a hibiscus hedge, a school bell on a post, and the road. It is NOT yet modelled on a real school
   or a 1970 photograph (CLAUDE.md rule 3); docs/games/mr-brown/script.md lists that as work to do. Nothing here is political: no slogans,
   no party colours. Coordinates: x east, z south, y up; the player starts near the gate and looks north (-z).

   buildYard(scene) returns { ground, WALLS, spots, bell, crow }:
     WALLS  [x0, z0, x1, z1] boxes the player and people cannot enter
     spots  named places: gate, steps, bench, bell, crowPost, start
     bell   the bell Group (swings for the Bell film)
     crow   a John Crow, perched, as an Object3D (its parts are plain meshes) */
import * as THREE from 'three';

const mat = (color, rough = 0.95, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const box = (scene, w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); scene.add(o); return o; };

/* a John Crow (turkey vulture): black body, bare red-grey head, pale beak. A stand-in made of simple shapes, shared by the yard and the tale. */
export function makeCrow() {
  const crow = new THREE.Group();
  const black = mat(0x1a1a1c, 0.85), skin = mat(0xa6564a, 0.8), beak = mat(0xe9dfc8, 0.7);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), black); body.scale.set(1, 1.15, 1.7); body.rotation.x = -0.45; body.position.set(0, 0.2, 0); crow.add(body);
  for (const s of [-1, 1]) { const wing = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.62), black); wing.position.set(0.16 * s, 0.22, 0.02); wing.rotation.set(-0.45, 0, -0.18 * s); wing.name = s < 0 ? 'wingL' : 'wingR'; crow.add(wing); }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.26, 8), skin); neck.position.set(0, 0.46, -0.2); neck.rotation.x = 0.55; crow.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), skin); head.position.set(0, 0.58, -0.3); head.name = 'head'; crow.add(head);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 8), beak); bk.rotation.x = -Math.PI / 2 - 0.35; bk.position.set(0, 0.55, -0.4); crow.add(bk);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.34), black); tail.position.set(0, 0.07, 0.4); tail.rotation.x = 0.2; crow.add(tail);
  return crow;
}

export function buildYard(root) {
  const scene = new THREE.Group(); root.add(scene);   /* the whole place in one group, so the audits can snapshot it without the people */
  const WALLS = [];
  const wall = (x0, z0, x1, z1) => WALLS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);

  /* ground: dry packed earth in the yard, grass edges, asphalt road beyond the fence */
  const earth = mat(0xcdb98f, 1);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), earth);
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), mat(0xd9c8a0, 1));
  yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0.01, -2); scene.add(yard);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(140, 7), mat(0x3b3b3d, 0.9));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, 16.5); scene.add(road);
  box(scene, 140, 0.18, 0.4, 0, 0.09, 12.9, mat(0xb8b2a4));   /* kerb */
  const line = new THREE.Mesh(new THREE.PlaneGeometry(140, 0.14), mat(0xe9e2c8));
  line.rotation.x = -Math.PI / 2; line.position.set(0, 0.02, 16.5); scene.add(line);

  /* the classroom block along the north side: cream walls, green louvre doors and shutters, a zinc roof, three steps */
  const cream = mat(0xece3c8), green = mat(0x3f7a4f), zinc = mat(0xaab4b8, 0.6, { metalness: 0.05 });
  box(scene, 24, 3.6, 7, -3, 1.8, -13.5, cream);
  wall(-15.3, -17.3, 9.3, -9.7);
  const roof = box(scene, 25.4, 0.2, 8.6, -3, 3.78, -13.4, zinc); roof.rotation.x = 0.07;
  for (let i = 0; i < 6; i++) {
    const x = -12 + i * 4;
    box(scene, 1.5, 1.2, 0.12, x, 2.0, -9.94, green);              /* louvre shutter, closed */
    box(scene, 1.6, 0.1, 0.3, x, 1.35, -9.85, mat(0xe0d8bd));      /* sill */
  }
  box(scene, 1.4, 2.3, 0.12, 2.8, 1.15, -9.94, green);              /* the classroom door */
  for (let i = 0; i < 3; i++) box(scene, 3.4, 0.16, 0.5, 2.8, 0.08 + i * 0.16, -9.4 + (2 - i) * 0.5 - 0.5, mat(0xc4baa0));   /* steps */

  /* the fence along the road: zinc sheets with a gate gap at x -1.8 to 3.0 */
  const sheet = mat(0xbcc5c7, 0.65, { metalness: 0.05 });
  const fenceRun = (x0, x1) => { const w = x1 - x0; box(scene, w, 1.9, 0.1, (x0 + x1) / 2, 0.95, 10, sheet); wall(x0, 9.9, x1, 10.1); for (let x = x0; x <= x1; x += 2.5) box(scene, 0.14, 2.1, 0.14, x, 1.05, 10, mat(0x5b4a38)); };
  fenceRun(-19, -1.8); fenceRun(3.0, 19);
  box(scene, 0.16, 2.4, 0.16, -1.8, 1.2, 10, mat(0x4a3a2a)); box(scene, 0.16, 2.4, 0.16, 3.0, 1.2, 10, mat(0x4a3a2a));   /* gate posts */
  box(scene, 0.1, 1.9, 24, -19, 0.95, -2, sheet); wall(-19.1, -14, -18.9, 10);                                       /* side fences */
  box(scene, 0.1, 1.9, 24, 19, 0.95, -2, sheet); wall(18.9, -14, 19.1, 10);

  /* a low hibiscus hedge inside the fence, with red flowers */
  const leaf = mat(0x3d7a38), bloom = mat(0xc4281f);
  for (let x = -17.5; x < 18; x += 1.1) {
    if (x > -2.6 && x < 3.8) continue;
    const h = 0.9 + 0.35 * Math.abs(Math.sin(x * 1.7));
    box(scene, 1.0, h, 0.8, x, h / 2, 9.1, leaf);
    if (Math.sin(x * 3.1) > 0.15) box(scene, 0.22, 0.2, 0.1, x + 0.2, h + 0.02, 8.7, bloom);
  }
  wall(-17.9, 8.6, -2.6, 9.6); wall(3.8, 8.6, 17.9, 9.6);

  /* the school bell: a post with a brass bell, swung by hand or by a rope */
  const post = box(scene, 0.2, 3.0, 0.2, -1.5, 1.5, -2, mat(0x5b4a38)); wall(-1.7, -2.2, -1.3, -1.8);
  box(scene, 1.3, 0.14, 0.14, -1.5, 3.0, -2, mat(0x5b4a38));
  const bell = new THREE.Group(); bell.position.set(-0.95, 2.93, -2); scene.add(bell);   /* hangs from the crossbeam, clear of the post */
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.32, 0.42, 20, 1, true), mat(0xb08a2c, 0.35, { metalness: 0.8, side: THREE.DoubleSide }));
  cup.position.y = -0.3; bell.add(cup);
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08), mat(0x6a5a3a, 0.6)); yoke.position.y = -0.04; bell.add(yoke);   /* the bracket the bell hangs from, from the crossbeam to its top */

  /* a long bench in the shade of the block, where Granny Ivy sits */
  const wood = mat(0x7a5c3a);
  box(scene, 2.6, 0.1, 0.5, 7.2, 0.5, -7.6, wood); box(scene, 2.6, 0.5, 0.08, 7.2, 0.8, -7.9, wood);
  box(scene, 0.1, 0.5, 0.45, 6.1, 0.25, -7.6, wood); box(scene, 0.1, 0.5, 0.45, 8.3, 0.25, -7.6, wood);
  wall(5.8, -8.1, 8.6, -7.1);

  /* a John Crow (turkey vulture) perched on a fence post: black body, bare red-grey head, pale beak. A stand-in made of simple shapes. */
  const crow = makeCrow();
  crow.position.set(6.4, 2.1, 10); crow.rotation.y = Math.PI * 0.12; scene.add(crow);

  /* what the looks move (engine/lookshot.js: k runs 0 as found to 1 changed): the crow turns its bare head toward you and shakes out its wings,
     the bell swings on its post and settles */
  const headM = crow.getObjectByName('head'), wL = crow.getObjectByName('wingL'), wR = crow.getObjectByName('wingR');
  const reveal = {
    crow: (k) => { const e = Math.sin(Math.min(1, k) * Math.PI); headM.rotation.y = -0.9 * Math.min(1, k * 1.4); headM.rotation.z = 0.25 * e; wL.rotation.z = 0.18 + 0.7 * e; wR.rotation.z = -0.18 - 0.7 * e; },
    bell: (k) => { bell.rotation.z = Math.sin(k * Math.PI * 7) * 0.55 * (1 - k * 0.7); },
  };
  const spots = {
    start: [0.6, 8.0], gate: [0.6, 7.2], steps: [2.8, -7.4], bench: [7.2, -6.6],
    bell: [-0.95, -2], crowPost: [6.4, 10],
  };
  return { ground, WALLS, spots, bell, crow, reveal, group: scene };
}
