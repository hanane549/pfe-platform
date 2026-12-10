import { useEffect, useState } from 'react';
import api from '../../api';
import Layout from '../../components/Layout';

const LABEL = {
  proposed: ['En attente', 'tag-amber'],
  validated: ['En attente', 'tag-amber'],
  published: ['Publié', 'tag-green'],
  rejected: ['Refusé', 'tag-red'],
  changes_requested: ['Modification demandée', 'tag-red'],
};
const overlay = { position: 'fixed', inset: 0, background: 'rgba(15,18,43,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 };

export default function MesThemes() {
  const [themes, setThemes] = useState([]);
  const [edit, setEdit] = useState(null);
  const [view, setView] = useState(null);

  const load = () => api.get('/themes/mine/').then((r) => setThemes(r.data));
  useEffect(() => { load(); }, []);

  async function resubmit() {
    await api.post(`/themes/${edit.id}/resubmit/`, {
      title: edit.title, description: edit.description, domain: edit.domain,
    });
    setEdit(null);
    load();
  }

  return (
    <Layout title="Mes thèmes" subtitle={`${themes.length} thème(s) proposé(s)`}>
      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--muted)' }}>
              <th>Thème</th><th>Domaine</th><th>Proposé le</th><th>Statut</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {themes.map((t) => {
              const [text, cls] = LABEL[t.status] || [t.status, 'tag-amber'];
              return (
                <tr key={t.id} style={{ borderTop: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 0' }}>{t.title}</td>
                  <td>{t.domain}</td>
                  <td>{new Date(t.created_at).toLocaleDateString('fr-FR')}</td>
                  <td><span className={`tag ${cls}`}>{t.assigned ? 'Attribué' : text}</span></td>
                  <td>
                    {t.status === 'changes_requested' && (
                      <button className="btn btn-indigo" style={{ padding: '5px 14px', marginRight: 6 }}
                              onClick={() => setEdit({ ...t })}>Modifier</button>
                    )}
                    <button className="btn btn-secondary" style={{ padding: '5px 14px' }}
                            onClick={() => setView(t)}>Voir</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p style={{ color: 'var(--muted)' }}>
        Un thème n'est visible par les étudiants qu'après publication par l'administration.
      </p>

      {view && (
        <div onClick={() => setView(null)} style={overlay}>
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ width: 500, maxHeight: '80vh', overflowY: 'auto' }}>
            <h3>{view.title}</h3>
            <div style={{ color: 'var(--muted)', margin: '6px 0 12px' }}>{view.domain}</div>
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

      {edit && (
        <div onClick={() => setEdit(null)} style={overlay}>
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ width: 480 }}>
            <h3>Modifier le thème</h3>
            {edit.admin_comment && (
              <div style={{ background: '#FEF3C7', borderRadius: 10, padding: 10, margin: '8px 0', whiteSpace: 'pre-wrap' }}>
                <strong>Remarque de l'administration :</strong><br />{edit.admin_comment}
              </div>
            )}
            <label className="label">Titre</label>
            <input className="input" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
            <label className="label">Domaine</label>
            <input className="input" value={edit.domain || ''} onChange={(e) => setEdit({ ...edit, domain: e.target.value })} />
            <label className="label">Description</label>
            <textarea className="input" rows={5} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <button className="btn btn-secondary" onClick={() => setEdit(null)}>Annuler</button>
              <button className="btn btn-primary" onClick={resubmit}>Renvoyer</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}