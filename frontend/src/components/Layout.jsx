import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth';

const I = {
  book: 'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5zm2 0v12.2A4 4 0 0 1 6 17h10V5H6z',
  team: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 19c0-3 2.7-5 6-5s6 2 6 5v1H3v-1zm13 1v-1c0-1.5-.5-2.8-1.4-3.8.8-.3 1.6-.5 2.4-.5 2.3 0 4 1.5 4 4V20h-5z',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  chat: 'M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8l-4 4V5a1 1 0 0 1 1-1z',
  mega: 'M3 10v4h3l5 4V6L6 10H3zm13-3v10a5 5 0 0 0 0-10z',
  clip: 'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm2 4v2h6V7H9zm0 4v2h6v-2H9z',
  bulb: 'M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2zM9 19h6v2H9v-2z',
  brief: 'M9 4h6a1 1 0 0 1 1 1v2h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4V5a1 1 0 0 1 1-1zm1 2v1h4V6h-4z',
  chart: 'M4 4h2v16H4V4zm5 8h2v8H9v-8zm5-5h2v13h-2V7zm5 8h2v5h-2v-5z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c0-4 3.6-6 8-6s8 2 8 6v1H4v-1z',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5v5.4l3.5 2.1-1 1.7L11 13V7h2z',
  medal: 'M12 2l2.4 5 5.6.8-4 4 1 5.7-5-2.7-5 2.7 1-5.7-4-4L9.6 7 12 2z',
};

const MENUS = {
  student: [
    ['/etudiant/themes', 'Thèmes publiés', 'book'],
    ['/etudiant/equipe', 'Mon équipe', 'team'],
    ['/etudiant/suivi', 'Suivi de la demande', 'target'],
    ['/etudiant/messagerie', 'Messagerie', 'chat'],
    ['/etudiant/annonces', 'Annonces et documents', 'mega'],
  ],
  supervisor: [
    ['/encadrant/affectations', 'Mes affectations', 'clip'],
    ['/encadrant/themes', 'Mes thèmes', 'bulb'],
    ['/encadrant/equipes', 'Mes équipes', 'brief'],
    ['/encadrant/messagerie', 'Messagerie', 'chat'],
    ['/encadrant/annonces', 'Annonces et documents', 'mega'],
  ],
  admin: [
    ['/admin/tableau', 'Tableau de bord', 'chart'],
    ['/admin/comptes', 'Comptes', 'user'],
    ['/admin/themes', 'Thèmes', 'book'],
    ['/admin/periode', 'Période de choix', 'clock'],
    ['/admin/affectations', 'Affectations', 'medal'],
    ['/admin/annonces', 'Annonces et documents', 'mega'],
  ],
};
const ROLE_LABEL = { student: 'Étudiant', supervisor: 'Encadrant', admin: 'Administrateur' };

function Icon({ name, active }) {
  return (
    <span style={{
      width: 28, height: 28, borderRadius: 8, display: 'inline-flex', alignItems: 'center',
      justifyContent: 'center', marginRight: 12, flexShrink: 0,
      background: active ? 'rgba(255,255,255,.25)' : '#EEF0FF',
    }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill={active ? '#fff' : '#6366F1'}><path d={I[name]} /></svg>
    </span>
  );
}

export function Avatar({ name, size = 32, color }) {
  const initials = (name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const palette = ['#38BDF8', '#34D399', '#60A5FA', '#F87171', '#A855F7', '#EC4899'];
  const bg = color || palette[(initials.charCodeAt(0) + (initials.charCodeAt(1) || 0)) % palette.length];
  return (
    <span style={{
      width: size, height: size, borderRadius: '50%', background: bg, color: '#fff',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: size * 0.36, flexShrink: 0,
    }}>{initials}</span>
  );
}

export default function Layout({ title, subtitle, action, children }) {
  const { user, logout } = useAuth();
  const [logoOk, setLogoOk] = useState(true);
  if (!user) return null;
  const menu = MENUS[user.role] || [];
  const name = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg,#F1F2FF 50%,#FCEAF3)' }}>
      <aside style={{
        width: 250, background: '#fff', padding: 16, display: 'flex', flexDirection: 'column',
        position: 'sticky', top: 0, height: '100vh', borderRight: '1px solid #ECEEFB',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 6px 22px' }}>
          {logoOk
            ? <img src="/logo.png" alt="" width="40" height="40" style={{ borderRadius: '50%' }} onError={() => setLogoOk(false)} />
            : <span style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#6366F1,#22D3EE)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>U</span>}
          <div>
            <div style={{ fontFamily: 'Sora', fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>PFE Campus</div>
            <small style={{ color: 'var(--muted)', fontSize: 10 }}>Université de Boumerdès</small>
          </div>
        </div>
        <nav style={{ flex: 1 }}>
          {menu.map(([to, label, icon]) => (
            <NavLink key={to} to={to} style={{ textDecoration: 'none' }}>
              {({ isActive }) => (
                <div style={{
                  display: 'flex', alignItems: 'center', padding: '8px 10px', borderRadius: 14,
                  marginBottom: 8, fontWeight: 600, fontSize: 13,
                  color: isActive ? '#fff' : 'var(--muted)',
                  background: isActive ? 'linear-gradient(90deg,#6366F1,#818CF8)' : 'transparent',
                  boxShadow: isActive ? '0 6px 16px rgba(99,102,241,.35)' : 'none',
                }}>
                  <Icon name={icon} active={isActive} />{label}
                </div>
              )}
            </NavLink>
          ))}
        </nav>
        <div style={{ background: '#F7F8FF', border: '1px solid #ECEEFB', borderRadius: 14, padding: 12 }}>
          <div style={{ fontWeight: 700, fontSize: 12, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</div>
          <small style={{ color: 'var(--muted)' }}>{ROLE_LABEL[user.role]}</small>
          <button className="btn btn-secondary" style={{ marginTop: 8, padding: '5px 12px', width: '100%', fontSize: 12 }} onClick={logout}>Déconnexion</button>
        </div>
      </aside>
      <main style={{ flex: 1, padding: '32px 36px', minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 }}>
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