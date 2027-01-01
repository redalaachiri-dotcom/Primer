// Synchronisation par un dépôt GitHub privé : un seul fichier, primer.json. La clé ne part que vers api.github.com.
'use strict';
(root => {
  const FILE = 'primer.json';
  class SyncError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
  class Remote {
    constructor({ repo, token }, fetcher = (...a) => fetch(...a)) { this.repo = repo; this.token = token; this.fetch = fetcher; }
    async req(path, opts = {}, accept = 'application/vnd.github+json') {
      let r;
      try {
        r = await this.fetch(`https://api.github.com/repos/${this.repo}${path}`, { cache: 'no-store', ...opts,
          headers: { Accept: accept, Authorization: `Bearer ${this.token}`, 'X-GitHub-Api-Version': '2022-11-28' } });
      } catch { throw new SyncError(0, 'Offline'); }
      if (r.ok) return r;
      throw new SyncError(r.status, { 401: 'The GitHub key is no longer valid', 403: 'The key cannot write here, or too many requests', 404: 'Repository not found, or the key has no access to it' }[r.status] || `GitHub error ${r.status}`);
    }
    async info() { return (await this.req('')).json(); }
    async read() {
      let f;
      try { f = await (await this.req(`/contents/${FILE}`)).json(); }
      catch (e) {
        if (e.status !== 404) throw e;
        await this.info(); // le dépôt existe-t-il ? sinon l'erreur remonte
        return { sha: null, data: Core.empty() };
      }
      // par l'empreinte : le texte lu est exactement celui que l'écriture remplacera
      const txt = await (await this.req(`/git/blobs/${f.sha}`, {}, 'application/vnd.github.raw')).text();
      let data; try { data = JSON.parse(txt); } catch {}
      if (!Core.isData(data)) throw new SyncError(-1, `${FILE} is unreadable: nothing was replaced`);
      return { sha: f.sha, data };
    }
    // les paquets de fiches, dossier packs/ ; seuls ceux qui ont changé sont téléchargés
    async packs(known) {
      let files;
      try { files = await (await this.req('/contents/packs')).json(); } catch (e) { if (e.status === 404) return {}; throw e; }
      const out = {};
      for (const f of files.filter(f => f.type === 'file' && f.name.endsWith('.json'))) {
        if (known[f.name]?.sha === f.sha) { out[f.name] = known[f.name]; continue; }
        let pack; try { pack = JSON.parse(await (await this.req(`/git/blobs/${f.sha}`, {}, 'application/vnd.github.raw')).text()); } catch (e) { if (e instanceof SyncError) throw e; }
        if (!Core.isPack(pack)) throw new SyncError(-1, `packs/${f.name} is unreadable`);
        out[f.name] = { sha: f.sha, pack };
      }
      return out;
    }
    async write(data, sha) {
      const bytes = new TextEncoder().encode(Core.text(data));
      let bin = ''; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
      await this.req(`/contents/${FILE}`, { method: 'PUT', body: JSON.stringify({ message: 'Update cards', content: btoa(bin), ...(sha ? { sha } : {}) }) });
    }
  }
  // lit, fusionne, renvoie ; si l'autre appareil a écrit entre-temps, recommence
  async function run(remote, store, wait = ms => new Promise(r => setTimeout(r, ms))) {
    for (let n = 0; ; n++) {
      const r = await remote.read();
      store.set(Core.merge(store.get(), r.data));
      const mine = store.get();
      if (Core.text(mine) === Core.text(r.data)) return;
      try { await remote.write(mine, r.sha); return; }
      catch (e) { if (![409, 422].includes(e.status) || n >= 4) throw e; await wait(400 * (n + 1)); }
    }
  }
  Object.assign(root, { Sync: { Remote, run, SyncError } });
})(typeof window === 'undefined' ? module.exports : window);
