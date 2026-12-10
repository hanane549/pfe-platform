import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import Layout from '../../components/Layout';
import { StatCards } from './Tableau';

const ST = {
  proposed: ['En attente', 'tag-amber'], validated: ['En attente', 'tag-amber'],
  published: ['Publié', 'tag-green'], rejected: ['Refusé', 'tag-red'],
  changes_requested: ['Modification demandée', 'tag-red'],
};
const CARDS = [
  ['to_review', 'À examiner', 'linear-gradient(135deg,#7C6CF6,#8B5CF6)'],
  ['themes_published', 'Publiés', 'linear-gradient(135deg,#3B82F6,#38BDF8)'],
  ['teams_confirmed', 'Équipes confirmées', 'linear-gradient(135deg,#34D399,#10B981)'],
  ['supervisors', 'Encadrants actifs', 'linear-gradient(135deg,#C04BE8,#EC4899)'],
];
const overlay = { position: 'fixed', inset: 0, background: 'rgba(15,18,43,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 };

export default function ThemesAdmin() {
  const [themes, setThemes] = useState([]);
  const [s, setS] = useState(null);
  const [view, setView] = useState(null);
  const [ask, setAsk] = useState(null);
  const [comment, setComment] = useState('');
  const [err, setErr] = useState('');
  const navigate = useNavigate();

  const load = () => {
    api.get('/themes/admin/').then((r) => setThemes(r.data));
    api.get('/assignments/stats/').then((r) => setS({ ...r.data, to_review: r.data.themes_to_review }));
  };
  useEffect(() => { load(); }, []);

  const open = (t) => ['proposed', 'validated'].includes(t.status);
  const pending = themes.filter(open).length;
  const sBtn = { padding: '4px 16px', fontSize: 12, display: 'block', marginBottom: 6, minWidth: 82 };

  async function publish(id) { await api.post(`/themes/admin/${id}/publish/`); load(); }

  async function sendComment() {
    if (ask.action === 'changes' && !comment.trim()) { setErr('Écrivez ce qui doit être corrigé.'); return; }
    try {
      await api.post(`/themes/admin/${ask.theme.id}/${ask.action}/`, { comment });
      setAsk(null); setComment(''); setErr(''); load();
    } catch (e) { setErr(e.response?.data?.detail || 'Erreur.'); }
  }

  const openAsk = (theme, action) => { setAsk({ theme, action }); setComment(''); setErr(''); };

  return (
    <Layout title="Thèmes proposés" subtitle={`${pending} proposition(s) à examiner`}
            action={<button className="btn btn-indigo" onClick={() => navigate('/admin/periode')}>Ouvrir la période de 72 h</button>}>
      {s && <StatCards s={s} keys={CARDS} />}
      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--muted)', fontSize: 12 }}>
              <th style={{ paddingBottom: 10 }}>Thème</th><th>Encadrant</th><th>Statut</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {themes.map((t) => {
              const [txt, cls] = ST[t.status] || [t.status, 'tag-amber'];
              return (
                <tr key={t.id} style={{ borderTop: '1px solid #EEF0FB' }}>
                  <td style={{ padding: '14px 0', maxWidth: 320 }}>{t.title}</td>
                  <td>{t.supervisor_name}</td>
                  <td><span className={`tag ${cls}`}>{txt}</span></td>
                  <td>
                    {open(t) && (
                      <>
                        <button className="btn btn-indigo" style={sBtn} onClick={() => publish(t.id)}>Publier</button>
                        <button className="btn btn-secondary" style={sBtn} onClick={() => openAsk(t, 'changes')}>Modifier</button>
                        <button className="btn btn-danger" style={sBtn} onClick={() => openAsk(t, 'reject')}>Refuser</button>
                      </>
                    )}
                    <button className="btn btn-secondary" style={{ ...sBtn, marginBottom: 0 }} onClick={() => setView(t)}>Voir</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {view && (
        <div style={overlay} onClick={() => setView(null)}>
          <div className="card" style={{ width: 520, maxHeight: '80vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <h3>{view.title}</h3>
              <span className={`tag ${(ST[view.status] || [])[1]}`}>{(ST[view.status] || [view.status])[0]}</span>
            </div>
            <div style={{ color: 'var(--muted)', margin: '6px 0 14px' }}>
              Proposé par {view.supervisor_name}{view.domain ? ` · ${view.domain}` : ''}
            </div>
            <div className="label">Description</div>
            <p style={{ whiteSpace: 'pre-wrap', marginTop: 0 }}>{view.description}</p>
            {view.admin_comment && (
              <>
                <div className="label">Remarque de l'administration</div>
                <p style={{ background: '#FEF3C7', borderRadius: 10, padding: 10, whiteSpace: 'pre-wrap' }}>{view.admin_comment}</p>
              </>
            )}
            <div style={{ textAlign: 'right' }}><button className="btn btn-secondary" onClick={() => setView(null)}>Fermer</button></div>
          </div>
        </div>
      )}

      {ask && (
        <div style={overlay} onClick={() => setAsk(null)}>
          <div className="card" style={{ width: 500 }} onClick={(e) => e.stopPropagation()}>
            <h3>{ask.action === 'changes' ? 'Demander une modification' : 'Refuser le thème'}</h3>
            <div style={{ color: 'var(--muted)', marginBottom: 8 }}>{ask.theme.title}</div>
            <div className="label">Description proposée</div>
            <p style={{ whiteSpace: 'pre-wrap', background: 'var(--field)', borderRadius: 10, padding: 10, marginTop: 0 }}>{ask.theme.description}</p>
            <label className="label">{ask.action === 'changes' ? 'Ce qui doit être corrigé (obligatoire)' : 'Motif du refus (facultatif)'}</label>
            <textarea className="input" rows={4} value={comment} onChange={(e) => setComment(e.target.value)} />
            {err && <div className="error">{err}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <button className="btn btn-secondary" onClick={() => setAsk(null)}>Annuler</button>
              <button className={`btn ${ask.action === 'changes' ? 'btn-indigo' : 'btn-danger'}`} onClick={sendComment}>
                {ask.action === 'changes' ? "Envoyer à l'encadrant" : 'Refuser'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}