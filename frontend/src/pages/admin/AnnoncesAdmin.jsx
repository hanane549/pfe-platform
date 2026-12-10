import { useEffect, useRef, useState } from 'react';
import api from '../../api';
import Layout from '../../components/Layout';

const TARGET = { all: 'Tous', student: 'Étudiants', supervisor: 'Encadrants' };

export default function AnnoncesAdmin() {
  const [anns, setAnns] = useState([]);
  const [docs, setDocs] = useState([]);
  const [f, setF] = useState({ title: '', target: 'all', content: '' });
  const [msg, setMsg] = useState('');
  const file = useRef();
  const [fileName, setFileName] = useState('');

  const load = () => {
    api.get('/announcements/').then((r) => setAnns(r.data));
    api.get('/documents/').then((r) => setDocs(r.data));
  };
  useEffect(load, []);

  async function publish() {
    const fd = new FormData();
    const attach = file.current.files[0];
    try {
      if (attach && !f.content) {          // document seul
        fd.append('title', f.title); fd.append('target', f.target); fd.append('file', attach);
        await api.post('/documents/', fd);
      } else {                              // annonce (pièce jointe facultative)
        fd.append('title', f.title); fd.append('target', f.target); fd.append('content', f.content);
        if (attach) fd.append('file', attach);
        await api.post('/announcements/', fd);
      }
      setMsg('Publié.'); setF({ title: '', target: 'all', content: '' }); 
    } catch (e) { setMsg(e.response?.data?.detail || 'Erreur.'); }file.current.value = ''; setFileName(''); load();
  }

  const recent = [...anns.map((a) => ({ t: a.title, target: a.target })), ...docs.map((d) => ({ t: d.title, target: d.target }))];

  return (
    <Layout title="Annonces et documents" subtitle="Publiez des informations pour les étudiants et les encadrants">
      {msg && <div className="tag tag-green" style={{ marginBottom: 12 }}>{msg}</div>}
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
        <div className="card" style={{ flex: 1 }}>
          <h3>Nouvelle publication</h3>
          <label className="label">Titre</label>
          <input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
          <label className="label">Public concerné</label>
          <select className="input" value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })}>
            {Object.entries(TARGET).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <label className="label">Contenu (laisser vide pour publier uniquement un document)</label>
          <textarea className="input" rows={3} value={f.content} onChange={(e) => setF({ ...f, content: e.target.value })} />
          <label className="label">Pièce jointe (PDF ou Word)</label>
          <input ref={file} type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }}
       onChange={(e) => setFileName(e.target.files[0]?.name || '')} />
<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
  <button type="button" className="btn btn-secondary" onClick={() => file.current.click()}>
    Choisir un fichier
  </button>
  <span style={{ color: 'var(--muted)' }}>
    {fileName
      ? (fileName.length > 30 ? fileName.slice(0, 27) + '...' : fileName)
      : 'Aucun fichier sélectionné'}
  </span>
  {fileName && (
    <button type="button" className="btn btn-danger" style={{ padding: '4px 10px' }}
            onClick={() => { file.current.value = ''; setFileName(''); }}>✕</button>
  )}
</div>
          <div><button className="btn btn-indigo" style={{ marginTop: 16 }} disabled={!f.title} onClick={publish}>Publier</button></div>
        </div>
        <div className="card" style={{ flex: 1 }}>
          <h3>Publications récentes</h3>
          {recent.map((r, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span>{r.t}</span><span className="tag tag-green">{TARGET[r.target]}</span>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}