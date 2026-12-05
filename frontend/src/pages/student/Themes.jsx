import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import Layout from '../../components/Layout';

function useCountdown(endsAt) {
  const [left, setLeft] = useState(null);
  useEffect(() => {
    if (!endsAt) return;
    const tick = () => setLeft(Math.max(0, new Date(endsAt) - new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);
  if (left === null) return null;
  const s = Math.floor(left / 1000);
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60];
}

export default function Themes() {
  const [themes, setThemes] = useState([]);
  const [period, setPeriod] = useState(null);
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/themes/published/').then((r) => setThemes(r.data));
    api.get('/assignments/period/current/').then((r) => setPeriod(r.data)).catch(() => {});
  }, []);

  const cd = useCountdown(period && period.is_open ? period.ends_at : null);
  const filtered = themes.filter((t) =>
    (t.title + t.supervisor_email).toLowerCase().includes(q.toLowerCase()));
  const groups = {};
  filtered.forEach((t) => { (groups[t.supervisor_email] ||= []).push(t); });

  return (
    <Layout title="Thèmes publiés"
            subtitle={`${themes.length} thèmes publiés, à classer par équipe de 3 étudiants`}
            action={<input className="input" style={{ width: 260 }} placeholder="Rechercher un thème ou un encadrant" value={q} onChange={(e) => setQ(e.target.value)} />}>
      <div className="card" style={{ background: 'linear-gradient(90deg,#6366F1,#EC4899)', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <strong style={{ fontSize: 17 }}>{period && period.is_open ? 'À toi de jouer !' : 'Période de choix'}</strong>
          <div style={{ opacity: 0.9 }}>{period && period.is_open ? 'Classe tes 3 thèmes avant la fin de la période' : 'Aucune période ouverte pour le moment'}</div>
        </div>
        {cd && (
          <div style={{ display: 'flex', gap: 8 }}>
            {['h', 'min', 's'].map((u, i) => (
              <div key={u} style={{ background: 'rgba(255,255,255,.2)', borderRadius: 10, padding: '6px 12px', textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: 20 }}>{String(cd[i]).padStart(2, '0')}</div>
                <small>{u}</small>
              </div>
            ))}
          </div>
        )}
        <button className="btn btn-indigo" onClick={() => navigate('/etudiant/equipe')}>Classer mes thèmes</button>
      </div>
      <div className="card">
        {Object.keys(groups).length === 0 && <div style={{ color: 'var(--muted)' }}>Aucun thème publié.</div>}
        {Object.entries(groups).map(([sup, list]) => (
          <div key={sup} style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '12px 0' }}>
            <div style={{ width: 200, fontWeight: 700 }}>{sup}<br /><small style={{ color: 'var(--muted)' }}>{list.length} thème(s)</small></div>
            <div style={{ flex: 1 }}>
              {list.map((t) => (
                <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
                  <span style={{ flex: 1 }}>{t.title}</span>
                  {t.domain && <span className="tag" style={{ background: '#EEF0FF', color: 'var(--indigo-dark)', marginRight: 12 }}>{t.domain}</span>}
                  <button className="btn btn-secondary" style={{ padding: '5px 14px' }} onClick={() => navigate(`/etudiant/themes/${t.id}`)}>Détails</button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}