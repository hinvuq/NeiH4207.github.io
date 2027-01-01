// Saves trips. Uses the page's shared database when there is one, otherwise this browser only.
// Documents: trips/<id> and trips/<id>/items/<id>. An item's `kind` is stop, book, cost, todo or note.

const KEY = 'chang:v1';
const clean = o => JSON.parse(JSON.stringify(o));
export const newId = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-5);

function localBackend() {
  let all = {}; const subs = new Set();
  try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private mode */ }
  const rows = col => Object.entries(all).filter(([p]) => p.startsWith(col + '/') && !p.slice(col.length + 1).includes('/')).map(([p, d]) => ({ ...d, id: p.slice(col.length + 1) }));
  return {
    kind: 'local',
    watch(col, next) { const f = () => next(rows(col), true); subs.add(f); queueMicrotask(f); return () => subs.delete(f); },
    async write(path, after) {
      if (after) all[path] = clean(after); else delete all[path];
      subs.forEach(f => f());
      try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { throw { code: 'full' }; }
    },
  };
}

function dbBackend(db) {
  const line = new Map(); // one write at a time per document
  const run = async (path, after, before) => {
    const ref = db.doc(path);
    const go = () => {
      if (!after) return ref.delete();
      if (!before) return ref.set(after);
      const diff = {};
      for (const k of new Set([...Object.keys(after), ...Object.keys(before)])) if (JSON.stringify(after[k]) !== JSON.stringify(before[k])) diff[k] = after[k] ?? null;
      return Object.keys(diff).length ? ref.update(diff) : undefined;
    };
    for (let n = 0; ; n++) try { return await go(); } catch (e) { // wait and retry only what can recover
      if (n > (e?.code === 'resource_exhausted' ? 3 : 0) || !['unavailable', 'resource_exhausted'].includes(e?.code)) throw e;
      await new Promise(r => setTimeout(r, 700 * 2 ** n + Math.random() * 500));
    }
  };
  return {
    kind: 'db',
    watch: (col, next, fail) => db.collection(col).onSnapshot(s => next(s.docs.map(d => ({ ...d.data(), id: d.id })), !s.metadata.fromCache), fail),
    write(path, after, before) {
      const p = (line.get(path) || Promise.resolve()).catch(() => {}).then(() => run(path, after && clean(after), before && clean(before)));
      line.set(path, p); return p;
    },
  };
}

export async function openStore() {
  if (!window.claude?.use) return localBackend();
  const db = await Promise.race([window.claude.use('db').catch(() => null), new Promise(r => setTimeout(r, 12000, null))]);
  return db ? dbBackend(db) : localBackend();
}

// Every change goes through here, so every change can be undone.
export class History {
  constructor(store, onError) { this.store = store; this.fail = onError; this.stack = []; }
  async commit(label, ops, keep = true) {
    ops = ops.filter(o => JSON.stringify(o.before ?? null) !== JSON.stringify(o.after ?? null));
    if (!ops.length) return;
    if (keep) { this.stack.push({ label, ops }); if (this.stack.length > 40) this.stack.shift(); }
    const todo = [...ops], bad = [], first = todo.shift(), one = async o => { try { await this.store.write(o.path, strip(o.after), strip(o.before)); } catch (e) { bad.push(e); } };
    await one(first); // the trip itself goes first, then a few at a time
    await Promise.all([1, 2, 3, 4].map(async () => { while (todo.length && !bad.length) await one(todo.shift()); }));
    if (bad.length) { if (keep) this.stack = this.stack.filter(s => s.ops !== ops); this.fail(bad[0]); return false; }
    return true;
  }
  async undo() {
    const last = this.stack.pop(); if (!last) return null;
    await this.commit('undo', last.ops.map(o => ({ path: o.path, before: o.after, after: o.before })), false);
    return last.label;
  }
}
const strip = o => { if (!o) return null; const { id, ...rest } = o; return rest; };
