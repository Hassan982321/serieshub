'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, RefreshCw, Save, Upload, Plus, Trash2 } from 'lucide-react';

type SeriesRecord = {
  id: string;
  slug: string;
  title: string;
  overview?: string;
  genres: string[];
  platform?: string[];
  published: boolean;
  featured?: boolean;
  [key: string]: unknown;
};
type RankingRecord = { id: string; title: string; series: string[]; published: boolean };
type Files = Record<string, unknown>;

const FILES = ['series.json', 'rankings.json', 'genres.json', 'platforms.json', 'advertisements.json', 'settings.json'];

export default function AdminDashboard() {
  const [files, setFiles] = useState<Files>({});
  const [selected, setSelected] = useState('series.json');
  const [status, setStatus] = useState('Start the local admin utility, then connect.');
  const [connected, setConnected] = useState(false);
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState('');

  const load = useCallback(async () => {
    try {
      const response = await fetch('http://127.0.0.1:4317/api/files');
      if (!response.ok) throw new Error('Could not load local files');
      const result = await response.json() as { files: Files };
      setFiles(result.files);
      setEditor(JSON.stringify(result.files[selected], null, 2));
      setConnected(true);
      setStatus('Connected to local JSON content.');
    } catch {
      setConnected(false);
      setStatus('Local utility not running. Start it with: npm run admin');
    }
  }, [selected]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (files[selected] !== undefined) setEditor(JSON.stringify(files[selected], null, 2));
  }, [selected, files]);

  const series = Array.isArray(files['series.json']) ? files['series.json'] as SeriesRecord[] : [];
  const rankings = Array.isArray(files['rankings.json']) ? files['rankings.json'] as RankingRecord[] : [];

  const save = async (name = selected, valueText = editor) => {
    try {
      const value: unknown = JSON.parse(valueText);
      const response = await fetch('http://127.0.0.1:4317/api/save', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, value }),
      });
      const result = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error || 'Save failed');
      setStatus(result.message || 'Saved.');
      await load();
    } catch (error: unknown) {
      setStatus(`Save failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const updateSeries = (next: SeriesRecord[]) => {
    setFiles((old) => ({ ...old, 'series.json': next }));
    setEditor(JSON.stringify(next, null, 2));
  };

  const edit = (id: string, patch: Partial<SeriesRecord>) => {
    updateSeries(series.map((item) => item.id === id ? { ...item, ...patch } : item));
  };

  const remove = (id: string) => {
    if (confirm('Delete this series?')) updateSeries(series.filter((item) => item.id !== id));
  };

  const addManual = () => {
    const title = prompt('Series title?');
    if (!title) return;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (series.some((item) => item.slug === slug)) {
      setStatus('Slug already exists.');
      return;
    }
    updateSeries([...series, {
      id: `local-${Date.now()}`,
      slug,
      title,
      overview: 'Add a series overview.',
      genres: [],
      platform: [],
      published: false,
      featured: false,
    }]);
  };

  const importAll = async (file?: File) => {
    if (!file) return;
    try {
      const payload: unknown = JSON.parse(await file.text());
      const response = await fetch('http://127.0.0.1:4317/api/import', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error || 'Import failed');
      setStatus(result.message || 'Import complete.');
      await load();
    } catch (error: unknown) {
      setStatus(`Import failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  return (
    <main className="page-shell admin-page">
      <div className="section-kicker">Local development utility · localhost only</div>
      <h1 className="page-title">SeriesHub Admin</h1>
      <p className="page-description">Manage the JSON files exported with your next static website build. Files are written only by the local utility on your computer.</p>
      <div className="admin-status">
        <span className={connected ? 'status-dot on' : 'status-dot'} />
        {status}
        <button onClick={() => void load()}><RefreshCw size={14} /> Connect</button>
      </div>
      <div className="admin-stats">
        {[
          [series.length, 'Total series'],
          [series.filter((item) => item.published).length, 'Published'],
          [series.filter((item) => !item.published).length, 'Drafts'],
          [rankings.length, 'Ranking lists'],
          [series.filter((item) => item.featured).length, 'Featured'],
        ].map(([count, label]) => (
          <div key={String(label)}><strong>{count}</strong><span>{label}</span></div>
        ))}
      </div>
      <div className="admin-tabs">
        {FILES.map((file) => (
          <button className={selected === file ? 'active' : ''} key={file} onClick={() => setSelected(file)}>
            {file.replace('.json', '')}
          </button>
        ))}
      </div>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <h2>{selected}</h2>
          <div>
            <button className="admin-action" onClick={() => void save()}><Save size={14} /> Save JSON</button>
            <button className="admin-action" onClick={() => window.open('http://127.0.0.1:4317/api/export', '_blank')}><Download size={14} /> Export all</button>
            <label className="admin-action">
              <Upload size={14} /> Import
              <input type="file" accept="application/json,.json" hidden onChange={(event) => void importAll(event.target.files?.[0])} />
            </label>
          </div>
        </div>
        {selected === 'series.json' && (
          <>
            <div className="admin-toolbar">
              <button className="admin-action red" onClick={addManual}><Plus size={14} /> Add manually</button>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filter saved series..." />
            </div>
            <div className="admin-series-list">
              {series.filter((item) => !search || item.title.toLowerCase().includes(search.toLowerCase())).map((item) => (
                <div className="admin-series" key={item.id}>
                  <div><strong>{item.title}</strong><span>/{item.slug}</span></div>
                  <label><input type="checkbox" checked={!!item.published} onChange={(event) => edit(item.id, { published: event.target.checked })} /> Published</label>
                  <label><input type="checkbox" checked={!!item.featured} onChange={(event) => edit(item.id, { featured: event.target.checked })} /> Featured</label>
                  <button className="icon-action" onClick={() => remove(item.id)} aria-label={`Delete ${item.title}`}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          </>
        )}
        {selected !== 'series.json' && <p className="admin-help">Edit this JSON file below. The local utility validates the structure and creates a backup before overwriting.</p>}
        <textarea className="json-editor" value={editor} onChange={(event) => setEditor(event.target.value)} spellCheck={false} />
        <div className="admin-panel-foot">
          <button className="admin-action red" onClick={() => void save()}><Save size={14} /> Validate & save</button>
          <button className="admin-action" onClick={() => setEditor(JSON.stringify(files[selected] ?? {}, null, 2))}>Reset editor</button>
        </div>
      </div>
      <div className="admin-panel">
        <h2>Publishing workflow</h2>
        <ol className="admin-steps">
          <li>Edit content and save JSON.</li>
          <li>Run <code>npm run validate</code>.</li>
          <li>Run <code>npm run build</code> to regenerate static pages in <code>out/</code>.</li>
          <li>Commit and push to GitHub; Cloudflare Pages deploys automatically.</li>
        </ol>
      </div>
      <p className="admin-help">SeriesHub content is maintained manually. Verify artwork rights, trailer ownership and regional streaming availability before publishing.</p>
    </main>
  );
}
