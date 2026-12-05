import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api';
import Layout from '../../components/Layout';

export default function ThemeDetail() {
  const { id } = useParams();
  const [theme, setTheme] = useState(null);

  useEffect(() => {
    api.get('/themes/published/').then((r) =>
      setTheme(r.data.find((t) => String(t.id) === id) || false));
  }, [id]);

  if (theme === false) return <Layout title="Thème introuvable" />;
  if (!theme) return <Layout title="..." />;

  return (
    <Layout title={theme.title} subtitle={`Proposé par ${theme.supervisor_email}`}
            action={theme.domain && <span className="tag" style={{ background: '#EEF0FF', color: 'var(--indigo-dark)' }}>{theme.domain}</span>}>
      <Link to="/etudiant/themes" style={{ color: 'var(--indigo)' }}>← Retour aux thèmes</Link>
      <div style={{ display: 'flex', gap: 20, marginTop: 16 }}>
        <div className="card" style={{ flex: 2 }}>
          <h3>Description</h3>
          <p style={{ color: 'var(--muted)' }}>{theme.description}</p>
        </div>
        <div className="card" style={{ flex: 1 }}>
          <h3>Informations</h3>
          <div className="label">Encadrant</div><strong>{theme.supervisor_email}</strong>
          <Link to="/etudiant/equipe"><button className="btn btn-indigo" style={{ width: '100%', marginTop: 20 }}>Ajouter à mes choix</button></Link>
        </div>
      </div>
    </Layout>
  );
}