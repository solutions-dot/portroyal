/* games/nanny/src/cast.js: who is in the game and how they look.
   The bodies are this game's own, built from the recipes in tools/nanny/people/ by tools/garvey/era.py (era 1734, the 1690 tailoring) and packed with tools/people/pack.mjs:
     maroon_man, maroon_scout, maroon_elder (a shirt and knee breeches, bare feet; the man and the elder have a knitted cap);  redcoat, militia (coat, felt hat, shoes)
     maroon_woman, maroon_elder_woman (a blouse, a long skirt and a head wrap); the soldiers wear a cocked hat made in the game (props.js cockedHat), not the builder's round felt hat;  maroon_girl, maroon_child, maroon_boy (real child bodies, built big and shrunk here by 1 / upscale)
   No description of Windward Maroon dress survives, apart from one line about a Leeward captain in 1738 (loose drawers to the knee, a small round hat, no shirt).
   So these clothes are a plain guess: undyed cloth, earth colours and indigo. Each look below recolours its body's clothes by material name. */
import { rng } from './gfx.js';

export const HATS = { maroon_woman: ['Hat'], maroon_elder_woman: ['Hat'], maroon_man: ['Hat'], maroon_elder: ['Hat'], redcoat: ['Hat'], militia: ['Hat'] };
export const KID = { maroon_boy: 1 / 1.26, maroon_girl: 1 / 1.26, maroon_child: 1 / 1.5 };   /* 1 / the recipe's upscale */
const L = (base, tint, o = {}) => ({ base, tint, ...(KID[base] ? { scale: KID[base] } : {}), ...o });
const CLOTH = [0xd8ccae, 0xc9bb98, 0xe2d8c0, 0xb8a888], EARTH = [0x6a4a34, 0x7a5a3a, 0x5a4636, 0x8a6a48], INDIGO = [0x2f3f6a, 0x3a4a78, 0x28365a], WRAP = [0xc9962e, 0x9a7a4a, 0x2f3f6a, 0xd8ccae, 0x7a5a3a];   /* no red: a red head-tie is Nanny's mark, and a villager in one up close reads as her (Nanny is only seen far off) */
export const LOOKS = {
  mama: L('maroon_woman', { Shirt: 0xd8ccae, Skirt: 0x2f3f6a, Hat: 0xc9962e }, { hat: 'Hat', h: 1.74, skin: 1.15 }),   /* a little lighter: her face at night measured 71 of the 75 the face check needs (review, 14 December 2026) */
  mamaOld: L('maroon_elder_woman', { Shirt: 0xd8ccae, Skirt: 0x2f3f6a, Hat: 0xc9962e }, { hat: 'Hat', h: 1.72 }),
  mimba: L('maroon_elder_woman', { Shirt: 0xc9bb98, Skirt: 0x7a4a2e, Hat: 0x2f3f6a }, { hat: 'Hat', h: 1.72 }),
  /* Nanny: a head wrap and a plain light garment, after the best known picture of her (which was drawn long after her time). Seen far off only.
     No string of beads: from a distance the beads at her neck read as torn cloth (owner, 18 December 2026: "if this is supposed to be a chain, please remove it").
     The wrap and a sash are red (owner, 29 November 2026): in pale cloth she was lost against the trees behind the rock. No source gives her colours. */
  nanny: L('maroon_elder_woman', { Shirt: 0xe6dcc4, Skirt: 0xd4c7a6, Hat: 0xa8202a, Belt: 0xa8202a }, { hat: 'Hat', h: 1.72, sash: true }),
  benebaGrown: L('maroon_woman', { Shirt: 0xe2d8c0, Skirt: 0xa8402e, Hat: 0x2f3f6a }, { hat: 'Hat', h: 1.74 }),
  quamin: L('maroon_scout', { Shirt: 0xc9bb98, Breeches: 0x5a4636 }, { h: 1.8, skin: 1.06 }),   /* 74 of 75 at night */
  cubbenah: L('maroon_man', { Shirt: 0xd8ccae, Breeches: 0x6a4a34, Hat: 0x4a3a2a }, { hat: 'Hat', h: 1.84 }),
  /* the estate watchman is enslaved too (owner, 18 December 2026: "Keep him enslaved but change his look"). He wore Cubbenah's body and cap, so he read as one of the Maroons:
     now an older body with grey hair, a wide straw hat, a blue-grey shirt and dark drawers of estate cloth, a watch stick and the lantern. The look is our guess. */
  watchman: L('maroon_elder', { Shirt: 0x5c6878, Breeches: 0x4a4238 }, { hat: false, straw: 0xa88c52, h: 1.78 }),
  elder: L('maroon_elder', { Shirt: 0xc9bb98, Breeches: 0x5a4636, Hat: 0x6a5a40 }, { hat: 'Hat', h: 1.8 }),
  beneba: L('maroon_girl', { Shirt: 0xd8ccae, Skirt: 0xd8ccae }, { scale: 0.8, h: 1.36 }),
  phibba: L('maroon_child', { Shirt: 0xe2d8c0, Skirt: 0xe2d8c0 }, { scale: 0.62, h: 1.06 }),
  phibbaGrown: L('maroon_girl', { Shirt: 0xc9962e, Skirt: 0xc9962e }, { scale: 0.88, h: 1.5 }),
  soldier: L('redcoat', { Coat: 0x9a2a22, Breeches: 0xd8ceb0, Hat: 0x16141a, Shirt: 0xe8e2d0, Bands: 0xe8e2d0, Shoes: 0x1a1612 }, { hat: false, cocked: true, h: 1.86, pale: true }),
  officer: L('redcoat', { Coat: 0x8a2420, Breeches: 0xe2d8c0, Hat: 0x16141a, Shirt: 0xf0ece0, Bands: 0xf0ece0, Shoes: 0x1a1612 }, { hat: false, cocked: true, h: 1.86, pale: true }),
  militia: L('militia', { Coat: 0x5a5244, Breeches: 0x8a7a5a, Hat: 0x3a3226, Shirt: 0xd8d0b8, Bands: 0xd8d0b8, Shoes: 0x2a2018 }, { hat: false, cocked: true, h: 1.86, pale: true }),
};
/* a villager of the hill town, for the background: a man, a woman or a child in plain cloth */
export function villager(r, pick) {
  const k = r(), skin = 0.9 + r() * 0.25;
  if (k < 0.2) { const girl = r() < 0.5, c = pick(CLOTH); return girl ? { base: 'maroon_girl', tint: { Shirt: c, Skirt: c }, scale: 0.64 + r() * 0.2, skin } : { base: 'maroon_boy', tint: { Shirt: c, Breeches: pick(EARTH) }, hat: false, scale: 0.64 + r() * 0.2, skin }; }
  if (k < 0.6) { const old = r() < 0.3, wrap = pick(WRAP); pick(WRAP); return { base: old ? 'maroon_elder_woman' : 'maroon_woman', hat: 'Hat', tint: { Shirt: pick(CLOTH), Skirt: pick([...EARTH, ...INDIGO, 0x8a4a2e]), Hat: wrap }, skin }; }   /* the second pick keeps the random sequence (and so where everyone stands) as it was */
  const b = pick(['maroon_scout', 'maroon_scout', 'maroon_man', 'maroon_man']); return { base: b, hat: b === 'maroon_scout' ? false : (r() < 0.6 ? 'Hat' : false), tint: { Shirt: pick(CLOTH), Breeches: pick(EARTH), Hat: pick([0x4a3a2a, 0x6a5a40, 0x3a342c]) }, skin };
}
/* n villagers in area [x0, z0, x1, z1] */
export function villagers(n, seed, area, { anims = ['Idle', 'Talk1', 'Idle', 'Talk2', 'Idle'], face = null } = {}) {
  const r = rng(seed), pick = (a) => a[(r() * a.length) | 0], out = [];
  for (let i = 0; i < n; i++) { const x = area[0] + r() * (area[2] - area[0]), z = area[1] + r() * (area[3] - area[1]); out.push({ ...villager(r, pick), x, z, ry: face ? Math.atan2(face[0] - x, face[1] - z) + (r() - 0.5) * 0.5 : r() * 6.28, anim: pick(anims) }); }
  return out;
}
/* a Maroon fighter for the path: a man with a long gun and a cloak of leaves */
export function fighter(r, pick) { const b = pick(['maroon_scout', 'maroon_man', 'maroon_man']); return { base: b, hat: b === 'maroon_scout' ? false : 'Hat', tint: { Shirt: pick([0x5a6a3a, 0x4a5a34, 0x6a6a44]), Breeches: pick(EARTH), Hat: 0x3a4a2a }, skin: 0.9 + r() * 0.25, props: [['RightHand', 'musket']], cloak: true }; }
export const person = (id, look, who, x, z, ry = 0, o = {}) => ({ id, who, label: 'Talk to ' + who, x, z, ry, anim: 'Idle', ...LOOKS[look], ...o });
export const extra = (look, x, z, ry = 0, anim = 'Idle', o = {}) => ({ ...LOOKS[look], x, z, ry, anim, ...o });
