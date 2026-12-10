import { useEffect, useState } from 'react';
import api from '../../api';
import Layout from '../../components/Layout';

const ROLES = { student: 'Étudiant', supervisor: 'Encadrant', admin: 'Administrateur' };

export default function Comptes() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ full_name: '', email: '', role: 'student', average: '' });
  const [msg, setMsg] = useState('');

  const load = () => api.get('/auth/users/').then((r) => setUsers(r.data));
  useEffect(() => { load(); }, []);

  async function create() {
    try {
      const r = await api.post('/auth/users/create/', form);
      setMsg(`Compte créé. Mot de passe temporaire : ${r.data.temporary_password}`);
      setModal(null); setForm({ full_name: '', email: '', role: 'student', average: '' }); load();
    } catch (e) { setMsg(e.response?.data?.detail || 'Erreur.'); }
  }
  async function toggle(u) { await api.patch(`/auth/users/${u.id}/`, { is_active: !u.is_active }); load(); }

  const shown = users.filter((u) =>
    (u.full_name + u.email).toLowerCase().includes(q.toLowerCase()) && (!role || u.role === role));

  return (
    <Layout title="Comptes utilisateurs" subtitle="Étudiants et encadrants"
            action={<button className="btn btn-indigo" onClick={() => setModal(true)}>Créer un compte</button>}>
      {msg && <div className="tag tag-green" style={{ marginBottom: 12 }}>{msg}</div>}
      <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
        <input className="input" placeholder="Rechercher par nom ou e-mail" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Tous les rôles</option>
          {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ textAlign: 'left', color: 'var(--muted)' }}><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Statut</th><th>Note</th><th></th></tr></thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.id} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 0' }}>{u.full_name}</td><td>{u.email}</td><td>{ROLES[u.role]}</td>
                <td><span className={`tag ${u.is_active ? 'tag-green' : 'tag-red'}`}>{u.is_active ? 'Actif' : 'Désactivé'}</span></td>
                <td>{u.average ?? '—'}</td>
                <td><button className={`btn ${u.is_active ? 'btn-danger' : 'btn-secondary'}`} style={{ padding: '5px 14px' }} onClick={() => toggle(u)}>{u.is_active ? 'Désactiver' : 'Activer'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <div onClick={() => setModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,18,43,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ width: 440, borderRadius: 18 }}>
            <h3>Créer un compte</h3>
            <label className="label">Nom complet</label>
            <input className="input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            <label className="label">E-mail universitaire</label>
            <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <label className="label">Rôle</label>
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            {form.role === 'student' && (<><label className="label">Note individuelle</label>
              <input className="input" placeholder="Ex. 15.20" value={form.average} onChange={(e) => setForm({ ...form, average: e.target.value })} /></>)}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
              <button className="btn btn-primary" onClick={create}>Créer</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}