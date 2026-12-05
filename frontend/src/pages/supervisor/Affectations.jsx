import { useEffect, useState } from 'react';
import api from '../../api';
import Layout from '../../components/Layout';

export default function Affectations() {
  const [teams, setTeams] = useState([]);
  const [form, setForm] = useState({ title: '', domain: '', description: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => api.get('/assignments/my-teams/').then((r) => setTeams(r.data));
  useEffect(() => { load(); }, []);

  async function propose() {
    try {
      await api.post('/themes/propose/', form);
      setMsg({ type: 'ok', text: 'Thème proposé. Il sera visible après publication.' });
      setForm({ title: '', domain: '', description: '' });
    } catch (e) {
      setMsg({ type: 'err', text: e.response?.data?.non_field_errors?.[0] || e.response?.data?.detail || 'Erreur (3 thèmes maximum).' });
    }
  }

  return (
    <Layout title="Mes affectations" subtitle={`${teams.length} équipes sur 3 places utilisées`}>
      {teams.map((t) => (
        <div key={t.team} className="card" style={{ marginBottom: 14 }}>
          <span className="tag tag-green">Affectation automatique</span>
          <h3 style={{ marginTop: 8 }}>{t.theme}</h3>
          <div style={{ color: 'var(--muted)' }}>Équipe : {t.members.map((m) => m.name || m.email).join(', ')}</div>
          <p style={{ color: 'var(--muted)' }}>Affectation faite automatiquement. La conversation privée est créée automatiquement.</p>
        </div>
      ))}
      {teams.length === 0 && <div className="card" style={{ marginBottom: 14 }}>Aucune équipe affectée pour le moment.</div>}
      <div className="card">
        <h3>Proposer un thème</h3>
        {msg.text && <div className={msg.type === 'ok' ? 'tag tag-green' : 'error'} style={{ marginTop: 10 }}>{msg.text}</div>}
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ flex: 1 }}><label className="label">Titre</label>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Titre du thème" /></div>
          <div style={{ flex: 1 }}><label className="label">Domaine</label>
            <input className="input" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} placeholder="Ex. Intelligence artificielle" /></div>
        </div>
        <label className="label">Description</label>
        <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Décrivez les objectifs et les technologies attendues" />
        <p style={{ color: 'var(--muted)' }}>Le thème reste invisible aux étudiants jusqu'à sa publication par l'administration.</p>
        <button className="btn btn-indigo" disabled={!form.title || !form.description} onClick={propose}>Proposer</button>
      </div>
    </Layout>
  );
}