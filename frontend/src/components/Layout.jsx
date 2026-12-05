import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth';

const MENUS = {
  student: [
    ['/etudiant/themes', 'Thèmes publiés'],
    ['/etudiant/equipe', 'Mon équipe'],
    ['/etudiant/suivi', 'Suivi de la demande'],
    ['/etudiant/messagerie', 'Messagerie'],
    ['/etudiant/annonces', 'Annonces et documents'],
  ],
  supervisor: [
    ['/encadrant/affectations', 'Mes affectations'],
    ['/encadrant/themes', 'Mes thèmes'],
    ['/encadrant/equipes', 'Mes équipes'],
    ['/encadrant/messagerie', 'Messagerie'],
  ],
  admin: [
    ['/admin/tableau', 'Tableau de bord'],
    ['/admin/comptes', 'Comptes'],
    ['/admin/themes', 'Thèmes'],
    ['/admin/periode', 'Période de choix'],
    ['/admin/affectations', 'Affectations'],
    ['/admin/annonces', 'Annonces et documents'],
  ],
};
const ROLE_LABEL = { student: 'Étudiant', supervisor: 'Encadrant', admin: 'Administrateur' };

export default function Layout({ title, subtitle, action, children }) {
  const { user, logout } = useAuth();
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 250, background: 'linear-gradient(180deg,#1B2056,#12172B 60%,#2B1238)', color: '#fff', padding: 16, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '8px 8px 20px' }}>
          <h3 style={{ fontSize: 16 }}>PFE Campus</h3>
          <small style={{ opacity: 0.7 }}>Université de Boumerdès</small>
        </div>
        <nav style={{ flex: 1 }}>
          {MENUS[user.role].map(([to, label]) => (
            <NavLink key={to} to={to} style={({ isActive }) => ({
              display: 'block', padding: '11px 14px', borderRadius: 12, marginBottom: 6,
              color: '#fff', textDecoration: 'none', fontWeight: 600,
              background: isActive ? 'var(--indigo)' : 'transparent',
            })}>{label}</NavLink>
          ))}
        </nav>
        <div style={{ background: 'rgba(255,255,255,.08)', borderRadius: 12, padding: 12 }}>
          <div style={{ fontWeight: 700 }}>{user.first_name || user.email}</div>
          <small style={{ opacity: 0.7 }}>{ROLE_LABEL[user.role]}</small>
          <div><button className="btn btn-secondary" style={{ marginTop: 8, padding: '5px 12px' }} onClick={logout}>Déconnexion</button></div>
        </div>
      </aside>
      <main style={{ flex: 1, padding: 32, background: 'linear-gradient(135deg,#F4F5FF,#FBF1FA)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <h1>{title}</h1>
            {subtitle && <div style={{ color: 'var(--muted)', marginTop: 4 }}>{subtitle}</div>}
          </div>
          {action}
        </div>
        {children}
      </main>
    </div>
  );
}