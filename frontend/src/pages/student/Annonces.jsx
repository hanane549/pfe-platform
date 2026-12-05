import { useEffect, useState } from 'react';
import api from '../../api';
import Layout from '../../components/Layout';

async function download(url, name) {
  const r = await api.get(url.replace('/api', ''), { responseType: 'blob' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(r.data);
  a.download = name;
  a.click();
}

export default function Annonces() {
  const [anns, setAnns] = useState([]);
  const [docs, setDocs] = useState([]);

  useEffect(() => {
    api.get('/announcements/').then((r) => setAnns(r.data));
    api.get('/documents/').then((r) => setDocs(r.data));
  }, []);

  return (
    <Layout title="Annonces et documents" subtitle="Informations publiées par l'administration">
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          {anns.length === 0 && <div className="card">Aucune annonce.</div>}
          {anns.map((a) => (
            <div key={a.id} className="card" style={{ marginBottom: 14 }}>
              <span className="tag tag-amber">Annonce</span>
              <h3 style={{ marginTop: 8 }}>{a.title}</h3>
              <p style={{ color: 'var(--muted)' }}>{a.content}</p>
              <small>Publié le {new Date(a.created_at).toLocaleDateString('fr-FR')}</small>
              {a.file_url && <div style={{ marginTop: 8 }}><button className="btn btn-secondary" onClick={() => download(a.file_url, a.file_name)}>Pièce jointe : {a.file_name}</button></div>}
            </div>
          ))}
        </div>
        <div className="card" style={{ flex: 1 }}>
          <h3>Documents officiels</h3>
          {docs.length === 0 && <p style={{ color: 'var(--muted)' }}>Aucun document.</p>}
          {docs.map((d) => (
            <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span>{d.title}</span>
              <button className="btn btn-secondary" style={{ padding: '5px 14px' }} onClick={() => download(d.file_url, d.file_name)}>Télécharger</button>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}