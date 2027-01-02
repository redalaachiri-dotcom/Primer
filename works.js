// L'ouvrage du jour : le nom vient de cette liste, le texte et la photo viennent de Wikipédia et de Wikimedia Commons.
'use strict';
(root => {
  const LIST = `Millau Viaduct|Forth Bridge|Golden Gate Bridge|Brooklyn Bridge|Tacoma Narrows Bridge (1940)|Akashi Kaikyo Bridge|Sydney Harbour Bridge|Garabit viaduct|Pont du Gard|The Iron Bridge|Øresund Bridge|Pont de Normandie|Rio–Antirrio Bridge|Salginatobel Bridge|Ponte Morandi|Quebec Bridge|Firth of Tay Bridge|Hoover Dam|Channel Tunnel|Gotthard Base Tunnel|Eiffel Tower|Burj Khalifa|Sydney Opera House|Hagia Sophia|Pantheon, Rome|Florence Cathedral|Great Wall of China|Panama Canal|Suez Canal|Three Gorges Dam|Itaipu Dam|Delta Works|Mohammed VI Bridge|Hong Kong–Zhuhai–Macau Bridge|Confederation Bridge|Humber Bridge|Severn Bridge|Clifton Suspension Bridge|Menai Suspension Bridge|Britannia Bridge|Royal Albert Bridge|Tower Bridge|Rialto Bridge|Ponte Vecchio|Charles Bridge|Stari Most|Alcántara Bridge|Zhaozhou Bridge|Khaju Bridge|Si-o-se-pol|Glenfinnan Viaduct|Landwasser Viaduct|Ganter Bridge|Sunniberg Bridge|Alamillo Bridge|Juscelino Kubitschek Bridge|Octavio Frias de Oliveira Bridge|Vasco da Gama Bridge|25 de Abril Bridge|Maria Pia Bridge|Dom Luís I Bridge|Great Belt Bridge|Helix Bridge|Millennium Bridge, London|Gateshead Millennium Bridge|Falkirk Wheel|Eads Bridge|George Washington Bridge|Verrazzano-Narrows Bridge|Chesapeake Bay Bridge–Tunnel|Mackinac Bridge|Sunshine Skyway Bridge|Bosphorus Bridge|Yavuz Sultan Selim Bridge|1915 Çanakkale Bridge|Duge Bridge|Chenab Rail Bridge|Howrah Bridge|Bandra–Worli Sea Link|Lupu Bridge|Chaotianmen Bridge|Danyang–Kunshan Grand Bridge|Seikan Tunnel|Thames Barrier|Maeslantkering|MOSE Project|Aswan High Dam|Grand Coulee Dam|Grande Dixence Dam|Malpasset Dam|Vajont Dam|Canal du Midi|CN Tower|Taipei 101|Willis Tower|Empire State Building|Gateway Arch|Atomium|Centre Pompidou|Sagrada Família|Pont Alexandre III|Pont Neuf|Pont de Bir-Hakeim|Viaur Viaduct|Silver Bridge|I-35W Mississippi River bridge|Hyatt Regency walkway collapse|Leaning Tower of Pisa|The Crystal Palace`.split('|').map(id => ({ id }));
  const SRC = /^https:\/\/upload\.wikimedia\.org\//, PAGE = /^https:\/\/(commons\.wikimedia|en\.wikipedia)\.org\//;
  const bare = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, '’').replace(/&quot;/g, '"').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim();
  const good = p => !!p && SRC.test(p.src) && PAGE.test(p.page) && p.w > 0 && p.h > 0;
  // la photo principale de l'article, avec son auteur et sa licence
  async function photo(title, call) {
    const q = o => call('en', new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', ...o }));
    const p = (await q({ redirects: '1', titles: title, prop: 'pageimages', piprop: 'name', pilicense: 'free' })).query?.pages?.[0]; if (!p?.pageimage) return null;
    const i = (await q({ titles: 'File:' + p.pageimage, prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '960', iiextmetadatafilter: 'Artist|LicenseShortName' })).query?.pages?.[0]?.imageinfo?.[0]; if (!i) return null;
    const by = bare(i.extmetadata?.Artist?.value).slice(0, 60), out = { src: i.thumburl || i.url, w: i.thumbwidth || i.width, h: i.thumbheight || i.height, page: i.descriptionurl, by, license: bare(i.extmetadata?.LicenseShortName?.value).slice(0, 30) };
    return good(out) ? out : null;
  }
  // l'ouvrage du jour ; si un article ou sa photo manque, le suivant de la liste. null : rien trouvé ; une panne de réseau remonte.
  async function get(day, at, know) {
    for (let k = 0; k < 4; k++) {
      const t = at(k), x = t && await know.get({ topic: 'Structures', title: t.id }); if (!x) continue;
      const p = await photo(t.id, know.call); if (!p) continue;
      const { area, ...rest } = x; return { ...rest, skill: 'hard', photo: p };
    }
    return null;
  }
  Object.assign(root, { Works: { LIST, good, photo, get } });
})(typeof window === 'undefined' ? module.exports : window);
