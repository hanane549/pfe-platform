import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import Layout from '../../components/Layout';

const CARDS = [
  ['students', 'Étudiants inscrits', 'linear-gradient(135deg,#7C6CF6,#8B5CF6)'],
  ['teams_confirmed', 'Équipes confirmées', 'linear-gradient(135deg,#3B82F6,#38BDF8)'],
  ['themes_published', 'Thèmes publiés', 'linear-gradient(135deg,#34D399,#10B981)'],
  ['supervisors', 'Encadrants actifs', 'linear-gradient(135deg,#C04BE8,#EC4899)'],
];
const BAR_COLORS = ['#6366F1', '#3B82F6', '#34D399', '#F87171'];

export function StatCards({ s, keys }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 16 }}>
      {keys.map(([k, label, bg]) => (
        <div key={k} className="card" style={{ background: bg, color: '#fff', position: 'relative', overflow: 'hidden', minHeight: 90 }}>
          <span style={{ position: 'absolute', right: -20, top: -20, width: 90, height: 90, borderRadius: '50%', background: 'rgba(255,255,255,.18)' }} />
          <div style={{ fontSize: 34, fontWeight: 800, fontFamily: 'Sora' }}>{s[k]}</div>
          <div style={{ fontSize: 12 }}>{label}</div>
        </div>
      ))}
    </div>
  );
}

export default function Tableau() {
  const [s, setS] = useState(null);
  const [req, setReq] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/assignments/stats/').then((r) => setS(r.data));
    api.get('/assignments/requests/').then((r) => setReq(r.data)).catch(() => {});
  }, []);
  if (!s) return <Layout title="Tableau de bord" />;

  const pct = s.teams_confirmed ? Math.round((s.submitted / s.teams_confirmed) * 100) : 0;
  const top = req.map((t) => ({ title: t.title, n: t.candidates.length }))
    .sort((a, b) => b.n - a.n).slice(0, 4);
  const max = Math.max(1, ...top.map((t) => t.n));
  const C = 2 * Math.PI * 38;

  const activity = [
    [`${s.teams_confirmed} équipe(s) confirmée(s)`, '#8B5CF6'],
    [`${s.themes_published} thème(s) publié(s)`, '#34D399'],
    [`${s.assigned} affectation(s) enregistrée(s)`, '#3B82F6'],
    [`${s.themes_to_review} thème(s) à examiner`, '#F87171'],
  ];

  return (
    <Layout title="Tableau de bord" subtitle="Vue d'ensemble de la campagne PFE 2026/2027"
            action={<button className="btn btn-indigo" onClick={() => navigate('/admin/annonces')}>Publier une annonce</button>}>
      <StatCards s={s} keys={CARDS} />
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        <div className="card" style={{ flex: 1 }}>
          <h3 style={{ fontSize: 14 }}>Période de choix</h3>
          <p style={{ color: 'var(--muted)', fontSize: 12 }}>
            {s.period ? (s.period.is_open ? 'Se termine le ' + new Date(s.period.ends_at).toLocaleString('fr-FR') : 'Période clôturée') : 'Aucune période'}
          </p>
          <div style={{ background: '#E4E6FA', borderRadius: 99, height: 6 }}>
            <div style={{ width: `${pct}%`, height: 6, borderRadius: 99, background: '#6366F1' }} />
          </div>
          <p style={{ color: 'var(--muted)', fontSize: 12 }}>{s.submitted} équipes sur {s.teams_confirmed} ont soumis leurs 3 choix.</p>
        </div>
        <div className="card" style={{ flex: 1 }}>
          <h3 style={{ fontSize: 14 }}>À traiter</h3>
          {[[`${s.themes_to_review} thèmes à examiner`, '#F59E0B'], [`${s.teams_pending} équipes sans confirmation complète`, '#F59E0B'], [`${s.assigned} affectations enregistrées`, '#E4E6FA']].map(([t, c]) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '10px 0', fontWeight: 600, fontSize: 13 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />{t}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 16 }}>
        <div className="card" style={{ flex: 1.3 }}>
          <h3 style={{ fontSize: 14 }}>Thèmes les plus demandés</h3>
          {top.length === 0 && <p style={{ color: 'var(--muted)' }}>Aucun choix soumis.</p>}
          {top.map((t, i) => (
            <div key={t.title} style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '12px 0', fontSize: 12 }}>
              <span style={{ width: 110, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</span>
              <div style={{ flex: 1, background: '#EEF0FF', borderRadius: 99, height: 6 }}>
                <div style={{ width: `${(t.n / max) * 100}%`, height: 6, borderRadius: 99, background: BAR_COLORS[i % 4] }} />
              </div>
              <strong>{t.n}</strong>
            </div>
          ))}
        </div>
        <div className="card" style={{ flex: 1, textAlign: 'center' }}>
          <h3 style={{ fontSize: 14, textAlign: 'left' }}>Choix soumis</h3>
          <svg width="110" height="110" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="38" fill="none" stroke="#F9A8D4" strokeWidth="10" />
            <circle cx="50" cy="50" r="38" fill="none" stroke="#8B5CF6" strokeWidth="10"
                    strokeDasharray={`${(pct / 100) * C} ${C}`} strokeLinecap="round" transform="rotate(-90 50 50)" />
            <text x="50" y="56" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1F2340">{pct}%</text>
          </svg>
          <div style={{ color: 'var(--muted)', fontSize: 11 }}>{s.submitted} sur {s.teams_confirmed} équipes</div>
        </div>
        <div className="card" style={{ flex: 1 }}>
          <h3 style={{ fontSize: 14 }}>Activité récente</h3>
          {activity.map(([t, c]) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '12px 0', fontSize: 12 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />{t}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}