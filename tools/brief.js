// Outils de l'édition écrite par Claude ; mode d'emploi dans tools/BRIEF.md.
//   node tools/brief.js read                  la date, les nouvelles récentes et ce qui a déjà été écrit
//   node tools/brief.js write brouillon.json  contrôle le brouillon puis l'écrit dans daily.json (branche claude/daily, dossier donné en 4e argument)
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { News } = require('../news.js'), { Daily } = require('../daily.js'), { Brief } = require('../brief.js');
const show = ref => { try { return JSON.parse(execFileSync('git', ['show', ref], { cwd: path.join(__dirname, '..'), stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1e8 })); } catch { return null; } };
const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
const news = News.read(show('origin/news:news.json')), last = show('origin/claude/daily:daily.json');
const past = [...(last && last.day !== day ? [{ day: last.day, url: last.news.url, title: last.news.en.title, pm: last.pm.en.title, bias: last.bias.en.name, word: last.word.id }] : []), ...(last?.past || [])].filter(p => p.day !== day).slice(0, 60);
const [, , what, draft, dir] = process.argv;
if (!news) { console.error('Nouvelles introuvables : lance d’abord « git fetch origin news ».'); process.exit(1); }
if (what === 'read') {
  const l = news.items.filter(i => i.text && Date.now() - i.at < 72 * 36e5);
  console.log(JSON.stringify({ day, already: last?.day === day, newsAt: new Date(news.at).toISOString(), news: l.map(({ feed, at, ...i }) => ({ ...i, at: new Date(at).toISOString() })), past }, null, 1));
} else if (what === 'write' && draft && dir) {
  const b = { ...JSON.parse(fs.readFileSync(draft, 'utf8')), v: 1, day, at: Date.now() }, out = Brief.faults(b, { News, Daily }), from = news.items.find(i => i.url === b.news?.url), low = s => String(s).toLowerCase();
  if (!from) out.push('news.url ne figure pas dans les nouvelles relevées'); else { if (from.source !== b.news.source) out.push('news.source doit être ' + from.source); if (from.topic !== b.news.topic) out.push('news.topic doit être ' + from.topic); }
  if (past.some(p => p.url === b.news?.url)) out.push('nouvelle déjà utilisée');
  if (past.some(p => low(p.word) === low(b.word?.id))) out.push('mot déjà utilisé');
  if (past.slice(0, 10).some(p => low(p.bias) === low(b.bias?.en?.name))) out.push('biais utilisé il y a moins de dix éditions');
  if (out.length) { console.error('À corriger :\n- ' + out.join('\n- ')); process.exit(1); }
  const { v, at, pm, bias, word } = b, n = b.news;
  fs.writeFileSync(path.join(dir, 'daily.json'), JSON.stringify({ v, day, at, news: { topic: n.topic, source: n.source, url: n.url, en: n.en, fr: n.fr }, pm: { en: pm.en, fr: pm.fr }, bias: { en: bias.en, fr: bias.fr }, word, past }, null, 1) + '\n');
  console.log('Édition du ' + day + ' prête.');
} else { console.error('Usage : node tools/brief.js read | write brouillon.json dossier'); process.exit(1); }
