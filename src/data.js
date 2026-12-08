import { cyrToLat } from './script';

// Pre-baked Serbian mock data for the Nacionalni AI Mentor prototype.

export const TAGS = {
  '@vodi-me': 'Vodeno zaključivanje kroz potpitanja, bez gotovih rešenja',
  '@korak-po-korak': 'Postupno objašnjenje zadatka faza po faza',
  '@ukratko': 'Kratak, sažet pregled najvažnijih pojmova i pravila',
  '@detaljno': 'Temeljnije objašnjenje uz oslonac na nastavne izvore',
  '@jednostavnije': 'Pojednostavljeno objašnjenje za lakše razumevanje',
  '@primer': 'Konkretan primer primene pravila ili zadatka',
  '@ispitaj-me': 'Provera znanja i razumevanja kroz pitanja mentora',
  '@ispravi-me': 'Prepoznavanje grešaka u tvom radu uz povratnu informaciju',
};

export const CHIP_ORDER = ['@ukratko', '@detaljno', '@jednostavnije', '@primer', '@ispitaj-me', '@vodi-me', '@korak-po-korak', '@ispravi-me'];
export const DRAWER_ORDER = ['@vodi-me', '@korak-po-korak', '@ukratko', '@detaljno', '@jednostavnije', '@primer', '@ispitaj-me', '@ispravi-me'];

export const DEMO_PROMPT = '@vodi-me Kako da nađem nepoznatu hipotenuzu u pravouglom trouglu?';

export const STARTERS = [
  'Šta je Pitagorina teorema?',
  '@vodi-me Kako da nađem nepoznatu hipotenuzu u pravouglom trouglu?',
  '@korak-po-korak Kako se rešava linearna jednačina?',
];

export const SOURCES = {
  1: {
    id: 1, icon: '📗', title: 'Matematika 7, Udžbenik', publisher: 'Zavod za udžbenike',
    loc: 'Lekcija: Pitagorina teorema, str. 112–115', status: 'Verifikovan izvor · Zvanični PDF',
    excerpt: 'U pravouglom trouglu kvadrat nad hipotenuzom jednak je zbiru kvadrata nad katetama: c² = a² + b².',
  },
  2: {
    id: 2, icon: '📘', title: 'Zbirka zadataka iz matematike', publisher: 'Zavod za udžbenike',
    loc: 'Poglavlje: Primena Pitagorine teoreme, str. 84', status: 'Verifikovan izvor · Zbirka za 7. razred',
    excerpt: 'Zadatak 312. Katete pravouglog trougla su a = 6 cm i b = 8 cm. Izračunaj dužinu hipotenuze c.',
  },
  3: {
    id: 3, icon: '📗', title: 'Matematika 7, Udžbenik', publisher: 'Zavod za udžbenike',
    loc: 'Lekcija: Linearne jednačine, str. 58–62', status: 'Verifikovan izvor · Zvanični PDF',
    excerpt: 'Jednačina se ne menja ako obema stranama dodamo (oduzmemo) isti broj ili ih pomnožimo (podelimo) istim brojem različitim od nule.',
  },
  4: {
    id: 4, icon: '💻', title: 'Informatika i računarstvo 7', publisher: 'Zavod za udžbenike',
    loc: 'Tema: Algoritmi i petlje, str. 41–46', status: 'Verifikovan izvor · Zvanični PDF',
    excerpt: 'Petlja omogućava da se isti niz naredbi ponovi više puta – zadati broj puta (for) ili dok je uslov ispunjen (while).',
  },
  5: {
    id: 5, icon: '📗', title: 'Matematika 7, Udžbenik', publisher: 'Zavod za udžbenike',
    loc: 'Lekcija: Prizma, str. 140–146', status: 'Verifikovan izvor · Zvanični PDF',
    excerpt: 'Površina prizme jednaka je zbiru površina dveju osnova i omotača: P = 2B + M, a zapremina V = B · H.',
  },
};

export const TOPIC_TITLES = {
  pitagora: 'Pitagorina teorema',
  linearne: 'Linearne jednačine',
  prizma: 'Zapremina i površina prizme',
  petlje: 'Osnovne petlje i algoritmi',
  opste: 'Opšte pitanje iz gradiva',
};

export function detectTopic(text) {
  const s = cyrToLat(text).toLowerCase();
  if (/pitagor|hipotenuz|katet|pravougl/.test(s)) return 'pitagora';
  if (/linearn|jednačin|jednacin/.test(s)) return 'linearne';
  if (/prizm|zapremin|površin|povrsin|omotač/.test(s)) return 'prizma';
  if (/petlj|algorit|\bfor\b|\bwhile\b|program/.test(s)) return 'petlje';
  return 'opste';
}

export function findTag(text) {
  const m = text.match(/@[a-zčćšđžа-шђјљњћџ-]+/gi) || [];
  return m.map((t) => cyrToLat(t).toLowerCase()).find((t) => TAGS[t]) || null;
}

export function stripTag(text) {
  const m = text.match(/@[a-zčćšđžа-шђјљњћџ-]+/gi) || [];
  const raw = m.find((t) => TAGS[cyrToLat(t).toLowerCase()]);
  if (!raw) return text;
  return text.replace(raw, '').replace(/\s+/g, ' ').trim();
}

/* ---------- Mentor responses ----------
   Block types: p | formula | q (guiding question) | steps | list | tip  */
const R = {
  pitagora: {
    '@vodi-me': [
      { t: 'p', text: 'Odlično pitanje, Marko! Neću ti odmah dati gotov odgovor – hajde da do njega dođemo zajedno. 🙂' },
      { t: 'p', text: 'Pravougli trougao ima dve **katete** (a i b) koje zaklapaju prav ugao i **hipotenuzu** c – najdužu stranicu, naspram pravog ugla. U udžbeniku piše da između kvadrata nad tim stranicama postoji posebna veza [1].' },
      { t: 'q', label: 'Potpitanje 1', text: 'Ako znaš dužine obe katete, kako bi pomoću njihovih kvadrata mogao da izračunaš **c²**?' },
      { t: 'q', label: 'Potpitanje 2', text: 'Kada dobiješ c², koju računsku operaciju treba da primeniš da bi dobio samu dužinu **c**?' },
      { t: 'tip', text: 'Probaj na primeru a = 3 cm i b = 4 cm i napiši mi svoj odgovor. Ako zapneš, kucaj @korak-po-korak.' },
    ],
    default: [
      { t: 'p', text: '**Pitagorina teorema** opisuje vezu između stranica pravouglog trougla [1]:' },
      { t: 'formula', text: 'c² = a² + b²' },
      { t: 'p', text: 'Ovde su **a** i **b** katete (stranice koje zaklapaju prav ugao), a **c** je hipotenuza – najduža stranica, naspram pravog ugla. Pogledaj crtež trougla desno, u panelu izvora.' },
      { t: 'p', text: 'U Zbirci zadataka imaš vežbe za primenu teoreme u zadacima [2].' },
      { t: 'tip', text: 'Želiš da proveriš razumevanje? Kucaj @ispitaj-me ili @vodi-me.' },
    ],
    '@korak-po-korak': [
      { t: 'p', text: 'Rešićemo zadatak iz Zbirke korak po korak [2]: katete su a = 6 cm i b = 8 cm.' },
      { t: 'steps', items: [
        '**Uoči stranice:** a i b su katete, tražimo hipotenuzu c.',
        '**Zapiši pravilo:** c² = a² + b² [1].',
        '**Uvrsti vrednosti:** c² = 6² + 8² = 36 + 64 = 100.',
        '**Izračunaj koren:** c = √100 = 10 cm.',
        '**Proveri:** hipotenuza (10 cm) je najduža stranica ✓',
      ] },
      { t: 'tip', text: 'Sada probaj sam: a = 5 cm, b = 12 cm. Koliko je c?' },
    ],
    '@primer': [
      { t: 'p', text: 'Evo primera iz svakodnevnog života 🪜' },
      { t: 'p', text: 'Merdevine su naslonjene na zid. Donji kraj je **3 m** od zida, a vrh dodiruje zid na visini od **4 m**. Zid, pod i merdevine čine pravougli trougao, pa važi pravilo c² = a² + b² [1].' },
      { t: 'formula', text: 'c² = 3² + 4² = 9 + 16 = 25  →  c = 5 m' },
      { t: 'p', text: 'Merdevine su dugačke 5 m. Slične zadatke naći ćeš u Zbirci [2].' },
    ],
    '@ukratko': [
      { t: 'list', items: [
        'Važi samo za **pravougli** trougao.',
        'Katete: a i b · Hipotenuza: c (najduža stranica).',
        'Pravilo: **c² = a² + b²** [1].',
        'Kateta: a² = c² − b².',
      ] },
    ],
    '@jednostavnije': [
      { t: 'p', text: 'Zamisli trougao sa jednim „ćoškom" kao ugao sveske – to je prav ugao. 📐' },
      { t: 'p', text: 'Ako nad svakom stranicom nacrtaš kvadrat, onda su **dva manja kvadrata zajedno velika kao najveći** [1]. Zato pišemo c² = a² + b².' },
    ],
    '@detaljno': [
      { t: 'p', text: 'Prema udžbeniku (str. 112–115), Pitagorina teorema glasi: u pravouglom trouglu kvadrat nad hipotenuzom jednak je zbiru kvadrata nad katetama [1].' },
      { t: 'formula', text: 'c² = a² + b²   ·   a² = c² − b²   ·   b² = c² − a²' },
      { t: 'p', text: '**Obrnuta teorema:** ako za stranice trougla važi c² = a² + b², trougao je pravougli. Tako možeš proveriti da li je trougao pravougli.' },
      { t: 'p', text: 'Primena: računanje dijagonale pravougaonika i kvadrata, visine jednakokrakog trougla i rastojanja. Zadaci za vežbu: Zbirka, str. 84 [2].' },
    ],
    '@ispitaj-me': [
      { t: 'p', text: 'Proverimo šta znaš! Odgovori na pitanja redom 📝' },
      { t: 'q', label: 'Pitanje 1', text: 'Koja stranica pravouglog trougla je hipotenuza?' },
      { t: 'q', label: 'Pitanje 2', text: 'Katete su 6 cm i 8 cm. Koliko je c²?' },
      { t: 'q', label: 'Pitanje 3', text: 'Da li trougao sa stranicama 5, 6 i 7 cm može biti pravougli? Zašto?' },
      { t: 'tip', text: 'Pravilo je u udžbeniku [1] ako ti zatreba podsetnik.' },
    ],
    '@ispravi-me': [
      { t: 'p', text: 'Pošalji mi svoj postupak i zajedno ćemo pronaći grešku. 🔍 Za početak, evo najčešćih grešaka:' },
      { t: 'list', items: [
        '❌ c = a + b  →  ✅ c² = a² + b² [1]',
        '❌ Zaboravljen koren na kraju (c = 100 umesto c = 10).',
        '❌ Hipotenuza zamenjena katetom.',
      ] },
    ],
  },
  linearne: {
    default: [
      { t: 'p', text: 'Rešimo zajedno jednačinu **3x + 5 = 20**, korak po korak [3].' },
      { t: 'steps', items: [
        '**Cilj:** da x ostane sam na jednoj strani.',
        '**Oduzmi 5 od obe strane:** 3x + 5 − 5 = 20 − 5  →  3x = 15 [3].',
        '**Podeli obe strane sa 3:** x = 15 : 3  →  x = 5.',
        '**Provera:** 3 · 5 + 5 = 20 ✓',
      ] },
      { t: 'tip', text: 'Probaj sam: 2x − 7 = 9. Pošalji mi rešenje!' },
    ],
    '@vodi-me': [
      { t: 'p', text: 'Uzmimo jednačinu 3x + 5 = 20. Pravilo iz udžbenika kaže da se jednačina ne menja ako na obe strane uradimo istu operaciju [3].' },
      { t: 'q', label: 'Potpitanje 1', text: 'Šta treba da uradiš sa **+5** da bi na levoj strani ostalo samo 3x?' },
      { t: 'q', label: 'Potpitanje 2', text: 'Kada dobiješ 3x = 15, kojom operacijom dolaziš do x?' },
    ],
    '@detaljno': [
      { t: 'p', text: '**Linearna jednačina sa jednom nepoznatom** je jednakost oblika **ax + b = 0** (gde je a ≠ 0), u kojoj se nepoznata x pojavljuje samo u prvom stepenu [3].' },
      { t: 'p', text: 'Rešiti jednačinu znači pronaći vrednost nepoznate x za koju leva i desna strana postaju jednake. Pri tome koristimo **ekvivalentne transformacije** [3].' },
    ],
    '@primer': [
      { t: 'p', text: 'Evo kako postavljamo jednačinu iz tekstualnog zadatka: *„Zbir tri uzastopna broja je 36. Koji su to brojevi?"* [3]' },
      { t: 'steps', items: [
        '**Označi nepoznatu:** neka je najmanji broj x, pa su sledeća dva x + 1 i x + 2.',
        '**Postavi jednačinu:** x + (x + 1) + (x + 2) = 36  →  3x + 3 = 36.',
        '**Reši:** 3x = 33  →  x = 11. Traženi brojevi su 11, 12 i 13.',
      ] },
      { t: 'tip', text: 'Provera: 11 + 12 + 13 = 36 ✓' },
    ],
  },
  prizma: {
    default: [
      { t: 'p', text: 'Za prizmu koristimo dve formule [5]:' },
      { t: 'formula', text: 'P = 2B + M     V = B · H' },
      { t: 'p', text: '**B** je površina osnove, **M** površina omotača, a **H** visina prizme. Kod trostrane prizme osnova je trougao, pa B računamo kao površinu trougla.' },
    ],
    '@detaljno': [
      { t: 'p', text: '**Prizma** je geometrijsko telo ograničeno dvema podudarnim paralelnim osnovama (mnogouglovima) i bočnim stranama (pravougaonicima kod prave prizme) koje čine **omotač** [5].' },
      { t: 'list', items: [
        '**B** – površina jedne osnove.',
        '**M** – površina omotača (zbir površina svih bočnih strana).',
        '**H** – visina prizme (rastojanje između osnova).',
      ] },
    ],
    '@korak-po-korak': [
      { t: 'p', text: 'Izračunajmo površinu i zapreminu prave trostrane prizme čija je osnova pravougli trougao (a = 3 cm, b = 4 cm, c = 5 cm), a visina H = 10 cm [5]:' },
      { t: 'steps', items: [
        '**Površina osnove:** B = (a · b) / 2 = (3 · 4) / 2 = 6 cm².',
        '**Površina omotača:** M = (a + b + c) · H = 12 · 10 = 120 cm².',
        '**Ukupna površina:** P = 2B + M = 12 + 120 = 132 cm² [5].',
        '**Zapremina:** V = B · H = 6 · 10 = 60 cm³ [5].',
      ] },
    ],
  },
  petlje: {
    default: [
      { t: 'p', text: '**Petlja** ponavlja iste naredbe više puta [4].' },
      { t: 'list', items: [
        '**for** – kada znamo koliko puta ponavljamo (npr. brojanje od 1 do 10).',
        '**while** – ponavljamo dok je uslov ispunjen (npr. dok korisnik ne unese 0).',
      ] },
      { t: 'formula', text: 'for i in range(1, 11):\n    print(i)' },
    ],
    '@detaljno': [
      { t: 'p', text: 'U algoritmima i programiranju, **petlja** (ciklus) služi da izbegnemo ručno ponavljanje istih naredbi [4].' },
      { t: 'list', items: [
        'Biraj **for** kada unapred znaš broj ponavljanja (npr. 10 koraka ili prolazak kroz listu).',
        'Biraj **while** kada ponavljanje zavisi od uslova koji se menja tokom rada programa.',
      ] },
    ],
    '@primer': [
      { t: 'p', text: 'Evo primera **for** petlje koja ispisuje brojeve od 1 do 10 [4]:' },
      { t: 'formula', text: 'for i in range(1, 11):\n    print(i)' },
      { t: 'tip', text: 'Pazi: range(1, 11) ide od 1 zaključno sa 10 (gornja granica 11 se ne uključuje).' },
    ],
  },
  opste: {
    default: [
      { t: 'p', text: 'U ovom PoC-u imam pripremljeno gradivo za 7. razred: Pitagorina teorema, linearne jednačine, prizma (Matematika) i petlje (Informatika).' },
      { t: 'p', text: 'Odgovaram isključivo na osnovu odobrenih školskih materijala i uvek navodim izvor [1]. Probaj, na primer: „Šta je Pitagorina teorema?"' },
    ],
  },
};

const TAG_INTRO = {
  '@ukratko': 'Ukratko:',
  '@detaljno': 'Detaljnije objašnjenje, uz oslonac na udžbenik:',
  '@jednostavnije': 'Objasniću ti što jednostavnije:',
  '@primer': 'Evo konkretnog primera:',
  '@ispitaj-me': 'Pre nego što te ispitam, podsetimo se gradiva:',
  '@vodi-me': 'Vodiću te kroz potpitanja:',
  '@korak-po-korak': 'Idemo korak po korak:',
  '@ispravi-me': 'Pošalji mi svoj postupak, a evo pravila po kome proveravam:',
};

export function getMentorReply(text) {
  const topic = detectTopic(text);
  const tag = findTag(text);
  const bank = R[topic];
  let blocks = (tag && bank[tag]) || bank.default;
  if (tag && !bank[tag]) blocks = [{ t: 'p', text: `**${TAG_INTRO[tag]}**` }, ...blocks];
  const json = JSON.stringify(blocks);
  const cites = [...new Set((json.match(/\[(\d)\]/g) || []).map((c) => Number(c[1])))].sort();
  return {
    topic,
    topicTitle: TOPIC_TITLES[topic],
    subject: topic === 'petlje' ? 'Informatika' : 'Matematika',
    tag,
    blocks,
    cites,
  };
}

/* ---------- Feed ---------- */
export const INITIAL_FEED = [
  {
    id: 'f1', grade: '7. razred', subject: 'Matematika', time: 'Pre 2 sata', author: 'Učenik',
    title: 'Pitagorina teorema i primena u zadacima', tags: ['@vodi-me', '@primer', '@ispitaj-me'],
    summary: 'Prošli smo uvođenje teoreme kroz pravougli trougao, računanje nepoznate katete i proveru kroz praktičan primer.',
    questions: 3, sources: 3, sourceLabel: 'Zavod za udžbenike',
    prompt: '@vodi-me Kako da nađem nepoznatu hipotenuzu u pravouglom trouglu?',
    sessionQuestions: [
      'Šta je Pitagorina teorema i za koji trougao važi?',
      'Kako da nađem nepoznatu hipotenuzu u pravouglom trouglu?',
      'Kako se Pitagorina teorema primenjuje na zadatak sa merdevinama?',
    ],
    sessionPrompts: [
      'Šta je Pitagorina teorema i za koji trougao važi?',
      '@vodi-me Kako da nađem nepoznatu hipotenuzu u pravouglom trouglu?',
      '@primer Kako se Pitagorina teorema primenjuje na zadatak sa merdevinama?',
    ],
    lessons: ['Pravougli trougao (katete i hipotenuza)', 'Pitagorina teorema (c² = a² + b²)', 'Računanje nepoznate stranice', 'Primena u zadacima iz svakodnevnog života'],
    focus: 'Kako da prepoznam šta je hipotenuza, a šta kateta i kako da izračunam nepoznatu stranicu.',
  },
  {
    id: 'f2', grade: '7. razred', subject: 'Matematika', time: 'Juče', author: 'Učenica',
    title: 'Rešavanje linearnih jednačina', tags: ['@detaljno', '@korak-po-korak', '@primer'],
    summary: 'Detaljno objašnjen postupak sa prebacivanjem članova i ekvivalentnim transformacijama na konkretnim zadacima.',
    questions: 3, sources: 4, sourceLabel: 'Zbirka zadataka',
    prompt: '@korak-po-korak Kako se rešava linearna jednačina?',
    sessionQuestions: [
      'Šta je linearna jednačina?',
      'Kako se rešava jednačina?',
      'Kako da postavim jednačinu iz tekstualnog zadatka?',
    ],
    sessionPrompts: [
      '@detaljno Šta je linearna jednačina?',
      '@korak-po-korak Kako se rešava jednačina?',
      '@primer Kako da postavim jednačinu iz tekstualnog zadatka?',
    ],
    lessons: ['Linearna jednačina sa jednom nepoznatom', 'Ekvivalentne transformacije jednačina', 'Postupak rešavanja linearne jednačine', 'Tekstualni zadaci i jednačine'],
    focus: 'Kako da postavim jednačinu iz tekstualnog zadatka.',
  },
  {
    id: 'f3', grade: '7. razred', subject: 'Informatika', time: 'Juče', author: 'Učenik',
    title: 'Osnovne petlje i algoritmi', tags: ['@detaljno', '@primer'],
    summary: 'Kako funkcionišu petlje for i while sa primerima brojanja i uslova.',
    questions: 3, sources: 1, sourceLabel: 'Informatika (7. razred)',
    prompt: '@detaljno Kako funkcionišu petlje for i while u algoritmima?',
    sessionQuestions: [
      'Šta je petlja u algoritmima i kada se koristi?',
      'Koja je razlika između petlji for i while?',
      'Kako da napišem petlju koja broji od 1 do 10?',
    ],
    sessionPrompts: [
      '@detaljno Šta je petlja u algoritmima i kada se koristi?',
      'Koja je razlika između petlji for i while?',
      '@primer Kako da napišem petlju koja broji od 1 do 10?',
    ],
    lessons: ['Pojam algoritma i ponavljanja', 'Petlja for (poznat broj ponavljanja)', 'Petlja while (ponavljanje dok važi uslov)', 'Primeri brojanja i provere uslova'],
    focus: 'Kada treba da izaberem for, a kada while petlju u zadatku.',
  },
  {
    id: 'f4', grade: '7. razred', subject: 'Matematika', time: '18. nov', author: 'Učenica',
    title: 'Zapremina i površina prizme', tags: ['@korak-po-korak', '@detaljno'],
    summary: 'Formule za bazu i omotač, računanje površine trostrane prizme kroz korake.',
    questions: 3, sources: 2, sourceLabel: 'Udžbenik + Zbirka',
    prompt: '@korak-po-korak Kako se računa zapremina i površina prizme?',
    sessionQuestions: [
      'Od kojih delova se sastoji prizma?',
      'Kako se računa površina osnove i omotača trostrane prizme?',
      'Kako da povežem formule za površinu i zapreminu prizme u zadatku?',
    ],
    sessionPrompts: [
      '@detaljno Od kojih delova se sastoji prizma?',
      '@korak-po-korak Kako se računa površina osnove i omotača trostrane prizme?',
      'Kako da povežem formule za površinu i zapreminu prizme u zadatku?',
    ],
    lessons: ['Elementi prizme (osnova, omotač, visina)', 'Površina prizme (P = 2B + M)', 'Zapremina prizme (V = B · H)', 'Zadaci sa trostranom prizmom'],
    focus: 'Kako da izračunam površinu osnove i omotača trostrane prizme korak po korak.',
  },
];

export const TOPIC_LESSONS = {
  pitagora: ['Pravougli trougao (katete i hipotenuza)', 'Pitagorina teorema (c² = a² + b²)', 'Računanje nepoznate hipotenuze i katete', 'Primena u zadacima'],
  linearne: ['Linearna jednačina sa jednom nepoznatom', 'Ekvivalentne transformacije jednačina', 'Postupak rešavanja linearne jednačine', 'Provera rešenja'],
  prizma: ['Elementi prizme', 'Površina prizme (P = 2B + M)', 'Zapremina prizme (V = B · H)'],
  petlje: ['Pojam algoritma i ponavljanja', 'Petlja for', 'Petlja while'],
  opste: ['Osnovni pojmovi iz gradiva', 'Primena pravila na primerima'],
};

export function buildStructuredPrompt(card) {
  const qs = (card.sessionQuestions && card.sessionQuestions.length)
    ? card.sessionQuestions
    : [stripTag(card.prompt) || card.title];
  const lessons = (card.lessons && card.lessons.length) ? card.lessons : [card.title];
  const gradeGen = card.grade.replace(/razred$/i, 'razreda');
  const qLines = qs.map((q, i) => `${i + 1}) ${q}`).join('\n');
  const focus = card.focus || qs[qs.length - 1];

  return [
    {
      key: 'kontekst',
      title: 'KONTEKST',
      hint: 'Ko pita i šta je već obrađeno – daje mentoru razred, predmet i tok učenja.',
      body: `Učenik sam ${gradeGen}, predmet: ${card.subject}. U sesiji učenja postavljao/la sam ova pitanja:\n${qLines}\nObrađene lekcije: ${lessons.join(' → ')}.`,
    },
    {
      key: 'zadatak',
      title: 'ZADATAK',
      hint: 'Šta tačno tražiš – jasan, jedan cilj.',
      body: `Napravi jedan objedinjen pregled koji povezuje ove lekcije, redom od osnovnih pojmova ka složenijim. Posebno razjasni: ${focus} Na kraju postavi jedno pitanje za proveru razumevanja.`,
    },
    {
      key: 'format',
      title: 'FORMAT',
      hint: 'Kako želiš odgovor – @tagovi biraju stil (ukratko, korak-po-korak, primer...).',
      body: card.tags.join(' '),
    },
    {
      key: 'ogranicenja',
      title: 'OGRANIČENJA',
      hint: 'Pravila igre – držanje gradiva, citiranje izvora, bez gotovih rešenja.',
      body: `Koristi samo gradivo za ${card.grade} (${card.subject}) i uz svaku tvrdnju navedi izvor [n]. Ne daj odmah gotovo rešenje – vodi me kroz razumevanje.`,
    },
  ];
}

export function formatFullPromptText(card) {
  return buildStructuredPrompt(card)
    .map((sec) => `${sec.title}\n${sec.body}`)
    .join('\n\n');
}

export const SAVED = [
  { title: 'Pitagorina teorema', tag: '@primer', prompt: '@primer Šta je Pitagorina teorema?' },
  { title: 'Linearne jednačine', tag: '@korak-po-korak', prompt: '@korak-po-korak Kako se rešava linearna jednačina?' },
];

export const LIBRARY = [
  { title: 'Matematika 7, Udžbenik', publisher: 'Zavod za udžbenike', subject: 'Matematika', type: 'Zvanični PDF', pages: '212 str.', status: 'ok' },
  { title: 'Zbirka zadataka iz matematike za 7. razred', publisher: 'Zavod za udžbenike', subject: 'Matematika', type: 'Zvanični PDF', pages: '168 str.', status: 'ok' },
  { title: 'Matematika 7 – udžbenik sa zbirkom', publisher: 'Klett', subject: 'Matematika', type: 'Partnerski PDF', pages: '196 str.', status: 'ok' },
  { title: 'Informatika i računarstvo 7', publisher: 'Zavod za udžbenike', subject: 'Informatika', type: 'Zvanični PDF', pages: '120 str.', status: 'ok' },
  { title: 'Program nastave i učenja za 7. razred (uzorak)', publisher: 'Službeni glasnik RS', subject: 'Svi predmeti', type: 'Nastavni program', pages: '—', status: 'ok' },
  { title: 'Obrazovni standardi – kraj obaveznog obrazovanja (uzorak)', publisher: 'ZVKOV', subject: 'Svi predmeti', type: 'Standardi', pages: '—', status: 'ok' },
  { title: 'Fizika 7', publisher: 'Novi Logos', subject: 'Fizika', type: 'Partnerski PDF', pages: '144 str.', status: 'review' },
  { title: 'Hemija 7', publisher: 'BIGZ školstvo', subject: 'Hemija', type: 'Partnerski PDF', pages: '—', status: 'pending' },
];
