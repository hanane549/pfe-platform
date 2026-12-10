import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import Layout, { Avatar } from '../../components/Layout';

export default function MesEquipes() {
  const [teams, setTeams] = useState([]);
  const navigate = useNavigate();
  useEffect(() => { api.get('/assignments/my-teams/').then((r) => setTeams(r.data)); }, []);

  return (
    <Layout title="Mes équipes" subtitle={`${teams.length} équipes sur 3 places utilisées`}>
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><strong>Capacité d'encadrement</strong><span>{teams.length} / 3</span></div>
        <div style={{ background: 'var(--border)', borderRadius: 99, height: 8, marginTop: 8 }}>
          <div style={{ width: `${(teams.length / 3) * 100}%`, height: 8, borderRadius: 99, background: 'var(--indigo)' }} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {teams.map((t) => (
          <div key={t.team} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><h3>Équipe {String(t.team).padStart(2, '0')}</h3><span className="tag tag-green">Affectée</span></div>
            <div style={{ color: 'var(--muted)', marginBottom: 8 }}>{t.theme}</div>
            {t.members.map((m) => (
             <div key={m.email} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 0' }}>
             <Avatar name={m.name || m.email} size={28} /> {m.name || m.email}
             </div>
             ))}
            <button className="btn btn-secondary" style={{ marginTop: 10 }} onClick={() => navigate('/encadrant/messagerie')}>Ouvrir la conversation</button>
          </div>
        ))}
      </div>
    </Layout>
  );
}