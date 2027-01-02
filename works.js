// L'ouvrage du jour. Les noms sont ici ; tools/works.js prépare textes et photos (Wikipédia, Wikimedia Commons) sur la branche « works ».
'use strict';
(root => {
  const LIST = `Millau Viaduct|Forth Bridge|Golden Gate Bridge|Brooklyn Bridge|Tacoma Narrows Bridge (1940)|Akashi Kaikyo Bridge|Sydney Harbour Bridge|Garabit viaduct|Pont du Gard|The Iron Bridge|Øresund Bridge|Pont de Normandie|Rio–Antirrio Bridge|Salginatobel Bridge|Ponte Morandi|Quebec Bridge|Tay Bridge|Hoover Dam|Channel Tunnel|Gotthard Base Tunnel|Eiffel Tower|Burj Khalifa|Sydney Opera House|Hagia Sophia|Pantheon, Rome|Florence Cathedral|Great Wall of China|Suez Canal|Three Gorges Dam|Itaipu Dam|Mohammed VI Bridge|Hong Kong–Zhuhai–Macau Bridge|Confederation Bridge|Humber Bridge|Severn Bridge|Clifton Suspension Bridge|Menai Suspension Bridge|Britannia Bridge|Royal Albert Bridge|Tower Bridge|Rialto Bridge|Ponte Vecchio|Charles Bridge|Stari Most|Alcántara Bridge|Zhaozhou Bridge|Khaju Bridge|Si-o-se-pol|Glenfinnan Viaduct|Landwasser Viaduct|Ganter Bridge|Sunniberg Bridge|Alamillo Bridge|Juscelino Kubitschek Bridge|Octavio Frias de Oliveira Bridge|Vasco da Gama Bridge|25 de Abril Bridge|Maria Pia Bridge|Dom Luís I Bridge|Great Belt Bridge|Helix Bridge|Millennium Bridge, London|Gateshead Millennium Bridge|Falkirk Wheel|Eads Bridge|George Washington Bridge|Verrazzano-Narrows Bridge|Chesapeake Bay Bridge–Tunnel|Mackinac Bridge|Sunshine Skyway Bridge|Bosphorus Bridge|Yavuz Sultan Selim Bridge|1915 Çanakkale Bridge|Duge Bridge|Chenab Rail Bridge|Howrah Bridge|Bandra–Worli Sea Link|Lupu Bridge|Chaotianmen Bridge|Danyang–Kunshan Grand Bridge|Seikan Tunnel|Thames Barrier|Maeslantkering|MOSE Project|Aswan High Dam|Grand Coulee Dam|Grande Dixence Dam|Malpasset Dam|Vajont Dam|Canal du Midi|Willis Tower|Empire State Building|Gateway Arch|Atomium|Sagrada Família|Pont Alexandre III|Pont Neuf|Pont de Bir-Hakeim|Viaur Viaduct|Silver Bridge|I-35W Mississippi River bridge|Hyatt Regency walkway collapse|Leaning Tower of Pisa|The Crystal Palace`.split('|').map(id => ({ id }));
  const BASE = 'https://raw.githubusercontent.com/redalaachiri-dotcom/Primer/works/', PAGE = /^https:\/\/(commons\.wikimedia|en\.wikipedia)\.org\//;
  const good = p => !!p && typeof p.src === 'string' && p.src.startsWith(BASE) && PAGE.test(p.page) && p.w > 0 && p.h > 0;
  const whole = x => !!x && typeof x.id === 'string' && !!x.en?.title && !!x.en.body && good(x.photo);
  // l'ouvrage du jour ; s'il n'a pas pu être préparé, le suivant de la liste. Une panne de réseau remonte.
  async function get(at) {
    const r = await fetch(BASE + 'works.json', { signal: AbortSignal.timeout(12000), credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!r.ok) throw new Error('Works answered ' + r.status);
    const all = await r.json();
    for (let k = 0; k < 12; k++) { const x = all.items?.[at(k)?.id]; if (whole(x)) return x; }
    return null;
  }
  Object.assign(root, { Works: { LIST, BASE, good, get } });
})(typeof window === 'undefined' ? module.exports : window);
