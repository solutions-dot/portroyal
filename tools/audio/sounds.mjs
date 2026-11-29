/* tools/audio/sounds.mjs: the mouth shapes of written English, word by word (docs/TALKING_FACES.md). No dictionary: spelling rules, with a short list of
   the common words English spells oddly. A lip track needs only the kind of each sound as the lips show it, not the exact sound, so rules are enough:
   whether "bread" is said with the vowel of "bed" or of "bead" changes one half-open mouth for another, but an m, b or p that is missed is a mouth left
   open on a closed sound, and those are never in doubt in the spelling.

     soundsOf(text) -> [{ word, units: [{ code, kind, w }], pause }]
       code   the lip track's letter (engine/face.js VISEMES): P m b p, F f v, T th, D t d n l, K k g ng, C ch j sh, S s z, R r, A ah, E eh / uh, I ee, O oh, U oo / w
       kind   what to listen for when placing it in the recording: v vowel, s stop, z hissing sound, f soft breath sound, n nasal, l liquid or glide
       w      how long it usually is, beside the others
       pause  a comma, full stop or dash follows the word: a breath is likely there
   Numbers are read as words ("1692" as sixteen ninety-two, as the voice scripts say them: docs/AUDIO.md). */

const U = (code, kind, w) => ({ code, kind, w });
const VOW = { A: () => U('A', 'v', 1.1), E: () => U('E', 'v', 0.9), I: () => U('I', 'v', 0.9), O: () => U('O', 'v', 1.05), U: () => U('U', 'v', 0.95), R: () => U('R', 'v', 0.9), e: () => U('E', 'v', 0.5), i: () => U('I', 'v', 0.45), u: () => U('U', 'v', 0.45) };   /* small letters: the short second half of a glide, or a weak vowel */
const CON = { m: () => U('P', 'n', 0.65), b: () => U('P', 's', 0.6), p: () => U('P', 's', 0.65), f: () => U('F', 'f', 0.75), v: () => U('F', 'f', 0.6), T: () => U('T', 'f', 0.6), t: () => U('D', 's', 0.5), d: () => U('D', 's', 0.5), n: () => U('D', 'n', 0.55), l: () => U('D', 'l', 0.5),
  k: () => U('K', 's', 0.55), g: () => U('K', 's', 0.5), N: () => U('K', 'n', 0.6), C: () => U('C', 'z', 0.85), J: () => U('C', 'z', 0.7), S: () => U('C', 'z', 0.85), s: () => U('S', 'z', 0.85), z: () => U('S', 'z', 0.7), r: () => U('R', 'l', 0.5), w: () => U('U', 'l', 0.45), y: () => U('I', 'l', 0.4) };
/* a word as a string of the keys above: capitals and small vowels from VOW, consonants from CON */
const spell = (s) => [...s].map((c) => (VOW[c] || CON[c])()).filter(Boolean);

/* words English spells oddly, in the keys above (h is not written: it has no shape of its own) */
const ODD = { the: 'Te', a: 'e', an: 'En', of: 'ev', to: 'tU', too: 'tU', two: 'tU', do: 'dU', does: 'dez', done: 'den', one: 'wen', once: 'wens', who: 'U', whose: 'Uz', whom: 'Um', you: 'yU', your: 'yOr', yours: 'yOrz', are: 'Ar', were: 'wR', was: 'wez', is: 'Iz', his: 'Iz', has: 'Ez', as: 'Ez', have: 'Ev', said: 'sEd', says: 'sEz', what: 'wet', where: 'wEr', there: 'TEr', their: 'TEr', they: 'TEi', here: 'Ir', come: 'kem', comes: 'kemz', some: 'sem', give: 'gIv', gives: 'gIvz', given: 'gIven', live: 'lIv', lives: 'lIvz', love: 'lev', move: 'mUv', gone: 'gOn', been: 'bIn', could: 'kUd', would: 'wUd', should: 'SUd',
  people: 'pIpel', friend: 'frEnd', friends: 'frEndz', eye: 'Ai', eyes: 'Aiz', island: 'Ailend', answer: 'Ensr', listen: 'lIsen', often: 'Ofen', castle: 'kEsel', hour: 'Aur', hours: 'Aurz', honest: 'OnIst', know: 'nO', knows: 'nOz', knew: 'nU', known: 'nOn', write: 'rAit', wrong: 'rON', walk: 'wOk', talk: 'tOk', half: 'Ef', calm: 'kAm', women: 'wImIn', woman: 'wUmen', water: 'wOtr', mother: 'meTr', brother: 'breTr', father: 'fATr', other: 'eTr', another: 'eneTr', nothing: 'neTIN', money: 'menI', month: 'menT', son: 'sen', won: 'wen', front: 'frent', among: 'emeN', blood: 'bled', flood: 'fled',
  bread: 'brEd', head: 'Ed', dead: 'dEd', ready: 'rEdI', heavy: 'EvI', weather: 'wETr', great: 'grEit', break: 'brEik', steak: 'stEik', heart: 'Art', earth: 'RT', early: 'RlI', learn: 'Rn', heard: 'Rd', search: 'sRC', bear: 'bEr', wear: 'wEr', pear: 'pEr', tear: 'tIr', put: 'pUt', push: 'pUS', pull: 'pUl', full: 'fUl', bush: 'bUS', sugar: 'SUgr', sure: 'SUr', busy: 'bIzI', build: 'bIld', built: 'bIlt', buy: 'bAi', guy: 'gAi', any: 'EnI', many: 'mEnI', again: 'egEn', against: 'egEnst', say: 'sEi', may: 'mEi', day: 'dEi', way: 'wEi', away: 'ewEi', today: 'tedEi', very: 'vErI', every: 'EvrI', only: 'OnlI', into: 'IntU', onto: 'OntU', our: 'Aur', ours: 'Aurz', why: 'wAi', by: 'bAi', my: 'mAi', i: 'Ai', oh: 'O', no: 'nO', go: 'gO', so: 'sO', get: 'gEt', gets: 'gEts', girl: 'gRl', girls: 'gRlz', gift: 'gIft', begin: 'bIgIn', together: 'tegETr', forget: 'frgEt', tiger: 'tAigr', finger: 'fINgr', anger: 'ENgr', hunger: 'eNgr', eight: 'Eit', eighty: 'EitI', weigh: 'wEi', neighbour: 'nEibr', though: 'TO', through: 'TrU', thought: 'TOt', bought: 'bOt', brought: 'brOt', ought: 'Ot', enough: 'Inef', rough: 'ref', tough: 'tef', cough: 'kOf', laugh: 'lEf', laughs: 'lEfs', daughter: 'dOtr', caught: 'kOt', taught: 'tOt',
  school: 'skUl', ache: 'Eik', christmas: 'krIsmes', anchor: 'ENkr', stomach: 'stemek', ocean: 'OSen', special: 'spESel', machine: 'meSIn', police: 'pelIs', captain: 'kEptIn', mountain: 'mAuntIn', mountains: 'mAuntInz', fountain: 'fAuntIn', certain: 'srtIn', sword: 'sOrd', iron: 'Airn', colonel: 'krnel', sew: 'sO', shoe: 'SU', shoes: 'SUz', canoe: 'kenU', canoes: 'kenUz', lose: 'lUz', prove: 'prUv', soul: 'sOl', shoulder: 'SOldr', touch: 'teC', young: 'yeN', country: 'kentrI', double: 'debel', trouble: 'trebel', cousin: 'kezIn', couple: 'kepel', group: 'grUp', soup: 'sUp', route: 'rUt', wound: 'wUnd', four: 'fOr', pour: 'pOr', court: 'kOrt', course: 'kOrs', door: 'dOr', floor: 'flOr', poor: 'pUr', good: 'gUd', book: 'bUk', look: 'lUk', took: 'tUk', foot: 'fUt', stood: 'stUd', wood: 'wUd', cook: 'kUk',
  jamaica: 'JemEike', jamaican: 'JemEiken', kingston: 'kINsten', maroon: 'merUn', maroons: 'merUnz', taino: 'tAinO', xaymaca: 'zAimAke', galdy: 'gOldI', garvey: 'gArvI', marcus: 'mArkes', nanny: 'nEnI', tivoli: 'tIvelI', selassie: 'selEsI', haile: 'AilI', kendal: 'kEndel', bogle: 'bOgel', gordon: 'gOrden', palisadoes: 'pElIsEidOz', caribbean: 'kErIbIen', columbus: 'kelembes', mento: 'mEntO', patois: 'pEtwA', yam: 'yEm', pickney: 'pIknI', nyam: 'nyEm', irie: 'AirI', ackee: 'EkI', duppy: 'depI', obeah: 'ObIe', cacique: 'kesIk', maima: 'mAime', windrush: 'wIndreS', england: 'INglend', english: 'INglIS', spanish: 'spEnIS', spain: 'spEin', morant: 'merEnt', hutchinson: 'eCInsen', edinburgh: 'EdInbre', mr: 'mIstr', mrs: 'mIsIz', miss: 'mIs', st: 'sEint', dr: 'dOktr' };

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function under100(n) { return n < 20 ? ONES[n] : TENS[(n / 10) | 0] + (n % 10 ? ' ' + ONES[n % 10] : ''); }
export function numberWords(n) {
  if (n < 100) return under100(n);
  if (n >= 1100 && n <= 2099 && n % 100 !== 0 && !(n >= 2000 && n < 2010)) return under100((n / 100) | 0) + ' ' + (n % 100 < 10 ? 'oh ' + ONES[n % 100] : under100(n % 100));   /* a year: sixteen ninety-two, nineteen oh four */
  if (n >= 1100 && n <= 1999 && n % 100 === 0) return under100(n / 100) + ' hundred';
  let s = ''; if (n >= 1000) { s += numberWords((n / 1000) | 0) + ' thousand'; n %= 1000; if (n) s += ' '; } if (n >= 100) { s += ONES[(n / 100) | 0] + ' hundred'; n %= 100; if (n) s += ' and '; } if (n) s += under100(n); return s;
}

const isV = (c) => !!c && 'aeiou'.includes(c);
/* one plain word (letters only, lower case) to units, by spelling rules */
export function wordUnits(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, ''); if (!w) return [];
  if (ODD[w]) return spell(ODD[w]);
  /* a plural or a past form of an odd word */
  if (w.endsWith('s') && ODD[w.slice(0, -1)]) return [...spell(ODD[w.slice(0, -1)]), CON.z()];
  if (w.endsWith("ing") && ODD[w.slice(0, -3)]) return [...spell(ODD[w.slice(0, -3)]), ...spell('IN')];
  const out = [], push = (s) => out.push(...spell(s)), n = w.length; let i = 0;
  const at = (k) => w[k] || '', has = (s, k = i) => w.startsWith(s, k), vowelsLeft = (k) => /[aeiouy]/.test(w.slice(k)), syll = (w.match(/[aeiouy]+/g) || []).length;
  while (i < n) {
    const c = w[i], nx = at(i + 1), last = i === n - 1;
    if (c === nx && !isV(c)) { i++; continue; }   /* a doubled consonant is said once */
    /* ---- consonant groups ---- */
    if (has('tch')) { push('C'); i += 3; continue; }
    if (has('ch')) { push(has('chr') ? 'k' : 'C'); i += 2; continue; }
    if (has('sh')) { push('S'); i += 2; continue; }
    if (has('th')) { push('T'); i += 2; continue; }
    if (has('ph')) { push('f'); i += 2; continue; }
    if (has('wh')) { push('w'); i += 2; continue; }
    if (has('ck')) { push('k'); i += 2; continue; }
    if (has('ng')) { push(isV(at(i + 2)) && !has('nge') && !has('ngi') ? 'Ng' : has('nge') || has('ngi') ? 'nJ' : 'N'); i += 2; continue; }
    if (has('gh')) { if (i === 0) push('g'); i += 2; continue; }   /* ghost; night, though: silent */
    if (has('kn') && i === 0) { push('n'); i += 2; continue; }
    if (has('wr') && i === 0) { push('r'); i += 2; continue; }
    if (has('mb') && i === n - 2) { push('m'); i += 2; continue; }
    if (has('qu')) { push('kw'); i += 2; continue; }
    if (has('tion') || has('sion') || has('cian')) { push('Sen'); i += 4; continue; }
    if (has('ture') && i > 0) { push('CR'); i += 4; continue; }
    if (has('dge')) { push('J'); i += 3; continue; }
    if (c === 'x') { push('ks'); i++; continue; }
    if (c === 'c') { push('eiy'.includes(nx) ? 's' : 'k'); i++; continue; }
    if (c === 'g') { push('eiy'.includes(nx) && i > 0 ? 'J' : 'g'); i++; continue; }
    if (c === 'j') { push('J'); i++; continue; }
    if (c === 'h') { i++; continue; }   /* a breath: the mouth is already in the shape of the vowel that follows */
    if (c === 's') { push(last && i > 0 && (isV(at(i - 1)) || 'bdglmnrvw'.includes(at(i - 1))) ? 'z' : 's'); i++; continue; }
    if ('mbpfvtdnlkzrw'.includes(c)) { if (c === 'r' && out.length && out[out.length - 1].kind === 'v' && !isV(nx) && nx !== 'y') { /* an r after a vowel colours it: car, north */ if (out[out.length - 1].code !== 'R') push('r'); } else push(c); i++; continue; }
    if (c === 'y' && (i === 0 || (isV(at(i - 1)) && isV(nx)))) { push('y'); i++; continue; }
    /* ---- vowels ---- */
    if (has('igh')) { push('Ai'); i += 3; continue; }
    if (has('eigh')) { push('Ei'); i += 4; continue; }
    if (has('ough')) { push('O'); i += 4; continue; }
    if (has('augh')) { push('O'); i += 4; continue; }
    if (has('eau')) { push('U'); i += 3; continue; }
    if (has('air') || (has('are') && i + 3 === n)) { push('Er'); i += 3; continue; }
    if (has('ear')) { push(isV(at(i + 3)) || i + 3 === n ? 'Ir' : 'R'); i += 3; continue; }
    if (has('eer') || has('ere') && i + 3 === n) { push('Ir'); i += 3; continue; }
    if (has('ire') && i + 3 === n) { push('Air'); i += 3; continue; }
    if (has('oor') || has('oar') || has('our') || (has('ore') && i + 3 === n)) { push('Or'); i += 3; continue; }
    if (has('ure') && i + 3 === n) { push('Ur'); i += 3; continue; }
    if ((has('er') || has('ir') || has('ur')) && !isV(at(i + 2))) { push('R'); i += 2; continue; }
    if (has('ar') && !isV(at(i + 2))) { push(i > 0 && at(i - 1) === 'w' ? 'Or' : 'Ar'); i += 2; continue; }
    if (has('or') && !isV(at(i + 2))) { push(i > 0 && at(i - 1) === 'w' ? 'R' : 'Or'); i += 2; continue; }
    if (has('ai') || has('ay') || has('ei') || has('ey') && i + 2 < n) { push('Ei'); i += 2; continue; }
    if (has('ey')) { push('I'); i += 2; continue; }
    if (has('au') || has('aw')) { push('O'); i += 2; continue; }
    if (has('ee') || has('ea')) { push('I'); i += 2; continue; }
    if (has('ie')) { push(i + 2 === n && n <= 4 ? 'Ai' : 'I'); i += 2; continue; }
    if (has('oa') || has('oe')) { push('O'); i += 2; continue; }
    if (has('oo')) { push('U'); i += 2; continue; }
    if (has('ou')) { push('Au'); i += 2; continue; }
    if (has('ow')) { push(i + 2 === n && syll > 1 || /^(low|show|know|grow|slow|blow|snow|throw|flow|own|bowl|row|sow|tow|mow|crow|glow|stow)/.test(w.slice(Math.max(0, i - 3))) || /(low|row|now)n?$/.test(w) && /^(kn|sn|bl|fl|gl|sl|gr|thr|cr|sh|l|r|m|t|b)ow/.test(w) && !/^(now|how|cow|bow|row|brow|town|down|brown|crown|gown|drown|frown|clown)/.test(w) ? 'O' : 'Au'); i += 2; continue; }
    if (has('oi') || has('oy')) { push('Oi'); i += 2; continue; }
    if (has('ue') || has('ew') || has('ui') || has('eu')) { push('U'); i += 2; continue; }
    if (c === 'y') { push(last && syll === 1 ? 'Ai' : 'I'); i++; continue; }
    if (isV(c)) {
      const magic = !isV(nx) && nx && at(i + 2) === 'e' && i + 3 === n && nx !== 'x';   /* cake, time, home, tune: the e at the end makes the vowel long */
      const open = last || (isV(at(i + 1)) === false && isV(at(i + 2)) && !magic && i === 0 && n <= 4);
      if (c === 'e' && last) { if (n <= 3 && !/[aeiouy]/.test(w.slice(0, i))) push('I'); else if (i >= 2 && at(i - 1) === 'l' && !isV(at(i - 2))) { out.splice(out.length - 1, 0, VOW.e()); }   /* he, me, we; table, little: a weak vowel before the l; otherwise a final e is silent */ i++; continue; }
      if (c === 'e' && i === n - 2 && nx === 'd' && i > 0) { if ('td'.includes(at(i - 1))) push('e'); i++; continue; }   /* wanted (a vowel), walked (none) */
      if (c === 'e' && i === n - 2 && nx === 's' && i > 0) { if ('sxz'.includes(at(i - 1)) || w.endsWith('ches') || w.endsWith('shes') || w.endsWith('ces') || w.endsWith('ges')) push('e'); i++; continue; }
      if (magic) { push({ a: 'Ei', e: 'I', i: 'Ai', o: 'O', u: 'U' }[c]); i++; continue; }
      if (c === 'a' && has('alk')) { push('O'); i += 2; continue; }   /* walk, talk, chalk: the l is silent */
      if (c === 'a') { push(has('al') && 'lt'.includes(at(i + 2)) ? 'O' : last ? 'e' : i > 0 && at(i - 1) === 'w' && !'gxc'.includes(nx) ? 'O' : syll > 2 && i > 0 && vowelsLeft(i + 1) && !isV(nx) && isV(at(i + 2)) ? 'e' : 'E'); i++; continue; }
      if (c === 'e') { push('E'); i++; continue; }
      if (c === 'i') { push((has('ind') || has('ild')) && i + 3 === n ? 'Ai' : 'I'); i++; continue; }
      if (c === 'o') { push(last || (has('ol') && 'dt'.includes(at(i + 2))) ? 'O' : nx === 'v' || has('oth') ? 'e' : 'O'); i++; continue; }
      if (c === 'u') { push(i > 0 && 'rlj'.includes(at(i - 1)) && isV(at(i + 2)) ? 'U' : 'e'); i++; continue; }
      void open;
    }
    i++;
  }
  if (!out.some((u) => u.kind === 'v')) out.push(VOW.e());   /* "hm", "st": something must be voiced for the word to take any time */
  return out;
}

/* a line of text to words with their units and where a breath is likely */
export function soundsOf(text) {
  const t = String(text).replace(/[‘’]/g, "'").replace(/(\d+)(st|nd|rd|th)\b/g, '$1').replace(/\d[\d,]*/g, (m) => ' ' + numberWords(+m.replace(/,/g, '')) + ' ').replace(/&/g, ' and ');
  const out = []; const re = /([A-Za-z][A-Za-z']*)([^A-Za-z]*)/g; let m;
  while ((m = re.exec(t))) { const word = m[1].replace(/'s$/, 's').replace(/'/g, ''), units = wordUnits(word); if (!units.length) continue; out.push({ word: m[1], units, pause: /[,.;:!?…\-]/.test(m[2]) && !/^-\w/.test(m[2] + (t[re.lastIndex] || '')) || /\.\.\./.test(m[2]) }); }
  return out;
}
