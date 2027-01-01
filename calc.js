// Calculs : chacun appartient à une des deux apps, et s'ouvre aussi dans les fiches qu'il concerne.
'use strict';
(root => {
  const fm = (v, d = 0) => v == null || !Number.isFinite(v) ? '–' : v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: Math.max(d, 2) });
  const pos = (v, ...k) => k.every(i => v[i] != null && v[i] >= 0), has = (v, ...k) => k.every(i => v[i] != null);
  const pc = v => fm(v) + '%';
  // unités : facteur vers l'unité de base (newton, pascal)
  const FORCE = { N: 1, daN: 10, kN: 1e3, MN: 1e6, kgf: 9.80665, tf: 9806.65 }, STRESS = { Pa: 1, kPa: 1e3, bar: 1e5, MPa: 1e6, GPa: 1e9, 'kgf/cm²': 98066.5, psi: 6894.757293168 };
  const big = v => { const a = Math.abs(v); return a && (a >= 1e7 || a < 1e-4) ? v.toExponential(3).replace('e+', '\u00a0×\u00a010^').replace('e-', '\u00a0×\u00a010^−').replace(/\^(−?\d+)/, (_, n) => [...n].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || '⁻').join('')).replace('10^', '10') : v.toLocaleString('en-GB', { maximumSignificantDigits: 6 }); };
  const convert = (table, v, from) => Object.entries(table).filter(([u]) => u !== from).map(([u, f]) => [u, v * table[from] / f]);
  // pente : le même angle en %, en ‰, en degrés et en 1 : n
  function slope(v, from) {
    const t = from === '%' ? v / 100 : from === '‰' ? v / 1000 : from === '°' ? Math.tan(v * Math.PI / 180) : 1 / v;
    return { '%': t * 100, '‰': t * 1000, '°': Math.atan(t) * 180 / Math.PI, '1 : n': t ? 1 / t : null };
  }
  const unit = (id, title, table, v, u) => ({ id, app: 'hard', group: 'Units', title, fields: [['v', 'Value', '', v], ['u', 'Unit', '', u, Object.keys(table)]], need: 'Enter a number.',
    run: x => x.v == null ? null : { out: convert(table, x.v, x.u).map(([k, r]) => [k, big(r), '']) } });

  const CALCS = [
    { id: 'evm', app: 'soft', title: 'Earned value', cards: ['cv', 'sv', 'cpi', 'spi', 'eac', 'etc', 'vac', 'tcpi'], need: 'Fill in all four fields with positive numbers.',
      fields: [['bac', 'BAC', 'Total budget', '100,000'], ['pv', 'PV', 'Planned value', '50,000'], ['ev', 'EV', 'Earned value', '40,000'], ['ac', 'AC', 'Actual cost', '50,000']],
      run(v) {
        if (!pos(v, 'bac', 'pv', 'ev', 'ac')) return null;
        const r = Core.evm(v), c = r.cv < 0 ? 'bad' : 'good', s = r.sv < 0 ? 'bad' : 'good', cost = r.cv < 0 ? 'Over budget' : r.cv ? 'Under budget' : 'On budget', time = r.sv < 0 ? 'Behind schedule' : r.sv ? 'Ahead of schedule' : 'On schedule';
        return { say: `${cost}, ${time.toLowerCase()}`, out: [['CV', fm(r.cv), cost, c], ['SV', fm(r.sv), time, s], ['CPI', fm(r.cpi, 2), 'EV / AC', r.cpi == null ? '' : c], ['SPI', fm(r.spi, 2), 'EV / PV', r.spi == null ? '' : s], ['EAC', fm(r.eac), 'Estimated final cost'], ['ETC', fm(r.etc), 'Left to spend'], ['VAC', fm(r.vac), 'Variance at the end', r.vac == null ? '' : r.vac < 0 ? 'bad' : 'good'], ['TCPI', fm(r.tcpi, 2), r.tcpi == null ? 'Budget already spent' : 'Needed on the rest']] };
      } },
    { id: 'pert', app: 'soft', title: 'Three-point estimate', cards: ['pert', 'tri', 'sigma'], need: 'O ≤ M ≤ P is required.',
      fields: [['o', 'O', 'Optimistic', '4'], ['m', 'M', 'Most likely', '6'], ['p', 'P', 'Pessimistic', '14']],
      run(v) { if (!pos(v, 'o', 'm', 'p') || v.o > v.m || v.m > v.p) return null; const r = Core.pert(v); return { out: [['PERT', fm(r.e), '(O + 4M + P) / 6'], ['Std deviation', fm(r.sd), '(P − O) / 6'], ['Triangular', fm(r.tri), '(O + M + P) / 3']] }; } },
    { id: 'emv', app: 'soft', title: 'Expected monetary value', cards: ['emv'], need: 'Probability from 0 to 100, and an impact. Use a minus sign for a threat.',
      fields: [['p', 'Probability', 'In %', '20'], ['i', 'Impact', 'Negative for a threat', '-10,000']],
      run: v => !has(v, 'p', 'i') || v.p < 0 || v.p > 100 ? null : { out: [['EMV', fm(v.p / 100 * v.i), v.i < 0 ? 'Threat' : 'Opportunity', v.i < 0 ? 'bad' : 'good']] } },
    { id: 'channels', app: 'soft', title: 'Communication channels', cards: ['canaux'], need: 'Enter a whole number of people.',
      fields: [['n', 'n', 'People, including you', '10']], run: v => pos(v, 'n') && Number.isInteger(v.n) ? { out: [['Channels', fm(v.n * (v.n - 1) / 2), 'n × (n − 1) / 2']] } : null },
    { id: 'change', app: 'hard', group: 'Calculations', title: 'Percentage change', cards: ['variation'], need: 'Enter two numbers; the old value cannot be zero.',
      fields: [['a', 'Old value', '', '80'], ['b', 'New value', '', '100']], run: v => has(v, 'a', 'b') && v.a ? { out: [['Change', (v.b > v.a ? '+' : '') + pc((v.b - v.a) / Math.abs(v.a) * 100), ''], ['Difference', fm(v.b - v.a), '']] } : null },
    { id: 'share', app: 'hard', group: 'Calculations', title: 'Share of a total', cards: ['pourcentage'], need: 'Enter two numbers; the total cannot be zero.',
      fields: [['a', 'Part', '', '30'], ['b', 'Total', '', '120']], run: v => has(v, 'a', 'b') && v.b ? { out: [['Share', pc(v.a / v.b * 100), '']] } : null },
    { id: 'three', app: 'hard', group: 'Calculations', title: 'Rule of three', cards: ['trois'], need: 'Enter three numbers; A cannot be zero.',
      fields: [['a', 'A', 'Known quantity', '3'], ['b', 'B', 'Its value', '12'], ['c', 'C', 'New quantity', '5']], run: v => has(v, 'a', 'b', 'c') && v.a ? { out: [['X', fm(v.b * v.c / v.a), 'B × C / A']] } : null },
    { id: 'discount', app: 'hard', group: 'Calculations', title: 'Price before discount', cards: ['remise'], need: 'Enter a price and a discount below 100%.',
      fields: [['p', 'Price paid', '', '80'], ['d', 'Discount', 'In %', '20']], run: v => pos(v, 'p', 'd') && v.d < 100 ? { out: [['Original price', fm(v.p / (1 - v.d / 100)), ''], ['Saved', fm(v.p / (1 - v.d / 100) - v.p), '']] } : null },
    { id: 'margin', app: 'hard', group: 'Calculations', title: 'Markup and margin', cards: ['marque'], need: 'Enter a cost and a price above zero.',
      fields: [['c', 'Cost', '', '50'], ['p', 'Price', '', '80']], run: v => pos(v, 'c', 'p') && v.c && v.p ? { out: [['Markup', pc((v.p - v.c) / v.c * 100), 'On the cost'], ['Margin', pc((v.p - v.c) / v.p * 100), 'On the price']] } : null },
    { id: 'roi', app: 'hard', group: 'Calculations', title: 'Return on investment', cards: ['roi'], need: 'Enter a cost above zero and a return.',
      fields: [['c', 'Cost', '', '1,000'], ['r', 'Return', '', '1,200']], run: v => pos(v, 'c', 'r') && v.c ? { out: [['ROI', pc((v.r - v.c) / v.c * 100), '', v.r < v.c ? 'bad' : 'good']] } : null },
    unit('force', 'Force', FORCE, '100', 'kN'), unit('stress', 'Stress and pressure', STRESS, '30', 'MPa'),
    { id: 'slope', app: 'hard', group: 'Units', title: 'Slope', need: 'Enter a slope above zero, below 90°.', fields: [['v', 'Value', '', '2.5'], ['u', 'Unit', '', '%', ['%', '‰', '°', '1 : n']]],
      run: v => pos(v, 'v') && v.v && !(v.u === '°' && v.v >= 90) ? { out: Object.entries(slope(v.v, v.u)).filter(([u]) => u !== v.u).map(([u, r]) => [u, u === '1 : n' ? '1 : ' + big(r) : big(r), '']) } : null },
  ];
  Object.assign(root, { Calc: { CALCS, convert, slope, FORCE, STRESS, big } });
})(typeof window === 'undefined' ? module.exports : window);
