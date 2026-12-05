import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import Layout from '../../components/Layout';

export default function Suivi() {
  const [team, setTeam] = useState(null);
  const [prefs, setPrefs] = useState([]);
  const [period, setPeriod] = useState(null);
  const [assign, setAssign] = useState(null);

  useEffect(() => {
    api.get('/teams/mine/').then((r) => setTeam(r.data)).catch(() => {});
    api.get('/assignments/preferences/').then((r) => setPrefs(r.data)).catch(() => {});
    api.get('/assignments/period/current/').then((r) => setPeriod(r.data)).catch(() => {});
    api.get('/assignments/mine/').then((r) => setAssign(r.data[0] || null)).catch(() => {});
  }, []);

  const steps = [
    ['Équipe confirmée', 'Les trois membres ont accepté.', team && team.status === 'confirmed'],
    ['Demande soumise', 'Classement des 3 thèmes enregistré.', prefs.length === 3],
    ['Période clôturée', 'Traitée automatiquement à la clôture.', period && !period.is_open],
    ['Thème attribué', 'Selon la meilleure note de l\'équipe.', !!assign],
    ['Messagerie ouverte', 'Disponible avec l\'encadrant.', !!assign],
  ];

  return (
    <Layout title="Suivi de la demande"
            action={assign && <span className="tag tag-green">Affectée</span>}>
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
        <div className="card" style={{ flex: 1 }}>
          <h3>Avancement</h3>
          {steps.map(([t, d, done]) => (
            <div key={t} style={{ display: 'flex', gap: 12, marginTop: 14 }}>
              <span style={{ width: 14, height: 14, borderRadius: 99, marginTop: 3, background: done ? 'var(--green)' : 'var(--border)' }} />
              <div><strong>{t}</strong><div style={{ color: 'var(--muted)' }}>{d}</div></div>
            </div>
          ))}
        </div>
        <div className="card" style={{ flex: 1 }}>
          <h3>Affectation</h3>
          {assign ? (
            <>
              <div className="label">Thème</div><strong>{assign.title}</strong>
              <div className="label">Encadrant</div><strong>{assign.supervisor}</strong>
              <div style={{ marginTop: 16 }}><Link to="/etudiant/messagerie"><button className="btn btn-secondary">Ouvrir la messagerie</button></Link></div>
            </>
          ) : <p style={{ color: 'var(--muted)' }}>Aucun thème attribué pour le moment.</p>}
        </div>
      </div>
    </Layout>
  );
}