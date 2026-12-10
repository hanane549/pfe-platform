import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { HOME, useAuth } from '../auth';

function Illustration() {
  return (
    <svg viewBox="0 0 400 260" width="100%" style={{ maxWidth: 420 }}>
      <ellipse cx="200" cy="235" rx="190" ry="8" fill="#0F1440" opacity=".5" />
      <rect x="95" y="60" width="210" height="150" rx="10" fill="#1E2559" />
      <rect x="103" y="68" width="194" height="134" rx="6" fill="#fff" />
      <rect x="110" y="75" width="30" height="120" rx="4" fill="#F1F2FF" />
      <rect x="118" y="85" width="14" height="8" rx="3" fill="#6366F1" />
      <rect x="150" y="76" width="50" height="6" rx="3" fill="#3B3F6B" />
      <rect x="150" y="90" width="36" height="22" rx="4" fill="#6366F1" />
      <rect x="192" y="90" width="36" height="22" rx="4" fill="#3B82F6" />
      <rect x="234" y="90" width="36" height="22" rx="4" fill="#34D399" />
      <rect x="150" y="125" width="70" height="6" rx="3" fill="#6366F1" />
      <rect x="150" y="140" width="55" height="6" rx="3" fill="#3B82F6" />
      <rect x="150" y="155" width="45" height="6" rx="3" fill="#34D399" />
      <circle cx="255" cy="150" r="20" fill="none" stroke="#E4E6FA" strokeWidth="8" />
      <path d="M255 130a20 20 0 0 1 20 20" fill="none" stroke="#6366F1" strokeWidth="8" />
      <path d="M70 215h260l-14 14H84z" fill="#A5B4FC" />
      <path d="M200 15l62 24-62 24-62-24z" fill="#C7D2FE" />
      <path d="M170 50v18c0 8 60 8 60 0V50l-30 12z" fill="#818CF8" />
      <line x1="262" y1="39" x2="262" y2="70" stroke="#C7D2FE" strokeWidth="3" />
      <circle cx="262" cy="73" r="4" fill="#F87171" />
      <rect x="40" y="178" width="55" height="14" rx="3" fill="#6366F1" />
      <rect x="35" y="192" width="60" height="14" rx="3" fill="#A5B4FC" />
      <rect x="40" y="206" width="55" height="14" rx="3" fill="#4F46E5" />
      <rect x="315" y="140" width="40" height="80" rx="5" fill="#fff" />
      <circle cx="335" cy="195" r="7" fill="none" stroke="#6366F1" strokeWidth="3" />
    </svg>
  );
}

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={HOME[user.role]} replace />;

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const u = await login(email, password);
      navigate(HOME[u.role]);
    } catch {
      setError('E-mail ou mot de passe incorrect.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F1F2FF', padding: 24 }}>
      <div style={{ display: 'flex', width: '100%', maxWidth: 1000, minHeight: 540, borderRadius: 22, overflow: 'hidden', boxShadow: '0 20px 60px rgba(99,102,241,.18)', background: '#fff' }}>
        <div style={{ flex: 1, background: 'radial-gradient(circle at 50% 30%,#2E3A99,#1B2056 60%,#12172B)', color: '#fff', padding: 32, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/logo.png" alt="" width="40" height="40" style={{ borderRadius: '50%' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <div>
              <div style={{ fontFamily: 'Sora', fontWeight: 700, fontSize: 14 }}>Université de Boumerdès</div>
              <small style={{ opacity: 0.7 }}>Plateforme PFE</small>
            </div>
          </div>
          <div style={{ textAlign: 'center' }}><Illustration /></div>
          <div>
            <h1 style={{ fontFamily: 'Playfair Display', fontWeight: 700, fontSize: 28, lineHeight: 1.2 }}>
              Votre projet de fin d'études, de l'idée à l'encadrement.
            </h1>
            <p style={{ opacity: 0.75, fontSize: 12 }}>Thèmes, équipes, affectations et messagerie réunis dans un espace unique, réservé à la communauté universitaire.</p>
          </div>
        </div>
        <div style={{ flex: 1, padding: '40px 48px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <form onSubmit={submit} style={{ marginTop: 60 }}>
            <h2 style={{ fontSize: 22 }}>Se connecter</h2>
            <p style={{ color: 'var(--muted)', fontSize: 12 }}>Accédez à votre espace avec votre compte universitaire.</p>
            <label className="label">E-mail universitaire</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="prenom.nom@univ-boumerdes.dz" />
            <label className="label">Mot de passe</label>
            <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe" />
            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '12px 0', fontSize: 12 }}>
              <label style={{ color: 'var(--muted)' }}><input type="checkbox" /> Rester connecté</label>
              <a href="#" onClick={(e) => e.preventDefault()} style={{ color: 'var(--indigo)', fontWeight: 700, textDecoration: 'none' }}>Mot de passe oublié ?</a>
            </div>
            {error && <div className="error">{error}</div>}
            <button className="btn btn-indigo" style={{ width: '100%', marginTop: 8, boxShadow: '0 8px 20px rgba(99,102,241,.4)' }} disabled={busy}>
              {busy ? '...' : 'Se connecter'}
            </button>
          </form>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, color: 'var(--muted)', fontSize: 11 }}>
            © 2026 Université de Boumerdès. Tous droits réservés.
          </div>
        </div>
      </div>
    </div>
  );
}