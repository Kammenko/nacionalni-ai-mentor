// Serbian Latin <-> Cyrillic script conversion with math, code, and brand preservation.

const DIGRAPHS = [
  ['DŽ', 'Џ'], ['Dž', 'Џ'], ['dž', 'џ'],
  ['LJ', 'Љ'], ['Lj', 'Љ'], ['lj', 'љ'],
  ['NJ', 'Њ'], ['Nj', 'Њ'], ['nj', 'њ'],
];

const L2C = {
  A: 'А', B: 'Б', V: 'В', G: 'Г', D: 'Д', Đ: 'Ђ', E: 'Е', Ž: 'Ж', Z: 'З', I: 'И',
  J: 'Ј', K: 'К', L: 'Л', M: 'М', N: 'Н', O: 'О', P: 'П', R: 'Р', S: 'С', T: 'Т',
  Ć: 'Ћ', U: 'У', F: 'Ф', H: 'Х', C: 'Ц', Č: 'Ч', Š: 'Ш',
  a: 'а', b: 'б', v: 'в', g: 'г', d: 'д', đ: 'ђ', e: 'е', ž: 'ж', z: 'з', i: 'и',
  j: 'ј', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т',
  ć: 'ћ', u: 'у', f: 'ф', h: 'х', c: 'ц', č: 'ч', š: 'ш',
};

const C2L = {
  А: 'A', Б: 'B', В: 'V', Г: 'G', Д: 'D', Ђ: 'Đ', Е: 'E', Ж: 'Ž', З: 'Z', И: 'I',
  Ј: 'J', К: 'K', Л: 'L', Љ: 'Lj', М: 'M', Н: 'N', Њ: 'Nj', О: 'O', П: 'P', Р: 'R',
  С: 'S', Т: 'T', Ћ: 'Ć', У: 'U', Ф: 'F', Х: 'H', Ц: 'C', Ч: 'Č', Џ: 'Dž', Ш: 'Š',
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'đ', е: 'e', ж: 'ž', з: 'z', и: 'i',
  ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm', н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', ћ: 'ć', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'č', џ: 'dž', ш: 'š',
};

function convertRaw(str) {
  let out = str;
  for (const [lat, cyr] of DIGRAPHS) {
    out = out.split(lat).join(cyr);
  }
  let res = '';
  for (let i = 0; i < out.length; i++) {
    res += L2C[out[i]] ?? out[i];
  }
  return res;
}

export function latToCyr(text) {
  if (!text || typeof text !== 'string') return text;
  const slots = [];
  const hold = (val) => {
    const idx = slots.push(val) - 1;
    return `\uE000${idx}\uE001`;
  };

  let s = text
    // Natural Serbian Cyrillic loanword for feed
    .replace(/\bfeed-a\b/g, () => hold('фида'))
    .replace(/\bFeed-a\b/g, () => hold('Фида'))
    .replace(/\bFEED-A\b/g, () => hold('ФИДА'))
    .replace(/\bfeed-u\b/g, () => hold('фиду'))
    .replace(/\bFeed\b/g, () => hold('Фид'))
    .replace(/\bfeed\b/g, () => hold('фид'))
    // Brands, acronyms, and programming keywords kept in Latin
    .replace(/\b(AI|PoC|PDF|Klett|T75|Tab|for|while|range|print|cm)\b/g, (m) => hold(m))
    .replace(/\[n\]/g, (m) => hold(m))
    // SI unit meters after a number (e.g. "3 m", "4 m", "5 m")
    .replace(/\b(\d+)\s+m\b/g, (m) => hold(m))
    // Math equations & formulas in prose (e.g. c² = a² + b², P = 2B + M, V = B · H, 3x + 5 = 20, a = 6)
    .replace(/\b[abcxPBVHM]\s*²/g, (m) => hold(m))
    .replace(/\b\d*[xB]\b/g, (m) => hold(m))
    .replace(/\b([abcPBVHM])\s*(=|\+|−|-|·)/g, (m) => hold(m))
    .replace(/(=|\+|−|-|·)\s*([abcPBVHM])\b/g, (m) => hold(m))
    // Bold single-letter math variables (**a**, **b**, **c**, **B**, **M**, **H**)
    .replace(/\*\*([abcBMH])\*\*/g, (m) => hold(m))
    // Specific math variable phrases
    .replace(/\((a)\s+i\s+(b)\)/g, () => hold('(a и b)'))
    .replace(/(\*{0,2})(hipotenuzu|hipotenuze|hipotenuza|dužinu|je)(\*{0,2})\s+(c)\b/gi, (_, b1, w, b2, v) => hold(`${b1}${convertRaw(w)}${b2} ${v}`))
    .replace(/\bpa\s+B\s+računamo\b/g, () => hold('па B рачунамо'));

  s = convertRaw(s);
  return s.replace(/\uE000(\d+)\uE001/g, (_, idx) => slots[Number(idx)]);
}

export function cyrToLat(text) {
  if (!text || typeof text !== 'string') return text;
  let res = '';
  for (let i = 0; i < text.length; i++) {
    res += C2L[text[i]] ?? text[i];
  }
  return res;
}

export function makeT(script) {
  return script === 'cyr' ? latToCyr : (s) => s;
}
