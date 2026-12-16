import { useEffect, useState } from 'react';
import api from '../../api';
import Layout from '../../components/Layout';

const ROLES = { student: 'Étudiant', supervisor: 'Encadrant', admin: 'Administrateur' };
const EMPTY = { full_name: '', email: '', role: 'student', average: '', password: '' };
const overlay = { position: 'fixed', inset: 0, background: 'rgba(15,18,43,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 };

export default function Comptes() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [modal, setModal] = useState(null);   // null | { mode: 'create' | 'edit', id }
  const [form, setForm] = useState(EMPTY);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api.get('/auth/users/').then((r) => setUsers(r.data));
  useEffect(() => { load(); }, []);

  function validate() {
    if (!form.full_name.trim()) return 'Le nom complet est obligatoire.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Adresse e-mail invalide.';
    if (modal.mode === 'create' && form.password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères.';
    if (modal.mode === 'edit' && form.password && form.password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères.';
    if (form.role === 'student' && form.average !== '') {
      const v = Number(String(form.average).replace(',', '.'));
      if (Number.isNaN(v) || v < 0 || v > 20) return 'La note doit être comprise entre 0 et 20.';
    }
    return '';
  }

  async function save() {
    const e = validate();
    if (e) { setErr(e); return; }
    const body = { ...form, average: form.role === 'student' ? form.average : '' };
    try {
      if (modal.mode === 'create') {
        await api.post('/auth/users/create/', body);
        setMsg('Compte créé.');
      } else {
        if (!body.password) delete body.password;
        await api.patch(`/auth/users/${modal.id}/`, body);
        setMsg('Compte modifié.');
      }
      setModal(null); setForm(EMPTY); setErr(''); load();
    } catch (ex) { setErr(ex.response?.data?.detail || 'Erreur.'); }
  }

  const openCreate = () => { setForm(EMPTY); setErr(''); setModal({ mode: 'create' }); };
  const openEdit = (u) => {
    setForm({ full_name: u.full_name === u.email ? '' : u.full_name, email: u.email, role: u.role, average: u.average ?? '', password: '' });
    setErr(''); setModal({ mode: 'edit', id: u.id });
  };
  async function toggle(u) { await api.patch(`/auth/users/${u.id}/`, { is_active: !u.is_active }); load(); }

  const shown = users.filter((u) =>
    (u.full_name + u.email).toLowerCase().includes(q.toLowerCase()) && (!role || u.role === role));

  return (
    <Layout title="Comptes utilisateurs" subtitle="Étudiants et encadrants"
            action={<button className="btn btn-indigo" onClick={openCreate}>Créer un compte</button>}>
      {msg && <div className="tag tag-green" style={{ marginBottom: 12 }}>{msg}</div>}
      <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
        <input className="input" placeholder="Rechercher par nom ou e-mail" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Tous les rôles</option>
          {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead><tr style={{ textAlign: 'left', color: 'var(--muted)' }}><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Statut</th><th>Note</th><th></th></tr></thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.id} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 0' }}>{u.full_name}</td><td>{u.email}</td><td>{ROLES[u.role]}</td>
                <td><span className={`tag ${u.is_active ? 'tag-green' : 'tag-red'}`}>{u.is_active ? 'Actif' : 'Désactivé'}</span></td>
                <td>{u.average ?? '—'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn btn-secondary" style={{ padding: '5px 14px', marginRight: 6 }} onClick={() => openEdit(u)}>Modifier</button>
                  <button className={`btn ${u.is_active ? 'btn-danger' : 'btn-secondary'}`} style={{ padding: '5px 14px' }} onClick={() => toggle(u)}>{u.is_active ? 'Désactiver' : 'Activer'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div onClick={() => setModal(null)} style={overlay}>
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ width: 440, borderRadius: 18 }}>
            <h3>{modal.mode === 'create' ? 'Créer un compte' : 'Modifier le compte'}</h3>
            <label className="label">Nom complet</label>
            <input className="input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Nom et prénom" />
            <label className="label">E-mail universitaire</label>
            <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="prenom.nom@univ-boumerdes.dz" />
            <label className="label">Rôle</label>
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            {form.role === 'student' && (
              <>
                <label className="label">Note individuelle (0 à 20)</label>
                <input className="input" type="number" min="0" max="20" step="0.01" placeholder="Ex. 15.20"
                       value={form.average} onChange={(e) => setForm({ ...form, average: e.target.value })} />
              </>
            )}
            <label className="label">{modal.mode === 'create' ? 'Mot de passe (8 caractères minimum)' : 'Nouveau mot de passe (laisser vide pour ne pas changer)'}</label>
            <input className="input" type="text" autoComplete="new-password" value={form.password}
                   onChange={(e) => setForm({ ...form, password: e.target.value })} />
            {err && <div className="error">{err}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Annuler</button>
              <button className="btn btn-primary" onClick={save}>{modal.mode === 'create' ? 'Créer' : 'Enregistrer'}</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}