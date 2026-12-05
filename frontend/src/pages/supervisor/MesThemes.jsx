import { useEffect, useState } from 'react';
import api from '../../api';
import Layout from '../../components/Layout';

const LABEL = { proposed: ['En attente', 'tag-amber'], validated: ['Validé', 'tag-amber'], published: ['Publié', 'tag-green'] };

export default function MesThemes() {
  const [themes, setThemes] = useState([]);
  useEffect(() => { api.get('/themes/mine/').then((r) => setThemes(r.data)); }, []);

  return (
    <Layout title="Mes thèmes" subtitle={`${themes.length} thème(s) proposé(s)`}>
      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ textAlign: 'left', color: 'var(--muted)' }}><th>Thème</th><th>Domaine</th><th>Proposé le</th><th>Statut</th></tr></thead>
          <tbody>
            {themes.map((t) => {
              const [text, cls] = LABEL[t.status] || [t.status, 'tag-amber'];
              return (
                <tr key={t.id} style={{ borderTop: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 0' }}>{t.title}</td>
                  <td>{t.domain}</td>
                  <td>{new Date(t.created_at).toLocaleDateString('fr-FR')}</td>
                  <td><span className={`tag ${cls}`}>{t.assigned ? 'Attribué' : text}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p style={{ color: 'var(--muted)' }}>Un thème n'est visible par les étudiants qu'après publication par l'administration.</p>
    </Layout>
  );
}