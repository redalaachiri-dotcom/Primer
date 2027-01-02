// General knowledge : un article de Wikipédia au hasard, en anglais et en français :
// 3 fois sur 4 dans une liste de grands sujets, 1 fois sur 4 parmi les articles de qualité.
'use strict';
(root => {
  const TOPICS = {
    Science: 'Photosynthesis|DNA|Evolution|Atom|Gravity|Speed of light|Plate tectonics|Quantum mechanics|General relativity|Periodic table|Cell (biology)|Virus|Bacteria|Antibiotic|Vaccine|Entropy|Electromagnetism|Nuclear fusion|Radioactive decay|Photon|Higgs boson|Water cycle|Ozone layer|Greenhouse effect|Ocean current|Tide|Earthquake|Volcano|Tsunami|Lightning|Aurora|Fossil|Dinosaur|Coral reef|Human brain|Heart|Immune system|Sleep|Memory|Pi|Prime number|Golden ratio|Fibonacci sequence|Probability theory|Chaos theory|Pythagorean theorem|Zero|Infinity',
    Space: 'Big Bang|Black hole|Milky Way|Solar System|Sun|Moon|Mars|Jupiter|Saturn|Venus|Neutron star|Supernova|Exoplanet|Comet|Asteroid belt|Dark matter|Dark energy|Apollo 11|International Space Station|Hubble Space Telescope|James Webb Space Telescope|Voyager 1|Sputnik 1|Solar eclipse|Light-year',
    History: 'Ancient Egypt|Ancient Rome|Ancient Greece|Mesopotamia|Code of Hammurabi|Silk Road|Byzantine Empire|Ottoman Empire|Mongol Empire|Maya civilization|Inca Empire|Mali Empire|Al-Andalus|Islamic Golden Age|House of Wisdom|Crusades|Black Death|Renaissance|Age of Discovery|Protestant Reformation|Age of Enlightenment|French Revolution|American Revolution|Industrial Revolution|Haitian Revolution|World War I|Russian Revolution|Great Depression|World War II|Marshall Plan|Cold War|Cuban Missile Crisis|Decolonization|Berlin Wall|Apartheid|Magna Carta|Rosetta Stone|Library of Alexandria|Fall of Constantinople|Meiji Restoration|Treaty of Versailles|Universal Declaration of Human Rights',
    Geography: 'Amazon rainforest|Sahara|Nile|Mount Everest|Mariana Trench|Dead Sea|Great Barrier Reef|Antarctica|Himalayas|Andes|Grand Canyon|Lake Baikal|Suez Canal|Panama Canal|Strait of Gibraltar|Strait of Hormuz|Atlas Mountains|Gulf Stream|Ring of Fire|Equator|Prime meridian|Time zone|Iceland|Madagascar|Singapore|Galápagos Islands|Great Rift Valley|Venice|Istanbul|Fez, Morocco|Timbuktu|Samarkand|Kyoto|Aral Sea|Permafrost|Monsoon',
    'Architecture and engineering': 'Great Pyramid of Giza|Colosseum|Pantheon, Rome|Hagia Sophia|Alhambra|Great Wall of China|Taj Mahal|Notre-Dame de Paris|Eiffel Tower|Golden Gate Bridge|Millau Viaduct|Brooklyn Bridge|Akashi Kaikyo Bridge|Pont du Gard|Channel Tunnel|Hoover Dam|Three Gorges Dam|Burj Khalifa|Sagrada Família|Sydney Opera House|Machu Picchu|Petra|Angkor Wat|Roman concrete|Reinforced concrete|Prestressed concrete|Suspension bridge|Cable-stayed bridge|Arch|Dome|Aqueduct (water supply)|Leaning Tower of Pisa|Tacoma Narrows Bridge (1940)|Gustave Eiffel|Zaha Hadid|Le Corbusier|Gothic architecture|Delta Works',
    Technology: 'Printing press|Steam engine|Telephone|Light bulb|Transistor|Integrated circuit|Computer|Internet|World Wide Web|Global Positioning System|Laser|Radar|Television|Photography|Airplane|Wheel|Compass|Paper|Gunpowder|Penicillin|X-ray|Magnetic resonance imaging|Solar cell|Lithium-ion battery|Wind turbine|Nuclear power|Optical fiber|Artificial intelligence|Cryptography|Enigma machine|Turing machine|Blockchain|3D printing|Robot|Bicycle|Refrigerator|Barcode',
    'Economy and society': 'Inflation|Gross domestic product|Central bank|Supply and demand|Opportunity cost|Comparative advantage|Stock market|Bond (finance)|Compound interest|Tulip mania|Bretton Woods system|European Union|United Nations|World Trade Organization|International Monetary Fund|OPEC|Game theory|Prisoner\'s dilemma|Tragedy of the commons|Invisible hand|Keynesian economics|Globalization|Democracy|Separation of powers|Rule of law|Constitution|Human rights|Universal basic income|Gini coefficient|Human Development Index|Demographic transition|Urbanization|Nobel Prize|Olympic Games|FIFA World Cup|Red Cross',
    'Arts and literature': 'Mona Lisa|The Starry Night|Guernica (Picasso)|The Great Wave off Kanagawa|Sistine Chapel ceiling|Girl with a Pearl Earring|Impressionism|Cubism|Surrealism|Baroque|Bauhaus|Perspective (graphical)|Calligraphy|Louvre|One Thousand and One Nights|Epic of Gilgamesh|Iliad|Odyssey|Divine Comedy|Don Quixote|Hamlet|Les Misérables|War and Peace|The Little Prince|Muqaddimah|One Hundred Years of Solitude|Nineteen Eighty-Four|Haiku|Jazz|Opera|Symphony No. 9 (Beethoven)|The Four Seasons (Vivaldi)|Piano|Oud|Andalusi classical music|Film|Lumière brothers|Theatre of ancient Greece',
    'Ideas and philosophy': 'Socrates|Plato|Aristotle|Stoicism|Confucius|Averroes|Avicenna|René Descartes|Immanuel Kant|Friedrich Nietzsche|Existentialism|Utilitarianism|Scientific method|Occam\'s razor|Allegory of the cave|Ship of Theseus|Trolley problem|Categorical imperative|Empiricism|Rationalism|Epistemology|Ethics|Logic|Falsifiability|Hannah Arendt|Simone de Beauvoir|Zeno\'s paradoxes|Socratic method',
    People: 'Leonardo da Vinci|Isaac Newton|Albert Einstein|Marie Curie|Charles Darwin|Galileo Galilei|Nikola Tesla|Ada Lovelace|Alan Turing|Rosalind Franklin|Louis Pasteur|Al-Khwarizmi|Ibn al-Haytham|Ibn Battuta|Ibn Khaldun|Fatima al-Fihriya|Cleopatra|Alexander the Great|Julius Caesar|Genghis Khan|Saladin|Joan of Arc|Christopher Columbus|Ferdinand Magellan|Zheng He|Napoleon|Abraham Lincoln|Mahatma Gandhi|Nelson Mandela|Martin Luther King Jr.|Florence Nightingale|William Shakespeare|Ludwig van Beethoven|Wolfgang Amadeus Mozart|Vincent van Gogh|Frida Kahlo|Hypatia|Archimedes|Euclid|Katherine Johnson',
    'Nature and life': 'Blue whale|Octopus|Honey bee|Elephant|Cheetah|Emperor penguin|Giant panda|Komodo dragon|Axolotl|Tardigrade|Platypus|Bioluminescence|Bird migration|Hibernation|Metamorphosis|Symbiosis|Pollination|Food web|Biodiversity|Endangered species|Extinction event|Domestication of the dog|Giant sequoia|Olive|Argan oil|Coffee|Tea|Chocolate|Wheat|Rice|Potato|Salt|Honey|Fungus|Mycorrhiza|Seed bank|Cat|Horse',
  };
  const ALL = Object.entries(TOPICS).flatMap(([topic, l]) => l.split('|').map(title => ({ topic, title })));
  const EVERY = 15 * 60e3;
  // tirage sans répétition : quand tout a été vu, on recommence
  function pick(seen, rnd = Math.random) {
    let left = ALL.filter(x => !seen.includes(x.title)); const fresh = !left.length; if (fresh) left = ALL;
    return { ...left[Math.floor(rnd() * left.length)], fresh };
  }
  // l'introduction, coupée à une fin de phrase
  function cut(s, max = 480) {
    s = String(s || '').replace(/\[\d+\]/g, '').replace(/\(\s*[;,]\s*/g, '(').replace(/\s*\(\s*\)/g, '').replace(/\(\s+/g, '(').replace(/[ \t]+/g, ' ').replace(/\s+([,.])/g, '$1').trim();
    const out = []; let n = 0;
    for (const p of s.split(/\n+/).map(x => x.trim()).filter(Boolean)) { if (n && n + p.length > max) break; out.push(p); n += p.length; if (n > max * .55) break; }
    const t = out.join('\n\n'); if (t.length <= max) return t;
    const ends = [...t.slice(0, max).matchAll(/[a-zà-ÿ0-9)»”"\]]{2}[.!?](?=\s+[A-ZÀ-Þ«“"])/g)], e = ends.at(-1);
    return e && e.index > 120 ? t.slice(0, e.index + 3) : t.slice(0, t.lastIndexOf(' ', max)) + '…';
  }
  async function call(lang, q) {
    const r = await fetch(`https://${lang}.wikipedia.org/w/api.php?${q}`, { signal: AbortSignal.timeout(9000), credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!r.ok) throw new Error('Wikipedia answered ' + r.status);
    return r.json();
  }
  async function ask(lang, title) {
    const q = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', redirects: '1', titles: title, prop: 'extracts|description' + (lang === 'en' ? '|langlinks' : ''), exintro: '1', explaintext: '1', ...(lang === 'en' && { lllang: 'fr' }) });
    const p = (await call(lang, q)).query?.pages?.[0], body = cut(p?.extract);
    if (!p || p.missing || body.length < 60) return null;
    return { page: p, words: { title: p.title.replace(/ \([^)]*\)$/, ''), sub: '', body, url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}` } };
  }
  const wantFeatured = (rnd = Math.random) => rnd() < .25;
  // un article de qualité pas encore vu et traduit en français ; null si aucun
  async function featured(seen) {
    const q = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrsearch: 'incategory:"Featured articles"', gsrsort: 'random', gsrnamespace: '0', gsrlimit: '20', prop: 'langlinks', lllang: 'fr', lllimit: '20' });
    const l = (await call('en', q)).query?.pages?.filter(p => p.langlinks?.length && !seen.includes(p.title)) || [];
    return l.length ? { topic: 'Featured articles', title: l[Math.floor(Math.random() * l.length)].title } : null;
  }
  async function get({ topic, title }) {
    const en = await ask('en', title); if (!en) return null;
    const other = en.page.langlinks?.[0]?.title, fr = other ? await ask('fr', other).catch(() => null) : null;
    return { id: 'w-' + Array.from(new TextEncoder().encode(title), b => b.toString(36).padStart(2, '0')).join(''), type: 'memo', skill: 'soft', area: 'know', theme: topic, en: en.words, ...(fr && { fr: fr.words }) };
  }
  // gravure : une rosace de traits fins, comme sur un billet. Le thème donne le nombre de pétales, le titre donne le reste.
  function rosette(theme, title) {
    let h = 2166136261; for (const c of title) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
    const t = Object.keys(TOPICS).indexOf(theme), n = 5 + (t < 0 ? 12 : t), a = .16 + (h % 13) / 100, twist = .5 + (h >>> 5) % 10 / 10, m = 2 + (h >>> 9) % 3, out = [];
    for (let j = 0; j < 22; j++) {
      const R = 34 + j * 7, ph = j / 22 * Math.PI * twist, p = [];
      for (let i = 0; i < 240; i++) { const th = i / 240 * 2 * Math.PI, r = R * (1 + a * Math.cos(n * th + ph) + a * .4 * Math.cos(n * m * th - ph * 2)); p.push((r * Math.cos(th)).toFixed(1) + ' ' + (r * Math.sin(th)).toFixed(1)); }
      out.push('M' + p.join('L') + 'Z');
    }
    return `<svg class="rosette" viewBox="-260 -260 520 520" aria-hidden="true"><path d="${out.join('')}"/></svg>`;
  }
  Object.assign(root, { Know: { ALL, EVERY, pick, wantFeatured, featured, rosette, cut, call, get } });
})(typeof window === 'undefined' ? module.exports : window);
