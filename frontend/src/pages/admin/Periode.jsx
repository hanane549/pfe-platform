import { useEffect, useState } from 'react';
import api from '../../api';
import Layout from '../../components/Layout';

export default function Periode() {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const load = () => api.get('/assignments/stats/').then((r) => setS(r.data));
  useEffect(() => { load(); }, []);
  const call = async (url, ok) => {
    try { await api.post(url); setMsg(ok); } catch (e) { setMsg(e.response?.data?.detail || 'Erreur.'); }
    load();
  };
  if (!s) return <Layout title="Période de choix" />;
  const p = s.period;
  const fmt = (d) => new Date(d).toLocaleString('fr-FR');

  return (
    <Layout title="Période de choix" subtitle="Les équipes classent trois thèmes pendant 72 heures"
            action={p && <span className={`tag ${p.is_open ? 'tag-green' : 'tag-amber'}`}>{p.is_open ? 'Ouverte' : 'Clôturée'}</span>}>
      {msg && <div className="tag tag-green" style={{ marginBottom: 12 }}>{msg}</div>}
      <div style={{ display: 'flex', gap: 20 }}>
        <div className="card" style={{ flex: 1 }}>
          <h3>Paramètres</h3>
          <label className="label">Début de la période</label>
          <div className="input">{p ? fmt(p.started_at) : '—'}</div>
          <label className="label">Fin automatique (72 h)</label>
          <div className="input">{p ? fmt(p.ends_at) : '—'}</div>
          <label className="label">Thèmes concernés</label>
          <div className="input">{s.themes_published} thèmes publiés</div>
          <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
            <button className="btn btn-indigo" onClick={() => call('/assignments/period/start/', 'Période ouverte.')}>Ouvrir la période</button>
            <button className="btn btn-danger" onClick={() => call('/assignments/close/', 'Période clôturée et traitement effectué.')}>Clôturer maintenant</button>
          </div>
        </div>
        <div className="card" style={{ flex: 1 }}>
          <h3>Avancement</h3>
          <div style={{ display: 'flex', gap: 40, marginTop: 12 }}>
            <div><div style={{ fontSize: 32, fontWeight: 800 }}>{s.submitted}</div>Demandes soumises</div>
            <div><div style={{ fontSize: 32, fontWeight: 800 }}>{s.teams_pending}</div>En attente de confirmation</div>
          </div>
          <p style={{ color: 'var(--muted)' }}>À la clôture, le traitement des demandes se lance automatiquement.</p>
        </div>
      </div>
    </Layout>
  );
}