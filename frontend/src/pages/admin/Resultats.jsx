import { useEffect, useState } from 'react';
import api from '../../api';
import Layout from '../../components/Layout';

export default function Resultats() {
  const [ov, setOv] = useState([]);
  const [un, setUn] = useState({ teams: [], free_themes: [] });
  const [pick, setPick] = useState({});
  const [msg, setMsg] = useState('');

  function load() {
    api.get('/assignments/overview/').then((r) => setOv(r.data));
    api.get('/assignments/unassigned/').then((r) => setUn(r.data));
  }
  useEffect(load, []);

  async function assign(team) {
    try {
      await api.post('/assignments/assign/', { team, theme: Number(pick[team]) });
      setMsg('Thème attribué.'); load();
    } catch (e) { setMsg(e.response?.data?.detail || 'Erreur.'); }
  }
  const done = ov.filter((t) => t.theme);

  return (
    <Layout title="Résultats d'affectation" subtitle="Attribution automatique et équipes non affectées">
      {msg && <div className="tag tag-green" style={{ marginBottom: 12 }}>{msg}</div>}
      <div className="card" style={{ marginBottom: 16 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ textAlign: 'left', color: 'var(--muted)' }}><th>Équipe</th><th>Membres</th><th>Thème attribué</th><th>Encadrant</th></tr></thead>
          <tbody>
            {done.map((t) => (
              <tr key={t.team} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 0' }}>Équipe {String(t.team).padStart(2, '0')}</td>
                <td>{t.members.join(', ')}</td><td>{t.theme}</td><td>{t.supervisor}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {done.length === 0 && <p style={{ color: 'var(--muted)' }}>Aucune affectation pour le moment.</p>}
      </div>
      {un.teams.length > 0 && (
        <div className="card" style={{ border: '1px solid var(--amber)' }}>
          <span className="tag tag-amber">{un.teams.length} équipe(s) non affectée(s)</span>
          {un.teams.map((t) => (
            <div key={t.team} style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 12 }}>
              <span style={{ flex: 1 }}>Équipe {t.team} : {t.members.join(', ')}</span>
              <select className="input" style={{ width: 280 }} value={pick[t.team] || ''} onChange={(e) => setPick({ ...pick, [t.team]: e.target.value })}>
                <option value="">Choisir un thème libre</option>
                {un.free_themes.map((f) => <option key={f.theme} value={f.theme}>{f.title}</option>)}
              </select>
              <button className="btn btn-indigo" disabled={!pick[t.team]} onClick={() => assign(t.team)}>Attribuer un thème</button>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}